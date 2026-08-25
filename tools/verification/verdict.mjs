import {createHash} from 'node:crypto';
import {readdir, readFile} from 'node:fs/promises';
import {extname, relative, resolve} from 'node:path';

import {blockingGates, requiredEvidenceOutputs} from './manifest.ts';

// Generated or environment-local entries that must never influence the
// checkout binding. Without this, a stray .DS_Store fails an unmodified tree.
const ignoredNames = new Set([
  '.DS_Store',
  'Thumbs.db',
  '.gitkeep',
  'desktop.ini',
]);
const ignoredExtensions = new Set(['.swp', '.swo', '.orig', '.rej']);

export const repositoryRoot = resolve(import.meta.dirname, '..', '..');

/**
 * Every verification path is repository-relative. Pinning the working
 * directory makes the tools produce the same digests and the same errors no
 * matter where they are invoked from.
 */
export function useRepositoryRoot() {
  if (process.cwd() !== repositoryRoot) process.chdir(repositoryRoot);
}

export function hashBytes(value) {
  return createHash('sha256').update(value).digest('hex');
}

export async function hashFile(path) {
  return hashBytes(await readFile(path));
}

/** Load every evidence object named by a verdict with its current file hash. */
export async function loadEvidenceByPath(verdict) {
  const map = new Map();
  for (const path of Object.keys(verdict.evidence_hashes)) {
    let actualHash;
    try {
      actualHash = await hashFile(path);
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new Error(`VERDICT_EVIDENCE_STALE:${path}: file is missing`);
      }
      throw error;
    }
    let evidence;
    try {
      evidence = JSON.parse(await readFile(path, 'utf8'));
    } catch {
      throw new Error(`VERDICT_EVIDENCE_CORRUPT:${path}`);
    }
    map.set(path, {
      hash: actualHash,
      runId: evidence.run_id,
      status: evidence.status,
    });
  }
  return map;
}

/**
 * Digest a file set independently of the working directory. Paths are
 * normalized to repository-relative form *before* sorting so the ordering
 * contract is explicit rather than incidental.
 */
export async function digestFiles(paths) {
  const normalized = [...paths]
    .map((path) => relative(repositoryRoot, resolve(repositoryRoot, path)))
    .sort();
  const digest = createHash('sha256');
  for (const path of normalized) {
    digest.update(path);
    digest.update('\0');
    digest.update(await readFile(resolve(repositoryRoot, path)));
    digest.update('\0');
  }
  return digest.digest('hex');
}

function isIgnored(name) {
  return ignoredNames.has(name) || ignoredExtensions.has(extname(name));
}

async function collectAllFiles(directory) {
  let entries;
  try {
    entries = await readdir(directory, {withFileTypes: true});
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const files = await Promise.all(
    entries.map(async (entry) => {
      if (isIgnored(entry.name)) return [];
      const path = resolve(directory, entry.name);
      return entry.isDirectory() ? collectAllFiles(path) : [path];
    }),
  );
  return files.flat();
}

// Generated run artifacts under `release/` that must never bind into the
// checkout digest: they are produced BY a verification run, so hashing them
// into that same run's source-tree digest would be circular, and they are
// gitignored (never a committed input) besides.
const releaseGeneratedNames = new Set(['evidence', 'package_inventory.json']);
const releaseGeneratedPattern = /^verification_verdict\.json(?:\..*\.tmp)?$/u;

/**
 * Every committed file directly under `release/` (schemas, capability
 * results) is a checkout binding input by construction — walking the
 * directory means a newly added schema is picked up automatically instead of
 * requiring a hand-maintained list here to keep up.
 */
async function collectReleaseCheckoutFiles() {
  const entries = await readdir('release', {withFileTypes: true});
  const files = [];
  for (const entry of entries) {
    if (releaseGeneratedNames.has(entry.name)) continue;
    if (releaseGeneratedPattern.test(entry.name)) continue;
    if (entry.isDirectory()) continue;
    files.push(`release/${entry.name}`);
  }
  return files;
}

export async function collectCheckoutBindingFiles() {
  const directoryFiles = await Promise.all(
    ['assets', 'ci', 'public', 'src', 'tests', 'tools'].map((directory) =>
      collectAllFiles(directory),
    ),
  );
  return [
    ...directoryFiles.flat(),
    ...(await collectReleaseCheckoutFiles()),
    'LICENSE',
    'THIRD_PARTY_NOTICES',
    'eslint.config.mjs',
    'playwright.config.ts',
    'vite.extension.config.ts',
    'vite.viewer.config.ts',
    'vitest.config.ts',
  ];
}

export async function collectSourceFiles(directory = 'src') {
  const entries = await readdir(directory, {withFileTypes: true});
  const files = await Promise.all(
    entries.map(async (entry) => {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) return collectSourceFiles(path);
      return ['.ts', '.tsx'].includes(extname(entry.name)) ? [path] : [];
    }),
  );
  return files.flat();
}

