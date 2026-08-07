import {readFile} from 'node:fs/promises';

import {evaluateJsonSchema} from './verdict.mjs';

const schemaPath = 'release/compatibility_manifest.schema.json';

export async function loadCompatibilityManifestSchema() {
  return JSON.parse(await readFile(schemaPath, 'utf8'));
}

/**
 * Validate a compatibility manifest against the committed JSON Schema. Shape
 * authority lives in `release/compatibility_manifest.schema.json`; this performs
 * ONLY JSON-Schema evaluation — no transforms and no custom value checks that
 * the schema cannot represent faithfully (AC 13).
 */
export async function validateCompatibilityManifest(value) {
  const schema = await loadCompatibilityManifestSchema();
  const errors = evaluateJsonSchema(value, schema);
  if (errors.length > 0) {
    throw new Error(`COMPATIBILITY_MANIFEST_INVALID:${errors.join('; ')}`);
  }
  return true;
}
