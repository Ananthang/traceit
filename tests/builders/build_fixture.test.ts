import {readFile} from 'node:fs/promises';
import {describe, expect, test} from 'vitest';

import {PROJECTION_CONTRACT_OWNER} from '../../src/use-cases/projections/contract';
import {UI_CAPABILITY_CONTRACT_OWNER} from '../../src/ui/capabilities/contract';

describe('AC-4 fixture and build helper layer', () => {
  test('parses the source manifest as deterministic fixture input', async () => {
    const manifest: unknown = JSON.parse(
      await readFile('public/manifest.json', 'utf8'),
    );
    expect(manifest).toMatchObject({manifest_version: 3, version: '0.0.0'});
    expect(PROJECTION_CONTRACT_OWNER).toBe('reserved-for-story-1.2');
    expect(UI_CAPABILITY_CONTRACT_OWNER).toBe('reserved-for-story-1.2');
  });
});
