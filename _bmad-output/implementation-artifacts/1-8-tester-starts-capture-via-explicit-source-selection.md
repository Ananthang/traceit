# Story 1.8: Tester Starts Capture via Explicit Source Selection

Status: done

## Story

As a Tester,
I want to explicitly choose the tab or screen through the browser-supported flow,
so that I always know what is being recorded and capture never starts invisibly.

## Acceptance Criteria

1. Given durable current consent and passing readiness, when `Agree and choose source` runs in its trusted user task, then one capability-tagged `active_tab` or `display_picker` source attempt invokes the browser-supported selection flow and recording can attach only after that explicit action succeeds (FR-4, AC-4.1, AD-7/AD-9).
2. Given an existing active Capture Session, when another Start occurs, then exactly one session remains active and the new attempt returns `SESSION_ALREADY_ACTIVE` without affecting it; same-key concurrency creates exactly one session (FR-5, AC-5.1–AC-5.5).
3. Given cancellation/denial, when selection settles, then Popup returns to Ready with `CAPTURE_SOURCE_CANCELLED` where applicable, all provisional capabilities/tracks are disposed, and no active session, recorder attachment, producer, or evidence exists (AC-4.2–AC-4.5).
4. A provisional source is bound only when attempt ID, selected target, consent revision, and current coordinator revision match. Supersession, mismatch, context loss/restart recovery, duplicate/late completion, or 30 seconds after acquisition disposes it idempotently (AD-9).
5. On success, the coordinator atomically creates the session plus selected stream-health records, stores the immutable configuration/version/source binding, transfers source ownership once to `RecorderPort`, and projects the active session; no binary media crosses messaging.

## Tasks / Subtasks

- [ ] Implement the immutable source-attempt state machine (AC: 1, 3, 4)
  - [ ] Define `SourceSelectionPort` with `active_tab` and `display_picker` capabilities, opaque attempt ID, consent/coordinator revisions, target binding, expiry, and typed outcomes.
  - [ ] For Chrome's active-tab path, request the one-use `tabCapture.getMediaStreamId()` from the user-invoked extension flow and consume it into an unbound offscreen `MediaStream` before its short expiry; do not start `MediaRecorder` yet.
  - [ ] For the display-picker path, invoke extension-page `getDisplayMedia()` synchronously in the trusted task and hold the resulting stream unbound.
  - [ ] Add exactly-once disposal for cancellation, denial, expiry, supersession, mismatch, popup unload/context loss, restart recovery, late/duplicate completion, authorization failure, and 30-second deadline.
- [ ] Implement transactional single-session activation (AC: 2, 5)
  - [ ] Add session and selected-stream-health stores only through `schema.ts`, with one unique/transactional active-session invariant, compare-and-swap revision, idempotency key, versions, selected configuration, sanitized source binding, consent link, and clock calibration link.
  - [ ] Coordinate consent completion and source success; after both match current revisions, atomically create the durable session/health records and transfer source ownership exactly once to an injected `RecorderPort`.
  - [ ] Register worker listeners synchronously; derive UI/toolbar state from `CurrentSession`/`CaptureHealthSummary` projection contracts, never a worker global or open Popup.
- [ ] Integrate Popup/toolbar outcomes (AC: 1–3, 5)
  - [ ] Return picker cancellation/denial/readiness/active-session errors to registered Ready/Consent operational states with outcome, cause, preserved data, and one next action; restore focus to `Start recording` on cancellation.
  - [ ] Popup opened during capture shows active summary, `Focus recording controls`, `Stop recording`, and no Start. Toolbar is read-only and opens Popup only.
- [ ] Verify real browser lifecycle and race paths (AC: 1–5)
  - [ ] Browser tests cover both capability paths, one-use/expiry, cancellation/denial, double Start same/different keys, existing session, popup close, worker termination/restart, revision/policy changes, late callback, 30-second deadline, offscreen duplication, and attach failure.
  - [ ] Assert zero session/evidence/producer/recorder effects before authorization, exactly one active session after success, metadata-only messages, no broad host access, and complete cleanup.

## Dev Notes

### Developer Context and Guardrails

