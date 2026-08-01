# Story 2.2: Privacy and Gap Review Before Export

Status: ready-for-dev

<!-- Ultimate context engine analysis completed - comprehensive developer guide created. -->

## Story

As a Tester,
I want a mandatory summary of what is included, sensitive, redacted, and missing before export,
so that I never export evidence I did not mean to share.

## Acceptance Criteria

1. Given a finalized session and its current Story 2.1 protected projection, when the Tester starts export, then `Export report` opens the registered Export Review and lists included streams, outstanding warnings by stream/field class, applied redactions, known gaps, Capture Health, and unresolved-warning count before any Archive bytes are produced. This owns FR-21 / AC-21.1–AC-21.3.
2. Given unredacted sensitive-looking content such as an opted-in network body, when Export Review renders, then it shows a specific plaintext/privacy warning and available `Review`, `Redact`, `Exclude`, or explicit risk-acceptance path; it never claims automatic detection made the Report safe.
3. Given the summary has not been explicitly reviewed, when export is attempted by any UI, command, shortcut, Library action, or internal call path, then Archive generation is blocked. No code path can bypass the same privacy-review use case. This owns AC-21.4–AC-21.5.
4. Given an unresolved warning remains, when the Tester accepts it, then one checkbox named `I accept the unresolved warning for {field class}` is required per warning class and the acknowledgement, reason/policy context, and projection revision are durably represented for the later Archive manifest. This owns AC-21.6.
5. Given Export Review is open, when evidence, gaps, warnings, protection changes, or their durable revisions change, then the prior confirmation becomes stale immediately and the summary re-derives from current product truth before export can proceed.
6. Given the current review has no unacknowledged requirement and the Tester checks `I have reviewed the privacy summary`, when confirmation becomes eligible, then `Confirm and export` is enabled and hands one immutable reviewed snapshot/fingerprint to Story 2.3; no raw session reference is accepted by the writer.
7. Given any warning, gap, failed save, stale projection, or unknown cause applies, then the surface uses calm exact language naming outcome, cause, preserved evidence, and one next action; it emits no success claim and satisfies the Review/export accessibility matrix.

## Tasks / Subtasks

- [ ] Build the privacy-review domain/use-case gate (AC: 1–6)
  - [ ] Combine the current protected projection, durable gap/health projection, classified warning output, selected-stream inventory, policy snapshot, and version identifiers into one immutable export-review snapshot.
  - [ ] Compute a deterministic fingerprint over every input that can affect export; invalidate acknowledgement on any revision or fingerprint change.
  - [ ] Store explicit warning acknowledgements with the snapshot/projection revision needed by the later manifest; never treat UI checkbox state as durable authorization.
  - [ ] Expose only a reviewed snapshot/token to Archive export; direct writer calls without valid current review must fail closed with a stable typed error.
- [ ] Implement warning and privacy-summary behavior (AC: 1, 2, 4, 7)
  - [ ] Reuse the existing privacy classification and `PrivacyWarning` composite; bounded detectors produce warnings/suggestions only and never mutate evidence.
  - [ ] Include plaintext `.traceit` destination/storage risk and the relevant network-body allowlist/limit/exclusion disclosure.
  - [ ] Include exact durable gap intervals and affected streams; never flatten a partial session into a generic warning.
- [ ] Integrate the mandatory Export Review (AC: 1–7)
  - [ ] Reuse the source-owned `ExportReview` composite and registered dialog `Export report`; do not create another export shell.
  - [ ] Implement exact registered checkbox/button names, disabled reasons, focus entry/return, keyboard operation, and no-success-while-warning behavior.
  - [ ] Route Review and Library export entry points to this same use case; Library may navigate to Review but may not bypass it.
- [ ] Add complete verification evidence (AC: 1–7)
  - [ ] Unit/contract-test snapshot composition, currentness, fingerprinting, acknowledgement recording, and every bypass attempt.
  - [ ] Test changes arriving while the dialog is open: new gap, added/undone redaction, stream exclusion, warning resolution, policy/version change, and failed acknowledgement persistence.
  - [ ] Component/E2E/accessibility-test exact roles/names, focus, keyboard, plaintext warning, partial sessions, and all required viewports/themes/states.
  - [ ] Prefix tests with AC/UX/ARCH identifiers; update verification ownership and retain 100% coverage per production path.

## Dev Notes

### Developer Context and Guardrails

