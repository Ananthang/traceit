import {spawnSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';

import {
  collectCheckoutBindingFiles,
  digestFiles,
  hashFile,
  useRepositoryRoot,
  validateVerdictShape,
} from './verdict.mjs';

useRepositoryRoot();

const verdictPath = 'release/verification_verdict.json';

let verdictSource;
try {
  verdictSource = await readFile(verdictPath, 'utf8');
} catch (error) {
  if (error.code === 'ENOENT') {
    throw new Error(
      'VERDICT_ABSENT: no verdict produced; run `yarn verify:release` first',
    );
  }
  throw error;
}
const verdict = JSON.parse(verdictSource);
await validateVerdictShape(verdict);

const gitResult = spawnSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'});
if (gitResult.status !== 0) throw new Error('SOURCE_COMMIT_UNAVAILABLE');
const expectedBindings = {
  source_commit: gitResult.stdout.trim(),
  source_tree_digest: await digestFiles(await collectCheckoutBindingFiles()),
  manifest_digest: await hashFile('tools/verification/manifest.ts'),
  lockfile_digest: await hashFile('yarn.lock'),
  toolchain_digest: await digestFiles([
    '.node-version',
    '.nvmrc',
    '.yarnrc.yml',
    'package.json',
    'tsconfig.json',
  ]),
};
for (const [key, expected] of Object.entries(expectedBindings)) {
  if (verdict[key] !== expected) throw new Error(`VERDICT_STALE:${key}`);
}
for (const [path, expectedHash] of Object.entries(verdict.evidence_hashes)) {
  let actualHash;
  try {
    actualHash = await hashFile(path);
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`VERDICT_EVIDENCE_STALE:${path}: file is missing`);
    }
    throw error;
  }
  if (actualHash !== expectedHash) {
    throw new Error(`VERDICT_EVIDENCE_STALE:${path}`);
  }
  const evidence = JSON.parse(await readFile(path, 'utf8'));
  if (evidence.run_id !== verdict.run_id || evidence.status !== 'passed') {
    throw new Error(`VERDICT_EVIDENCE_PARTIAL:${path}`);
  }
}
process.stdout.write(
  `Verdict ${verdict.run_id} matches the current checkout.\n`,
);
