# Story 4.3: Reproducible Clean Builds and Signed Release Provenance

Status: ready-for-dev

## Story

As an implementation and release team,
I want byte-identical clean builds and verifiable signed provenance,
so that shipped recorder and Viewer artifacts are demonstrably the reviewed product.

## Acceptance Criteria

1. **AC-NFR-39.1:** Two isolated builds using the same commit, immutable lockfile, toolchain image, locale, timezone, and source-date epoch produce byte-identical unsigned extension and Viewer payloads.
2. **AC-NFR-39.2:** Signing and Chrome Web Store wrapping are impossible until unsigned comparison succeeds for both payloads.
3. **AD-21:** A release candidate produces one detached signed compatibility/provenance manifest containing extension/Viewer versions, Archive/protocol/IndexedDB ranges, SHA-256 artifact/SBOM/license hashes, signature algorithm, source commit, build inputs, and verification results.
4. **AC-NFR-38.1 / 38.2 / 38.3:** Every packaged dependency resolves from the immutable lockfile and passes the approved license allowlist and vulnerability review.
5. **AC-NFR-38.4 / 38.5 / 38.6:** Every moderate-or-higher vulnerability exception names an owner, justification, and expiry; an incomplete or expired exception blocks release.
6. The build records and signed manifest bind to the current `yarn verify:release` verdict and cannot reuse stale evidence from another commit/run.

## Tasks / Subtasks

- [ ] Implement hermetic unsigned-build orchestration (AC: 1, 2, 6)
  - [ ] Pin the build image/toolchain, Corepack Yarn, lockfile install mode, locale/timezone, source-date epoch, and deterministic archive/file ordering.
  - [ ] Normalize or eliminate nondeterministic timestamps, paths, permissions, source-map roots, generated IDs, and ZIP metadata without modifying runtime semantics.
  - [ ] Build twice in clean isolated roots, compare exact inventories/bytes, and emit a stable machine-readable difference report on failure.
- [ ] Implement dependency/SBOM/license/vulnerability gates (AC: 4, 5)
  - [ ] Derive all inputs from the immutable lockfile and package outputs; fail unknown/unlicensed/incompatible dependencies or assets.
  - [ ] Validate exception records against owner/justification/expiry schema and bind their hashes into current-run evidence.
- [ ] Implement provenance manifest generation/signing (AC: 2, 3, 6)
  - [ ] Extend the approved release schemas and AD-20 manifest; never add a parallel release authority.
  - [ ] Generate the compatibility/provenance payload only after byte comparison and verification pass, then produce a detached signature with documented algorithm/key identifier.
  - [ ] Bind the signature request to the exact current-run verdict and compared artifact hashes; use owner-approved algorithm/key records rather than inventing production custody or committing a private key.
  - [ ] Keep private signing material outside source, fixtures, logs, bundles, Archives, and unsigned reproducibility inputs.
- [ ] Verify reproducibility and fail-closed behavior (AC: 1-6)
  - [ ] Perturb time, workspace path, build order, and locale to prove normalization; mutate lockfile/artifact/verdict/exception inputs to prove signing is blocked.

## Dev Notes

### Developer Context and Guardrails

- `tools/verification/manifest.ts` and `yarn verify:release` remain the sole merge/release authority. This story extends their evidence; it must not establish a second CI truth.
- Compare complete unsigned payloads before any nondeterministic signing/store wrapper. Do not strip differences after comparison or whitelist unexplained variance.
- The signed manifest spans recorder and Viewer compatibility. Publishing them independently without this shared contract violates AD-21.
- Secrets are never committed or required for ordinary local verification. Test signing uses explicit non-production fixtures; production custody is an owned manual release dependency.
- Preserve unsigned bytes exactly as compared. The detached manifest/signature and store wrapper are separate release artifacts; do not inject post-comparison provenance into an unsigned payload and still call it identical.
- Use the pinned Node 24.18.0, Corepack/Yarn 4.17.1, and immutable lockfile from the architecture. Any tool/dependency change requires the normal compatibility, license, vulnerability, bundle, and reproducibility review rather than a story-local upgrade.
- **Ownership:** this story owns `AC-NFR-38.1`–`AC-NFR-38.6` and `AC-NFR-39.1`–`AC-NFR-39.2`; AD-19–AD-21 constrain the result. Story 4.5 consumes current provenance but does not re-own these criteria.
- The current checkout is greenfield at story-generation time. Before implementation, inspect actual Story 1.1/1.2 verification tooling and earlier release-related commits, then update paths without weakening the contract.

### Project Structure Notes

- Expected areas: `tools/verification/`, deterministic build/package tools, `release/compatibility_manifest.schema.json`, verdict schemas, SBOM/license outputs, release-record fixtures, and package/reproducibility tests.
- Runtime `src/**` must not gain signing, publishing, network, telemetry, or remote-configuration behavior.

### Testing Requirements

- Add clean-environment integration tests plus schema/negative tests for every binding and exception field. A mismatch must exit non-zero and create no signed/releasable result.
- Bind evidence to `AC-NFR-38.*`, `AC-NFR-39.*`, AD-20, and AD-21; no skipped or retry-only evidence satisfies the gate.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 4.3 and Definition of Done]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — NFR-38, NFR-39, RA-2]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-15, AD-19 through AD-21]

## Story Completion Status

Ultimate context engine analysis completed - comprehensive developer guide created.

## Dev Agent Record

### Agent Model Used

Not yet implemented.

### Debug Log References

None — story creation only.

### Completion Notes List

- Implementation, production signing custody, and verification pending.

### File List

- To be completed by the dev agent.
