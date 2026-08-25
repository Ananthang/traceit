import {readdir, readFile, stat} from 'node:fs/promises';
import {dirname, extname, relative, resolve, sep} from 'node:path';

const rootFlagIndex = process.argv.indexOf('--root');
if (rootFlagIndex !== -1 && process.argv[rootFlagIndex + 1] === undefined) {
  process.stderr.write('BOUNDARY_USAGE: --root requires a directory\n');
  process.exit(2);
}
const sourceRootArgument =
  rootFlagIndex === -1 ? 'src' : process.argv[rootFlagIndex + 1];
const sourceRoot = resolve(sourceRootArgument);
const sourceExtensions = new Set(['.ts', '.tsx']);
const findings = [];
const graph = new Map();
const contents = new Map();

// AD-1: a layer may only reach the bare packages listed here. `domain`,
// `use-cases`, `protocol` and `policy` stay browser- and framework-independent,
// so React, Zustand, Dexie, Chrome and the DOM are unreachable from them.
const allowedBareImports = new Map([
  ['domain', new Set()],
  ['use-cases', new Set(['zod'])],
  ['protocol', new Set(['zod'])],
  ['policy', new Set()],
  ['infrastructure', new Set(['dexie', 'zod'])],
  ['ui', new Set(['react', 'react-dom', 'zustand'])],
  [
    'app',
    new Set(['react', 'react-dom', 'react-dom/client', 'zustand', 'zod']),
  ],
]);

// AD-18: the shadcn/Radix primitive infrastructure (Radix primitives, the
// `cva`/`clsx`/`tailwind-merge` utility trio, and `cmdk` for Command) is
// consumed ONLY inside `src/ui/primitives/`. Composites and product surfaces
// reach this behavior through the owned primitives or stronger native controls,
// never by importing Radix directly.
const PRIMITIVE_DIR = 'ui/primitives';
const primitiveInfrastructurePackages = new Set([
  'class-variance-authority',
  'clsx',
  'tailwind-merge',
  'cmdk',
  'radix-ui',
]);
const isPrimitiveInfrastructurePackage = (specifier) => {
  if (specifier.startsWith('@radix-ui/')) return true;
  return primitiveInfrastructurePackages.has(specifier);
};

// AD-18: Lucide React is the sole general UI icon family and enters the product
// ONLY through `src/ui/icons/`. Decorative icons are accessibility-hidden there
// and control icons inherit the control's accessible name; no other layer imports
// `lucide-react` directly.
const ICON_DIR = 'ui/icons';
const ICON_PACKAGE = 'lucide-react';

// Layers that must never touch a browser or extension global.
const browserFreeLayers = new Set([
  'domain',
  'use-cases',
  'protocol',
  'policy',
]);
const browserGlobals = [
  ['chrome', /\bchrome\s*\./u],
  ['document', /\bdocument\s*\./u],
  ['window', /\bwindow\s*\./u],
  ['navigator', /\bnavigator\s*\./u],
  ['localStorage', /\blocalStorage\s*\./u],
  ['indexedDB', /\bindexedDB\s*\./u],
];

// The member-access patterns above only catch VALUE use. A browser-free layer
// can just as easily depend on a browser TYPE (`MessageEvent`, `Window`,
// `chrome.runtime.MessageSender`) in a bare annotation, which never produces a
// following dot. AD-2 requires the protocol to stay browser-neutral, so the
// ambient type names are rejected too.
const browserTypeNames = [
  'MessageEvent',
  'MessageSender',
  'MessagePort',
  'Window',
  'Document',
  'HTMLElement',
  'Navigator',
  'IDBDatabase',
  'IDBFactory',
  'ServiceWorkerGlobalScope',
];

async function collectFiles(directory) {
  let entries;
  try {
    entries = await readdir(directory, {withFileTypes: true});
  } catch (error) {
    if (error.code === 'ENOENT') {
      process.stderr.write(
        `BOUNDARY_ROOT_MISSING: ${relative(process.cwd(), directory)}\n`,
      );
      process.exit(2);
    }
    throw error;
  }
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) return collectFiles(path);
      return sourceExtensions.has(extname(entry.name)) ? [path] : [];
    }),
  );
  return nested.flat();
}

