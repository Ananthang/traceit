# Story 4.5: Final Cross-Product Verification and Release Gate

Status: ready-for-dev

## Story

As an implementation and release team,
I want release to require complete current evidence and zero unresolved critical/high findings,
so that “released” never means “verified except for skipped parts.”

## Acceptance Criteria

1. **AD-20:** `yarn verify:release` deletes any prior verdict, executes every manifest gate, and emits one schema-validated verdict bound to the current verification manifest, source commit, lockfile/toolchain digests, unique run, completion time, and gate-evidence hashes.
2. **AC-NFR-34.1:** The signed final report contains zero Provisional, Deferred, or Unverified owned `AC-*`, `AC-NFR-*`, `UX-*`, `ARCH-*`, `SM-*`, or `RA-*` identifiers; parent FR/NFR verdicts derive from atomic children.
3. **AC-NFR-34.2 / AC-NFR-39.1:** The release candidate matches the byte-identical reproducible unsigned outputs and current signed provenance from Story 4.3.
4. **AC-NFR-34.3:** An approved compatible rollback artifact and its provenance remain retained and verifiable.
5. **AC-NFR-34.4:** No unresolved critical/high privacy, security, accessibility, data-loss, or store-policy finding remains.
6. External scanner findings are non-authoritative feedback: confirmed issues enter the ordinary repository finding register, but scanner configuration, availability, or result is never required evidence or a substitute for the internal gate.
7. The broken live source chain for binding `UX-01`–`UX-174` identified by implementation readiness must be repaired and traceable before this gate can pass; archived-only definitions do not satisfy zero-unverified release evidence.

## Tasks / Subtasks

- [ ] Complete the authoritative verification orchestrator (AC: 1, 2, 6)
  - [ ] Finalize `tools/verification/manifest.ts` source accounting, gate IDs, owned identifiers, permitted non-production exclusions, required projects/evidence, and parent derivation rules.
  - [ ] Remove prior verdict first; reject missing, duplicated, stale, unrecognized, excluded-without-policy, or cross-run evidence.
  - [ ] Validate the final verdict schema/bindings and sign only after every gate succeeds.
  - [ ] Treat signing as an authorized post-verdict release operation: ordinary verification emits a complete unsigned candidate verdict, while the final signed report requires owner-controlled custody and may not be fabricated by tests.
- [ ] Execute the complete product matrix (AC: 2, 5)
  - [ ] Run unit/contract/repository/browser/E2E/accessibility/performance/security/privacy/permission/egress/secrets/package/update/compatibility/reproducibility checks across all required states, viewports, themes, host contexts, OS/Chrome, Viewer browsers, and assistive-technology records.
  - [ ] Treat missing matrix cells, skipped/focused suites, lowered thresholds, retry-only passes, manual-without-record items, or absent owner evidence as Unverified.
- [ ] Bind release, rollback, and finding evidence (AC: 3-6)
  - [ ] Verify the current candidate and signed manifest hashes, retained rollback compatibility/provenance, store/policy records, and staged-publication readiness.
  - [ ] Validate the repository finding register has no unresolved critical/high items in the named categories.
- [ ] Repair identifier source traceability before final execution (AC: 2, 7)
  - [ ] Restore/relabel live legacy sources or inline the still-binding `UX-01`–`UX-174` definitions, update canonical source lists, and prove every identifier resolves to one owned definition/evidence record.
- [ ] Add gate self-tests (AC: 1-7)
  - [ ] Mutate every binding and omission class to prove fail-closed behavior; verify failure creates no releasable/signed verdict and stale evidence cannot pass.

## Dev Notes

### Developer Context and Guardrails

- This story is the final release gate, not a reason to defer verification. Each earlier story must already register and satisfy its owned evidence; this story proves the whole current cross-product.
- The bootstrap exemption may contain verification-orchestrator source only and must have expired with complete self-verification backfill before feature code was accepted.
- 100% statements/branches/functions/lines apply globally and per executable production path. Production exclusions or weakened thresholds are Unverified.
- External scanners can reveal real issues, but do not become infrastructure dependencies or authority. Once confirmed, a finding blocks through the internal register regardless of source.
- Actual signing/publication remains separately authorized release-owner work; never fabricate manual records, public URLs, compatibility cells, or approvals.
- The gate reads immutable evidence; it does not convert missing manual observations into automated passes. Every manual record must bind criterion, release/commit, scope, operator, date, outcome, and evidence hash/URL as applicable.
- Resolve identifiers against one canonical live registry and reject aliases, ranges without expanded atomic children, unknown identifiers, duplicate owners, or evidence that cites archived-only definitions. `NFR-*` in prose is not itself an atomic verdict; its `AC-NFR-*` children determine the parent.
- **Ownership:** this story owns `AC-NFR-34.1`–`AC-NFR-34.4` and final RA/SM release-gate evidence. It consumes—but does not re-own—Stories 4.3/4.4 reproducibility, provenance, listing, policy, publication, and rollback criteria.

### Project Structure Notes

- Expected areas: `tools/verification/manifest.ts`, verdict/compatibility schemas, traceability registry, release findings/records, all test suites/evidence outputs, reproducibility/rollback/package validators, and the canonical planning documents needed for live UX identifier resolution.
- Runtime bundles and Archives must contain no verification service dependency, secrets, scanner results, or remote configuration.

### Testing Requirements

- The gate must test itself using negative fixtures for every missing/stale/duplicate/mismatched input and prove current-run binding.
- Every applicable UI/browser/manual matrix record is required; no summary-only green result may hide missing atomic evidence.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 4.5 and Definition of Done]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — NFR-34, NFR-38 through NFR-40, RA-1, RA-2]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-15, AD-16, AD-20, AD-21]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — state/viewport/theme/test and release evidence matrices]
- [Source: `_bmad-output/planning-artifacts/implementation-readiness-report-2026-08-01.md` — pre-release broken source-reference finding]

## Story Completion Status

Ultimate context engine analysis completed - comprehensive developer guide created.

## Dev Agent Record

### Agent Model Used

Not yet implemented.

### Debug Log References

None — story creation only.

### Completion Notes List

- Implementation and full release evidence pending.

### File List

- To be completed by the dev agent.
