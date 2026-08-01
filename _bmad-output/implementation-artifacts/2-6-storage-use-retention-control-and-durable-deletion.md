# Story 2.6: Storage Use, Retention Control, and Durable Deletion

Status: ready-for-dev

<!-- Ultimate context engine analysis completed - comprehensive developer guide created. -->

## Story

As a Tester,
I want to see storage use and control retention myself with no hidden automatic deletion,
so that I remain in control of what evidence exists on disk.

## Acceptance Criteria

1. Given Settings or Library storage context, when storage information loads, then `Storage usage` shows current Tracet usage, configured per-session budget, retention state, and `Largest sessions` with routes to Review/Delete; automatic deletion is off by default. This owns AC-32.1–AC-32.2 and AC-32.7–AC-32.8.
2. Given retention is off, when the Tester configures `Delete sessions older than (days)` and/or `Keep at least this many sessions`, then `Retention preview` shows the exact rule and every currently affected session before `Automatically delete old sessions` can be enabled. Invalid input is preserved, identified, and blocks enabling. This owns AC-32.3, AC-32.9, AC-32.13.
3. Given retention candidates are computed or revalidated for deletion, when policy evaluates them, then active, processing, and recoverable sessions are always excluded and a changed candidate set requires current truthful preview/authorization before deletion. This owns AC-32.4, AC-32.11–AC-32.12.
4. Given retention is disabled, when the preference is persisted, then no existing session is deleted and the canonical announcement `Automatic session deletion disabled` is emitted once. This owns AC-32.5.
5. Given an authorized retention cleanup runs, when deletion starts, then it uses Story 2.5's same resumable tombstone workflow with persistent progress; transactional completion removes only completed rows, while interruption keeps pending rows visible and resumable. This owns AC-32.6, AC-32.10, AC-32.15.
6. Given tombstone resumption fails, when the failure is persisted/rendered, then a stable recoverable typed failure records the cause, lists every preserved/pending session, exposes `Retry retention cleanup`, and never announces deletion or all-clear. This owns AC-32.14.
7. Given cleanup completes, when Library/Settings reconcile, then usage and rows update from durable truth, `Retention cleanup complete` is announced once, and focus follows the deterministic next-row/previous-row/`Session library` heading rule. A resumable result instead announces `Retention cleanup interrupted. Retry required` once.

## Tasks / Subtasks

- [ ] Implement the source-owned retention policy (AC: 1–6)
  - [ ] Add versioned rules under `src/policy/retention/` for off-by-default state, age/count validation, deterministic candidate ordering, and protected-state exclusions.
  - [ ] Keep preferences/notices in the approved preference repository; keep sessions/tombstones/product truth in IndexedDB.
  - [ ] Produce a preview with rule revision/fingerprint and exact candidate IDs/revisions; revalidate atomically before cleanup and fail closed on drift.
- [ ] Extend shared deletion/reconciliation from Story 2.5 (AC: 3, 5–7)
  - [ ] Invoke the same manual/recovery/retention deletion use case with a typed initiator/reason, never a retention-only hard-delete path.
  - [ ] Persist tombstone progress and typed recoverable failure; resume on the canonical reconciliation schedule after restart/suspension.
  - [ ] Remove rows and count reclaimed bytes only after durable completion; keep partial/pending rows visible.
- [ ] Implement storage-use query and Settings/Library projections (AC: 1, 7)
  - [ ] Use `StoragePressurePort`/repository accounting and the canonical projection contract; expose used/available/confidence truthfully without treating an estimate as exact.
  - [ ] Compute largest sessions from indexed metadata and keep routes bound to stable session IDs.
  - [ ] Refresh projections on cleanup/progress/store changes without polling through fragile worker timers.
- [ ] Build the registered accessible retention experience (AC: 1–7)
  - [ ] Use exact accessible names for storage, retention group/fields/preview/progress/retry and failure roots.
  - [ ] Preserve entered invalid values; connect fields to `Retention rule is invalid` through `aria-invalid` and `aria-errormessage`.
  - [ ] Implement canonical announcement ownership/event keys, focus after deletion, and persistent progress/failure states.
- [ ] Add complete verification evidence (AC: 1–7)
  - [ ] Unit-test policy boundaries, deterministic candidate selection, off/default/disable, state exclusions, invalid values, drift, and estimate confidence.
  - [ ] Repository-test multi-session cleanup, every interruption checkpoint, startup resume, idempotent retry, typed failure, and accurate usage after completion.
  - [ ] Component/E2E/accessibility-test all retention matrix states at 1440/1280/768 px and universal axes.
  - [ ] Update traceability/verification ownership and retain 100% production-path coverage.

