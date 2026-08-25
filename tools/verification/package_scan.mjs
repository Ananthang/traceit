import {createHash} from 'node:crypto';
import {access, readFile, readdir, stat, writeFile} from 'node:fs/promises';
import {basename, dirname, extname, relative, resolve} from 'node:path';

import {
  collectInstalledPackages,
  validateInstalledLicenses,
} from './licenses.mjs';
import {scanRuntimeText} from './package_policy.mjs';

const packageRoots = ['dist/extension', 'dist/viewer'];
const allowedExtensions = new Set([
  '.css',
  '.html',
  '.js',
  '.json',
  '.map',
  '.png',
  '.txt',
  '.woff2',
]);
const allowedExtensionlessFiles = new Set(['LICENSE', 'THIRD_PARTY_NOTICES']);

// Surfaces that are deliberately built ahead of the story that declares them
// in the manifest (Stories 1.3-1.8). They ship, but they are recorded here so
// the AD-12 reverse-reachability check stays meaningful rather than silent.
const stagedUndeclaredEntries = new Set([
  'dist/extension/assets/hud.js',
  'dist/extension/assets/toolbar.js',
  'dist/extension/assets/offscreen.js',
  'dist/extension/assets/workspace.js',
  'dist/extension/assets/settings.js',
  'dist/extension/src/app/workspace/index.html',
  'dist/extension/src/app/settings/index.html',
  'dist/extension/src/infrastructure/chrome/offscreen-recorder/index.html',
]);

const findings = [];

async function collectFiles(directory) {
  let entries;
  try {
    entries = await readdir(directory, {withFileTypes: true});
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = resolve(directory, entry.name);
      if (!entry.isDirectory()) return [path];
      return (await collectFiles(path)) ?? [];
    }),
  );
  return nested.flat();
}

function addFinding(code, path, detail) {
  findings.push({code, path: relative(process.cwd(), path), detail});
}

/**
 * Strip a query string or fragment before resolving a reference on disk.
 * `url(font.woff2?v=1)` and `href="page.html#top"` both name real files.
 */