const isoTimestamp =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/u;

/**
 * Minimal JSON Schema evaluator covering the constructs the verdict and
 * compatibility schemas use. The schema files are the single definition of
 * shape; nothing here restates them. Any check added here MUST be expressible
 * in JSON Schema (AC 13) — no transforms or custom value checks.
 */
function checkSchema(value, schema, path, errors) {
  if (schema.const !== undefined && value !== schema.const) {
    errors.push(`${path}: expected ${JSON.stringify(schema.const)}`);
    return;
  }
  if (schema.enum !== undefined && !schema.enum.includes(value)) {
    errors.push(`${path}: expected one of ${JSON.stringify(schema.enum)}`);
    return;
  }
  if (schema.type === 'object') {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      errors.push(`${path}: expected object`);
      return;
    }
    for (const key of schema.required ?? []) {
      if (!(key in value)) errors.push(`${path}.${key}: missing`);
    }
    if (
      schema.minProperties !== undefined &&
      Object.keys(value).length < schema.minProperties
    ) {
      errors.push(`${path}: fewer than ${schema.minProperties} properties`);
    }
    for (const [key, entry] of Object.entries(value)) {
      const propertySchema = schema.properties?.[key];
      if (propertySchema !== undefined) {
        checkSchema(entry, propertySchema, `${path}.${key}`, errors);
        continue;
      }
      if (schema.additionalProperties === false) {
        errors.push(`${path}.${key}: not permitted`);
      } else if (typeof schema.additionalProperties === 'object') {
        checkSchema(
          entry,
          schema.additionalProperties,
          `${path}.${key}`,
          errors,
        );
      }
    }
    return;
  }
  if (schema.type === 'array') {
    if (!Array.isArray(value)) {
      errors.push(`${path}: expected array`);
      return;
    }
    if (schema.minItems !== undefined && value.length < schema.minItems) {
      errors.push(`${path}: fewer than ${schema.minItems} items`);
    }
    if (schema.uniqueItems === true && new Set(value).size !== value.length) {
      errors.push(`${path}: items must be unique`);
    }
    value.forEach((entry, index) => {
      if (schema.items !== undefined) {
        checkSchema(entry, schema.items, `${path}[${index}]`, errors);
      }
    });
    return;
  }
  if (schema.type === 'string') {
    if (typeof value !== 'string') {
      errors.push(`${path}: expected string`);
      return;
    }
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push(`${path}: shorter than ${schema.minLength}`);
    }
    if (schema.format === 'date-time' && !isoTimestamp.test(value)) {
      errors.push(`${path}: not an ISO date-time`);
    }
    if (
      schema.pattern !== undefined &&
      !new RegExp(schema.pattern, 'u').test(value)
    ) {
      errors.push(`${path}: does not match pattern ${schema.pattern}`);
    }
    return;
  }
  if (schema.type === 'integer') {
    if (!Number.isInteger(value)) {
      errors.push(`${path}: expected integer`);
      return;
    }
    if (schema.minimum !== undefined && value < schema.minimum) {
      errors.push(`${path}: less than ${schema.minimum}`);
    }
    if (schema.maximum !== undefined && value > schema.maximum) {
      errors.push(`${path}: greater than ${schema.maximum}`);
    }
    return;
  }
  if (schema.type === 'boolean' && typeof value !== 'boolean') {
    errors.push(`${path}: expected boolean`);
  }
}

/**
 * Evaluate a value against a JSON Schema and return the list of human-readable
 * errors (empty when valid). Shared by the verdict and compatibility-manifest
 * validators so shape authority stays in the schema files, not in custom code.
 */
