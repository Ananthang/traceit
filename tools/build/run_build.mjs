import {spawnSync} from 'node:child_process';

const viteCli = 'node_modules/vite/bin/vite.js';
const configs = ['vite.extension.config.ts', 'vite.viewer.config.ts'];

for (const config of configs) {
  const result = spawnSync(
    process.execPath,
    [viteCli, 'build', '--config', config],
    {stdio: 'inherit'},
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

const legalResult = spawnSync(
  process.execPath,
  ['tools/build/copy_legal_assets.mjs'],
  {stdio: 'inherit'},
);
if (legalResult.status !== 0) process.exit(legalResult.status ?? 1);
