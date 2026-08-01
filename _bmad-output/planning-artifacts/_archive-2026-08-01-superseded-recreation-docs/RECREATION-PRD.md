---
title: Tracet Recreation Product Requirements
status: final
created: 2026-07-17
updated: 2026-07-28
product: Tracet
build_mode: greenfield
document_role: Functional product contract for a clean-room build in a new repository
owns:
  - Functional requirements (FR-*)
  - Non-functional requirements (NFR-*)
  - Functional acceptance criteria (AC-*)
  - Success metrics (SM-*)
does_not_own:
  - Interaction, visual, and accessibility criteria (see RECREATION-UX-DESIGN.md, UX-*)
  - Structural and quality criteria (see RECREATION-ARCHITECTURE.md, ARCH-*)
  - Sequencing, stories, traceability, and verification reporting (see RECREATION-PLAN.md)
sources:
  - Historical Tracet implementation (evidence only; not carried into the new repository)
  - RECREATION-UX-DESIGN.md
  - RECREATION-ARCHITECTURE.md
---

# Tracet Recreation PRD

## 0. Document Purpose and Contract Rules

This PRD defines the product behavior the rebuilt Tracet must exhibit. It is written for a **greenfield build**: a new, empty repository seeded only by this document set. The prior implementation is historical evidence about the problem domain. It is not present in the new repository, is not a migration source, and is never an acceptable justification for a design decision.

### 0.1 Identifier ownership

Every requirement in this document set has exactly one owning document. No document restates another document's acceptance criteria; it references the ID.

| ID prefix | Meaning                                       | Owning document              |
| --------- | --------------------------------------------- | ---------------------------- |
| `FR-n`    | Functional requirement                        | This document                |
| `NFR-n`   | Non-functional requirement                    | This document                |
| `AC-n.m`  | Acceptance criterion `m` of `FR-n`            | This document                |
| `AC-NFR-n.m` | Acceptance criterion `m` of `NFR-n`        | This document                |
| `SM-n`    | Success metric                                | This document                |
| `UX-n`    | Interaction, visual, or accessibility criterion | RECREATION-UX-DESIGN.md    |
| `ARCH-n`  | Structural or quality criterion               | RECREATION-ARCHITECTURE.md   |
| `S-n`     | Implementation story                          | RECREATION-PLAN.md           |

### 0.2 Acceptance criterion rules

1. Every acceptance criterion is **atomic**: one assertion, one pass/fail outcome. A criterion containing "and" that could half-pass must be split.
2. Every acceptance criterion carries a **verification class**:
   - `[UI]` — user-visible. Requires at least one Playwright assertion referencing this AC ID. May also have lower-layer tests.
   - `[LOGIC]` — deterministic behavior. Requires unit, contract, or repository-integration tests.
   - `[BROWSER]` — browser lifecycle or extension-runtime behavior. Requires a browser-integration or Playwright test.
   - `[MANUAL]` — cannot be automated with acceptable fidelity. Requires a recorded manual check with scope, date, operator, and outcome.
3. Every acceptance criterion is either **implemented and traced**, or explicitly listed as **unverified** in the verification report. Silence is not a pass. See RECREATION-PLAN.md §12–§14.
4. A criterion may not be marked satisfied because a related criterion passed. Traceability is per ID.

## 1. Product Thesis

Tracet helps a tester turn a hard-to-explain browser bug into a portable, privacy-reviewed evidence package that a developer can investigate without reproducing the original session.

The product succeeds when capture is trustworthy, evidence is synchronized, sensitive data is controllable, and the exported report is understandable without requiring the recipient to install Tracet.

## 2. Domain Evidence from the Prior Implementation

The prior implementation is not being ported. It is recorded here only as validated knowledge about the problem, so the rebuild does not rediscover it.

### 2.1 Behavior proven feasible

- Chrome Manifest V3 extension with popup, service worker, content script, main-world injection, and an extension viewer page.
- Start, pause, resume, stop, elapsed-time display, draggable page HUD, and extension badge states.
- Display-media recording with audio and WebM output.
- Capture of console calls, fetch/XHR activity, clicks, submits, scrolls, and navigation-related actions.
- Local session and event persistence in IndexedDB.
- Bounded recording duration and bounded in-memory queues.
- Parsing of `.tracet` ZIP archives and MP4 metadata, including a v1.0 to v1.1 mapper.

### 2.2 Failure modes observed, which this contract forbids

- The viewer imported data but never delivered playback, a synchronized timeline, inspection, search, or redaction.
- An export command existed in the UI and type contracts with no complete runtime path behind it.
- Sensitive headers were excluded while body redaction was a no-op, so captured bodies could carry secrets.
- Recording state was duplicated across component state, persisted UI state, content-script state, injected-page state, and a non-durable service-worker variable.
- Video accumulated in memory and crossed contexts as a large numeric array.
- Popup, HUD, and viewer used three unrelated visual systems and duplicated controls.
- Capture degradation, storage pressure, permission loss, interrupted sessions, and partial-data recovery were not modeled as product states.
- Type contracts described functionality the runtime did not implement.

### 2.3 Consequence for this build

The rebuild preserves the user job. It does not preserve the state topology, the export stubs, the visual fragmentation, or the optimistic UI lifecycle. Requirements below are written so that each failure mode in §2.2 has a named requirement that prevents it.

## 3. Users and Jobs To Be Done

### 3.1 Primary users

- **Tester:** captures a browser failure and prepares a report that is safe to share.
- **Developer:** opens the report, understands the sequence, and locates the likely failure point.

### 3.2 Secondary user

- **Engineering or QA lead:** needs confidence that reports are complete enough to act on and do not leak sensitive data.

### 3.3 Jobs To Be Done

- When a browser bug occurs, capture the visual result and technical context without changing the test flow.
- When the recording ends, verify what was captured and remove evidence that must not be shared.
- When receiving a report, move between the video and technical events on one clock.
- When capture partially fails, preserve useful evidence and explain exactly what is missing.
- When an old archive is opened, preserve readability through an explicit compatibility policy.

