# Story 1.17: Stop, Finalize, and Enter Review

Status: ready-for-dev

## Story

As a Tester,
I want Stop to durably finalize my session and open Review,
so that recording never ends in an ambiguous or falsely successful state.

## Acceptance Criteria

1. **AD-4 / AC-9.2:** Stop intent is persisted before teardown; repeated Stop commands are idempotent and finalization work runs once.
2. **AC-9.1:** A confirmed Stop moves the surface into an explicit stopping/finalizing state with truthful progress text.
3. **AC-9.3 / AC-9.4:** Pending events and media chunks are drained before `ready`; anything undrainable becomes an explicit per-stream gap and the session becomes `partial`.
4. **AC-9.5:** Finalization failure creates a recoverable state with one retry action and no success claim.
5. **AC-9.6:** Once finalization durably completes, Review opens automatically for the exact session.
6. **Recovery contract:** Interruption after durable Stop intent resumes finalization on startup rather than returning to recording or losing evidence.

## Tasks / Subtasks

- [ ] Implement durable Stop/finalize orchestration (AC: 1, 3, 4, 6)
  - [ ] Extend the AD-4 lifecycle state machine with stop reason, intent revision, finalizing progress, terminal `ready`/`partial`, and recoverable failure.
  - [ ] Persist Stop intent transactionally before signalling producers; make every stage resumable/idempotent.
  - [ ] Drain producer queues using Story 1.13 watermarks; close media writers/tracks only after their durable outcome is known.
  - [ ] Derive final status from every selected stream and persist gaps/health without discarding useful partial evidence.
- [ ] Implement surface projections/navigation (AC: 2, 4, 5)
  - [ ] Add stopping/progress/failure HUD states with exact operational language and exactly-once announcements.
  - [ ] Keep HUD Capture ownership and Workspace Finalize/Review ownership distinct: HUD shows `Recording stopping`; a recoverable HUD failure exposes `Open recovery`, while the Workspace recovery state owns the sole Retry action.
  - [ ] Open Workspace Review only from a durable terminal projection bound to the requested `sessionId` and revision.
- [ ] Add restart and failure verification (AC: 1-6)
  - [ ] Inject interruption at every boundary: before/after intent, during each producer drain, during media close, before terminal commit, and before navigation.
  - [ ] Assert retry performs no duplicate teardown or record write and Review never opens early.

## Dev Notes

### Developer Context and Guardrails

- Persist-first is non-negotiable. A teardown-first implementation cannot recover after MV3 worker termination.
- `ready` means every expected stream finalized; `partial` means useful evidence plus explicit gaps. Missing evidence must never be represented as empty or healthy.
- Review routing is a projection side effect, not lifecycle authority. Reopening the product after navigation failure must still reveal the terminal session.
- Story 1.21 will reuse this durable intent; encode no startup-only workaround here.
- Register durable continuation with alarms and revision-bound work; no long-lived worker timer or open surface is required for correctness.
- **Ownership:** this story owns `AC-9.1`–`AC-9.6`. AD-4 and partial-capture NFRs constrain the implementation; Story 1.21 reuses the result and does not complete this story later. Use the exact `Recording stopping` and truthful `Session saved` announcement only when no applicable warning/gap contradicts it.

### Project Structure Notes

- Expected areas: `src/domain/session/`, `src/use-cases/session/`, `src/infrastructure/chrome/coordinator/`, repositories, producer adapters, `src/app/hud/`, Workspace routing, and lifecycle/repository/browser/E2E tests.
- Preserve validated protocols, stable errors, exact surface ownership, and source-owned operational UI.

### Testing Requirements

- Cover all final states, every interruption point, repeated/stale Stop, producer drain timeout/failure, external stream end, review navigation, accessibility announcements, and restart continuation.
- Bind tests to `AC-9.*`, plus AD-4 and NFR-8 evidence where partial finalization applies.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 1.17]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-9]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-3 through AD-5, AD-13]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — HUD stopping/failed and Review state contracts]

## Story Completion Status

Ultimate context engine analysis completed - comprehensive developer guide created.

## Dev Agent Record

### Agent Model Used

Not yet implemented.

### Debug Log References

None — story creation only.

### Completion Notes List

- Implementation and verification pending.

### File List

- To be completed by the dev agent.