export function evaluateJsonSchema(value, schema) {
  const errors = [];
  checkSchema(value, schema, 'root', errors);
  return errors;
}

export async function loadVerdictSchema() {
  return JSON.parse(
    await readFile('release/verification_verdict.schema.json', 'utf8'),
  );
}

/**
 * Validate against the committed JSON Schema, then enforce the completeness
 * rules the schema cannot express: every blocking gate present and passed,
 * every required evidence output recorded, and merge explicitly authorized.
 */
export async function validateVerdictShape(value) {
  const schema = await loadVerdictSchema();
  const errors = evaluateJsonSchema(value, schema);
  if (errors.length > 0) {
    throw new Error(`VERDICT_SCHEMA_INVALID:${errors.join('; ')}`);
  }

  const manifestGateIds = new Set(blockingGates.map(({id}) => id));
  const gateIds = value.gates.map((gate) => gate.id);
  if (new Set(gateIds).size !== gateIds.length) {
    const seen = new Set();
    const dupes = gateIds.filter((id) => seen.has(id) || !seen.add(id));
    throw new Error(`VERDICT_DUPLICATE_GATE:${dupes.join(',')}`);
  }
  const extraGates = gateIds.filter((id) => !manifestGateIds.has(id));
  if (extraGates.length > 0) {
    throw new Error(`VERDICT_UNKNOWN_GATE:${extraGates.join(',')}`);
  }
  const passedGates = new Set(
    value.gates.filter((gate) => gate.status === 'passed').map(({id}) => id),
  );
  const missingGates = [...manifestGateIds].filter(
    (id) => !passedGates.has(id),
  );
  if (missingGates.length > 0) {
    throw new Error(`VERDICT_PARTIAL:gates:${missingGates.join(',')}`);
  }

  const requiredEvidenceSet = new Set(requiredEvidenceOutputs);
  const recordedEvidence = new Set(Object.keys(value.evidence_hashes));
  const extraEvidence = [...recordedEvidence].filter(
    (path) => !requiredEvidenceSet.has(path),
  );
  if (extraEvidence.length > 0) {
    throw new Error(`VERDICT_UNKNOWN_EVIDENCE:${extraEvidence.join(',')}`);
  }
  const missingEvidence = requiredEvidenceOutputs.filter(
    (path) => !recordedEvidence.has(path),
  );
  if (missingEvidence.length > 0) {
    throw new Error(`VERDICT_PARTIAL:evidence:${missingEvidence.join(',')}`);
  }

  if (value.merge_authorized !== true) {
    throw new Error('VERDICT_MERGE_NOT_AUTHORIZED');
  }
  return true;
}

/**
 * Assert every current-checkout binding recorded in the verdict matches the
 * live checkout/manifest/lockfile/toolchain. Keeping this pure decision beside
 * the verdict validator lets tests exercise stale-binding refusal without
 * executing the command-line verifier.
 */
export function assertVerdictBindingsCurrent(verdict, expectedBindings) {
  for (const [key, expected] of Object.entries(expectedBindings)) {
    if (verdict[key] !== expected) {
      throw new Error(`VERDICT_STALE:${key}`);
    }
  }
}

/**
 * Assert every recorded evidence object belongs to this verdict's run, still
 * reports a pass, and matches the hash captured by the verdict.
 */
export function assertEvidenceCurrent(verdict, evidenceByPath) {
  for (const [path, expectedHash] of Object.entries(verdict.evidence_hashes)) {
    const entry = evidenceByPath.get(path);
    if (entry === undefined) {
      throw new Error(`VERDICT_EVIDENCE_STALE:${path}: file is missing`);
    }
    if (entry.hash !== expectedHash) {
      throw new Error(`VERDICT_EVIDENCE_STALE:${path}`);
    }
    if (entry.runId !== verdict.run_id) {
      throw new Error(`VERDICT_EVIDENCE_RUN_MISMATCH:${path}`);
    }
    if (entry.status !== 'passed') {
      throw new Error(`VERDICT_EVIDENCE_PARTIAL:${path}`);
    }
  }
}

export function isCurrentRun(verdict, expectedRunId) {
  return verdict.run_id === expectedRunId;
}
