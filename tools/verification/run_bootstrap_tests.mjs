import {spawnSync} from 'node:child_process';
import {readdirSync} from 'node:fs';

let entries;
try {
  entries = readdirSync('tests/bootstrap');
} catch (error) {
  if (error.code === 'ENOENT') {
    process.stderr.write(
      'BOOTSTRAP_TESTS_MISSING: tests/bootstrap is absent\n',
    );
    process.exit(1);
  }
  throw error;
}

const tests = entries
  .filter((name) => name.endsWith('.test.mjs'))
  .sort()
  .map((name) => `tests/bootstrap/${name}`);

// `node --test` with no positional arguments falls back to discovering the
// whole working directory, which would let this gate report success without
// running a single intended contract.
if (tests.length === 0) {
  process.stderr.write(
    'BOOTSTRAP_TESTS_EMPTY: no *.test.mjs found in tests/bootstrap\n',
  );
  process.exit(1);
}

const result = spawnSync(process.execPath, ['--test', ...tests], {
  stdio: 'inherit',
});
if (result.error !== undefined) {
  process.stderr.write(
    `BOOTSTRAP_TESTS_UNAVAILABLE: ${result.error.message}\n`,
  );
  process.exit(1);
}
if (result.status !== 0) process.exit(result.status ?? 1);