## 4. Key User Journeys

### UJ-1: Maya captures an intermittent checkout failure

Maya is a QA engineer validating a release candidate. She opens the popup, names the session, confirms the active tab and capture options, and starts. The popup closes and a compact HUD shows that capture is active. She reproduces the failure, adds a marker, stops, and lands in Review. Tracet shows one degraded network-body stream but confirms that video, console, request metadata, and actions are complete. Maya removes a token-like console value, confirms the export contents, and downloads a report.

**Climax:** Maya sees a clear privacy summary and a playable sequence around the failure marker before export.

### UJ-2: Dev investigates without installing Tracet

Dev receives a `.tracet` archive and opens it in the standalone local viewer. The report validates, then opens at Maya's marker. Dev selects a failed request; the video seeks to the same moment and the console panel reveals the adjacent exception. Dev copies a sanitized request summary into the issue.

**Climax:** Dev understands the failure sequence without reproducing it or installing the recorder.

### UJ-3: Maya recovers an interrupted session

During a long test, Maya closes the popup and the extension service worker is suspended. Capture continues in its durable runtime. When she reopens the popup, it derives the current session from persisted state. After a tab reload interrupts one telemetry source, the HUD announces degraded capture. Maya stops and reviews the recovered, explicitly partial report.

**Climax:** Tracet preserves usable evidence and never presents a partial report as complete.

## 5. Glossary

- **Capture Session:** One bounded period in which Tracet collects selected evidence.
- **Evidence Stream:** A timestamped source: video, audio, console, network, action, navigation, or marker.
- **Marker:** A user-created timestamp with an optional note.
- **Capture Health:** Per-stream status: healthy, degraded, failed, unavailable, or stopped.
- **Review:** The required checkpoint between capture and export.
- **Redaction:** Removal or replacement of sensitive content before export.
- **Report:** The portable output produced from a reviewed Capture Session.
- **Archive:** A versioned `.tracet` package containing a manifest, media, normalized events, integrity data, and optional attachments.
- **Viewer:** The local application that validates and presents a Report.
- **Session Library:** The local list of Capture Sessions retained on the recording device.

## 6. Product Principles

1. **Evidence before decoration:** the UI prioritizes capture health, sequence, and inspectable data.
2. **Durable by default:** closing a popup or suspending a service worker must not silently destroy a session.
3. **Privacy before export:** captured data is not automatically safe to share.
4. **Honest degradation:** partial evidence is useful only when missing streams are explicit.
5. **One journey, three surfaces:** prepare in the popup, control with the HUD, investigate in Review/Viewer.
6. **Local first:** MVP requires no account, cloud service, or external telemetry.

## 7. Features, Functional Requirements, and Acceptance Criteria

### 7.1 Prepare and Start

#### FR-1: Readiness check

The Tester can see the target tab/source, required permissions, storage readiness, and selected Evidence Streams before starting UJ-1.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-1.1 | `[UI]` | The popup Ready state displays the target tab title and sanitized source host. |
| AC-1.2 | `[UI]` | The popup Ready state displays the permission status required for the selected Evidence Streams. |
| AC-1.3 | `[UI]` | The popup Ready state displays available storage headroom and the configured storage budget. |
| AC-1.4 | `[UI]` | The popup Ready state lists the Evidence Streams that will be captured. |
| AC-1.5 | `[UI]` | Start is disabled while at least one blocking readiness issue is present. |
| AC-1.6 | `[UI]` | Each blocking readiness issue renders exactly one named corrective action control. |
| AC-1.7 | `[UI]` | While readiness is being computed, the popup renders skeleton rows matching the final layout and Start remains disabled. |
| AC-1.8 | `[LOGIC]` | The readiness projection is derived from durable state and runtime capability probes, never from component-local state. |
| AC-1.9 | `[LOGIC]` | An unsupported page or missing API capability produces a typed blocking readiness issue with a stable error code. |

#### FR-2: Capture options

The Tester can enable or disable video, audio, console, network metadata, network bodies, and user actions before capture.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-2.1 | `[UI]` | Each of video, audio, console, network metadata, network bodies, and user actions has an independent control in the popup. |
| AC-2.2 | `[LOGIC]` | On a profile with no stored preferences, network bodies and typed field values default to disabled. |
| AC-2.3 | `[LOGIC]` | The selected configuration is written into the Capture Session record at start. |
| AC-2.4 | `[LOGIC]` | The recorded configuration is immutable for the lifetime of the Capture Session. |
| AC-2.5 | `[UI]` | An option disabled by a dependency remains visible and states the reason it is unavailable. |
| AC-2.6 | `[LOGIC]` | Disabling a stream before start prevents its adapter from being installed at all, not merely filtered later. |

#### FR-3: Session identity

The Tester can provide a session title and optional short context before or after capture.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-3.1 | `[UI]` | The popup Ready state accepts a session title before start. |
| AC-3.2 | `[LOGIC]` | A session started without a title receives a deterministic timestamp-derived name from the session start time. |
| AC-3.3 | `[UI]` | The session can be renamed in Review and the new name appears in the Session Library. |
| AC-3.4 | `[LOGIC]` | Titles are trimmed, length-limited, and reject control characters without discarding the session. |
| AC-3.5 | `[UI]` | An optional short context note can be added or edited in Review. |

#### FR-4: User-mediated source selection

Tracet starts media capture only after an explicit user action and presents the browser's supported source-selection flow.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-4.1 | `[BROWSER]` | Media capture is requested only within a user-activation context initiated by the Start control. |
| AC-4.2 | `[BROWSER]` | Cancelling the browser source picker returns the popup to Ready. |
| AC-4.3 | `[LOGIC]` | Cancelling the source picker leaves no Capture Session in an active or recording state. |
| AC-4.4 | `[LOGIC]` | Source-picker cancellation is reported with the stable error code `CAPTURE_SOURCE_CANCELLED`. |
| AC-4.5 | `[UI]` | A denied capture permission is shown as a readiness blocker with a corrective action, not as a failed recording. |

