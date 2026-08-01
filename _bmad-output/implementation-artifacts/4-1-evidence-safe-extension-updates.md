# Story 4.1: Evidence-Safe Extension Updates

Status: ready-for-dev

## Story

As a Tester,
I want an extension update to never destroy, orphan, or corrupt my local evidence,
so that I can trust Tracet across Chrome's automatic update cycle.

## Acceptance Criteria

1. **Given** an installed update encounters any released older IndexedDB schema, **when** first use opens storage, **then** the single forward-only migration graph upgrades through every required step atomically, preserves all prior records and four independent version values, and proves representative prior-version data remains intact. (FR-29, AC-29.1, AC-29.6, AD-3, AD-11)
2. **Given** a migration throws, aborts, loses context, or fails validation, **when** the transaction ends, **then** previous data remains intact and readable under recovery rules, no partial rewrite/destructive cleanup occurs, and a stable recoverable error states cause, preserved evidence, and one next action. (AC-29.2, NFR-33, ARCH-164)
3. **Given** older extension code opens a newer IndexedDB schema, **when** it would write, **then** it detects the newer version and refuses every write with a stable typed downgrade error; it neither deletes nor attempts a reverse/destructive migration. (AC-29.5, AD-11)
4. **Given** Chrome updates/reloads the extension during an active Capture Session, **when** the new version starts, **then** durable state detects update interruption and drives the existing normal Stop/finalize path exactly once; the result is `ready` only when every selected producer finalizes without a committed gap, otherwise `partial` with exact reasons and preserved evidence. (AC-29.3, FR-29, AD-4, UX-252..UX-253)
5. **Given** an update ended or affected a session, **when** the Tester next opens Tracet, **then** the durable projection identifies what was preserved and where to find it; Story 4.2 may present that message, but this story supplies the complete typed update impact/preservation record and never silently reports success. (AC-29.4, FR-29)
6. **Given** any released-version migration/update path, **when** `verify:update` and browser lifecycle verification run, **then** every supported upgrade, failed migration, downgrade refusal, idle update, active update, repeated startup, and recovery path passes using real IndexedDB/packaged builds; no destructive schema change can merge without a prior preserving migration. (AD-15, AD-20)

## Tasks / Subtasks

- [ ] Extend the sole schema/migration authority (AC: 1-3, 6)
  - [ ] Add each concrete schema version and forward edge only in `src/infrastructure/persistence/indexeddb/schema.ts` and migrations owned beneath `src/infrastructure/persistence/migrations/`.
  - [ ] Keep extension, storage, protocol, and Archive versions independent and persist all four in every session.
  - [ ] Add preflight detection for newer schemas and a typed, fail-closed write refusal; reads/recovery expose only behavior proven safe by contract.
  - [ ] Make migrations atomic/idempotent where re-entry is possible, validate the migrated result, and never delete original evidence as cleanup.
- [ ] Coordinate update-during-capture finalization (AC: 4-5)
  - [ ] Detect an update/reload from durable version/session records and top-level synchronously registered worker events; do not depend on old worker memory surviving.
  - [ ] Persist update Stop intent/reason with compare-and-swap revision before producer notification and reuse Story 1.17 finalization/retry.
  - [ ] Derive `ready`/`partial` from every selected stream's durable finalization/gap records; retries/restarts must not finalize twice.
  - [ ] Persist one versioned update impact record containing affected session, old/new versions, outcome, preservation location, cause/gaps, required action, and durable revision for Story 4.2.
- [ ] Create released-version fixture discipline (AC: 1-3, 6)
  - [ ] Retain immutable representative database fixtures for every released storage schema with synthetic sessions/events/media/health/review/consent/diagnostic/tombstone/watermark coverage as applicable.
  - [ ] Record fixture provenance and hashes; test direct/sequential supported upgrades, induced failure at each migration stage, repeated open, and attempted downgrade writes.
  - [ ] Assert record counts/IDs/checksums/relationships and evidence bytes before/after, not merely that the latest database opens.
- [ ] Add packaged lifecycle verification (AC: 4-6)
  - [ ] Test update/reload while idle and at producer/finalization boundaries using built unpacked/package candidates and deterministic worker termination; mocks are not sole evidence.
  - [ ] Verify exact ready/partial classification, update reason, no acknowledged loss, no duplicate finalization, preserved Library/Review route, and stable typed failures.
  - [ ] Register version matrix and artifacts in the verification manifest and `verify:update`; missing released-version/OS/Chrome cells remain Unverified.