function referencePath(reference) {
  return reference.split(/[?#]/u)[0] ?? '';
}

function extractReferences(path, source) {
  const references = [];
  const extension = extname(path);
  if (extension === '.css') {
    for (const match of source.matchAll(/url\((['"]?)([^)'"\s]+)\1\)/gu)) {
      references.push(match[2] ?? '');
    }
  }
  if (extension === '.html') {
    // Double-quoted, single-quoted and unquoted attribute forms.
    for (const match of source.matchAll(
      /(?:src|href|srcset)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s"'>]+))/gu,
    )) {
      const rawValue = match[1] ?? match[2] ?? match[3] ?? '';
      if (match[0].startsWith('srcset')) {
        for (const part of rawValue.split(',')) {
          const candidate = part.trim().split(/\s+/u)[0];
          if (candidate) references.push(candidate);
        }
      } else {
        references.push(rawValue);
      }
    }
  }
  if (extension === '.js') {
    for (const match of source.matchAll(
      /(?:from\s*|import\s*\(\s*)(['"])(\.[^'"]+)\1/gu,
    )) {
      references.push(match[2] ?? '');
    }
  }
  return references;
}

async function validateLocalReferences(path, source, declared) {
  for (const reference of extractReferences(path, source)) {
    if (
      reference.length === 0 ||
      reference.startsWith('#') ||
      reference.startsWith('data:')
    ) {
      continue;
    }
    const target = referencePath(reference);
    if (target.length === 0) continue;
    const resolved = resolve(dirname(path), target);
    try {
      await access(resolved);
      declared?.add(relative(process.cwd(), resolved));
    } catch {
      addFinding('UNDECLARED_ASSET', path, reference);
    }
  }
}

async function validateSourceMap(path, source) {
  const mapPath = `${path}.map`;
  let mapSource;
  try {
    mapSource = await readFile(mapPath, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const fileStat = await stat(path);
    // The bundler emits a module-preload polyfill with no user source and so
    // no map. Key the exemption on `modulepreload` — a web-standard token —
    // rather than on a minified variable name from one bundler release.
    const isModulePreloadPolyfill =
      fileStat.size < 2048 &&
      source.includes('modulepreload') &&
      !source.includes('sourceMappingURL');
    if (!isModulePreloadPolyfill) {
      addFinding('SOURCE_MAP_MISSING', path, 'JavaScript has no review map');
    }
    return;
  }
  let map;
  try {
    map = JSON.parse(mapSource);
  } catch {
    addFinding('SOURCE_MAP_INVALID', mapPath, 'source map is not valid JSON');
    return;
  }
  if (!Array.isArray(map.sources) || !Array.isArray(map.sourcesContent)) {
    addFinding('SOURCE_MAP_INCOMPLETE', mapPath, 'missing source content');
  }
}

function pngDimensions(buffer) {
  const signature = buffer.subarray(0, 8).toString('hex');
  if (signature !== '89504e470d0a1a0a') return undefined;
  if (buffer.length < 24) return undefined;
  return {width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20)};
}

function requireObject(value, code, path, detail) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    addFinding(code, path, detail);
    return undefined;
  }
  return value;
}

const manifestPath = 'dist/extension/manifest.json';
let manifest;
try {
  manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
} catch (error) {
  if (error.code === 'ENOENT') {
    process.stderr.write(
      `PACKAGE_NOT_BUILT: ${manifestPath} is missing; run \`yarn build\` first\n`,
    );
    process.exit(1);
  }
  addFinding('MANIFEST_INVALID', manifestPath, 'manifest is not valid JSON');
  manifest = {};
}

if (manifest.manifest_version !== 3) {
  addFinding('MANIFEST_INVALID', manifestPath, 'not MV3');
}
if (
  manifest.content_security_policy?.extension_pages !==
  "script-src 'self'; object-src 'none'"
) {
  addFinding('CSP_INVALID', manifestPath, 'unexpected CSP');
}
for (const forbiddenKey of [
  'content_scripts',
  'host_permissions',
  'optional_host_permissions',
  'web_accessible_resources',
]) {
  if (forbiddenKey in manifest) {
    addFinding('PERMISSION_SURFACE_INVALID', manifestPath, forbiddenKey);
  }
}

let capability;
try {
  capability = JSON.parse(
    await readFile('release/phase_0_capability_result.json', 'utf8'),
  );
} catch (error) {
  if (error.code === 'ENOENT') {
    addFinding('PERMISSION_SURFACE_INVALID', 'release/phase_0_capability_result.json', 'CAPABILITY_FILE_MISSING');
  } else {
    addFinding('PERMISSION_SURFACE_INVALID', 'release/phase_0_capability_result.json', 'CAPABILITY_FILE_NOT_JSON');
  }
  capability = {};
}
const capabilityPermissions = requireObject(
  capability.permissions,
  'PERMISSION_SURFACE_INVALID',
  'release/phase_0_capability_result.json',
  'permissions record is missing',
);
const auditedPermissions = capabilityPermissions?.maximum_audited_set;
if (!Array.isArray(auditedPermissions)) {
  addFinding(
    'PERMISSION_SURFACE_INVALID',
    'release/phase_0_capability_result.json',
    'maximum_audited_set is missing',
  );
} else if (!Array.isArray(manifest.permissions)) {
  addFinding('PERMISSION_SURFACE_INVALID', manifestPath, 'permissions missing');
} else {
  // The audited set is a ceiling, not an equality target: later stories must
  // be able to narrow the requested permissions without fighting this gate.
  const audited = new Set(auditedPermissions);
  const excess = manifest.permissions.filter(
    (permission) => !audited.has(permission),
  );
  if (excess.length > 0) {
    addFinding(
      'PERMISSION_SURFACE_INVALID',
      manifestPath,
      `permissions exceed the capability audit: ${excess.join(', ')}`,
    );
  }
}

if (
  manifest.minimum_chrome_version !== capability.minimum_chrome_version?.value
) {
  addFinding(
    'MANIFEST_INVALID',
    manifestPath,
    'minimum Chrome version differs from capability record',
  );
}

// Files the manifest itself declares. Everything reachable from these is
// accumulated during the content scan below.
const declaredPaths = new Set();
function declare(relativePath) {
  declaredPaths.add(
    relative(process.cwd(), resolve('dist/extension', relativePath)),
  );
}

const iconEntries = requireObject(
  manifest.icons,
  'MANIFEST_INVALID',
  manifestPath,
  'icons are missing',
);
const actionEntry = requireObject(
  manifest.action,
  'MANIFEST_INVALID',
  manifestPath,
  'action is missing',
);
const backgroundEntry = requireObject(
  manifest.background,
  'MANIFEST_INVALID',
  manifestPath,
  'background is missing',
);

for (const [size, iconPath] of Object.entries(iconEntries ?? {})) {
  const path = resolve('dist/extension', iconPath);
  declare(iconPath);
  try {
    const dimensions = pngDimensions(await readFile(path));
    if (
      dimensions === undefined ||
      dimensions.width !== Number(size) ||
      dimensions.height !== Number(size)
    ) {
      addFinding('ICON_INVALID', path, `expected ${size}x${size}`);
    }
  } catch {
    addFinding('UNDECLARED_ASSET', path, 'manifest icon missing');
  }
}

// action.default_icon is a real reference and must be validated too.
for (const [size, iconPath] of Object.entries(
  actionEntry?.default_icon ?? {},
)) {
  const path = resolve('dist/extension', iconPath);
  declare(iconPath);
  try {
    const dimensions = pngDimensions(await readFile(path));
    if (
      dimensions === undefined ||
      dimensions.width !== Number(size) ||
      dimensions.height !== Number(size)
    ) {
      addFinding('ICON_INVALID', path, `expected ${size}x${size}`);
    }
  } catch {
    addFinding('UNDECLARED_ASSET', path, 'action icon missing');
  }
}

for (const declaredPath of [
  backgroundEntry?.service_worker,
  actionEntry?.default_popup,
]) {
  if (typeof declaredPath !== 'string') continue;
  declare(declaredPath);
  try {
    await access(resolve('dist/extension', declaredPath));
  } catch {
    addFinding('UNDECLARED_ASSET', manifestPath, declaredPath);
  }
}
declaredPaths.add(relative(process.cwd(), resolve(manifestPath)));

const inventory = [];
const extensionFiles = [];
for (const root of packageRoots) {
  for (const requiredLegalFile of ['LICENSE', 'THIRD_PARTY_NOTICES']) {
    try {
      await access(resolve(root, requiredLegalFile));
    } catch {
      addFinding('LICENSE_MISSING', root, requiredLegalFile);
    }
  }
  const files = await collectFiles(root);
  if (files === undefined) {
    process.stderr.write(
      `PACKAGE_NOT_BUILT: ${root} is missing; run \`yarn build\` first\n`,
    );
    process.exit(1);
  }
  for (const path of files) {
    const extension = extname(path);
    const filename = basename(path);
    if (
      !allowedExtensions.has(extension) &&
      !allowedExtensionlessFiles.has(filename)
    ) {
      addFinding('UNDECLARED_FILE_TYPE', path, extension || 'extensionless');
    }
    const bytes = await readFile(path);
    inventory.push({
      path: relative(process.cwd(), path),
      size: bytes.length,
      sha256: createHash('sha256').update(bytes).digest('hex'),
    });
    if (root === 'dist/extension') extensionFiles.push(path);
    // .map files embed full sourcesContent and must be scanned for remote
    // URLs and secrets like any other shipped text.
    if (['.css', '.html', '.js', '.json', '.map'].includes(extension)) {
      const source = bytes.toString('utf8');
      findings.push(...scanRuntimeText(relative(process.cwd(), path), source));
      await validateLocalReferences(path, source, declaredPaths);
      if (extension === '.js') await validateSourceMap(path, source);
    }
  }
}

// AD-12 reverse reachability: every shipped extension file must be reachable
// from the manifest, or explicitly recorded as a staged seed.
for (const path of extensionFiles) {
  const relativePath = relative(process.cwd(), path);
  if (declaredPaths.has(relativePath)) continue;
  if (stagedUndeclaredEntries.has(relativePath)) continue;
  if (allowedExtensionlessFiles.has(basename(path))) continue;
  if (relativePath.startsWith('dist/extension/licenses/')) continue;
  // A source map inherits the reachability of the file it maps.
  if (
    extname(path) === '.map' &&
    (declaredPaths.has(relativePath.replace(/\.map$/u, '')) ||
      stagedUndeclaredEntries.has(relativePath.replace(/\.map$/u, '')))
  ) {
    continue;
  }
  addFinding(
    'PACKAGE_UNREACHABLE_FILE',
    path,
    'shipped but not reachable from the manifest',
  );
}

const packageJson = JSON.parse(await readFile('package.json', 'utf8'));
if (packageJson.license !== 'MIT') {
  addFinding('LICENSE_INVALID', 'package.json', 'license must be MIT');
}
// Notices cover what actually ships: the production dependency closure.
const shippedPackages = await collectInstalledPackages({scope: 'production'});
await validateInstalledLicenses(shippedPackages);
const notices = await readFile('THIRD_PARTY_NOTICES', 'utf8');
for (const {identifier} of shippedPackages) {
  if (!notices.includes(`- ${identifier} — `)) {
    addFinding('NOTICE_INCOMPLETE', 'THIRD_PARTY_NOTICES', identifier);
  }
}

if (findings.length > 0) {
  process.stderr.write(`${JSON.stringify(findings, null, 2)}\n`);
  process.exitCode = 1;
} else {
  await writeFile(
    'release/package_inventory.json',
    `${JSON.stringify(
      {
        schema_version: 1,
        run_id: process.env.TRACET_VERIFICATION_RUN_ID ?? 'standalone',
        status: 'passed',
        generated_at: new Date().toISOString(),
        files: inventory.sort((left, right) =>
          left.path.localeCompare(right.path),
        ),
        dependency_licenses: shippedPackages,
      },
      null,
      2,
    )}\n`,
  );
  process.stdout.write(`Package scan passed for ${inventory.length} files.\n`);
}
