import {readdir, readFile, stat} from 'node:fs/promises';
import {relative, resolve, sep} from 'node:path';

import {
  permittedNonProductionExclusions,
  permittedNonSourceCheckoutAssets,
  productionSourceGlobs,
} from './manifest.ts';
import {repositoryRoot} from './verdict.mjs';

/**
 * Convert a glob pattern (supporting double-star, single-star, and question
 * marks) into an anchored regular expression. A double-star segment matches
 * zero or more path segments, so a `src` double-star pattern also matches a
 * file directly under `src`.
 */
function globToRegex(glob) {
  let pattern = '';
  for (let index = 0; index < glob.length; index += 1) {
    const character = glob[index];
    if (character === '*' && glob[index + 1] === '*') {
      if (glob[index + 2] === '/') {
        pattern += '(?:[^/]+/)*';
        index += 2;
      } else {
        pattern += '.*';
        index += 1;
      }
      continue;
    }
    if (character === '*') {
      pattern += '[^/]*';
      continue;
    }
    if (character === '?') {
      pattern += '[^/]';
      continue;
    }
    pattern += /[.+^${}()|[\]\\]/u.test(character)
      ? `\\${character}`
      : character;
  }
  return new RegExp(`^${pattern}$`, 'u');
}

async function collectFiles(directory) {
  let entries;
  try {
    entries = await readdir(directory, {withFileTypes: true});
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = resolve(directory, entry.name);
      if (entry.name === 'node_modules' || entry.name === 'dist') return [];
      // A symlinked directory reports `isDirectory() === false` from the
      // dirent itself; following the link via `stat` (rather than `lstat`)
      // is the only way to recurse into it instead of silently dropping its
      // contents from accounting.
      const isDirectory = entry.isSymbolicLink()
        ? (await stat(path).catch(() => undefined))?.isDirectory() === true
        : entry.isDirectory();
      return isDirectory ? collectFiles(path) : [path];
    }),
  );
  return nested.flat();
}

function normalizeRepo(path) {
  let rel = relative(repositoryRoot, path);
  if (sep !== '/') rel = rel.split(sep).join('/');
  return rel;
}

/**
 * Pure source-accounting decision. The manifest production set, the covered
 * (LCOV/summary) set, the checkout source set, and the declared exclusions are
 * compared as exact unique sets. Returns the list of errors (empty on success).
 */
export function accountSources({
  productionEntries,
  coveredEntries,
  checkoutEntries,
  exclusions,
  permittedExclusions,
  nonSourceCheckoutAssets = [],
}) {
  const errors = [];
  const duplicateEntries = (entries) => {
    const seen = new Set();
    const duplicates = new Set();
    for (const entry of entries) {
      if (seen.has(entry)) duplicates.add(entry);
      seen.add(entry);
    }
    return [...duplicates];
  };
  for (const [kind, entries] of [
    ['PRODUCTION', productionEntries],
    ['COVERED', coveredEntries],
    ['CHECKOUT', checkoutEntries],
  ]) {
    for (const duplicate of duplicateEntries(entries)) {
      errors.push(`DUPLICATE_${kind}_SOURCE:${duplicate}`);
    }
  }
  const productionSet = new Set(productionEntries);
  const coveredSet = new Set(coveredEntries);
  const checkoutSet = new Set(checkoutEntries);

  // The manifest-declared production set must exactly cover the checkout source
  // set: every checkout source file must be declared, and no declared source
  // may point outside the checkout (unrecognized). A checkout file matching a
  // declared non-source asset pattern (an HTML entry point, generated CSS, a
  // directory-scaffold README) is accounted for without being a production
  // source that owes TypeScript coverage.
  const nonSourceAssetRegexes = nonSourceCheckoutAssets.map((g) =>
    globToRegex(g),
  );
  for (const file of checkoutSet) {
    if (productionSet.has(file)) continue;
    if (nonSourceAssetRegexes.some((re) => re.test(file))) continue;
    errors.push(`MISSING_PRODUCTION_SOURCE:${file}`);
  }
  for (const file of productionSet) {
    if (!checkoutSet.has(file)) {
      errors.push(`UNRECOGNIZED_PRODUCTION_SOURCE:${file}`);
    }
  }

  // Every production source must be covered; no covered file may be outside the
  // production set unless a permitted exclusion explains it.
  const exclusionRegexes = exclusions.map((e) => globToRegex(e));
  for (const file of productionSet) {
    if (!coveredSet.has(file)) {
      errors.push(`UNCOVERED_PRODUCTION_SOURCE:${file}`);
    }
  }
  for (const file of coveredSet) {
    if (productionSet.has(file)) continue;
    const excluded = exclusionRegexes.some((re) => re.test(file));
    if (!excluded) {
      errors.push(`EXTRA_COVERED_SOURCE:${file}`);
    }
  }

  // Every exclusion must be a recognized, permitted policy from the manifest.
  for (const exclusion of exclusions) {
    if (!permittedExclusions.includes(exclusion)) {
      errors.push(`POLICYLESS_EXCLUSION:${exclusion}`);
    }
  }

  return {ok: errors.length === 0, errors};
}