// The protocol contract is the only public surface of the protocol layer. Its
// subordinate implementation modules (envelopes/commands/events/validation) are
// private: every cross-context producer/handler must reach them through
// `protocol/contract`, never directly.
const PROTOCOL_SUBORDINATES = new Set([
  'protocol/envelopes',
  'protocol/commands',
  'protocol/events',
  'protocol/validation',
]);

function segments(path) {
  return relative(sourceRoot, path).split(sep);
}

function isInsideRoot(path) {
  return !relative(sourceRoot, path).startsWith('..');
}

function addFinding(code, file, detail, line) {
  const location = line === undefined ? '' : `:${line}`;
  findings.push(
    `${code}: ${relative(process.cwd(), file)}${location}: ${detail}`,
  );
}

function lineOf(source, index) {
  let line = 1;
  for (let position = 0; position < index; position += 1) {
    if (source[position] === '\n') line += 1;
  }
  return line;
}

/**
 * Replace comment and string-literal bodies with spaces so the forbidden-code
 * patterns below only ever see executable text. Offsets are preserved, which
 * keeps reported line numbers accurate.
 *
 * With `blankModuleDeclarations`, also blanks import/export declarations
 * (offset-preserving): `import { X as Y } from "..."` and
 * `export { X as Y }` contain `as` in a rename context, not a type assertion,
 * so leaving them would false-positive the `unchecked type assertion` check.
 * Callers that need to READ import specifiers must leave this off, because the
 * blanking removes the quotes the specifier scan keys on.
 */
