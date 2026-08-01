import {spawnSync} from 'node:child_process';

const commands = [
  ['node_modules/eslint/bin/eslint.js', '.', '--max-warnings=0'],
  ['tools/verification/boundaries.mjs', '--root', 'src'],
];

for (const command of commands) {
  const result = spawnSync(process.execPath, command, {stdio: 'inherit'});
  if (result.status !== 0) process.exit(result.status ?? 1);
}
