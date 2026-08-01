# Story 1.16: Pause and Resume Semantics

Status: ready-for-dev

## Story

As a Tester,
I want Pause to stop capture consistently and Resume to continue the same session,
so that skipped time cannot corrupt or split my recording.

## Acceptance Criteria

1. **AC-8.1:** When Pause is confirmed, every enabled telemetry and media producer halts together; no evidence producer continues after the boundary.
2. **AC-8.2 / AC-8.3 / AC-8.4:** Paused duration is excluded from active duration, ordered pause/resume boundary events are persisted with session offsets, and no non-lifecycle record falls inside a paused interval.
3. **AC-8.5 / AC-8.6:** Resume continues the same `sessionId`, and the HUD timer freezes while paused then resumes from the durable active duration.
4. **AD-4 / AC-NFR-6.1:** Rapid, duplicate, stale, or reordered commands are resolved by the compare-and-swap lifecycle state machine with idempotent outcomes and no duplicate side effects.
5. **AC-NFR-1.1:** The HUD acknowledges valid Pause/Resume commands within 250 ms at the UI boundary, excluding unrelated browser-mediated selection time.

## Tasks / Subtasks

- [ ] Extend the lifecycle state machine (AC: 1-4)
  - [ ] Add versioned Pause/Resume intents, revisions, durable boundary events, legal transitions, idempotency, and stable errors to the existing session domain/use cases.
  - [ ] Persist the transition before projecting success; handle stale/conflicting commands without producer side effects.
- [ ] Coordinate all producers and the clock (AC: 1-3)
  - [ ] Implement one coordinator fan-out/acknowledgement protocol for console, network, action, media, and future producers.
  - [ ] Use Story 1.7 clock semantics to exclude paused intervals without rewriting source timestamps.
  - [ ] Define failure behavior honestly: if a producer cannot honor the boundary, persist a gap/health degradation rather than claiming a clean pause.
  - [ ] A Pause success is emitted only after every selected producer is halted or has been durably terminated/degraded with an exact gap at the boundary. A timeout or missing acknowledgement cannot leave a producer capturing while the HUD says paused.
- [ ] Update HUD behavior (AC: 3, 5)
  - [ ] Swap Pause/Resume in the same control position only after confirmed state; freeze timer and announce the transition exactly once.
- [ ] Add deterministic tests (AC: 1-5)
  - [ ] Cover concurrent/duplicate/stale commands, one-producer failure, suspension between persistence and acknowledgement, timer recovery, and the 250 ms performance boundary.

## Dev Notes

### Developer Context and Guardrails

- Extend the single AD-4 lifecycle reducer; never build a Pause state machine in the HUD, recorder, or each producer.
- Boundary ordering must be durable and observable by Review. Producer coordination can be concurrent, but the resulting transition and gaps must be deterministic.
- Choose the boundary offset in the lifecycle transaction and bind every producer acknowledgement to that revision/offset. Late records inside the paused interval are rejected as conflicts or represented by an exact gap; they are never silently retimestamped outside the interval.
- Success copy/state is forbidden until the durable transition and required producer acknowledgements satisfy the contract.
- **Ownership:** this story owns `AC-8.1`–`AC-8.6` and `AC-NFR-1.1`; `AC-NFR-6.1` and HUD criteria are regression evidence. Exact successful announcements are `Recording paused` and `Recording resumed`, deduplicated by durable revision.

### Project Structure Notes

- Expected areas: `src/domain/session/`, `src/use-cases/session/`, `src/infrastructure/chrome/coordinator/`, producer adapters, `src/protocol/`, `src/app/hud/`, and unit/repository/browser/performance tests.
- Reuse existing protocol envelopes, result types, clock, health, and gap records.

### Testing Requirements

- Use virtual clocks for logic and instrumented built-extension timing for `AC-NFR-1.1`; do not rely on arbitrary sleeps.
- Verify no record lands within a paused interval and no duplicate boundary is persisted under adversarial ordering.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 1.16]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-8, NFR-1, NFR-6]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-4, AD-5, AD-6]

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
