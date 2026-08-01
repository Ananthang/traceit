import {spawnSync} from 'node:child_process';

// Run through the pinned Node binary rather than whatever `corepack` PATH
// resolution finds, matching every other runner in tools/.
for (const script of [
  'tools/verification/run_release.mjs',
  'tools/verification/validate_current_verdict.mjs',
]) {
  const result = spawnSync(process.execPath, [script], {stdio: 'inherit'});
  if (result.error !== undefined) {
    process.stderr.write(
      `CI_STEP_UNAVAILABLE:${script}:${result.error.message}\n`,
    );
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}
