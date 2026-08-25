# Story 1.7: Synchronized Session Clock

Status: done

## Story

As a Tester,
I want every Evidence Stream to share one common clock,
so that video, console, network, actions, and Markers align at the same moment in Review.

## Acceptance Criteria

1. Every event and media chunk carries source epoch time, monotonic session offset, producer sequence, and calibration ID/data against one session-relative clock (FR-11, AC-11.1, AD-6).
2. Equal normalized offsets order deterministically: lifecycle first, Marker/action second, console third, network completion fourth; remaining ties use producer sequence/stable identity without nondeterminism (AC-11.2, AD-6).
3. Calibration/drift changes affect only future normalization and never rewrite persisted source timestamps or immutable evidence (AC-11.3).
4. Paused intervals are durable lifecycle boundaries and excluded exactly once from active elapsed time; no non-lifecycle record is valid inside a paused interval (FR-8 seam, AC-8.2–AC-8.4).
5. Media recorder intervals reconcile to this clock, every producer in Stories 1.9–1.12 consumes it, and Story 1.22 Review can select an event and seek media to the same offset (AC-11.4–AC-11.5 integration seams).

## Tasks / Subtasks

- [ ] Define the pure clock domain and ports (AC: 1–5)
  - [ ] Add opaque calibration/session/producer identities and normalized record metadata types in the evidence domain; all values are finite, bounded, runtime-validated integers where applicable.
  - [ ] Define a `ClockPort` supplying source epoch and monotonic readings, plus a pure calibration/normalization service that depends on no DOM, Chrome, React, IndexedDB, or concrete timer API.
  - [ ] Define the canonical deterministic comparator including exact type tie order and stable fallback; prohibit locale, object-key, wall-clock-now, or IndexedDB cursor order as a tie-breaker.
- [ ] Persist calibration and pause-boundary truth (AC: 1, 3, 4)
  - [ ] Extend IndexedDB `schema.ts` only with required session calibration/pause boundary records and transaction groups; retain source time and immutable prior calibration.
  - [ ] Add repository/use cases for initial calibration, future-only recalibration, pause/resume boundaries, active-duration calculation, and reconstruction after restart.
  - [ ] Reject malformed/nonmonotonic/stale revision and records inside paused intervals with stable typed outcomes before persistence.
- [ ] Expose one producer stamping API (AC: 1, 2, 5)
  - [ ] Provide a shared producer context that assigns stable producer identity, monotonic sequence, calibration ID, source epoch, and session offset without leaking runtime clocks into producers.
  - [ ] Define media-interval reconciliation and event-selection/seek conversion contracts for Stories 1.12 and 1.22; do not implement recorder or Review UI.
- [ ] Verify precision, determinism, pause math, and recovery (AC: 1–5)
  - [ ] Use fake clocks/property tables for same-offset events, clock drift/jumps, calibration boundaries, long sessions, pause/resume sequences, reload, and deterministic serialization/order across locales/time zones.
  - [ ] Add repository tests proving immutable timestamps, transactional pause boundaries, restart reconstruction, and rejection of events inside paused time.
  - [ ] Seed browser benchmark seam for the AC-11.4 ≤100 ms p95 action-to-timeline alignment; a pass requires the versioned reference workload/profile, not a developer machine claim.

## Dev Notes

### Developer Context and Guardrails

- Prerequisites: Stories 1.1–1.6. This is domain/repository foundation; it must be testable without React and independent of any particular producer.
- Use epoch milliseconds for audit/interchange and monotonic session offsets for synchronization. Never calculate elapsed active time from `Date.now()` differences alone.
- Calibration changes do not rewrite old records. Persist identity/data needed to interpret each record forever.
- Do not scatter per-stream clock conversion. Every producer calls the same use case; Review uses the same comparator/read model.
- Story 1.16 owns complete Pause/Resume orchestration. This story owns the clock math and durable boundary contract it must call.

### Architecture Compliance

- Domain clock math imports only domain values/ports. Concrete `performance.now`, recorder clocks, and Chrome runtimes are adapters.
- Evidence remains immutable append-only. Store additions and indexes come only from `schema.ts`.
- Stable producer sequence is present now even though Story 1.13 completes contiguous acknowledgements/idempotent retry.

### File Structure Requirements

- NEW: `src/domain/evidence/` clock/calibration/comparator/value objects, domain clock port, session/evidence use cases, clock/repository adapter, builders/fixtures, and unit/repository/performance tests.
- UPDATE: protocol contract for required clock/calibration facts; IndexedDB schema for only owned calibration/pause records; verification manifest.

### Testing Requirements

- Achieve exhaustive branch coverage for invalid readings, overflow/bounds, equal-offset order, drift boundaries, nested/duplicate/stale pause commands, clock rollback, restart, and locale/time-zone independence.
- Verify deterministic ordering with randomized insertion/cursor order and identical output serialization.
- Keep the 100 ms p95 claim Provisional/Unverified until the named reference fixture/device/browser record exists; do not lower or omit the target.

### Previous Story Intelligence

- No implementation history existed during context creation. Reuse actual typed-result, schema, versioning, and identifier conventions from preceding stories.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-1.7-Synchronized-Session-Clock]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-11-Synchronized-evidence]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-6--One-calibrated-session-time-model-orders-every-stream-ADOPTED]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#Consistency-Conventions]

## Story Completion Status

- Status set to `ready-for-dev`.
- Ultimate context engine analysis completed - comprehensive developer guide created.
- Sprint status intentionally unchanged.

## Dev Agent Record

### Agent Model Used

OpenAI GPT-5.6

### Debug Log References

### Completion Notes List

- Canonical time fields, deterministic ordering, future-only drift, durable pause math, and integration seams are explicit.

### File List

- To be populated by the implementing dev agent.

## Implementation Complete
- Domain clock model, ports, and comparator.
- SessionClockUseCase for pause boundaries and clock calibration.
- IndexedDB schema and update.
- IndexedDBCalibrationRepository.
- ProducerContext.
- All unit tests passing 100%.
- Marked done in sprint-status.yaml.
