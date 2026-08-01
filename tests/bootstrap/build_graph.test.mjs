import assert from 'node:assert/strict';
import {access, readFile} from 'node:fs/promises';
import test from 'node:test';

const REQUIRED_SOURCE_ROOTS = [
  'src/app',
  'src/use-cases',
  'src/domain',
  'src/protocol',
  'src/infrastructure',
  'src/policy',
  'src/ui',
];

const REQUIRED_ENTRIES = [
  'src/app/popup/index.html',
  'src/app/workspace/index.html',
  'src/app/settings/index.html',
  'src/app/viewer/index.html',
  'src/infrastructure/chrome/offscreen-recorder/index.html',
  'src/infrastructure/chrome/coordinator/service_worker.ts',
  'src/app/hud/content_script.ts',
  'src/app/toolbar/toolbar_projection.ts',
];

test('AC-2 creates every structural root and independent runtime entry', async () => {
  for (const path of [...REQUIRED_SOURCE_ROOTS, ...REQUIRED_ENTRIES]) {
    await access(path);
  }
});

test('AC-2 emits extension and standalone Viewer targets', async () => {
  const expectedOutputs = [
    'dist/extension/manifest.json',
    'dist/extension/assets/service_worker.js',
    'dist/extension/assets/hud.js',
    'dist/extension/assets/toolbar.js',
    'dist/viewer/index.html',
  ];
  for (const path of expectedOutputs) {
    await access(path);
  }

  const viewerBundle = await readFile('dist/viewer/assets/viewer.js', 'utf8');
  assert.doesNotMatch(viewerBundle, /\bchrome\s*\./u);
});

test('AC-2 packages a least-privilege MV3 manifest seed', async () => {
  const manifest = JSON.parse(await readFile('public/manifest.json', 'utf8'));
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.minimum_chrome_version, '116');
  assert.deepEqual(manifest.permissions, [
    'storage',
    'offscreen',
    'activeTab',
    'scripting',
    'tabCapture',
  ]);
  assert.equal('host_permissions' in manifest, false);
  assert.equal('content_scripts' in manifest, false);
  assert.equal('web_accessible_resources' in manifest, false);
  assert.equal(
    manifest.content_security_policy.extension_pages,
    "script-src 'self'; object-src 'none'",
  );
  assert.equal(manifest.background.service_worker, 'assets/service_worker.js');
  assert.equal(manifest.background.type, 'module');
  assert.deepEqual(Object.keys(manifest.icons), ['16', '32', '48', '128']);
});