## Dev Notes

### Developer Context and Guardrails

- `src/policy/retention/` is the sole retention-selection owner. Do not place candidate logic in React, a repository adapter, Library, or Settings.
- Automatic deletion is opt-in and off by default. No storage-pressure path may silently enable retention or delete evidence.
- Retention authorization binds an exact rule and preview fingerprint. Revalidate candidate states/revisions immediately before deletion so an active/processing/recoverable transition cannot race the preview.
- Use Story 2.5's deletion workflow. The initiator may differ, but tombstone semantics, store coverage, retry, and completion truth must be identical.
- Storage estimates can be uncertain. Surface normalized usage/quota/confidence from `StoragePressurePort`; do not invent precision or use `chrome.storage.local` byte limits as IndexedDB usage.

### Architecture Compliance

- AD-17 assigns retention policy ownership; AD-4 assigns shared tombstones; AD-22 assigns quota/storage-pressure policy. Keep those responsibilities separate and composed through ports/use cases.
- Use `chrome.storage.local` only for non-evidence preferences/notices if the existing preference repository follows AD-3. Sessions and tombstones stay in IndexedDB.
- MV3 scheduling beyond a worker event uses alarms or durable reconciliation, not `setTimeout`/`setInterval` as lifecycle authority.
- Preserve strict TypeScript/Google style, stable errors, local-only operation, source-owned UI, and no dependency/permission additions.

### Expected File Work

No production source existed at authoring time. Read Story 2.5 deletion code, Story 1.19 storage-pressure code, Settings shell, schema, and projection contracts completely. Expected scope:

- UPDATE `src/infrastructure/persistence/indexeddb/schema.ts`, shared deletion/session repositories, `src/use-cases/projections/contract.ts`, `StoragePressurePort` adapter, and Settings/Library entry points.
- NEW/EXTEND `src/policy/retention/`, `src/use-cases/session/` or retention use cases, and registered Settings storage/retention components.
- UPDATE shared `session_table.tsx`, `operational_state.tsx`, announcements, and protocol only if work crosses contexts.
- TEST unit, repository, browser/E2E, accessibility, fixtures/builders, and verification manifest.

### Testing Requirements

- Candidate cases: exact age boundary, count floor, same timestamp tie, empty set, all protected, state/revision changes after preview, corrupt/tombstoned sessions, and disable during pending cleanup.
- Confirm protected states are excluded both at preview and transactional execution; attempt forged IDs and stale fingerprints.
- Interrupt after every tombstone checkpoint and restart with all worker memory cleared. Assert eventual exact-once deletion or visible typed failure, never orphaned hidden data.
- Validate announcements once per canonical event key and focus ordering after one/multiple adjacent rows disappear.
- UI matrix covers retention off/default, enabled, invalid, preview, progress, completed, tombstone, failure, and storage pressure with universal axes.

### Previous Story Intelligence

- Story 2.5 supplies session list/live reconciliation and one deletion engine. Story 1.19 supplies storage pressure/usage policy input. Extend, do not duplicate.
- At implementation time inspect their actual code/commits/review feedback; none existed while this story was created.

### Latest Technical Information

- Chrome's extension storage guidance says IndexedDB is available in service workers and quota can be inspected with `navigator.storage.estimate()`. Treat values as estimates through the existing port.
- The architecture intentionally excludes `unlimitedStorage` from the maximum permission baseline. This story does not authorize adding it.
- Preserve all exact stack pins and packaged/offline MV3 constraints.

### Project Structure Notes

- Settings owns retention configuration/preview/progress; Library shows storage pressure and routes into Settings. Do not duplicate configuration controls in Library.
- Put business rules in `src/policy/retention/`, not `src/ui/` or `src/infrastructure/`.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-2.6-Storage-Use-Retention-Control-and-Durable-Deletion]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-32-Local-retention-and-deletion-controls]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-17--Production-privacy-capabilities-have-fixed-ownership]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-22--Storage-pressure-has-one-policy-owner-and-degrades-only-affected-streams]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Retention-deletion-and-storage]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Flow-5--Maya-previews-retention-before-opting-in-FR-32]
- [Supporting source: _bmad-output/planning-artifacts/RECREATION-PLAN.md#Story-4.10-Retention-Storage-and-Cleanup-Experience-S-412]
- [Chrome extension storage and quota guidance](https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies)

## Dev Agent Record

### Agent Model Used

OpenAI Codex (GPT-5)

### Debug Log References

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.

### File List

- _bmad-output/implementation-artifacts/2-6-storage-use-retention-control-and-durable-deletion.md
