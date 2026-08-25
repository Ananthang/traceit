import {spawnSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';

import {
  assertEvidenceCurrent,
  assertVerdictBindingsCurrent,
  collectCheckoutBindingFiles,
  digestFiles,
  hashFile,
  loadEvidenceByPath,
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
let verdict;
try {
  verdict = JSON.parse(verdictSource);
} catch {
  throw new Error('VERDICT_FILE_NOT_JSON: release/verification_verdict.json');
}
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
assertVerdictBindingsCurrent(verdict, expectedBindings);
const evidenceByPath = await loadEvidenceByPath(verdict);
assertEvidenceCurrent(verdict, evidenceByPath);
process.stdout.write(
  `Verdict ${verdict.run_id} matches the current checkout.\n`,
);
