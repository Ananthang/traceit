# Story 1.20: Durable Session Reconstruction After Suspension

Status: ready-for-dev

## Story

As a Tester,
I want my active session to survive popup closure and service-worker suspension,
so that normal Manifest V3 lifecycle behavior cannot silently end capture.

## Acceptance Criteria

1. **AC-16.1:** Closing and reopening the popup during capture shows the correct durable active-session projection, including status and actions.
2. **AC-16.2:** Forced service-worker suspension/restart reconstructs and continues the session correctly.
3. **AC-16.3 / AC-NFR-7.1:** Session identity, tab/source binding, lifecycle status, selected streams, health, watermarks, clock state, and pending durable intents are derived from repositories, not lost process memory.
4. **AC-16.4:** Recovered elapsed active time matches durable clock boundaries and never restarts from zero or includes paused time.
5. **AC-NFR-5.1:** Across popup closure and worker suspension, every acknowledged event/media chunk remains durable; unacknowledged work is retried or represented by an explicit gap.
6. **AD-12:** Worker listeners register synchronously at module load and durable scheduling uses Chrome alarms rather than long-lived timers.

## Tasks / Subtasks

- [ ] Implement one reconstruction use case (AC: 1-4)
  - [ ] Read all authority from canonical repositories and rebuild a validated session/coordinator projection with no dependency on stale module globals.
  - [ ] Reconcile lifecycle intent/revision, selected producers, clock calibration/boundaries, health/gaps, producer watermarks, and recorder capability state.
  - [ ] If an offscreen document may still exist, discover and reconcile it before creating one. At the Chrome 116 floor use `runtime.getContexts()`; do not require Chrome 150's `offscreen.hasDocument()` unless the signed capability decision raises the minimum.
- [ ] Make runtime activation suspension-safe (AC: 2, 5, 6)
  - [ ] Register message/alarm/install/runtime listeners synchronously before asynchronous hydration.
  - [ ] Deduplicate concurrent wakeups and bind resumed effects to the current durable revision.
  - [ ] Use alarms for scheduled evaluation/retry; never keep the worker alive as a correctness mechanism.
- [ ] Reconnect surfaces/producers safely (AC: 1-5)
  - [ ] Hydrate Popup/HUD/toolbar from confirmed projections with no duplicate announcements or producer injection.
  - [ ] Resume resend from durable watermarks and reconcile offscreen recorder state without duplicating streams/recorders.
- [ ] Add lifecycle matrix verification (AC: 1-6)
  - [ ] Force suspension at every lifecycle state and between transaction/ack boundaries; clear process memory and compare emitted, acknowledged, and persisted records.

## Dev Notes

### Developer Context and Guardrails

- MV3 workers are disposable. Module variables, timers, mounted views, Zustand stores, and ports are projections/transports and can never be the only copy of product truth.
- Reconstruction must be idempotent and revision-bound. Multiple contexts waking together must not start duplicate producers or reapply a completed command.
- Offscreen documents can outlive a worker; discover and reconcile existing contexts before creating another.
- Reconnection uses a revision-bound lease/handshake so concurrent worker, popup, HUD, and alarm wakeups cannot create duplicate injectors, recorders, or producer effects. An alarm may wake late; correctness derives from durable timestamps and intent, not exact wake time.
- This story must preserve the no-loss/idempotency guarantees from Stories 1.12-1.17, not paper over them with UI state.
- **Ownership:** this story owns `AC-16.1`–`AC-16.4`, `AC-NFR-5.1`, and `AC-NFR-7.1`; AD-12 is a binding constraint. Popup regression must show the active summary with `Focus recording controls` and `Stop recording`, and must not expose Start.

### Project Structure Notes

- Expected areas: `src/use-cases/session/`, `src/use-cases/projections/`, `src/infrastructure/chrome/coordinator/`, synchronous worker entry, alarm adapter, repositories, surface hydration, and browser lifecycle tests.
- Keep Chrome APIs in adapters; the reconstruction reducer and conflict rules remain testable without Chrome/React.

### Testing Requirements

- Built-extension tests must truly suspend/restart the worker and clear memory. Add popup close/reopen, offscreen existing/missing, pause/finalize states, concurrent wake, and duplicate-message cases.
- Bind evidence to `AC-16.*`, `AC-NFR-5.1`, and `AC-NFR-7.1`.

### Latest Technical Information

- Chrome's official MV3 guidance continues to require service workers in place of persistent background pages and recommends offscreen documents for packaged DOM/media work. Correctness must not depend on extending worker lifetime.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 1.20]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-16, NFR-5, NFR-7]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-3 through AD-5, AD-12]
- [Source: Chrome Extensions service-worker migration — https://developer.chrome.com/docs/extensions/develop/migrate/to-service-workers]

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