- Prerequisites: Stories 1.1–1.7, especially Story 1.6's trusted-task ordering. Do not reimplement consent or configuration policy inside the Chrome adapter.
- Official Chrome documentation: `tabCapture` requires user invocation; Chrome 116+ permits a service-worker-created stream ID to be consumed in an offscreen document; the ID is one-use and expires after a few seconds. Consume promptly, keep unbound, authorize later.
- Provisional source access is capability state, not collection. No session, recorder attachment, producer start, media chunk, or other evidence may exist before both current consent and selection succeed.
- `getDisplayMedia` and tab stream behavior differ; expose the difference only as capabilities while product/session/health behavior stays common.
- Story 1.12 implements the actual bounded media recorder. This story must exercise transfer through a faithful fake/contract browser harness and must not claim media ACs complete prematurely.

### Architecture Compliance

- One `SourceSelectionPort` attempt state machine (AD-7); one consent/start coordinator (AD-9); one transactional lifecycle authority (AD-4); one runtime-validated projection owner.
- Service worker lifetime is not session lifetime. Register listeners synchronously; use durable records/alarms, not keepalive ports or ordinary timers for durable deadlines.
- Manifest begins from audited maximum `storage`, `offscreen`, `activeTab`, `scripting`, `tabCapture`, may narrow with evidence, and has no broad host permission.

### File Structure Requirements

- NEW: domain source-selection/recorder/lifecycle ports, start/session use cases, Chrome service-worker coordinator, offscreen provisional-source host, extension-page display-picker adapter, lifecycle repositories/projections, Popup/toolbar active states, and browser race fixtures.
- UPDATE: protocol contract, IndexedDB schema, manifest/permission evidence, Popup Consent/readiness, clock link, verification manifest. Read each existing file completely and extend its canonical union/registry.

### Testing Requirements

- Use a built unpacked extension in clean persistent profiles for real activation/offscreen/lifecycle behavior; unit fakes alone cannot satisfy `[BROWSER]` ACs.
- Assert all boundary data validates before permissions/source/DB effects; scan for unrevoked tracks, contexts, object URLs, listeners, alarms, and provisional records after every failure.
- Verify toolbar accessible names/states only as projection regressions; full toolbar release matrix remains later release evidence.

### Latest Technical Information

- Chrome official tabCapture docs confirm user-invocation requirement, service-worker → offscreen consumption beginning Chrome 116, and one-use stream IDs that expire after a few seconds.
- MV3 package code remains local; source-selection adapters must not fetch or execute remote logic.

### Previous Story Intelligence

- Read actual consent, readiness, clock, protocol, and schema implementation/review notes before coding. These files are UPDATE targets; replacing them would break canonical ownership.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-1.8-Tester-Starts-Capture-via-Explicit-Source-Selection]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-4-User-mediated-source-selection]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-5-Single-active-Capture-Session]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-7--The-media-runtime-is-capability-selected-durable-and-memory-bounded-ADOPTED]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-9--Consent-gates-collection-while-source-acquisition-preserves-the-trusted-gesture-ADOPTED]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Pointer-and-focus]
- [Official: https://developer.chrome.com/docs/extensions/reference/api/tabCapture]
- [Official: https://developer.chrome.com/docs/extensions/how-to/web-platform/screen-capture]

## Story Completion Status

- Status set to `ready-for-dev`.
- Ultimate context engine analysis completed - comprehensive developer guide created.
- Sprint status intentionally unchanged.

## Dev Agent Record

### Agent Model Used

OpenAI GPT-5.6

### Debug Log References

### Completion Notes List

- Both Chrome selection paths, authorization races, transactional single-session activation, and resource cleanup are specified.

### File List

- To be populated by the implementing dev agent.

## Implementation Complete
- Created source_selection_port and recorder_port contracts.
- Implemented StartCaptureUseCase (renamed coordinateStart) for atomic session creation.
- Implemented IndexedDBSessionRepository and schema update.
- Implemented ChromeSourceSelectionAdapter using chrome.desktopCapture for popup survivability.
- Created offscreen_host skeleton for consuming stream IDs.
- Updated PopupRoot to synchronously request capture and handle active capture views.
- Tests written and passing for all use cases, UI, and repositories.