// Every file under `src/`, regardless of extension — NOT pre-filtered to
// `.ts`/`.tsx`. Filtering here to the same extensions `productionSourceGlobs`
// declares would make the checkout/production comparison below tautological
// (the two sets could never disagree) and would leave any non-TypeScript file
// checked into `src/` (an `.html` entry point, a stray `.d.ts`, a future
// asset type) completely invisible to accounting.
async function collectCheckoutSet() {
  const files = await collectFiles(resolve(repositoryRoot, 'src'));
  return files.map(normalizeRepo);
}

// `.d.ts` files match `src/**/*.ts` but declare no executable statements or
// branches; counting one as a production source could never satisfy a 100%
// coverage threshold, so it is excluded from the covered/production set here
// (and instead must be claimed by `permittedNonSourceCheckoutAssets`, or it
// surfaces as `MISSING_PRODUCTION_SOURCE`).
function isDeclarationFile(path) {
  return path.endsWith('.d.ts');
}

async function collectProductionSet(globs) {
  const regexes = globs.map((g) => globToRegex(g));
  const files = await collectFiles(resolve(repositoryRoot, 'src'));
  const checkoutFiles = files.map(normalizeRepo);
  return regexes.flatMap((regex) =>
    checkoutFiles.filter(
      (path) => regex.test(path) && !isDeclarationFile(path),
    ),
  );
}

/**
 * "Covered" means every line LCOV attributes to the file was actually
 * exercised (`DA:` hit count > 0), not merely that the file has an `SF:`
 * record — a file vitest instruments but never runs still emits `SF:` with
 * every `DA:` hit count at 0, which previously counted as fully covered.
 */
async function collectCoveredSet() {
  let raw;
  try {
    raw = await readFile(resolve(repositoryRoot, 'coverage/lcov.info'), 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error('SOURCE_ACCOUNTING_NO_COVERAGE: run the unit gate first');
    }
    throw error;
  }
  const covered = [];
  let currentFile;
  let sawUnhitLine = false;
  const flush = () => {
    if (currentFile !== undefined && !sawUnhitLine) covered.push(currentFile);
  };
  for (const line of raw.split(/\r?\n/u)) {
    if (line.startsWith('SF:')) {
      flush();
      currentFile = normalizeRepo(line.slice(3));
      sawUnhitLine = false;
      continue;
    }
    if (line.startsWith('DA:')) {
      const hits = Number(line.slice(3).split(',')[1]);
      if (!Number.isFinite(hits) || hits <= 0) sawUnhitLine = true;
      continue;
    }
    if (line === 'end_of_record') {
      flush();
      currentFile = undefined;
    }
  }
  return covered;
}

/**
 * Orchestrate source accounting against the real checkout, manifest, and the
 * `coverage/lcov.info` report the `unit` gate produces immediately before this
 * gate runs (see the `source-accounting` entry in `blockingGates`). Throws on
 * any mismatch so the release verifier rejects the run (AC 10).
 */
export async function runSourceAccounting() {
  const productionEntries = await collectProductionSet([
    ...productionSourceGlobs,
  ]);
  const checkoutEntries = await collectCheckoutSet();
  const coveredEntries = await collectCoveredSet();
  const result = accountSources({
    productionEntries,
    coveredEntries,
    checkoutEntries,
    exclusions: [...permittedNonProductionExclusions],
    permittedExclusions: [...permittedNonProductionExclusions],
    nonSourceCheckoutAssets: [...permittedNonSourceCheckoutAssets],
  });
  if (!result.ok) {
    throw new Error(`SOURCE_ACCOUNTING_FAILED:${result.errors.join('; ')}`);
  }
  return true;
}
