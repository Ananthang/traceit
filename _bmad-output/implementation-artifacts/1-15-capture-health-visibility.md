# Story 1.15: Capture Health Visibility

Status: ready-for-dev

## Story

As a Tester,
I want overall and per-stream Capture Health while recording,
so that I immediately understand degradation and preserved gaps.

## Acceptance Criteria

1. **AC-7.1 / AC-7.2:** During capture the HUD always shows one overall health state, and per-stream status, last-event time, and failure cause are reachable through Capture Health detail.
2. **AC-7.3 / AC-7.7:** A detected stream transition is durably recorded within five seconds with stream, status, interval, and stable cause code.
3. **AC-7.4 / AC-7.6 / AC-NFR-16.1:** Every state uses icon plus text in addition to semantic color, and each transition is announced exactly once.
4. **AC-7.5 / AC-NFR-8.1:** A failed or degraded stream does not stop or misrepresent healthy streams; useful partial capture is preserved and labeled per stream.
5. **UX-DR3:** The Capture Health popover distinguishes healthy, degraded-with-preserved-gap, and stopped states and exposes useful cause/preservation detail.

## Tasks / Subtasks

- [ ] Implement durable health domain/projection behavior (AC: 1-4)
  - [ ] Define stream-local transitions, overall aggregation, cause codes, intervals, and last-event semantics in pure domain/use-case code.
  - [ ] Make aggregation deterministic: a degraded/stopped selected stream prevents an overall healthy result, while independently healthy streams retain their own state. Represent never-started/unavailable and no-event-yet explicitly rather than fabricating a timestamp.
  - [ ] Persist health transitions through the canonical schema/repositories; never derive authority solely from mounted producers or the HUD.
  - [ ] Connect gaps from Story 1.13 without inventing a competing loss model.
- [ ] Build HUD health presentation (AC: 1, 3, 5)
  - [ ] Extend Story 1.14 with `StateIndicator` and `CaptureHealthPopover` using source-owned primitives/icons and exact UX names.
  - [ ] Include outcome, cause, preserved evidence, and next action where failure copy applies; show no false all-clear while a warning/gap remains.
- [ ] Integrate every producer (AC: 2, 4)
  - [ ] Map console, network, action, media, and storage outcomes to durable per-stream transitions without cascading failure to healthy streams.
- [ ] Verify state isolation and accessibility (AC: 1-5)
  - [ ] Fault-inject each stream independently, transition repeatedly, restart the worker, and assert durable restoration plus exactly-once announcements.

## Dev Notes

### Developer Context and Guardrails

- Capture Health is orthogonal to lifecycle status. Do not overload `recording/paused/stopping` with health or allow one stream's failure to rewrite the lifecycle incorrectly.
- UI reads a confirmed projection; producer-local flags are not authority. Store stable codes/data and map them to calm copy at the presentation boundary.
- The Story 1.13 gap model is the evidence-loss source; health points to it rather than duplicating intervals.
- Use the exact transition announcements `{Stream} capture degraded` and `{Stream} capture stopped at {mm:ss}` once per canonical event/revision. The interactive popover is not nested inside a live region.
- **Ownership:** this story owns `AC-7.1`–`AC-7.7`; `AC-NFR-8.1`, `AC-NFR-16.1`, and applicable `UX-73`, `UX-124`, `UX-142`–`UX-143` are story-scoped verification, while producer criteria remain regression coverage.

### Project Structure Notes

- Expected areas: `src/domain/evidence/`, `src/use-cases/projections/`, `src/infrastructure/persistence/indexeddb/`, producer adapters, `src/app/hud/`, `src/ui/components/`, and fault-injection/browser/accessibility tests.
- Preserve the HUD closed-shadow and surface-ownership rules from Story 1.14.

### Testing Requirements

- Cover all transition pairs, the five-second persistence bound, aggregation with mixed streams, restart reconstruction, false-success prevention, forced colors, screen-reader dedupe, and 200% zoom.
- Bind evidence to `AC-7.*`, `AC-NFR-8.1`, and `AC-NFR-16.1`.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 1.15, UX-DR3]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-7, NFR-8, NFR-16]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-3, AD-5, AD-13]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — HUD and announcement matrices]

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
