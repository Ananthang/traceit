import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {
  access,
  mkdir,
  readFile,
  readdir,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises';

import {
  blockingGates,
  externalScannersAuthoritative,
  requiredEvidenceOutputs,
  validateVerificationManifest,
} from './manifest.ts';
import {enforceBootstrapExemption} from './exemption.mjs';
import {
  assertEvidenceCurrent,
  collectCheckoutBindingFiles,
  digestFiles,
  hashBytes,
  hashFile,
  isCurrentRun,
  loadEvidenceByPath,
  useRepositoryRoot,
  validateVerdictShape,
} from './verdict.mjs';

useRepositoryRoot();
validateVerificationManifest();

const evidenceDirectory = 'release/evidence';
const verdictPath = 'release/verification_verdict.json';
const runId = randomUUID();
// Scoping the temp file to the run id keeps concurrent verifications from
// interleaving writes and pairing one run's verdict with another's evidence.
const temporaryVerdictPath = `${verdictPath}.${runId}.tmp`;
// vitest --coverage and playwright routinely exceed Node's 1 MB default, which
// would kill the child and misreport a passing suite as a gate failure.
const maxOutputBytes = 64 * 1024 * 1024;

// Precondition: the verifier-only exemption must still be valid and expired
// before any gate output is treated as authoritative.
await enforceBootstrapExemption();

await rm(evidenceDirectory, {recursive: true, force: true});
await rm(verdictPath, {force: true});
await rm(temporaryVerdictPath, {force: true});
// A stale coverage/lcov.info from a prior run must never be the input the
// source-accounting gate reasons about; the unit gate always regenerates it,
// but deleting it upfront makes that a guarantee instead of an assumption.
await rm('coverage', {recursive: true, force: true});
await mkdir(evidenceDirectory, {recursive: true});

const gateResults = [];
const evidenceHashes = {};
for (const gate of blockingGates) {
  const [command, ...arguments_] = gate.command;
  const startedAt = new Date().toISOString();
  const result = spawnSync(command, arguments_, {
    encoding: 'utf8',
    maxBuffer: maxOutputBytes,
    env: {...process.env, TRACET_VERIFICATION_RUN_ID: runId},
  });
  if (result.error !== undefined) {
    throw new Error(
      `VERIFICATION_GATE_UNAVAILABLE:${gate.id}:${result.error.message}`,
    );
  }
  const stdout = result.stdout ?? '';
  const stderr = result.stderr ?? '';
  if (stdout.length > 0) process.stdout.write(stdout);
  if (stderr.length > 0) process.stderr.write(stderr);
  if (result.signal !== null) {
    throw new Error(`VERIFICATION_GATE_KILLED:${gate.id}:${result.signal}`);
  }
  if (result.status !== 0) {
    throw new Error(`VERIFICATION_GATE_FAILED:${gate.id}`);
  }

  const evidencePath = `${evidenceDirectory}/${gate.id}.json`;
  const evidence = {
    schema_version: 1,
    run_id: runId,
    gate_id: gate.id,
    status: 'passed',
    started_at: startedAt,
    completed_at: new Date().toISOString(),
    command: gate.command,
    exit_status: result.status,
    stdout_bytes: Buffer.byteLength(stdout),
    stderr_bytes: Buffer.byteLength(stderr),
    // Bind the digest to the gate identity and command as well as the output,
    // so two silent gates cannot produce identical evidence.
    output_sha256: hashBytes(
      `${gate.id}\0${gate.command.join(' ')}\0${stdout}\0${stderr}`,
    ),
  };
  await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`);
  evidenceHashes[evidencePath] = await hashFile(evidencePath);
  gateResults.push({id: gate.id, status: 'passed'});
}

// Every file this run wrote into evidenceDirectory is accounted for above; a
// stray file (a crashed gate's half-written output, a leftover from a
// differently-configured tool) would otherwise ride along into the verdict's
// digest unexplained.
const expectedEvidenceNames = new Set(
  blockingGates.map((gate) => `${gate.id}.json`),
);
const actualEvidenceNames = await readdir(evidenceDirectory);
const rogueEvidenceNames = actualEvidenceNames.filter(
  (name) => !expectedEvidenceNames.has(name),
);
if (rogueEvidenceNames.length > 0) {
  throw new Error(`ROGUE_EVIDENCE_FILE:${rogueEvidenceNames.join(',')}`);
}

const gitResult = spawnSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'});
if (gitResult.status !== 0) throw new Error('SOURCE_COMMIT_UNAVAILABLE');

for (const supplementalEvidencePath of requiredEvidenceOutputs.filter(
  (path) => evidenceHashes[path] === undefined,
)) {
  await access(supplementalEvidencePath);
  evidenceHashes[supplementalEvidencePath] = await hashFile(
    supplementalEvidencePath,
  );
}
const capability = JSON.parse(
  await readFile('release/phase_0_capability_result.json', 'utf8'),
);
const allGatesPassed =
  gateResults.length === blockingGates.length &&
  gateResults.every(({status}) => status === 'passed');
const verdict = {
  schema_version: 1,
  run_id: runId,
  completed_at: new Date().toISOString(),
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
  evidence_hashes: evidenceHashes,
  gates: gateResults,
  merge_authorized: allGatesPassed,
  release_authorized:
    allGatesPassed &&
    capability.release_claim_authorized === true &&
    !externalScannersAuthoritative,
};
await validateVerdictShape(verdict);
assertEvidenceCurrent(verdict, await loadEvidenceByPath(verdict));
if (!isCurrentRun(verdict, runId)) throw new Error('VERDICT_STALE_RUN');
await writeFile(temporaryVerdictPath, `${JSON.stringify(verdict, null, 2)}\n`);
await rename(temporaryVerdictPath, verdictPath);
process.stdout.write(`Current verification verdict: ${runId}\n`);
