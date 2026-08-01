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

export async function collectCheckoutBindingFiles() {
  const directoryFiles = await Promise.all(
    ['assets', 'ci', 'public', 'src', 'tests', 'tools'].map((directory) =>
      collectAllFiles(directory),
    ),
  );
  return [
    ...directoryFiles.flat(),
    'LICENSE',
    'THIRD_PARTY_NOTICES',
    'eslint.config.mjs',
    'playwright.config.ts',
    'release/phase_0_capability_result.json',
    'release/verification_verdict.schema.json',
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
 * Minimal JSON Schema evaluator covering the constructs the verdict schema
 * actually uses. The schema file is the single definition of verdict shape;
 * nothing here restates it.
 */
function checkSchema(value, schema, path, errors) {
  if (schema.const !== undefined && value !== schema.const) {
    errors.push(`${path}: expected ${JSON.stringify(schema.const)}`);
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
    return;
  }
  if (schema.type === 'boolean' && typeof value !== 'boolean') {
    errors.push(`${path}: expected boolean`);
  }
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
  const errors = [];
  checkSchema(value, schema, 'verdict', errors);
  if (errors.length > 0) {
    throw new Error(`VERDICT_SCHEMA_INVALID:${errors.join('; ')}`);
  }

  const passedGates = new Set(
    value.gates.filter((gate) => gate.status === 'passed').map(({id}) => id),
  );
  const missingGates = blockingGates
    .map(({id}) => id)
    .filter((id) => !passedGates.has(id));
  if (missingGates.length > 0) {
    throw new Error(`VERDICT_PARTIAL:gates:${missingGates.join(',')}`);
  }

  const recordedEvidence = new Set(Object.keys(value.evidence_hashes));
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

export function isCurrentRun(verdict, expectedRunId) {
  return verdict.run_id === expectedRunId;
}
