import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import test from 'node:test';

test('AC-5 provides canonical MIT metadata and bundled asset notices', async () => {
  const license = await readFile('LICENSE', 'utf8');
  assert.match(license, /^MIT License\n/u);
  assert.match(license, /Copyright \(c\) 2026 Ananthan/u);
  assert.match(license, /Permission is hereby granted, free of charge/u);

  const notices = await readFile('THIRD_PARTY_NOTICES', 'utf8');
  for (const notice of [
    'The Inter Project Authors',
    'The JetBrains Mono Project Authors',
    'Lucide Icons and Contributors',
    '@fontsource-variable/inter@5.3.0',
    'react@19.2.8',
  ]) {
    assert.match(notices, new RegExp(notice.replace('/', '\\/'), 'u'));
  }
});

test('AC-5 package policy detects remote loads, executable code, and secrets', async () => {
  const {scanRuntimeText} =
    await import('../../tools/verification/package_policy.mjs');
  const findings = scanRuntimeText(
    'fixture.js',
    "fetch('https://remote.invalid/x'); eval('x'); const apiKey = 'secret';",
  );
  assert.deepEqual(findings.map(({code}) => code).sort(), [
    'EXECUTABLE_CODE',
    'REMOTE_RUNTIME_URL',
    'SECRET_PATTERN',
  ]);
});

test('AC-5 built-package scan passes the current extension and Viewer', () => {
  const result = spawnSync(
    process.execPath,
    ['tools/verification/package_scan.mjs'],
    {encoding: 'utf8'},
  );
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
});
