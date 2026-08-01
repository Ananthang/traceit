import {readdir, readFile, realpath} from 'node:fs/promises';
import {resolve} from 'node:path';

function normalizeLicense(packageJson) {
  if (typeof packageJson.license === 'string') return packageJson.license;
  if (
    typeof packageJson.license === 'object' &&
    packageJson.license !== null &&
    typeof packageJson.license.type === 'string'
  ) {
    return packageJson.license.type;
  }
  // Legacy npm form: {"licenses": [{"type": "MIT"}, …]}.
  if (Array.isArray(packageJson.licenses)) {
    const types = packageJson.licenses
      .map((entry) =>
        typeof entry === 'string' ? entry : (entry?.type ?? undefined),
      )
      .filter((entry) => typeof entry === 'string');
    if (types.length === 1) return types[0];
    if (types.length > 1) return `(${types.join(' OR ')})`;
  }
  return 'UNLICENSED';
}

/**
 * Split an SPDX expression into its atomic license identifiers.
 * `(MIT OR Apache-2.0)` and `Apache-2.0 WITH LLVM-exception` both reduce to
 * the set of identifiers an allowlist can reason about.
 */
export function spdxIdentifiers(expression) {
  return expression
    .replaceAll(/[()]/gu, ' ')
    .split(/\s+(?:OR|AND|WITH)\s+/iu)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

/**
 * An expression is permitted when at least one alternative is allowlisted for
 * a disjunction, and every term is allowlisted otherwise. `WITH` exceptions
 * are permitted when their base license is.
 */
export function isLicenseAllowed(expression, allowed) {
  if (allowed.has(expression)) return true;
  const identifiers = spdxIdentifiers(expression);
  if (identifiers.length === 0) return false;
  if (/\bOR\b/iu.test(expression)) {
    return identifiers.some((identifier) => allowed.has(identifier));
  }
  if (/\bWITH\b/iu.test(expression)) {
    return allowed.has(identifiers[0]);
  }
  return identifiers.every((identifier) => allowed.has(identifier));
}

export async function loadLicenseAllowlist() {
  const allowlist = JSON.parse(
    await readFile('tools/verification/license_allowlist.json', 'utf8'),
  );
  return {
    allowed: new Set(allowlist.allowed_spdx_expressions),
    exceptions: new Map(
      Object.entries(allowlist.package_exceptions ?? {}).map(
        ([identifier, entry]) => [identifier, entry],
      ),
    ),
  };
}

/**
 * Collect installed packages. `scope` selects which dependency closure is
 * walked: 'all' for the full install, 'production' for what actually ships
 * inside the distributables.
 */
export async function collectInstalledPackages({scope = 'all'} = {}) {
  const packages = new Map();
  const visited = new Set();

  async function readPackageJson(packageDirectory) {
    try {
      return JSON.parse(
        await readFile(resolve(packageDirectory, 'package.json'), 'utf8'),
      );
    } catch (error) {
      if (error.code === 'ENOENT') return undefined;
      throw error;
    }
  }

  async function visitPackage(packageDirectory, depth) {
    const canonical = await realpath(packageDirectory);
    if (visited.has(canonical)) return;
    visited.add(canonical);
    const packageJson = await readPackageJson(packageDirectory);
    if (packageJson === undefined) return;
    if (
      typeof packageJson.name !== 'string' ||
      typeof packageJson.version !== 'string'
    ) {
      throw new Error(`LICENSE_PACKAGE_INVALID:${packageDirectory}`);
    }
    const identifier = `${packageJson.name}@${packageJson.version}`;
    const license = normalizeLicense(packageJson);
    const existing = packages.get(identifier);
    if (existing !== undefined && existing.license !== license) {
      throw new Error(
        `LICENSE_AMBIGUOUS:${identifier}:${existing.license}|${license}`,
      );
    }
    packages.set(identifier, {identifier, license});
    await visitNodeModules(
      resolve(packageDirectory, 'node_modules'),
      depth + 1,
      packageJson,
    );
  }

  async function visitNodeModules(nodeModulesDirectory, depth, parentJson) {
    let entries;
    try {
      entries = await readdir(nodeModulesDirectory, {withFileTypes: true});
    } catch (error) {
      // Only a missing nested node_modules is expected. Anything else — and
      // any ENOENT deeper in the tree — must surface rather than silently
      // truncating the license inventory.
      if (error.code === 'ENOENT') return;
      throw error;
    }
    const wanted =
      scope === 'production' && depth === 0
        ? new Set(Object.keys(parentJson?.dependencies ?? {}))
        : undefined;
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
      const entryPath = resolve(nodeModulesDirectory, entry.name);
      if (entry.name.startsWith('@')) {
        const scopedEntries = await readdir(entryPath, {withFileTypes: true});
        for (const scopedEntry of scopedEntries) {
          if (!scopedEntry.isDirectory()) continue;
          const scopedName = `${entry.name}/${scopedEntry.name}`;
          if (wanted !== undefined && !wanted.has(scopedName)) continue;
          await visitPackage(resolve(entryPath, scopedEntry.name), depth);
        }
      } else {
        if (wanted !== undefined && !wanted.has(entry.name)) continue;
        await visitPackage(entryPath, depth);
      }
    }
  }

  const rootJson = JSON.parse(await readFile('package.json', 'utf8'));
  await visitNodeModules(resolve('node_modules'), 0, rootJson);
  return [...packages.values()].sort((left, right) =>
    left.identifier.localeCompare(right.identifier),
  );
}

export async function validateInstalledLicenses(packages) {
  const {allowed, exceptions} = await loadLicenseAllowlist();
  const rejected = packages.filter(
    ({identifier, license}) =>
      !exceptions.has(identifier) && !isLicenseAllowed(license, allowed),
  );
  if (rejected.length > 0) {
    throw new Error(
      `LICENSE_NOT_ALLOWLISTED:${rejected
        .map(({identifier, license}) => `${identifier}:${license}`)
        .join(',')}`,
    );
  }
}