function stripCommentsAndStrings(
  source,
  {blankModuleDeclarations = true} = {},
) {
  const out = source.split('');
  let index = 0;
  const blank = (from, to) => {
    for (
      let position = from;
      position < to && position < out.length;
      position += 1
    ) {
      if (out[position] !== '\n') out[position] = ' ';
    }
  };
  while (index < source.length) {
    const two = source.slice(index, index + 2);
    if (two === '//') {
      const end = source.indexOf('\n', index);
      const stop = end === -1 ? source.length : end;
      blank(index, stop);
      index = stop;
      continue;
    }
    if (two === '/*') {
      const end = source.indexOf('*/', index + 2);
      const stop = end === -1 ? source.length : end + 2;
      blank(index, stop);
      index = stop;
      continue;
    }
    const quote = source[index];
    if (quote === "'" || quote === '"' || quote === '`') {
      let position = index + 1;
      while (position < source.length) {
        if (source[position] === '\\') {
          position += 2;
          continue;
        }
        if (source[position] === quote) break;
        position += 1;
      }
      blank(index + 1, position);
      index = position + 1;
      continue;
    }
    index += 1;
  }
  if (!blankModuleDeclarations) return out.join('');

  // Blank module declarations so their `as` renames are not read as type
  // assertions. Each pattern terminates on a token that belongs to the
  // declaration itself — the closing quote of the specifier, or the closing
  // brace of the clause — never on a semicolon. Terminating on `;` meant a
  // declaration written without one (ASI style) blanked every statement up to
  // the next semicolon anywhere in the file, silently erasing real code from
  // every check that runs on this output. String bodies are already blanked
  // above, so `[^'"]*` cannot run past the specifier.
  const strippedText = out.join('');
  const declarationPatterns = [
    // import ... from '...'   (single- or multi-line, semicolon optional)
    /\bimport\b[\s\S]*?\bfrom\s*(['"`])[^'"`]*\1/gu,
    // export ... from '...'
    /\bexport\b[\s\S]*?\bfrom\s*(['"`])[^'"`]*\1/gu,
    // import '...'  (side-effect only, no clause)
    /\bimport\s*(['"`])[^'"`]*\1/gu,
    // export { X as Y }  (re-export with no `from` clause)
    /\bexport\s*\{[^}]*\}/gu,
    // import type { X as Y } — clause with no specifier is not valid on its
    // own, but `export type { X as Y }` is.
    /\bexport\s+type\s*\{[^}]*\}/gu,
  ];
  for (const pattern of declarationPatterns) {
    for (const match of strippedText.matchAll(pattern)) {
      const start = match.index ?? 0;
      blank(start, start + (match[0] ?? '').length);
    }
  }
  return out.join('');
}

function inspectForbiddenCode(file, source) {
  const executable = stripCommentsAndStrings(source);
  // FORBIDDEN_CODE checks run on comment/string-stripped text so prose and
  // literals cannot trip them. RAW_MESSAGING checks run on the raw source
  // because they must read string-literal channel names (e.g. 'message').
  const forbiddenChecks = [
    [/(?<![\w$])any(?![\w$])/gu, 'the any type'],
    [/(?<![$\w])eval\s*[.\]]?(?:\s*\(|\s*\]\s*\()/gu, 'eval'],
    [/\b(?:new\s+)?Function\s*\(/gu, 'Function construction'],
    [/\.prototype\s*[.=]/gu, 'prototype mutation'],
    [/@ts-(?:ignore|nocheck)/gu, 'unjustified TypeScript suppression'],
    [/eslint-disable(?![^\n]*--\s*\S)/gu, 'unjustified ESLint suppression'],
    [/catch\s*(?:\([^)]*\))?\s*\{\s*\}/gu, 'swallowed error'],
    [/(?:[\s)\]])as\s+(?!const\b)[A-Za-z_$]/gu, 'unchecked type assertion'],
  ];
  for (const [pattern, description] of forbiddenChecks) {
    for (const match of executable.matchAll(pattern)) {
      addFinding(
        'FORBIDDEN_CODE',
        file,
        description,
        lineOf(source, match.index),
      );
    }
  }
  // RAW_MESSAGING guardrails (AD-2 no protocol bypass): cross-context traffic
  // must be built/parsed through the public contract, so raw chrome message
  // ports and window message listeners are rejected in any production tree.
  const rawMessagingChecks = [
    [/\bchrome\.runtime\.onMessage\b/gu, 'raw chrome.runtime.onMessage'],
    [/\bchrome\.runtime\.sendMessage\b/gu, 'raw chrome.runtime.sendMessage'],
    [/\bwindow\.postMessage\b/gu, 'raw window.postMessage'],
    [/addEventListener\s*\(\s*(['"])message\1/gu, 'raw message listener'],
  ];
  for (const [pattern, description] of rawMessagingChecks) {
    for (const match of source.matchAll(pattern)) {
      addFinding(
        'RAW_MESSAGING',
        file,
        description,
        lineOf(source, match.index),
      );
    }
  }
}

function inspectGlobals(file, source) {
  const layer = segments(file)[0];
  if (!browserFreeLayers.has(layer)) return;
  const executable = stripCommentsAndStrings(source);
  for (const [name, pattern] of browserGlobals) {
    const match = pattern.exec(executable);
    if (match !== null) {
      addFinding(
        'LAYER_GLOBAL_BOUNDARY',
        file,
        `${layer} references the ${name} global`,
        lineOf(source, match.index),
      );
    }
  }
  for (const name of browserTypeNames) {
    const match = new RegExp(`\\b${name}\\b`, 'u').exec(executable);
    if (match !== null) {
      addFinding(
        'LAYER_GLOBAL_BOUNDARY',
        file,
        `${layer} references the ${name} browser type`,
        lineOf(source, match.index),
      );
    }
  }
}

// AD-2 no protocol bypass: `src/protocol` is the single owner of the versioned
// envelope and the command/event catalogs. Any other layer that declares its
// own envelope type, redeclares a catalog constant, or hand-builds a wire
// envelope literal is a competing protocol and is rejected.
const competingEnvelopeChecks = [
  [
    /\b(?:const|let|var|type|interface|class|enum)\s+[A-Za-z0-9_$]*Envelope[A-Za-z0-9_$]*\s*[=:{<]/gu,
    'declares a competing envelope definition',
  ],
  [
    /\b(?:COMMAND_DISCRIMINANTS|EVENT_DISCRIMINANTS|MESSAGE_KINDS|PROTOCOL_VERSION|RESULT_CODES)\s*=/gu,
    'redeclares a protocol catalog constant',
  ],
  [
    /(['"]?)(?:protocol_version|message_type)\1\s*:/gu,
    'hand-builds a raw protocol envelope literal',
  ],
];

function inspectCompetingProtocol(file, source) {
  if (segments(file)[0] === 'protocol') return;
  const executable = stripCommentsAndStrings(source);
  for (const [pattern, description] of competingEnvelopeChecks) {
    for (const match of executable.matchAll(pattern)) {
      addFinding(
        'COMPETING_ENVELOPE',
        file,
        description,
        lineOf(source, match.index),
      );
    }
  }
}

function allowedBareFor(importer) {
  const layer = segments(importer)[0];
  const base = allowedBareImports.get(layer);
  if (base === undefined) return undefined;
  const allowed = new Set(base);
  const second = segments(importer)[1] ?? '';
  // Sub-directory ownership rules (AD-18) refine the top-level allowlist.
  if (layer === 'ui') {
    if (second === 'primitives') {
      for (const specifier of primitiveInfrastructurePackages)
        allowed.add(specifier);
      // Every @radix-ui/* package is permitted here and only here; the bare
      // import check below resolves scoped package names before matching.
      allowed.add('@radix-ui');
    } else if (second === 'icons') {
      allowed.add(ICON_PACKAGE);
    }
  }
  return allowed;
}

function inspectBareImport(importer, specifier, line) {
  const layer = segments(importer)[0];
  const allowed = allowedBareFor(importer);
  const packageName = specifier.startsWith('@')
    ? specifier.split('/').slice(0, 2).join('/')
    : specifier.split('/')[0];

  // AD-18 primitive infrastructure and the Lucide catalog are directory-scoped:
  // always reject them outside their owning directory, even though the bare
  // package name might otherwise be permitted at the layer level.
  //
  // These run BEFORE the `allowed === undefined` bail-out below. Behind it,
  // any file under a top-level directory missing from `allowedBareImports`
  // (say `src/shared/`) escaped both rules entirely, so the single sentence
  // AD-18 rests on — that Radix, cva, clsx, tailwind-merge, cmdk, and
  // lucide-react enter the product through exactly two directories — was
  // enforced only for directories that happened to be listed.
  //
  // Matching is on the resolved package name, not the raw specifier, so a
  // deep import (`clsx/lite`, `cmdk/dist/x`) cannot sidestep the directory
  // rule and get reported under a different, misleading code.
  if (isPrimitiveInfrastructurePackage(packageName)) {
    const second = segments(importer)[1] ?? '';
    if (layer !== 'ui' || second !== 'primitives') {
      addFinding(
        'PRIMITIVE_INFRA_BOUNDARY',
        importer,
        `imports ${specifier} outside ${PRIMITIVE_DIR}`,
        line,
      );
      return;
    }
  }
  if (packageName === ICON_PACKAGE) {
    const second = segments(importer)[1] ?? '';
    if (layer !== 'ui' || second !== 'icons') {
      addFinding(
        'ICON_CATALOG_BOUNDARY',
        importer,
        `imports ${specifier} outside ${ICON_DIR}`,
        line,
      );
      return;
    }
  }

  if (allowed === undefined) return;
  if (specifier.startsWith('node:')) {
    addFinding(
      'LAYER_IMPORT_BOUNDARY',
      importer,
      `${layer} imports the Node builtin ${specifier}`,
      line,
    );
    return;
  }

  // @radix-ui/* scoped packages are permitted only inside ui/primitives; the
  // generic allowlist adds the bare scope so any number of radix packages pass.
  const isRadixPackage =
    specifier.startsWith('@radix-ui/') && packageName.startsWith('@radix-ui');
  const permitted = isRadixPackage
    ? allowed.has('@radix-ui') ||
      allowed.has(specifier) ||
      allowed.has(packageName)
    : allowed.has(specifier) || allowed.has(packageName);
  if (!permitted) {
    addFinding(
      'LAYER_IMPORT_BOUNDARY',
      importer,
      `${layer} imports ${specifier}`,
      line,
    );
  }
}

// The chrome.storage.local adapter is a preferences/notices seam ONLY; it must
// never reach IndexedDB schema, migration, or lifecycle authority. Those live
// in the indexeddb/migrations owners, so importing them from chrome_storage is
// an authority boundary violation (AC 7).
const CHROME_STORAGE_ROOT = 'infrastructure/persistence/chrome_storage';
// The entire IndexedDB and migrations ownership directories are schema/lifecycle
// authority; the chrome_storage preference adapter must never import from them.
const CHROME_STORAGE_FORBIDDEN_AUTHORITY = new Set([
  'infrastructure/persistence/indexeddb',
  'infrastructure/persistence/migrations',
]);

function segmentPath(parts, depth) {
  return parts.slice(0, depth).join('/');
}

function inspectLayer(importer, dependency, line) {
  if (!isInsideRoot(dependency)) {
    addFinding(
      'LAYER_ESCAPE_BOUNDARY',
      importer,
      `imports outside the scanned root: ${relative(process.cwd(), dependency)}`,
      line,
    );
    return;
  }
  const importerParts = segments(importer);
  const dependencyParts = segments(dependency);
  const importerLayer = importerParts[0];
  const dependencyLayer = dependencyParts[0];

  if (importerLayer === 'domain' && dependencyLayer !== 'domain') {
    addFinding('DOMAIN_BOUNDARY', importer, `imports ${dependencyLayer}`, line);
  }
  if (
    importerLayer === 'use-cases' &&
    dependencyLayer !== 'domain' &&
    dependencyLayer !== 'protocol' &&
    dependencyLayer !== 'use-cases'
  ) {
    addFinding(
      'USE_CASE_BOUNDARY',
      importer,
      `imports ${dependencyLayer}`,
      line,
    );
  }
  // The protocol core stays browser- and framework-independent: it may only
  // reach other protocol modules, never app/ui/infrastructure/domain.
  if (importerLayer === 'protocol' && dependencyLayer !== 'protocol') {
    addFinding(
      'PROTOCOL_BOUNDARY',
      importer,
      `imports ${dependencyLayer}`,
      line,
    );
  }
  // Protocol subordinates are private; only protocol-layer files may import
  // them, routing external callers through `protocol/contract`. The second
  // segment is stripped of its extension before matching: `dependencyParts`
  // comes from a resolved file path, so a directory-shaped subordinate
  // (`protocol/envelopes/envelope.ts`) has a bare `envelopes` segment already,
  // but a hypothetical flat one (`protocol/envelopes.ts`) would carry the
  // extension on that same segment and silently miss the Set otherwise.
  const dependencySecondSegment = (dependencyParts[1] ?? '').replace(
    /\.[^./]+$/u,
    '',
  );
  if (
    PROTOCOL_SUBORDINATES.has(
      `${dependencyParts[0] ?? ''}/${dependencySecondSegment}`,
    )
  ) {
    if (dependencyParts[0] === undefined) return;
    if (importerLayer !== 'protocol') {
      addFinding(
        'PROTOCOL_INTERNAL_BOUNDARY',
        importer,
        `imports protocol/${dependencySecondSegment || 'unknown'} subordinate`,
        line,
      );
    }
  }
  // Preference adapter authority: chrome_storage must not import IndexedDB
  // schema, database, or migration authority (AC 7, AD-3/AD-11).
  const importerAuthority = segmentPath(importerParts, 3);
  const dependencyAuthority = segmentPath(dependencyParts, 3);
  if (
    importerAuthority === CHROME_STORAGE_ROOT &&
    CHROME_STORAGE_FORBIDDEN_AUTHORITY.has(dependencyAuthority)
  ) {
    addFinding(
      'CHROME_STORAGE_AUTHORITY_BOUNDARY',
      importer,
      `imports ${dependencyAuthority}`,
      line,
    );
  }
  if (
    importerLayer === 'infrastructure' &&
    (dependencyLayer === 'app' || dependencyLayer === 'ui')
  ) {
    addFinding(
      'INFRASTRUCTURE_BOUNDARY',
      importer,
      `imports ${dependencyLayer}`,
      line,
    );
  }
  if (
    importerLayer === 'app' &&
    dependencyLayer === 'app' &&
    importerParts[1] !== dependencyParts[1]
  ) {
    addFinding(
      'SIBLING_SURFACE_BOUNDARY',
      importer,
      `imports app/${dependencyParts[1] ?? 'unknown'}`,
      line,
    );
  }
}

/*
 * The build configs and tsconfig map `@/*` onto `src/*` (and `@/lib/utils`
 * onto the owned `cn` seam) so unmodified shadcn CLI output resolves. The gate
 * has to understand the same mapping: without it, `@/lib/utils` is read as a
 * bare package named `@/lib` and reported as a layer violation, while every
 * `@/`-aliased edge stays out of the dependency graph entirely — silently
 * shrinking the transitive walk that the Viewer-isolation check depends on.
 */
const ALIAS_PREFIX = '@/';
const ALIAS_EXACT = new Map([['@/lib/utils', 'ui/primitives/cn.ts']]);

function isAliasSpecifier(specifier) {
  return specifier.startsWith(ALIAS_PREFIX);
}

function aliasToRootRelative(specifier) {
  const exact = ALIAS_EXACT.get(specifier);
  return exact ?? specifier.slice(ALIAS_PREFIX.length);
}

async function resolveImport(importer, specifier) {
  if (isAliasSpecifier(specifier)) {
    return resolveCandidate(
      resolve(sourceRoot, aliasToRootRelative(specifier)),
    );
  }
  if (!specifier.startsWith('.')) return undefined;
  const candidate = resolve(dirname(importer), specifier);
  return resolveCandidate(candidate);
}

async function resolveCandidate(candidate) {
  for (const suffix of ['', '.ts', '.tsx', '/index.ts', '/index.tsx']) {
    const path = `${candidate}${suffix}`;
    try {
      if ((await stat(path)).isFile()) return path;
    } catch {
      // Candidate does not exist; the compiler reports unresolved imports.
    }
  }
  return undefined;
}

function inspectViewerIsolation(files) {
  const viewerEntries = files.filter((file) => {
    const parts = segments(file);
    return parts[0] === 'app' && parts[1] === 'viewer';
  });
  const visited = new Set();
  const pending = [...viewerEntries];
  while (pending.length > 0) {
    const file = pending.pop();
    if (file === undefined || visited.has(file)) continue;
    visited.add(file);
    const source = stripCommentsAndStrings(contents.get(file) ?? '');
    const parts = segments(file);
    if (/\bchrome\s*\./u.test(source)) {
      addFinding('VIEWER_CHROME_BOUNDARY', file, 'references Chrome API');
    }
    if (parts[0] === 'infrastructure' && parts[1] === 'chrome') {
      addFinding('VIEWER_CHROME_BOUNDARY', file, 'reaches Chrome adapter');
    }
    pending.push(...(graph.get(file) ?? []));
  }
}

const files = await collectFiles(sourceRoot);
for (const file of files) {
  const filename = segments(file).at(-1) ?? '';
  if (!/^[a-z0-9]+(?:_[a-z0-9]+)*\.tsx?$/u.test(filename)) {
    addFinding('FILENAME_STYLE', file, 'must use snake_case.ts(x)');
  }

  const source = await readFile(file, 'utf8');
  contents.set(file, source);
  inspectForbiddenCode(file, source);
  inspectGlobals(file, source);
  inspectCompetingProtocol(file, source);
  const dependencies = [];
  // Scan for specifiers against a comment/string-masked copy rather than the
  // raw source. `stripCommentsAndStrings` preserves offsets and the quote
  // characters while blanking what is between them, so a commented-out import
  // no longer registers as a real one, and a string literal that merely
  // contains the word `from` can no longer masquerade as an import. Module
  // declarations are left intact here because their quotes are what this
  // pattern keys on; the specifier text itself is read back out of `source` at
  // the same offsets. `require(...)` is included so a CommonJS import cannot
  // bypass the directory-scoped rules.
  const masked = stripCommentsAndStrings(source, {
    blankModuleDeclarations: false,
  });
  const importPattern =
    /(?:from\s+|import\s*(?:\(\s*)?|require\s*\(\s*)(['"`])([^'"`]*)\1/gu;
  for (const match of masked.matchAll(importPattern)) {
    const quote = match[1] ?? "'";
    const openIndex = (match.index ?? 0) + match[0].indexOf(quote);
    const closeIndex = source.indexOf(quote, openIndex + 1);
    const specifier =
      closeIndex === -1 ? '' : source.slice(openIndex + 1, closeIndex);
    if (specifier === '') continue;
    const line = lineOf(source, match.index);
    if (/^https?:\/\//u.test(specifier)) {
      addFinding('REMOTE_IMPORT', file, specifier, line);
      continue;
    }
    // An aliased specifier is an internal path, not a package, so it is
    // resolved and layer-checked like a relative import.
    if (!specifier.startsWith('.') && !isAliasSpecifier(specifier)) {
      inspectBareImport(file, specifier, line);
      continue;
    }
    const dependency = await resolveImport(file, specifier);
    if (dependency !== undefined) {
      if (isInsideRoot(dependency)) dependencies.push(dependency);
      inspectLayer(file, dependency, line);
    }
  }
  graph.set(file, dependencies);
}

inspectViewerIsolation(files);

if (findings.length > 0) {
  process.stderr.write(`${findings.sort().join('\n')}\n`);
  process.exitCode = 1;
}
