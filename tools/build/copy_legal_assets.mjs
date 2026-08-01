import {access, copyFile, mkdir, readdir} from 'node:fs/promises';

const targets = ['dist/extension', 'dist/viewer'];
const requiredRootFiles = ['LICENSE', 'THIRD_PARTY_NOTICES'];

let licenseEntries;
try {
  licenseEntries = await readdir('assets/licenses', {withFileTypes: true});
} catch (error) {
  if (error.code === 'ENOENT') {
    throw new Error(
      'LEGAL_ASSETS_MISSING: assets/licenses is absent; run `yarn generate:notices` first',
    );
  }
  throw error;
}
// Only regular files are copyable; a nested directory would abort the build.
const licenseFiles = licenseEntries
  .filter((entry) => entry.isFile())
  .map((entry) => entry.name);

// Fail before any target is touched, so a missing root file cannot leave a
// half-populated distributable behind.
for (const rootFile of requiredRootFiles) {
  try {
    await access(rootFile);
  } catch {
    throw new Error(`LEGAL_ASSETS_MISSING: ${rootFile} is absent`);
  }
}

for (const target of targets) {
  await mkdir(`${target}/licenses`, {recursive: true});
  for (const rootFile of requiredRootFiles) {
    await copyFile(rootFile, `${target}/${rootFile}`);
  }
  for (const licenseFile of licenseFiles) {
    await copyFile(
      `assets/licenses/${licenseFile}`,
      `${target}/licenses/${licenseFile}`,
    );
  }
}
