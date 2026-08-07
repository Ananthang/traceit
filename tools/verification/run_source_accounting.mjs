import {hashFile, useRepositoryRoot} from './verdict.mjs';
import {runSourceAccounting} from './source_accounting.mjs';

useRepositoryRoot();
await runSourceAccounting();
// Printing the lcov digest binds this gate's evidence (which hashes stdout)
// to the exact coverage report it accounted for, without a special case in
// the generic gate-evidence writer in run_release.mjs.
const lcovDigest = await hashFile('coverage/lcov.info');
process.stdout.write(
  `Source accounting passed. coverage/lcov.info=${lcovDigest}\n`,
);