### 7.2 Recording Control and Health

#### FR-5: Single active Capture Session

The Tester can start only one Capture Session per browser profile at a time.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-5.1 | `[UI]` | A popup opened while a session is active shows the active session summary instead of the Ready state. |
| AC-5.2 | `[UI]` | That popup offers Focus HUD and Stop, and does not offer Start. |
| AC-5.3 | `[LOGIC]` | A start command issued while a session is active is rejected with the stable error code `SESSION_ALREADY_ACTIVE`. |
| AC-5.4 | `[LOGIC]` | Two concurrent start commands with the same idempotency key create exactly one Capture Session. |
| AC-5.5 | `[LOGIC]` | Two concurrent start commands with different idempotency keys result in exactly one active session and one typed rejection. |

#### FR-6: Recording controls

The HUD provides elapsed active time, pause/resume, add Marker, and stop for UJ-1.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-6.1 | `[UI]` | The HUD displays elapsed active time and updates it at least once per second while recording. |
| AC-6.2 | `[UI]` | Pause and Resume are never presented simultaneously; the applicable one occupies the same position. |
| AC-6.3 | `[UI]` | Add Marker is available in recording and paused states and records a Marker at the current session offset. |
| AC-6.4 | `[UI]` | Stop is present in every active state. |
| AC-6.5 | `[UI]` | Actions invalid for the current state are not rendered, rather than rendered disabled. |
| AC-6.6 | `[UI]` | Every control reports success or failure; a failed command never leaves the control in a pending state. |
| AC-6.7 | `[LOGIC]` | Control commands are issued against the durable session and applied only after a confirmed result. |

#### FR-7: Capture health

The HUD communicates overall and per-stream Capture Health during recording.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-7.1 | `[UI]` | The HUD shows a single overall Capture Health state at all times during capture. |
| AC-7.2 | `[UI]` | Per-stream status, last event time, and failure cause are reachable from the HUD. |
| AC-7.3 | `[LOGIC]` | A stream transition to degraded or failed is reflected in the durable health record within five seconds of detection. |
| AC-7.4 | `[UI]` | Every health state is conveyed by icon and text in addition to color. |
| AC-7.5 | `[LOGIC]` | A failed stream does not stop, pause, or degrade any healthy stream. |
| AC-7.6 | `[UI]` | A health state change is announced to assistive technology exactly once per transition. |
| AC-7.7 | `[LOGIC]` | Each health transition persists a record with stream, status, interval, and cause code. |

#### FR-8: Pause semantics

Pause stops the configured telemetry and media timeline consistently; resume continues the same Capture Session.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-8.1 | `[LOGIC]` | Pause halts every enabled Evidence Stream, including media. |
| AC-8.2 | `[LOGIC]` | Paused duration is excluded from active duration. |
| AC-8.3 | `[LOGIC]` | Ordered pause and resume boundary events are persisted with session offsets. |
| AC-8.4 | `[LOGIC]` | No non-lifecycle event carries a session offset inside a paused interval. |
| AC-8.5 | `[LOGIC]` | Resume continues the same `sessionId` rather than creating a new session. |
| AC-8.6 | `[UI]` | The elapsed active timer is frozen while paused. |

#### FR-9: Stop and finalize

Stopping transitions through an explicit finalizing state and then opens Review.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-9.1 | `[UI]` | Stop moves the surface into an explicit stopping/finalizing state with progress text. |
| AC-9.2 | `[LOGIC]` | Repeated stop commands are idempotent and perform finalization work once. |
| AC-9.3 | `[LOGIC]` | Pending events and media chunks are drained before the session becomes `ready`. |
| AC-9.4 | `[LOGIC]` | Any evidence that cannot be drained is recorded as an explicit gap and the session becomes `partial`. |
| AC-9.5 | `[UI]` | A finalization failure produces a recoverable state with a retry action, never a success message. |
| AC-9.6 | `[UI]` | Review opens automatically once finalization completes. |

#### FR-10: Recording limits

Tracet enforces a configurable safety limit for duration and storage growth.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-10.1 | `[LOGIC]` | Maximum session duration and maximum session storage growth are configurable settings with documented defaults. |
| AC-10.2 | `[UI]` | A warning is shown before either limit is reached. |
| AC-10.3 | `[LOGIC]` | Reaching a limit auto-stops the session through the normal finalization path. |
| AC-10.4 | `[LOGIC]` | The limit that triggered an auto-stop is persisted as the session's stop reason. |
| AC-10.5 | `[UI]` | The stop reason is visible in Review and in the Session Library row. |

### 7.3 Evidence Capture

#### FR-11: Synchronized evidence

Every Evidence Stream uses a common session-relative clock suitable for cross-panel seeking in UJ-2.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-11.1 | `[LOGIC]` | Every persisted record carries a `sessionOffsetMs` derived from a recorded clock calibration. |
| AC-11.2 | `[LOGIC]` | Records with equal offsets are ordered deterministically by a documented tiebreak rule. |
| AC-11.3 | `[LOGIC]` | Drift correction is applied to future normalized records and never rewrites stored source timestamps. |
| AC-11.4 | `[BROWSER]` | In the reference workload, p95 alignment error between a visible user action and its timeline event is at most 100 ms. |
| AC-11.5 | `[UI]` | Selecting a timestamped event in Review seeks media to the same session offset. |

#### FR-12: Console evidence

Tracet captures console level, safe serialized arguments, source context when available, and timestamp.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-12.1 | `[LOGIC]` | Console level, serialized arguments, and session offset are captured for each supported console method. |
| AC-12.2 | `[LOGIC]` | Source context is captured when the runtime exposes it and marked unavailable when it does not. |
| AC-12.3 | `[LOGIC]` | Circular references, BigInt, DOM nodes, functions, symbols, and throwing getters are serialized safely without throwing. |
| AC-12.4 | `[LOGIC]` | Serialization enforces depth, item-count, string-length, and total-byte limits and marks truncation explicitly. |
| AC-12.5 | `[LOGIC]` | Tracet's own diagnostic output is never captured as evidence. |
| AC-12.6 | `[BROWSER]` | Console interception preserves the page's original console behavior, return values, and argument identity. |

