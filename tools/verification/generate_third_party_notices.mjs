import {copyFile, mkdir, readdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

import {
  collectInstalledPackages,
  validateInstalledLicenses,
} from './licenses.mjs';

// Notices describe what actually ships, so only the production dependency
// closure is enumerated. Dev tooling is not distributed in the extension.
const packages = await collectInstalledPackages({scope: 'production'});
await validateInstalledLicenses(packages);

const bundledLicenseSources = [
  ['node_modules/@fontsource-variable/inter', 'INTER_OFL_1_1.txt'],
  [
    'node_modules/@fontsource-variable/jetbrains-mono',
    'JETBRAINS_MONO_OFL_1_1.txt',
  ],
  ['node_modules/lucide-react', 'LUCIDE_LICENSE.txt'],
];
const licenseFileNames = [
  'LICENSE',
  'LICENSE.md',
  'LICENSE.txt',
  'license',
  'LICENCE',
  'COPYING',
];

async function findLicenseFile(packageDirectory) {
  let entries;
  try {
    entries = await readdir(packageDirectory);
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
  for (const candidate of licenseFileNames) {
    const match = entries.find(
      (entry) => entry.toLowerCase() === candidate.toLowerCase(),
    );
    if (match !== undefined) return resolve(packageDirectory, match);
  }
  return undefined;
}

// Resolve every license source *before* writing anything, so a failed copy
// cannot leave notices referencing files that were never produced.
const resolvedLicenses = [];
for (const [packageDirectory, targetName] of bundledLicenseSources) {
  const source = await findLicenseFile(packageDirectory);
  if (source === undefined) {
    throw new Error(`BUNDLED_LICENSE_MISSING:${packageDirectory}`);
  }
  resolvedLicenses.push([source, targetName]);
}

await mkdir('assets/licenses', {recursive: true});
for (const [source, targetName] of resolvedLicenses) {
  await copyFile(source, `assets/licenses/${targetName}`);
}

const lines = [
  'Tracet Third-Party Notices',
  '==========================',
  '',
  'This file records the exact installed dependency and bundled-asset license inventory generated from the immutable Yarn lockfile.',
  '',
  'Bundled assets',
  '--------------',
  '',
  '- Inter Variable font — Copyright 2016 The Inter Project Authors — OFL-1.1.',
  '- JetBrains Mono Variable font — Copyright 2020 The JetBrains Mono Project Authors — OFL-1.1.',
  '- Lucide Circle Check icon — Copyright 2026 Lucide Icons and Contributors — ISC (with Feather-derived icons covered by MIT as detailed in the bundled Lucide license).',
  '- Tracet package icons and brand source — project-owned and distributed under the root MIT license.',
  '',
  'Full license texts for the bundled fonts and icon library are stored in `licenses/` in each distributable.',
  '',
  'Distributed dependency inventory',
  '--------------------------------',
  '',
  ...packages.map(({identifier, license}) => `- ${identifier} — ${license}`),
  '',
];

await writeFile('THIRD_PARTY_NOTICES', `${lines.join('\n')}\n`);
