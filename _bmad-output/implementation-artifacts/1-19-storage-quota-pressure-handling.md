# Story 1.19: Storage-Quota Pressure Handling

Status: ready-for-dev

## Story

As a Tester,
I want Tracet to react to storage pressure before writes fail,
so that capacity problems produce explicit gaps rather than silent evidence loss.

## Acceptance Criteria

1. **AC-19.1:** Normalized storage headroom/confidence is evaluated before Start and periodically during capture through `StoragePressurePort` and the sole storage-pressure policy owner.
2. **AD-22:** Before Start, a fixed-size gap journal for every selected stream is durably preallocated with ordinary slots plus one terminal slot; inability to reserve it blocks Start.
3. **AC-19.2:** Detected pressure creates one persistent warning naming the largest sessions and routing to Settings, using exact outcome/cause/preserved-data/next-action language.
4. **AC-19.3:** No session/evidence is auto-deleted without a previously persisted explicit opt-in; all deletion uses resumable tombstones.
5. **AC-19.4 / AC-19.5:** A failed write records the exact missing range in reserved space, degrades/stops only the affected producer, and leaves independently healthy streams running.
6. **AD-22:** When ordinary gap slots saturate, the repository writes an open-ended terminal gap from the failed sequence and stops that producer before another evidence write.

## Tasks / Subtasks

- [ ] Implement storage-pressure port and policy (AC: 1, 3, 4)
  - [ ] Normalize browser estimates, confidence, thresholds, cadence, warnings, largest-session summaries, and the versioned response policy behind domain ports.
  - [ ] Keep policy in `src/policy/storage_pressure/`; adapters report measurements but do not decide outcomes.
- [ ] Implement reserved gap journals (AC: 2, 5, 6)
  - [ ] Extend only the canonical IndexedDB schema/transaction registry.
  - [ ] Preallocate per selected stream in the Start transaction; prevent evidence records from consuming reserved capacity.
  - [ ] Prove reservation is real rather than bookkeeping: allocate fixed-size serialized slots up front and replace them without increasing record size; a successful reservation test must still permit terminal-gap replacement under injected quota exhaustion.
  - [ ] Merge adjacent ranges, preserve exact reasons, reserve the terminal slot, and stop the producer before any post-terminal write.
- [ ] Integrate writers, health, readiness, and UI (AC: 1-6)
  - [ ] Return typed quota outcomes from every repository write and map them to Story 1.15 health without throwing away healthy streams.
  - [ ] Block readiness when reservation fails; render the persistent warning/Settings route without triggering deletion.
- [ ] Add quota fault-injection verification (AC: 1-6)
  - [ ] Cover preflight failure, pressure thresholds, failed writes for every stream, journal saturation, terminal gaps, restart, explicit opt-in boundaries, and multiple healthy/degraded streams.

## Dev Notes

### Developer Context and Guardrails

- A browser quota estimate is uncertain input; preserve confidence and validate adapter output before policy side effects.
- Reserved capacity is a data-integrity invariant. A design that first discovers it cannot record a gap after a write fails does not satisfy this story.
- Product safety limits (Story 1.18) and quota pressure are separate policies. Quota failure stops only the affected producer unless the independent hard limit is also reached.
- Automatic deletion defaults off and requires prior durable opt-in; a warning or low-capacity event is never consent to delete.
- This story does not implement retention cleanup. Even when an opt-in exists, storage pressure may only invoke the canonical AD-4 tombstone policy path; it may not directly delete records from a writer or quota adapter.
- **Ownership:** this story owns `AC-19.1`–`AC-19.5` and AD-22's gap-journal behavior. Story 1.13 gap identity and Story 1.15 health are reused, not re-owned. Announce `Storage is nearly full` once per durable warning revision.

### Project Structure Notes

- Expected areas: `src/domain/ports/`, `src/policy/storage_pressure/`, `src/infrastructure/persistence/indexeddb/`, `src/use-cases/session/`, readiness/health projections, HUD/Settings shared components, and repository/browser/E2E tests.
- Reuse Story 1.13 gaps and Story 1.15 health; do not create alternate quota-specific record types that fragment those contracts.

### Testing Requirements

- Real IndexedDB/fake-indexeddb repository tests must simulate quota exceptions at each transaction point and prove reserved-gap durability.
- Bind evidence to `AC-19.*` and AD-22; verify no deletion and no unaffected-stream termination.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 1.19]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-19]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-3, AD-4, AD-22]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — storage-pressure and Settings states]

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