#### FR-13: Network evidence

Tracet captures request method, sanitized URL, timing, status/outcome, and selected headers/body fields for fetch and XHR.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-13.1 | `[LOGIC]` | Method, sanitized URL, start/end offsets, and outcome or status are captured for fetch requests. |
| AC-13.2 | `[LOGIC]` | The same fields are captured for XHR requests. |
| AC-13.3 | `[LOGIC]` | Denylisted headers and credential material are never written to persistent storage. |
| AC-13.4 | `[LOGIC]` | URL query parameters matching the sensitive-parameter policy are replaced before persistence. |
| AC-13.5 | `[LOGIC]` | Response data that the runtime cannot expose is recorded as `unavailable` with a reason, never as empty. |
| AC-13.6 | `[LOGIC]` | Body capture is performed only when enabled and only within the configured origin, content-type, and byte limits. |
| AC-13.7 | `[LOGIC]` | A body rejected by policy is recorded as excluded with the policy reason. |
| AC-13.8 | `[BROWSER]` | Interception preserves native fetch and XHR semantics including thrown errors, aborts, streaming, and promise timing. |
| AC-13.9 | `[UI]` | Coverage limits are disclosed in the product where network evidence is presented. |

#### FR-14: User action evidence

Tracet captures meaningful clicks, submits, scroll milestones, navigation, and Markers without storing raw passwords or unrestricted typed values.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-14.1 | `[LOGIC]` | Clicks on interactive elements are captured with a stable, privacy-safe target descriptor. |
| AC-14.2 | `[LOGIC]` | Form submits are captured without field values unless typed-value capture is explicitly enabled. |
| AC-14.3 | `[LOGIC]` | Values from password and file inputs are never captured under any configuration. |
| AC-14.4 | `[LOGIC]` | Scroll activity is captured as bounded milestones rather than continuous samples. |
| AC-14.5 | `[LOGIC]` | Navigation and reload are captured as timeline boundary events. |
| AC-14.6 | `[LOGIC]` | Markers are persisted with session offset and optional note. |
| AC-14.7 | `[LOGIC]` | Target descriptors exclude free text that could contain personal data beyond the configured policy. |

#### FR-15: Media evidence

Tracet records the selected visual source and optional audio in bounded chunks.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-15.1 | `[BROWSER]` | Media is written to durable storage in bounded chunks during capture, not at stop. |
| AC-15.2 | `[LOGIC]` | Chunks carry start and end offsets, byte length, and an integrity checksum. |
| AC-15.3 | `[BROWSER]` | Ending the shared stream from browser UI triggers finalization. |
| AC-15.4 | `[UI]` | A stream ended externally is reported with its cause and preserved data, not as a silent stop. |
| AC-15.5 | `[LOGIC]` | Complete media is never transferred through the extension messaging channel as a single value. |
| AC-15.6 | `[LOGIC]` | Audio, when enabled, is captured on the same clock as video and marked unavailable when the source provides none. |

### 7.4 Reliability and Recovery

#### FR-16: Durable session source of truth

The active Capture Session can be reconstructed after popup closure or service-worker suspension for UJ-3.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-16.1 | `[BROWSER]` | Reopening the popup after closing it during capture shows the correct active session state. |
| AC-16.2 | `[BROWSER]` | Session state survives a forced service-worker suspension and restart. |
| AC-16.3 | `[LOGIC]` | Session identity, tab/source binding, status, and health are read from durable storage, not process memory. |
| AC-16.4 | `[BROWSER]` | Elapsed active time after recovery matches the durable record rather than restarting from zero. |

#### FR-17: Delivery guarantees

Captured events have stable IDs and can be retried without creating duplicates.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-17.1 | `[LOGIC]` | Every event carries a stable `(sessionId, producerId, sequence)` identity. |
| AC-17.2 | `[LOGIC]` | Replaying an unacknowledged batch produces no duplicate stored events. |
| AC-17.3 | `[LOGIC]` | An acknowledged batch is not resent. |
| AC-17.4 | `[LOGIC]` | Batch commit and acknowledgement watermark update occur in a single transaction. |
| AC-17.5 | `[LOGIC]` | Queue overflow writes a durable gap record with first and last dropped sequence and a reason. |
| AC-17.6 | `[LOGIC]` | Out-of-order batches are stored in correct sequence order without loss. |

#### FR-18: Interrupted-session recovery

On startup, Tracet detects sessions that did not finalize cleanly and offers Recover, Review Partial Session, or Delete.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-18.1 | `[LOGIC]` | Startup reconciliation identifies every session left in a non-terminal state. |
| AC-18.2 | `[UI]` | An interrupted session is presented with Recover, Review Partial Session, and Delete actions. |
| AC-18.3 | `[LOGIC]` | Recovery never transitions an interrupted session to `ready` without finalizing its expected streams. |
| AC-18.4 | `[LOGIC]` | A session that cannot be fully finalized becomes `partial` with recorded gaps. |
| AC-18.5 | `[UI]` | Deleting an interrupted session requires confirmation naming the session. |

#### FR-19: Storage pressure

Tracet detects quota pressure before writes fail and applies the user's configured policy.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-19.1 | `[LOGIC]` | Storage headroom is evaluated before capture starts and periodically during capture. |
| AC-19.2 | `[UI]` | Detected storage pressure produces a persistent warning naming the largest sessions and a route to Settings. |
| AC-19.3 | `[LOGIC]` | No session or evidence is deleted automatically without a prior explicit user opt-in. |
| AC-19.4 | `[LOGIC]` | A failed write identifies which evidence was not persisted and records it as a gap. |
| AC-19.5 | `[LOGIC]` | Quota failure during capture degrades the affected stream rather than terminating healthy streams. |

### 7.5 Review, Privacy, and Export

#### FR-20: Review workspace