- This story is the only gate between Review and Archive generation. Story 2.3 must accept an immutable reviewed snapshot—not a `sessionId` it can use to re-query raw evidence.
- Source truth is IndexedDB; UI/Zustand caches are projections. Recompute on durable revision changes rather than trusting a dialog-open snapshot indefinitely.
- Known gaps come from the stable delivery and storage-pressure work in Stories 1.13 and 1.19. Protection comes only from Story 2.1. Do not duplicate either model.
- Automatic sensitive-data detectors are advisory. Authentication/cookie/password/browser-credential data should already have been excluded before persistence; its discovery in storage is an integrity/privacy failure, not merely an export warning.
- MVP Archives are plaintext. Export Review must explain that destination/storage controls provide protection; do not claim Tracet encryption.

### Architecture Compliance

- Place pure review eligibility/snapshot logic under `src/domain/privacy/` or `src/domain/review/`, orchestration under `src/use-cases/review/` / `src/use-cases/archive/`, and UI under Workspace. Keep Chrome and IndexedDB in adapters.
- Extend canonical projection/protocol/capability contracts only. Do not create a UI-only export DTO that can diverge from the writer contract.
- Validate every command and persisted acknowledgement before side effects. Use stable typed failures for stale review, required acknowledgement, failed persistence, and projection mismatch.
- Preserve local-only/offline behavior, strict TypeScript/Google style, source-owned UI primitives/composites, and no new dependencies.

### Expected File Work

No production files existed when this context was authored. Before editing, read the completed Epic 1 and Story 2.1 implementations in full. Expected changes:

- UPDATE the current Review/export use cases, `src/use-cases/projections/contract.ts`, `src/protocol/contract.ts` if cross-context, and the review-change/warning repositories.
- UPDATE `src/app/workspace/`, `src/ui/components/export_review.tsx`, `privacy_warning.tsx`, `review_workspace.tsx`, and `src/ui/capabilities/contract.ts`.
- NEW/EXTEND the immutable export-review snapshot and gate under `src/domain/privacy/`, `src/domain/review/`, and `src/use-cases/archive/`.
- TEST under unit, contract, repository, component, E2E, accessibility, and fixtures layers.

### Testing Requirements

- Prove there is no callable Archive path without a current valid review token/snapshot; include direct-use-case and forged cross-context requests.
- Seed gaps, warnings, redactions, excluded events/streams, missing media, and unresolved risks. Assert exact summary counts/details and zero Archive side effects before confirmation.
- Race tests must change projection/health/policy revisions immediately before and during confirmation and prove stale confirmation fails closed.
- Test warning acknowledgement per field class, durable replay, rejection of forged/stale acknowledgements, and manifest-ready data without storing raw sensitive values.
- Required UI matrix: Review ready/partial/redaction/export-review states at 1440, 1280, 1100, and 768 px across universal accessibility axes.

### Previous Story Intelligence

- Story 2.1 establishes one durable protected projection and projection fingerprint. Consume it; do not create another redaction evaluator.
- Epic 1 supplies immutable evidence, gaps, health, finalization, and Review. At implementation time inspect its actual files and any Story 2.1 review feedback because no implementation source existed during authoring.

### Latest Technical Information

- Preserve the final architecture pins. Vite 8's official guide requires Node 20.19+ or 22.12+; the pinned Node 24.18.0 LTS is compatible, so no toolchain change is warranted.
- Manifest V3 forbids remotely hosted executable code. Warning classifiers and policy tables must be packaged, versioned local assets.
- Chrome extension storage guidance confirms IndexedDB is available to service workers; use the canonical IndexedDB repository rather than volatile worker state.

### Project Structure Notes

- Workspace owns Review, Protect, and Export; Settings owns policy review, not the export gate; Viewer must omit mutation/export commands.
- `ExportReview` is a divider-separated composite with a stable action footer, not a new modal design system or nested card layout.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-2.2-Privacy-and-Gap-Review-Before-Export]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-21-Required-privacy-review]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-9--Consent-gates-collection-while-source-acquisition-preserves-the-trusted-gesture]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-13--Product-surfaces-have-exclusive-workflow-ownership]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Point-of-use-privacy-and-export-honesty]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Flow-1--Maya-captures-an-intermittent-checkout-failure-UJ-1-RA-1]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md#Components]
- [Supporting source: _bmad-output/planning-artifacts/RECREATION-PLAN.md#Story-4.7-Privacy-Review-and-Export-Readiness-S-407]
- [Vite 8 official guide](https://v8.vite.dev/guide/)
- [Chrome Manifest V3 overview](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)

## Dev Agent Record

### Agent Model Used

OpenAI Codex (GPT-5)

### Debug Log References

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.

### File List

- _bmad-output/implementation-artifacts/2-2-privacy-and-gap-review-before-export.md