## Dev Notes

### Developer Context and Scope

- Reuse Story 1.2's schema registry, Story 1.17's Stop/finalize state machine, Story 1.20's durable reconstruction, Story 1.21's recovery, and all later concrete stores. Do not add a second update state machine or migration registry.
- Story 4.1 owns preservation mechanics and the durable impact record. Story 4.2 owns user-facing notice/history/consent routing. Keep copy out of migrations.
- Epic 3 Archive compatibility is separate from IndexedDB migration. Legacy Archives are read-only adapters; do not import an old database shape into the Viewer or couple Archive and storage versions.
- The repo is greenfield at story-context time and prior story files do not yet exist. During implementation, read every actual schema/migration/session-finalization file fully before changing it and document preserved behavior.

### Architecture and Data-Safety Guardrails

- IndexedDB is durable authority; `schema.ts` solely owns stores, keys, indexes, transactions, versions, and migration graph. `chrome.storage.local` remains preferences and notice acknowledgements only—never evidence.
- Evidence/event/media records are immutable append-only. A migration may add indexes/metadata/projections but never rewrite evidence bytes without an approved preservation transform and before/after proof.
- Migration failure must leave the prior database intact. Use upgrade transaction atomicity and design explicit recovery when a browser terminates during/after an aborted upgrade; never catch and continue with partial state.
- Lifecycle Stop is idempotent/CAS-controlled. Update reason is a fact, Capture Health is orthogonal, and status is derived from durable stream outcomes—not assumed `partial` merely because an update happened.
- Register service-worker listeners synchronously at module load and use alarms/durable work, never keepalive/timer tricks.

### Planned File Ownership

- UPDATE after inspection: `src/infrastructure/persistence/indexeddb/schema.ts`, released migrations, session coordinator/use cases, durable projections contract, verification manifest, `verify:update`, and browser/repository fixture builders.
- NEW only where absent: update-impact domain record/use case and released-schema fixtures. Place update policy/projection under named session/update modules, not generic helpers.
- Preserve all prior compatible database fixtures and rollback artifacts. Do not edit fixture history in place after release; add a new version.

### Testing and Completion Guardrails

- Use real IndexedDB via fake-indexeddb for fast repository coverage plus real browser IndexedDB/package update tests. Neither replaces the other.
- Fault-inject every migration transaction boundary and verify original bytes/records survive. Test newer-schema write refusal across every repository entry point, not only open.
- Test update at active recording, paused, degraded, Stop-intent persisted, producer finalizing, and restart/retry boundaries. Compare acknowledged versus durable records/chunks.
- Run shared Definition of Done, full storage/session/recovery regression, 100% production-path coverage, `verify:update`, packaged Chrome/OS lifecycle matrix, trace, release gate. Missing manual/matrix evidence remains Unverified.

### Latest Technical Information

- Chrome's update lifecycle documentation treats extension update as a platform lifecycle event; MV3 service-worker memory is not durable. This reinforces repository-derived recovery and packaged lifecycle testing.
- Preserve the architecture pins and exact lockfile. This story migrates Tracet data contracts, not dependencies.
- Git intelligence at context creation contains only the initial repository commit; released-schema fixtures and prior story implementations, not historical source code, are the migration baseline.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 4.1]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-29, AC-29.1..AC-29.6, NFR-5..NFR-8, NFR-33..NFR-34]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-3..AD-5, AD-11..AD-12, AD-15, AD-20]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — UX-246..UX-253 and Flow 7]
- [Source: `_bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-ARCHITECTURE.md` — ARCH-162..ARCH-167, `verify:update`; subordinate where not contradicted]
- [Chrome extension update lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/extensions-update-lifecycle)

## Dev Agent Record

### Agent Model Used

GPT-5.6 Codex

### Debug Log References

- Context creation only; implementation has not started.

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.
- Story file validated against the create-story quality checklist; status is `ready-for-dev`.

### File List

- `_bmad-output/implementation-artifacts/4-1-evidence-safe-extension-updates.md`