The Tester can play video, navigate a shared timeline, inspect/filter Evidence Streams, edit title/context, and add or edit Markers.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-20.1 | `[UI]` | Review plays the captured media with persistent, always-visible playback controls. |
| AC-20.2 | `[UI]` | A shared timeline shows markers, actions, console severity, network outcomes, pause gaps, and degradation intervals. |
| AC-20.3 | `[UI]` | Selecting a timeline or list event highlights it and reveals its detail in the Inspector. |
| AC-20.4 | `[UI]` | Selecting a timestamped event seeks media to the matching offset when follow-selection is enabled. |
| AC-20.5 | `[UI]` | Adjacent events around the selection remain visible after selection. |
| AC-20.6 | `[UI]` | Title and context can be edited and persist. |
| AC-20.7 | `[UI]` | Markers can be added, renamed, and removed during Review. |
| AC-20.8 | `[UI]` | A session with no media shows a usable technical timeline and an explicit missing-media state. |

#### FR-21: Required privacy review

Every export passes through a Review summary that shows included streams, sensitive-data warnings, redactions, and known gaps.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-21.1 | `[UI]` | The export flow presents a summary of included streams before any file is produced. |
| AC-21.2 | `[UI]` | The summary lists outstanding sensitive-data warnings with their stream and field class. |
| AC-21.3 | `[UI]` | The summary lists applied redactions and known capture gaps. |
| AC-21.4 | `[UI]` | Export cannot proceed without an explicit confirmation action on the summary. |
| AC-21.5 | `[LOGIC]` | No code path produces an Archive without passing through the same privacy-review operation. |
| AC-21.6 | `[UI]` | An unresolved warning can be accepted only through an explicit acknowledgement that is recorded in the Archive manifest. |

#### FR-22: Redaction controls

The Tester can exclude an event, redact a field/value, or exclude an entire Evidence Stream from the Report.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-22.1 | `[UI]` | An individual event can be excluded from the Report. |
| AC-22.2 | `[UI]` | An individual field or value can be redacted or replaced. |
| AC-22.3 | `[UI]` | An entire Evidence Stream can be excluded from the Report. |
| AC-22.4 | `[LOGIC]` | Redactions are stored as reversible change records and applied to a derived export projection. |
| AC-22.5 | `[LOGIC]` | The stored Capture Session is unchanged by redaction unless the user chooses permanent deletion. |
| AC-22.6 | `[UI]` | Every redaction can be undone and the whole set can be reset. |
| AC-22.7 | `[LOGIC]` | The export preview and the exported Archive are generated from the same projection. |
| AC-22.8 | `[LOGIC]` | Copy actions in the Inspector use the redacted projection, not raw records. |

#### FR-23: Versioned export

The Tester can export one self-describing `.tracet` Archive.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-23.1 | `[LOGIC]` | The Archive manifest declares schema version and minimum viewer version. |
| AC-23.2 | `[LOGIC]` | The Archive contains per-entry checksums and an integrity algorithm identifier. |
| AC-23.3 | `[LOGIC]` | The Archive contains a Capture Health summary including declared gaps. |
| AC-23.4 | `[LOGIC]` | The Archive contains a privacy summary including redaction count and unresolved warning count. |
| AC-23.5 | `[LOGIC]` | The Archive contains normalized events and referenced media entries. |
| AC-23.6 | `[LOGIC]` | An Archive produced from a fixed session is byte-stable for its normalized JSON entries. |

#### FR-24: Safe export completion

Export reports progress, supports cancellation before final download, and leaves the Capture Session available for retry.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-24.1 | `[UI]` | Export displays staged progress. |
| AC-24.2 | `[UI]` | Export can be cancelled before the download is offered. |
| AC-24.3 | `[LOGIC]` | A cancelled or failed export leaves the source Capture Session intact and exportable. |
| AC-24.4 | `[LOGIC]` | A failed export never produces a partial file presented as a Report. |
| AC-24.5 | `[UI]` | A failed export reports cause, preserved data, and a Retry action. |

### 7.6 Import, Viewer, and Local Library

#### FR-25: Import validation

The Viewer validates file type, schema support, required entries, limits, and checksums before rendering UJ-2.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-25.1 | `[LOGIC]` | File type and archive structure are validated before any entry is extracted. |
| AC-25.2 | `[LOGIC]` | Entry count, per-entry size, total uncompressed size, path depth, and filename rules are enforced before extraction. |
| AC-25.3 | `[LOGIC]` | Path traversal, duplicate critical entries, and absolute paths are rejected. |
| AC-25.4 | `[LOGIC]` | Checksum mismatch rejects the Archive with a specific error. |
| AC-25.5 | `[LOGIC]` | An unsupported schema version is rejected with its detected version and the supported range. |
| AC-25.6 | `[LOGIC]` | No content from an Archive is executed, evaluated, or injected as markup. |
| AC-25.7 | `[UI]` | Every rejection states the specific cause and a next action rather than a generic failure. |
| AC-25.8 | `[UI]` | Validation progress is shown by stage for large Archives. |

#### FR-26: Backward compatibility

The Viewer supports v1.0/v1.1 inputs through isolated compatibility adapters where technically possible.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-26.1 | `[LOGIC]` | Supported legacy Archives normalize into the current domain model through an isolated adapter. |
| AC-26.2 | `[LOGIC]` | Legacy conversion never mutates the source file. |
| AC-26.3 | `[LOGIC]` | Fields absent from a legacy format are reported as unavailable rather than defaulted. |
| AC-26.4 | `[UI]` | An opened legacy Report discloses its source format and any unavailable capability. |
| AC-26.5 | `[LOGIC]` | Legacy shapes do not appear in Viewer or Review code outside the adapter boundary. |

#### FR-27: Investigation tools

The Developer can filter by stream, severity, method, status, and text; inspect details; copy sanitized summaries; and change playback speed.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-27.1 | `[UI]` | Evidence can be filtered by stream type. |
| AC-27.2 | `[UI]` | Evidence can be filtered by severity and by network outcome or status. |
| AC-27.3 | `[UI]` | Evidence can be filtered by free-text search. |
| AC-27.4 | `[UI]` | Applying or clearing a filter does not change playback position. |
| AC-27.5 | `[UI]` | Playback speed can be changed and the timeline remains aligned. |
| AC-27.6 | `[UI]` | A selected event's detail can be copied as a sanitized summary. |
| AC-27.7 | `[UI]` | Every filtered result and detail panel is reachable by keyboard alone. |
| AC-27.8 | `[UI]` | An empty filter result states that no evidence matched and offers to clear filters. |

#### FR-28: Session Library

The Tester can list, reopen, rename, export, and delete local Capture Sessions.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-28.1 | `[UI]` | The Library lists sessions with status, date, duration, size, capture gaps, and export state. |
| AC-28.2 | `[UI]` | A session can be opened into Review from the Library. |
| AC-28.3 | `[UI]` | A session can be renamed from the Library. |
| AC-28.4 | `[UI]` | A session can be exported or re-exported from the Library. |
| AC-28.5 | `[UI]` | Deletion requires a confirmation that names the affected session. |
| AC-28.6 | `[LOGIC]` | Deletion removes session, events, chunks, health, and review changes transactionally or leaves a resumable tombstone. |
| AC-28.7 | `[UI]` | The empty Library states that there are no sessions and offers Start Recording. |
| AC-28.8 | `[UI]` | A corrupt session remains listed with Recover and Delete actions rather than being hidden. |

### 7.7 Extension Platform and Distribution

#### FR-29: Extension update continuity

A published Tracet update must not destroy, orphan, or silently corrupt local evidence, and must not fail because Chrome updated the extension at an inconvenient moment.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-29.1 | `[LOGIC]` | A storage schema change between released versions runs a forward migration on first use, with the prior version's data preserved or explicitly reported as unreadable. |
| AC-29.2 | `[LOGIC]` | A migration failure leaves the previous data intact and surfaces a recoverable error rather than deleting or rewriting it. |
| AC-29.3 | `[BROWSER]` | An extension update or reload during an active Capture Session terminates capture through the normal finalization path and marks the session `partial` with the reason recorded. |
| AC-29.4 | `[UI]` | After an update that ends a session, the user is told what was preserved and where to find it. |
| AC-29.5 | `[LOGIC]` | A downgrade to an older version detects a newer schema and refuses to write, rather than corrupting records. |
| AC-29.6 | `[LOGIC]` | Extension version, storage schema version, protocol version, and Archive schema version are independent values, each recorded in every session. |

#### FR-30: Permission transparency

The Tester can understand what Tracet is permitted to do and why, before and after installation.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-30.1 | `[UI]` | Every permission Tracet requests has a plain-language justification reachable from within the product. |
| AC-30.2 | `[BROWSER]` | Permissions that are not required for the core job are requested at the point of use as optional permissions, not at install. |
| AC-30.3 | `[UI]` | A denied or revoked optional permission degrades the affected capability with an explanation and leaves the rest of the product usable. |
| AC-30.4 | `[LOGIC]` | The product never requests a permission that no implemented feature uses. |

## 8. MVP Scope

### 8.1 In scope

- Chrome desktop, Manifest V3.
- Popup readiness/start surface, compact HUD, Session Library, Review, and standalone local Viewer.
- Video, optional audio, console, fetch/XHR metadata, limited opt-in bodies, actions, navigation, and Markers.
- Durable chunk/event storage, recovery, capture-health reporting, required privacy review, redaction, `.tracet` export/import, and v1 compatibility adapter.
- Light and dark themes only where contrast can be verified; system theme is default.

### 8.2 Explicit non-goals for MVP

- Accounts, cloud storage, remote links, synchronization, or team workspaces.
- AI summaries, diagnosis, reproduction-step generation, or automatic issue writing.
- Jira, Linear, GitHub, Slack, Teams, or email integrations.
- Collaborative review or annotations.
- Firefox, Safari, Edge-specific support, or mobile browsers.
- MP4 metadata embedding as the canonical report format.
- Capturing all request/response bodies or typed form values by default.
- Claims of HIPAA, PCI-DSS, SOC 2, or GDPR compliance without a separate legal/security assessment.
- Monetization and licensing behavior.
- Migration of data produced by the prior implementation. Legacy support is limited to reading exported Archives (FR-26).
- Localization. MVP ships English only, but no string is hard-coded in a way that prevents adding `_locales` later.
- Enterprise managed-policy configuration, forced installation, and admin-controlled defaults.
- Distribution outside the Chrome Web Store, including sideloading instructions as a supported path.
- Chrome for Android, ChromeOS-specific capture surfaces, and Chromium forks.

## 9. Cross-Cutting Non-Functional Requirements

Each NFR carries its own acceptance criteria and a verification method. An NFR without a recorded result is reported as unverified.

### Performance

| ID | Requirement | AC | Class | Verification |
| --- | --- | --- | --- | --- |
| NFR-1 | Recording controls acknowledge commands within 250 ms at the UI boundary, excluding browser source-selection time. | AC-NFR-1.1 | `[BROWSER]` | Instrumented timing assertion in the browser performance suite. |
| NFR-2 | Capture adds no more than 10 ms p95 overhead to intercepted fetch/XHR calls in the reference workload. | AC-NFR-2.1 | `[BROWSER]` | Reference-page benchmark with adapters on and off. |
| NFR-3 | The Viewer renders and filters 10,000 events while remaining interactive. | AC-NFR-3.1 | `[UI]` | Playwright performance scenario with a 10,000-event golden Archive. |
| NFR-4 | Media memory remains bounded by chunk size and in-flight acknowledgements rather than session duration. | AC-NFR-4.1 | `[BROWSER]` | Long-session memory sampling with a declared ceiling. |

### Reliability

| ID | Requirement | AC | Class | Verification |
| --- | --- | --- | --- | --- |
| NFR-5 | No acknowledged event or media chunk is lost during tested popup closure and service-worker suspension scenarios. | AC-NFR-5.1 | `[BROWSER]` | Lifecycle matrix suite comparing emitted versus persisted records. |
| NFR-6 | All commands and writes are idempotent or carry conflict detection. | AC-NFR-6.1 | `[LOGIC]` | Duplicate-command and revision-conflict unit and repository tests. |
| NFR-7 | Capture Session status is derived from durable records after process restart. | AC-NFR-7.1 | `[BROWSER]` | Restart reconstruction tests with process memory cleared. |
| NFR-8 | Partial capture is labeled per stream and preserved when at least one useful stream exists. | AC-NFR-8.1 | `[LOGIC]` | Fault-injection tests per stream asserting `partial` and gap records. |

### Privacy and security

| ID | Requirement | AC | Class | Verification |
| --- | --- | --- | --- | --- |
| NFR-9 | Authorization, Cookie, Set-Cookie, proxy credentials, common API-key headers, passwords, and browser authentication material are never persisted. | AC-NFR-9.1 | `[LOGIC]` | Seeded-secret capture fixtures plus a persistent-store scan asserting zero hits. |
| NFR-10 | Network bodies and typed values require explicit opt-in and enforce size/type limits. | AC-NFR-10.1 | `[LOGIC]` | Policy unit tests across allowed, oversized, wrong-type, and cross-origin cases. |
| NFR-11 | Archive parsing treats all content as untrusted, rejects path traversal and decompression bombs, and never injects report HTML/scripts into the Viewer. | AC-NFR-11.1 | `[LOGIC]` | Malicious-fixture corpus with asserted rejection reasons and no script execution. |
| NFR-12 | No product analytics or captured evidence leaves the device in MVP. | AC-NFR-12.1 | `[BROWSER]` | Network-egress assertion during full E2E runs; static check for outbound endpoints. |
| NFR-13 | Extension permissions are minimized and justified in product copy and store documentation. | AC-NFR-13.1 | `[LOGIC]` | Manifest permission audit script comparing declared permissions to an approved list. |

### Accessibility

| ID | Requirement | AC | Class | Verification |
| --- | --- | --- | --- | --- |
| NFR-14 | Popup, HUD, Library, Review, and Viewer meet WCAG 2.2 AA for applicable web content. | AC-NFR-14.1 | `[UI]` | Automated axe scans per surface and state, plus the manual checklist in RECREATION-PLAN.md §11.4. |
| NFR-15 | All commands are keyboard operable; focus order follows reading order; visible focus is never suppressed. | AC-NFR-15.1 | `[UI]` | Keyboard-only traversal scenarios per surface. |
| NFR-16 | Recording, pause, degradation, stop, and export states are announced and never rely on color alone. | AC-NFR-16.1 | `[UI]` | Live-region assertions plus forced-colors rendering checks. |
| NFR-17 | The HUD remains usable at 200% zoom and does not trap focus or block page interaction unexpectedly. | AC-NFR-17.1 | `[UI]` | Zoom and focus-trap scenarios over light and dark host pages. |

### Compatibility and maintainability

| ID | Requirement | AC | Class | Verification |
| --- | --- | --- | --- | --- |
| NFR-18 | Message and Archive schemas are versioned independently from the application version. | AC-NFR-18.1 | `[LOGIC]` | Contract tests asserting version fields and unknown-version rejection. |
| NFR-19 | Unsupported browser/API capabilities fail readiness checks before capture. | AC-NFR-19.1 | `[LOGIC]` | Capability-probe tests with simulated missing APIs. |
| NFR-20 | Core session, protocol, repository, redaction, and archive behavior is testable without rendering React. | AC-NFR-20.1 | `[LOGIC]` | Dependency-boundary lint rule plus a suite that runs with no React renderer. |

### Chrome extension platform and store program

| ID | Requirement | AC | Class | Verification |
| --- | --- | --- | --- | --- |
| NFR-21 | Tracet satisfies the Chrome Web Store single-purpose policy: one narrow, described purpose — capturing and packaging browser diagnostic evidence. | AC-NFR-21.1 | `[MANUAL]` | Recorded review of listing copy, manifest, and shipped features against the stated single purpose. |
| NFR-22 | Tracet ships no remotely hosted code and loads no remote resource at runtime, including fonts, styles, scripts, and analytics. | AC-NFR-22.1 | `[LOGIC]` | Static bundle scan for remote URLs plus a runtime assertion that no external request occurs during full E2E. |
| NFR-23 | Every requested permission is necessary for an implemented feature and carries a written justification published in the store listing and in-product. | AC-NFR-23.1 | `[LOGIC]` | Permission audit script comparing the manifest to the approved, justified list. |
| NFR-24 | Tracet publishes an accurate privacy disclosure and data-use statement covering screen, audio, console, network, and interaction capture, consistent with the implemented behavior. | AC-NFR-24.1 | `[MANUAL]` | Recorded review comparing the published disclosure to the implemented capture and storage behavior. |
| NFR-25 | The shipped package is reviewable: readable, non-obfuscated code with source maps available to the reviewer where required. | AC-NFR-25.1 | `[LOGIC]` | Build configuration assertion plus an inspection of the packaged output. |
| NFR-26 | The extension declares and honors a minimum supported Chrome version, and fails readiness cleanly on older browsers rather than misbehaving. | AC-NFR-26.1 | `[BROWSER]` | Manifest assertion plus capability-probe tests with simulated missing APIs. |

## 10. Success Metrics

- **SM-1: Actionable report rate:** at least 90% of reference scenarios produce a Report containing playable media or a declared media gap plus synchronized technical evidence. Validates FR-11, FR-15, FR-20, FR-23.
- **SM-2: Recovery:** 100% of automated service-worker suspension and popup-close scenarios either resume or create an explicitly partial recoverable session. Validates FR-16 through FR-18.
- **SM-3: Privacy gate:** 100% of exports pass through the same privacy-review operation and exported fixtures contain none of the forbidden header/value classes. Validates FR-21 through FR-24.
- **SM-4: Investigation time:** in usability testing, a Developer can locate a seeded failed request and its adjacent console error within two minutes. Validates FR-20 and FR-27.
- **SM-5: Accessibility:** zero critical keyboard or screen-reader blockers across the five product surfaces before release. Validates NFR-14 through NFR-17.
- **Counter-metric SM-C1:** do not maximize captured data volume; more data increases privacy risk and investigation noise.
- **Counter-metric SM-C2:** do not maximize recording duration; reliability and bounded resource use are more important.

## 11. Release Acceptance Scenario

The recreation is not MVP-complete until this scenario passes in a real unpacked extension, executed as a single automated Playwright scenario (`RA-1`) with a recorded manual confirmation run:

> A tester starts a configured session, reproduces a failure, adds a Marker, closes and reopens the popup, experiences a forced service-worker suspension, stops the session, reviews a deliberately sensitive event, redacts it, exports the Archive, and sends it to a developer who opens it in the standalone Viewer and reaches the marked failure without installing the recorder.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-RA-1.1 | `[BROWSER]` | The scenario completes end to end in one automated run against a built unpacked extension. |
| AC-RA-1.2 | `[BROWSER]` | The resulting Report identifies every intentionally failed Evidence Stream. |
| AC-RA-1.3 | `[LOGIC]` | The resulting Report contains none of the seeded secret values. |
| AC-RA-1.4 | `[BROWSER]` | The Viewer opens the Report at the Marker with no Chrome extension APIs available. |

## 12. Risks and Product Decisions

| Decision                                        | Rationale                                                                                                       |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `.tracet` is the canonical Report               | A versioned container is easier to validate, evolve, and recover than custom metadata embedded in a video file. |
| Review is required before export                | Browser diagnostics routinely contain credentials and personal data.                                            |
| Bodies and typed values are opt-in              | Data minimization is stronger than trying to redact everything after capture.                                   |
| Viewer and Review share one investigation model | Recorded and imported sessions should not create separate mental models.                                        |
| Partial sessions are first-class                | Silent failure is worse than incomplete but honest evidence.                                                    |
| Cloud and integrations are deferred             | They expand security, compliance, and product scope before local reliability is proven.                         |
| Greenfield rather than refactor                 | The failure modes in §2.2 are structural. A new repository removes the option of inheriting them accidentally.  |
| Legacy support is read-only Archive compatibility | Reading old Reports is a user need; migrating old local databases is not, and it would import the old schema.  |
| Every asset is bundled; nothing loads remotely   | Manifest V3 forbids remotely hosted code, and a remote font or style request is both a policy violation and a privacy leak from a diagnostics tool. |
| Non-core permissions are optional and requested at point of use | Install-time permission breadth is the most common cause of both store-review friction and user abandonment. |
| Release rollback means republishing an earlier version | The Chrome Web Store has no instant rollback; every release must be revertible by a build that still exists and still passes its gates. |

## 13. Assumptions and Open Questions

### Assumptions used for this contract

- The rebuild is a Chrome desktop extension plus a local Viewer.
- v1.0/v1.1 Archives exist in the wild and are worth an isolated read-only adapter; the prior runtime's exact behavior is not a contract.
- The primary audience is QA/testers producing reports for developers.
- Local-first behavior is a product requirement, not an implementation shortcut.
- Legacy fixtures for FR-26 must be authored as synthetic golden files, because the new repository contains no prior test corpus.

### Open questions requiring owner decisions

Each open question has a blocking story in RECREATION-PLAN.md §10. Any requirement that depends on an unanswered question is reported as unverified until the answer is recorded here.

| ID | Question | Blocks |
| --- | --- | --- |
| OQ-1 | Is the standalone Viewer distributed as a static local web app, a packaged extension page, or both? | FR-25, FR-27 packaging |
| OQ-2 | What are the final default maximum session duration and per-session storage budget? | FR-10, NFR-4 |
| OQ-3 | Which request/response content types may be captured when body capture is enabled? | FR-13, NFR-10 |
| OQ-4 | Is export encryption required for MVP, and how are keys exchanged without cloud accounts? | FR-23 |
| OQ-5 | Which legacy Archive fixtures are contractually supported, and for how long? | FR-26 |
| OQ-6 | Is audio enabled by default, opt-in, or removed from MVP? | FR-2, FR-15 |
| OQ-7 | **Partially answered — see §13.1.** Which concrete manifest permissions does the chosen capture path require, and which are declared at install versus requested at point of use? | FR-30, NFR-23 |
| OQ-8 | Who owns the Chrome Web Store developer account, the published privacy policy URL, and the store listing copy? | NFR-21, NFR-24 |
| OQ-9 | What is the release cadence and the supported-version window for reading Archives produced by older releases? | FR-26, FR-29 |

### 13.1 Recorded answers

An answer is recorded here when it is settled. Until an entry appears below, every requirement its question blocks is reported as unverified under §13's rule, regardless of what any other document assumes.

#### OQ-7 — capture path (partial, recorded 2026-07-28)

**Answered.** The supported path is a user-initiated tab/source capture whose stream is consumed in an offscreen document, with browser version and permission support feature-detected at runtime. If the supported Chrome API cannot provide that path, an extension-page `getDisplayMedia` adapter is used instead; the user-gesture requirement (AC-4.1) and the durable-chunking requirement (AC-15.1) are identical on both paths, so neither FR-4 nor FR-15 depends on which path a given browser resolves to. Structural detail: RECREATION-ARCHITECTURE.md §4.3.

**Consequence.** FR-4 and FR-15 are no longer blocked by OQ-7 and are removed from its Blocks column.

**Still open.** The concrete manifest permission list and the install-versus-point-of-use split are not settled. ARCH-144 and ARCH-145 fix the *policy* — a minimum required set plus an optional set, no broad host permissions, `activeTab` and point-of-use scripting where the capture path allows — but not the values. FR-30 and NFR-23 remain blocked until S-009 records the actual split, which is gated on the S-007 capability spike.
