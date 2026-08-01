---
title: Tracet Product Requirements Document
status: approved
created: 2026-07-28
updated: 2026-07-31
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
  - RECREATION-PRD.md
  - RECREATION-PLAN.md
  - RECREATION-UX-DESIGN.md
  - RECREATION-ARCHITECTURE.md
  - sprint-change-proposal-2026-07-31.md
  - Official Google Chrome and Chrome Web Store sources accessed 2026-07-28
---

# Tracet Product Requirements Document

## Decision Status

**Baseline:** Approved product contract (2026-07-31). The 34-FR/40-NFR scope and OQ-1–OQ-9 decisions are binding for downstream planning. **Feature implementation and Chrome Web Store submission remain blocked** until the downstream readiness and release gates below are satisfied.

**Product:** A local-first Chrome Manifest V3 recorder plus standalone local Viewer that turns browser failures into privacy-reviewed `.traceit` diagnostic Reports.

**MVP boundary:** Chrome desktop extension; local, offline evidence capture; recovery; review; redaction; export and import; Session Library; Settings; and a browser-neutral Viewer. No accounts, cloud, analytics, integrations, collaboration, AI, monetization, or regulated-compliance claims.

**Downstream and release gates:**

1. `RECREATION-UX-DESIGN.md` must assign permanent `UX-*` ownership to every approved added UI behavior.
2. The architecture spine must bind the approved FR/NFR/UX/ARCH scope and resolve sequencing/decision conflicts.
3. `RECREATION-PLAN.md` must assign an owning story and verification class to every approved identifier, without provisional cross-epic completion.
4. Implementation readiness must return **Ready** before feature work begins.
5. Public privacy, Limited Use, support, Viewer-distribution, publisher, signing-key, and reviewer artifacts; platform matrices; benchmark profiles; privacy/secret corpora; accessibility severity rubric; and usability protocol must be versioned before release.

Release is prohibited until NFR-34 and RA-2 report zero unverified identifiers and zero unresolved critical/high findings.

## 0. Document Purpose and Contract Rules

This PRD defines the product behavior the rebuilt Tracet must exhibit. It is written for product, design, architecture, engineering, QA, security/privacy, accessibility, release, and Chrome Web Store reviewers. It consolidates the four `RECREATION-*` planning artifacts into one capability contract, preserves their owned identifiers, and refers readers to `addendum.md` for implementation details.

The build is **greenfield**: a new, empty repository seeded only by this document set. The prior implementation is historical evidence about the problem domain. It is not present in the new repository, is not a migration source, and is never an acceptable justification for a design decision.

“Google standard application” means compliance with current Manifest V3 platform constraints, Chrome Web Store policies, least-privilege permissions, truthful privacy/data-use disclosure, informed consent, accessibility guidance, reviewability, and store/reviewer readiness. It does not imply Material Design, Google identity, Google branding, or any unnamed Google engineering standard.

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

The product succeeds when capture is trustworthy, evidence is synchronized, sensitive data is controllable, and the exported Report is understandable without requiring the recipient to install Tracet.

## 2. Domain Evidence from the Prior Implementation

The prior implementation is not being ported. It is recorded here only as validated knowledge about the problem, so the rebuild does not rediscover it.

### 2.1 Behavior proven feasible

- Chrome Manifest V3 extension with popup, service worker, content script, main-world injection, and an extension Viewer page.
- Start, pause, resume, stop, elapsed-time display, draggable page HUD, and extension badge states.
- Display-media recording with audio and WebM output.
- Capture of console calls, fetch/XHR activity, clicks, submits, scrolls, and navigation-related actions.
- Local session and event persistence in IndexedDB.
- Bounded recording duration and bounded in-memory queues.
- Parsing of `.traceit` ZIP archives and MP4 metadata, including a v1.0 to v1.1 mapper.

### 2.2 Failure modes observed, which this contract forbids

- The Viewer imported data but never delivered playback, a synchronized timeline, inspection, search, or redaction.
- An export command existed in the UI and type contracts with no complete runtime path behind it.
- Sensitive headers were excluded while body redaction was a no-op, so captured bodies could carry secrets.
- Recording state was duplicated across component state, persisted UI state, content-script state, injected-page state, and a non-durable service-worker variable.
- Video accumulated in memory and crossed contexts as a large numeric array.
- Popup, HUD, and Viewer used three unrelated visual systems and duplicated controls.
- Capture degradation, storage pressure, permission loss, interrupted sessions, and partial-data recovery were not modeled as product states.
- Type contracts described functionality the runtime did not implement.

### 2.3 Consequence for this build

The rebuild preserves the user job. It does not preserve the state topology, the export stubs, the visual fragmentation, or the optimistic UI lifecycle. Requirements below are written so that each failure mode in §2.2 has a named requirement that prevents it.

## 3. Users and Jobs To Be Done

### 3.1 Primary users

- **Tester:** captures a browser failure and prepares a Report that is safe to share.
- **Developer:** opens the Report, understands the sequence, and locates the likely failure point.

### 3.2 Secondary user

- **Engineering or QA lead:** needs confidence that reports are complete enough to act on and do not leak sensitive data.

### 3.3 Jobs To Be Done

- When a browser bug occurs, capture the visual result and technical context without changing the test flow.
- When the recording ends, verify what was captured and remove evidence that must not be shared.
- When receiving a Report, move between the video and technical events on one clock.
- When capture partially fails, preserve useful evidence and explain exactly what is missing.
- When an older Archive is opened, preserve readability through an explicit compatibility policy.

## 4. Key User Journeys

### UJ-1: Maya captures an intermittent checkout failure

Maya is a QA engineer validating a release candidate. She opens the popup, names the session, confirms the active tab and capture options, and starts. The popup closes and a compact HUD shows that capture is active. She reproduces the failure, adds a Marker, stops, and lands in Review. Tracet shows one degraded network-body stream but confirms that video, console, request metadata, and actions are complete. Maya removes a token-like console value, confirms the export contents, and downloads a Report.

**Climax:** Maya sees a clear privacy summary and a playable sequence around the failure Marker before export.

### UJ-2: Dev investigates without installing Tracet

Dev receives a `.traceit` Archive and opens it in the standalone local Viewer. The Report validates, then opens at Maya's Marker. Dev selects a failed request; the video seeks to the same moment and the console panel reveals the adjacent exception. Dev copies a sanitized request summary into the issue.

**Climax:** Dev understands the failure sequence without reproducing it or installing the recorder.

### UJ-3: Maya recovers an interrupted session

During a long test, Maya closes the popup, and the extension's service worker is suspended. Capture continues in its durable runtime. When she reopens the popup, it derives the current session from persisted state. After a tab reload interrupts one telemetry source, the HUD announces degraded capture. Maya stops and reviews the recovered, explicitly partial Report.

**Climax:** Tracet preserves usable evidence and never presents a partial Report as complete.

## 5. Glossary

- **Capture Session:** One bounded period in which Tracet collects selected evidence.
- **Evidence Stream:** A timestamped source: video, audio, console, network, action, navigation, or Marker.
- **Marker:** A user-created timestamp with an optional note.
- **Capture Health:** Per-stream status: healthy, degraded, failed, unavailable, or stopped.
- **Review:** The required checkpoint between capture and export.
- **Redaction:** Removal or replacement of sensitive content before export.
- **Report:** The portable output produced from a reviewed Capture Session.
- **Archive:** A versioned `.traceit` package containing a manifest, media, normalized events, integrity data, and optional attachments.
- **Viewer:** The local application that validates and presents a Report.
- **Session Library:** The local list of Capture Sessions retained on the recording device.
- **Prominent Disclosure:** Clear pre-collection explanation of each data class, purpose, use, persistence, and sharing behavior.
- **Affirmative Consent:** A specific user action that authorizes collection under a named disclosure-policy version; installation or passive use is not consent.
- **Data Inventory:** The versioned source of truth that records each data class's necessity, purpose, default state, permission, persistence, transmission, recipients, export, retention, deletion, third parties, human access, disclosure, and verification.
- **Diagnostics:** Sanitized operational metadata and stable error codes that exclude captured evidence.

## 6. Product Principles

1. **Evidence before decoration:** the UI prioritizes capture health, sequence, and inspectable data.
2. **Durable by default:** closing a popup or suspending a service worker must not silently destroy a session.
3. **Privacy before export:** captured data is not automatically safe to share.
4. **Honest degradation:** partial evidence is useful only when missing streams are explicit.
5. **One journey, three surfaces:** prepare in the popup, control with the HUD, investigate in Review/Viewer.
6. **Local first:** MVP requires no account, cloud service, or external telemetry.
7. **Disclosure before collection:** the user understands every selected data class and purpose and provides affirmative consent before capture begins.
8. **Evidence-based release:** no requirement is treated as satisfied without traced automated evidence or a dated manual record.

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
| AC-3.4 | `[LOGIC]` | Tracet trims titles, limits their length, and rejects control characters without discarding the session. |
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

For UJ-1, the HUD displays elapsed active time and provides controls to pause, resume, add a Marker, and stop recording.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-6.1 | `[UI]` | The HUD displays elapsed active time and updates it at least once per second while recording. |
| AC-6.2 | `[UI]` | Pause and Resume are never presented simultaneously; the applicable one occupies the same position. |
| AC-6.3 | `[UI]` | Add Marker is available in recording and paused states and records a Marker at the current session offset. |
| AC-6.4 | `[UI]` | Stop is present in every active state. |
| AC-6.5 | `[UI]` | Actions that are invalid for the current state are not rendered instead of being rendered as disabled. |
| AC-6.6 | `[UI]` | Every control reports success or failure; a failed command never leaves the control in a pending state. |
| AC-6.7 | `[LOGIC]` | Control commands are issued against the durable session and applied only after a confirmed result. |

#### FR-7: Capture health

The HUD communicates overall and per-stream Capture Health during recording.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-7.1 | `[UI]` | The HUD shows a single overall Capture Health state at all times during capture. |
| AC-7.2 | `[UI]` | Per-stream status, last event time, and failure cause are reachable from the HUD. |
| AC-7.3 | `[LOGIC]` | A stream transition to degraded or failed is reflected in the durable health record within five seconds of detection. |
| AC-7.4 | `[UI]` | Every health state is conveyed by an icon and text in addition to color. |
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
| AC-10.1 | `[LOGIC]` | The maximum session duration and storage growth are configurable settings with documented defaults. |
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

Tracet captures the console level, safely serialized arguments, source context when available, and a timestamp.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-12.1 | `[LOGIC]` | Console level, serialized arguments, and session offset are captured for each supported console method. |
| AC-12.2 | `[LOGIC]` | Source context is captured when the runtime exposes it and marked unavailable when it does not. |
| AC-12.3 | `[LOGIC]` | Circular references, BigInt, DOM nodes, functions, symbols, and throwing getters are serialized safely without throwing. |
| AC-12.4 | `[LOGIC]` | Serialization enforces depth, item-count, string-length, and total-byte limits and marks truncation explicitly. |
| AC-12.5 | `[LOGIC]` | Tracet's own diagnostic output is never captured as evidence. |
| AC-12.6 | `[BROWSER]` | Console interception preserves the page's original console behavior, return values, and argument identity. |

#### FR-13: Network evidence

For fetch and XHR, Tracet captures the request method, sanitized URL, timing, outcome or status, and selected header and body fields.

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
| AC-14.6 | `[LOGIC]` | Markers are persisted with a session offset and an optional note. |
| AC-14.7 | `[LOGIC]` | Target descriptors exclude free text that could contain personal data beyond the configured policy. |

#### FR-15: Media evidence

Tracet records the selected visual source and optional audio in bounded chunks.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-15.1 | `[BROWSER]` | Media is written to durable storage in bounded chunks during capture, not at stop. |
| AC-15.2 | `[LOGIC]` | Chunks carry start and end offsets, byte length, and an integrity checksum. |
| AC-15.3 | `[BROWSER]` | Ending the shared stream from the browser UI triggers finalization. |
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
| AC-19.2 | `[UI]` | Detected storage pressure produces a persistent warning that names the largest sessions and provides a route to Settings. |
| AC-19.3 | `[LOGIC]` | No session or evidence is deleted automatically without a prior explicit user opt-in. |
| AC-19.4 | `[LOGIC]` | A failed write identifies which evidence was not persisted and records it as a gap. |
| AC-19.5 | `[LOGIC]` | Quota failure during capture degrades the affected stream rather than terminating healthy streams. |

### 7.5 Review, Privacy, and Export

#### FR-20: Review workspace

The Tester can play video, navigate a shared timeline, inspect and filter Evidence Streams, edit the title and context, and add or edit Markers.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-20.1 | `[UI]` | Review plays the captured media with persistent, always-visible playback controls. |
| AC-20.2 | `[UI]` | A shared timeline shows markers, actions, console severity, network outcomes, pause gaps, and degradation intervals. |
| AC-20.3 | `[UI]` | Selecting a timeline or list event highlights it and reveals its detail in the Inspector. |
| AC-20.4 | `[UI]` | Selecting a timestamped event seeks media to the matching offset when follow-selection is enabled. |
| AC-20.5 | `[UI]` | Adjacent events around the selection remain visible after selection. |
| AC-20.6 | `[UI]` | Edits to the title and context persist. |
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
| AC-22.6 | `[UI]` | Every redaction can be undone, and all redactions can be reset. |
| AC-22.7 | `[LOGIC]` | The export preview and the exported Archive are generated from the same projection. |
| AC-22.8 | `[LOGIC]` | Copy actions in the Inspector use the redacted projection, not raw records. |

#### FR-23: Versioned export

The Tester can export one self-describing `.traceit` Archive.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-23.1 | `[LOGIC]` | The Archive manifest declares schema version and minimum Viewer version. |
| AC-23.2 | `[LOGIC]` | The Archive contains per-entry checksums and an integrity algorithm identifier. |
| AC-23.3 | `[LOGIC]` | The Archive contains a Capture Health summary including declared gaps. |
| AC-23.4 | `[LOGIC]` | The Archive contains a privacy summary including redaction count and unresolved warning count. |
| AC-23.5 | `[LOGIC]` | The Archive contains normalized events and referenced media entries. |
| AC-23.6 | `[LOGIC]` | An Archive produced from a fixed session is byte-stable for its normalized JSON entries. |
| AC-23.7 | `[LOGIC]` | The manifest records product, Archive, storage, and protocol versions; minimum Viewer version; stream inventory; Capture Health and gaps; privacy-policy snapshot; warning/redaction counts; entry sizes/compression; and integrity metadata. |

#### FR-24: Safe export completion

Export reports progress, supports cancellation before final download, and leaves the Capture Session available for retry.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-24.1 | `[UI]` | Export displays staged progress. |
| AC-24.2 | `[UI]` | Export can be cancelled before the download is offered. |
| AC-24.3 | `[LOGIC]` | A cancelled or failed export leaves the source Capture Session intact and exportable. |
| AC-24.4 | `[LOGIC]` | A failed export never produces a partial file presented as a Report. |
| AC-24.5 | `[UI]` | A failed export reports cause, preserved data, and a Retry action. |
| AC-24.6 | `[LOGIC]` | Cancellation, failure, and completion revoke temporary delivery URLs, close writers, and remove incomplete temporary output without deleting the source Capture Session. |

### 7.6 Import, Viewer, and Local Library

#### FR-25: Import validation

The Viewer validates file type, schema support, required entries, limits, and checksums before rendering UJ-2.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-25.1 | `[LOGIC]` | File type and Archive structure are validated before any entry is extracted. |
| AC-25.2 | `[LOGIC]` | Entry count, per-entry size, total uncompressed size, path depth, and filename rules are enforced before extraction. |
| AC-25.3 | `[LOGIC]` | Path traversal, duplicate critical entries, and absolute paths are rejected. |
| AC-25.4 | `[LOGIC]` | Checksum mismatch rejects the Archive with a specific error. |
| AC-25.5 | `[LOGIC]` | An unsupported schema version is rejected with its detected version and the supported range. |
| AC-25.6 | `[LOGIC]` | No content from an Archive is executed, evaluated, or injected as markup. |
| AC-25.7 | `[UI]` | Every rejection states the specific cause rather than a generic failure. |
| AC-25.8 | `[UI]` | Validation progress is shown by stage for large Archives. |
| AC-25.9 | `[UI]` | Every rejection provides one applicable next action. |
| AC-25.10 | `[LOGIC]` | Imported JSON is validated against the supported schema before domain objects are created. |
| AC-25.11 | `[LOGIC]` | Declared compressed and expanded sizes are compared with observed sizes before domain objects are created. |
| AC-25.12 | `[LOGIC]` | Imported strings are rendered as text. |
| AC-25.13 | `[LOGIC]` | Imported values cannot become active HTML, script, CSS, executable URLs, navigation targets, or privileged commands. |
| AC-25.14 | `[LOGIC]` | An Archive containing executable content, active markup, a forbidden file type, or manifest-declared executable behavior is rejected. |
| AC-25.15 | `[LOGIC]` | Forbidden content is rejected before entry extraction or rendering. |
| AC-25.16 | `[LOGIC]` | Forbidden-content rejection returns a stable specific cause code. |
| AC-25.17 | `[LOGIC]` | The Viewer reads only bounded central-directory and manifest metadata before deciding whether any entry may be decompressed. |
| AC-25.18 | `[LOGIC]` | An Archive whose declared compressed or expanded size exceeds policy is rejected before entry decompression. |
| AC-25.19 | `[LOGIC]` | An Archive whose entry count exceeds policy is rejected before entry decompression. |
| AC-25.20 | `[LOGIC]` | An Archive whose path depth exceeds policy is rejected before entry decompression. |
| AC-25.21 | `[LOGIC]` | An Archive whose declared compression ratio exceeds policy is rejected before entry decompression. |
| AC-25.22 | `[LOGIC]` | Streaming decompression aborts when observed bytes for one entry exceed the per-entry limit. |
| AC-25.23 | `[LOGIC]` | Streaming decompression aborts when observed total expanded bytes exceed the Archive limit. |
| AC-25.24 | `[LOGIC]` | Symlink entries are rejected before materialization. |
| AC-25.25 | `[LOGIC]` | Hard-link entries are rejected before materialization. |
| AC-25.26 | `[LOGIC]` | Device entries are rejected before materialization. |
| AC-25.27 | `[LOGIC]` | Absolute paths are rejected before materialization. |
| AC-25.28 | `[LOGIC]` | Traversal segments are rejected before materialization. |
| AC-25.29 | `[LOGIC]` | Duplicate critical entries are rejected before materialization. |
| AC-25.30 | `[LOGIC]` | Entry names that collide after normalization are rejected before materialization. |
| AC-25.31 | `[LOGIC]` | Parser allocation remains inside the configured memory bound. |
| AC-25.32 | `[LOGIC]` | Parser allocation is never sized directly from an untrusted Archive declaration. |

#### FR-26: Backward compatibility

Through isolated compatibility adapters, the Viewer supports v1.0 and v1.1 inputs and, thereafter, the current Archive schema and two previous major schemas for at least 24 months.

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

A published Tracet update must not destroy, orphan, or silently corrupt local evidence. Chrome updating the extension during use must not cause Tracet to fail.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-29.1 | `[LOGIC]` | A storage schema change between released versions runs a forward migration on first use, with the prior version's data preserved or explicitly reported as unreadable. |
| AC-29.2 | `[LOGIC]` | A migration failure leaves the previous data intact and surfaces a recoverable error rather than deleting or rewriting it. |
| AC-29.3 | `[BROWSER]` | An extension update or reload during an active Capture Session terminates capture through the normal finalization path; the session is `ready` only if every selected producer finalizes without a gap and is otherwise `partial` with the reason recorded. |
| AC-29.4 | `[UI]` | After an update that ends a session, the user is told what was preserved and where to find it. |
| AC-29.5 | `[LOGIC]` | A downgrade to an older version detects a newer schema and refuses to write, rather than corrupting records. |
| AC-29.6 | `[LOGIC]` | Extension version, storage schema version, protocol version, and Archive schema version are independent values, each recorded in every session. |

#### FR-30: Permission transparency

The Tester can understand what Tracet is permitted to do and why, before and after installation.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-30.1 | `[UI]` | Every permission Tracet requests has a plain-language justification reachable from within the product. |
| AC-30.2 | `[BROWSER]` | Permissions that are not required for the core job are requested at the point of use as optional permissions, not during installation. |
| AC-30.3 | `[UI]` | A denied or revoked optional permission degrades the affected capability with an explanation and leaves the rest of the product usable. |
| AC-30.4 | `[LOGIC]` | The product never requests a permission that no implemented feature uses. |
| AC-30.5 | `[MANUAL]` | The signed permission matrix maps every manifest permission to its owning FRs. |
| AC-30.6 | `[MANUAL]` | The signed permission matrix maps every manifest permission to its accessed data classes. |
| AC-30.7 | `[MANUAL]` | The signed permission matrix maps every manifest permission to its Chrome APIs. |
| AC-30.8 | `[MANUAL]` | The signed permission matrix classifies every manifest permission as install-time required or point-of-use optional. |
| AC-30.9 | `[MANUAL]` | The signed permission matrix records the user gesture required for each point-of-use permission. |
| AC-30.10 | `[MANUAL]` | The signed permission matrix records fallback behavior for every permission-dependent capability. |
| AC-30.11 | `[MANUAL]` | The signed permission matrix links every permission to its denial test. |
| AC-30.12 | `[MANUAL]` | The signed permission matrix links every permission to its revocation test. |
| AC-30.13 | `[MANUAL]` | The signed permission matrix contains the store justification for every permission. |
| AC-30.14 | `[MANUAL]` | The signed permission matrix contains the in-product explanation for every permission. |
| AC-30.15 | `[LOGIC]` | The packaged manifest's required permissions exactly match the signed permission matrix. |
| AC-30.16 | `[LOGIC]` | The packaged manifest's optional permissions exactly match the signed permission matrix. |

### 7.8 Disclosure, Local Data Management, and Support

#### FR-31: Prominent disclosure and affirmative consent

Before collecting any evidence, Tracet prominently explains the selected data classes, purpose, local persistence, export behavior, and applicable risk, and obtains affirmative informed consent.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-31.1 | `[UI]` | Before the first capture, Tracet names every selected data class—screen/video, audio, console, network metadata, network bodies, actions, navigation, and typed values. |
| AC-31.2 | `[UI]` | The disclosure states that evidence is stored locally. |
| AC-31.3 | `[UI]` | Capture cannot start until the user performs an in-product affirmative consent action. |
| AC-31.4 | `[LOGIC]` | Consent records the disclosure-policy version, selected data classes, timestamp, and product version. |
| AC-31.5 | `[UI]` | Enabling a previously unconsented data class shows its specific point-of-use disclosure. |
| AC-31.6 | `[LOGIC]` | A material privacy-practice change invalidates prior consent for every affected data class. |
| AC-31.7 | `[LOGIC]` | Store privacy fields are checked against the versioned Data Inventory. |
| AC-31.8 | `[UI]` | The disclosure states that captured evidence may contain personal or sensitive data. |
| AC-31.9 | `[UI]` | The disclosure states that evidence leaves the device only through an explicit user-controlled export. |
| AC-31.10 | `[UI]` | A material privacy-practice change presents the new disclosure before collection of an affected data class. |
| AC-31.11 | `[MANUAL]` | Before installation, the Chrome Web Store listing prominently discloses every data class the default and optional product can collect and its purpose. |
| AC-31.12 | `[UI]` | If the consent record cannot be persisted, capture remains blocked. |
| AC-31.13 | `[UI]` | Declining or leaving the consent step returns to Ready. |
| AC-31.14 | `[LOGIC]` | For every data class, the Data Inventory records necessity, purpose, default state, permission, persistence location, transmission, recipients, retention, deletion, third parties, and human-access policy. |
| AC-31.15 | `[MANUAL]` | The Chrome Web Store installation flow records affirmative informed installation consent only after the disclosure is available. |
| AC-31.16 | `[UI]` | Before the first capture, Tracet explains the collection purpose of every selected data class. |
| AC-31.17 | `[LOGIC]` | Pre-install installation consent alone does not authorize evidence collection. |
| AC-31.18 | `[UI]` | A previously unconsented data class remains disabled until the user affirmatively consents to its point-of-use disclosure. |
| AC-31.19 | `[LOGIC]` | The published privacy policy is checked against the versioned Data Inventory. |
| AC-31.20 | `[LOGIC]` | Chrome Web Store listing copy is checked against the versioned Data Inventory. |
| AC-31.21 | `[LOGIC]` | In-product disclosure is checked against the versioned Data Inventory. |
| AC-31.22 | `[LOGIC]` | Persisted consent state is checked against the versioned Data Inventory. |
| AC-31.23 | `[LOGIC]` | Manifest permissions are checked against the versioned Data Inventory. |
| AC-31.24 | `[BROWSER]` | Observed runtime collection and transmission behavior is checked against the versioned Data Inventory. |
| AC-31.25 | `[UI]` | Collection of an affected data class remains blocked after a material privacy-practice change until the user consents again. |
| AC-31.26 | `[MANUAL]` | Before installation, the linked privacy policy prominently discloses every data class the default and optional product can collect and its purpose. |
| AC-31.27 | `[UI]` | If consent persistence fails, the consent step states the cause. |
| AC-31.28 | `[UI]` | If consent persistence fails, the consent step provides a Retry action. |
| AC-31.29 | `[LOGIC]` | Declining or leaving consent creates no active Capture Session. |
| AC-31.30 | `[BROWSER]` | Declining or leaving consent collects no evidence. |
| AC-31.31 | `[MANUAL]` | Pre-install disclosure and permission information are available before installation consent is recorded. |

#### FR-32: Local retention and deletion controls

The Tester can inspect local storage use and control retention without hidden automatic deletion.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-32.1 | `[UI]` | Settings shows current Tracet storage use. |
| AC-32.2 | `[LOGIC]` | Automatic deletion is disabled by default. |
| AC-32.3 | `[UI]` | Enabling retention cleanup requires explicit opt-in. |
| AC-32.4 | `[LOGIC]` | Retention never selects an active Capture Session for deletion. |
| AC-32.5 | `[UI]` | The user can disable retention cleanup without deleting existing evidence. |
| AC-32.6 | `[LOGIC]` | Manual deletion uses the transactional or resumable-tombstone behavior in FR-28. |
| AC-32.7 | `[UI]` | Settings shows the configured per-session storage budget. |
| AC-32.8 | `[UI]` | Settings identifies the largest Capture Sessions. |
| AC-32.9 | `[UI]` | Before retention activation, Settings previews the exact retention rule. |
| AC-32.10 | `[LOGIC]` | A deletion tombstone created by retention is resumed on the next reconciliation until deletion completes. |
| AC-32.11 | `[LOGIC]` | Retention never selects a processing Capture Session for deletion. |
| AC-32.12 | `[LOGIC]` | Retention never selects a recoverable Capture Session for deletion. |
| AC-32.13 | `[UI]` | Before retention activation, Settings previews the Capture Sessions currently affected. |
| AC-32.14 | `[LOGIC]` | A failed tombstone resumption records a typed recoverable failure. |
| AC-32.15 | `[LOGIC]` | Retention-driven deletion uses the transactional or resumable-tombstone behavior in FR-28. |

#### FR-33: Privacy-safe diagnostics and support

The Tester can inspect and export sanitized operational diagnostics separately from captured evidence.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-33.1 | `[LOGIC]` | Diagnostic records contain only bounded operational metadata. |
| AC-33.2 | `[UI]` | The user can inspect the exact diagnostic bundle contents before export. |
| AC-33.3 | `[LOGIC]` | Diagnostic export is delivered locally. |
| AC-33.4 | `[UI]` | Settings exposes the product version. |
| AC-33.5 | `[LOGIC]` | A diagnostic bundle uses a format distinct from `.traceit`. |
| AC-33.6 | `[BROWSER]` | Preparing or downloading diagnostics produces no network request. |
| AC-33.7 | `[LOGIC]` | Diagnostic records are limited to timestamp, product/schema versions, component, stable error/cause code, operation ID, retry count, duration, and bounded sanitized metadata. |
| AC-33.8 | `[LOGIC]` | Diagnostics exclude captured content and user-entered text. |
| AC-33.9 | `[LOGIC]` | Diagnostic records expire after seven days. |
| AC-33.10 | `[UI]` | Settings provides a Clear diagnostics action that requires confirmation. |
| AC-33.11 | `[LOGIC]` | Diagnostic records use stable error and cause codes. |
| AC-33.12 | `[UI]` | Settings exposes the storage, protocol, and Archive schema versions. |
| AC-33.13 | `[UI]` | Settings exposes the active privacy-policy version. |
| AC-33.14 | `[UI]` | Settings exposes the configured support contact. |
| AC-33.15 | `[UI]` | Settings exposes the configured support URL. |
| AC-33.16 | `[LOGIC]` | Diagnostics exclude session title, tab title, host/origin, and URL. |
| AC-33.17 | `[LOGIC]` | Diagnostics exclude permission tokens. |
| AC-33.18 | `[LOGIC]` | Diagnostics exclude stable cross-session user or device identifiers. |
| AC-33.19 | `[LOGIC]` | Diagnostic storage evicts oldest records before retained diagnostics exceed 10 MiB. |
| AC-33.20 | `[LOGIC]` | Confirmed Clear diagnostics deletes every retained diagnostic record. |

#### FR-34: First-run and update communication

Tracet explains capture and data handling without blocking the core workflow and explains update effects when user evidence may be affected.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-34.1 | `[UI]` | First run briefly explains what Tracet captures. |
| AC-34.2 | `[UI]` | First-run orientation requires no account. |
| AC-34.3 | `[UI]` | First-run information remains reachable from Settings after dismissal. |
| AC-34.4 | `[UI]` | After an update changes compatibility, permissions, or data practices, Tracet explains the change. |
| AC-34.5 | `[LOGIC]` | Update communication is shown once per applicable version. |
| AC-34.6 | `[UI]` | First run briefly explains where Tracet stores evidence. |
| AC-34.7 | `[UI]` | First run briefly explains how the user starts capture. |
| AC-34.8 | `[UI]` | First run identifies where privacy controls are located. |
| AC-34.9 | `[UI]` | First-run orientation can be dismissed without losing access to the product. |
| AC-34.10 | `[UI]` | Update communication remains reachable from Settings after its one-time presentation. |
| AC-34.11 | `[UI]` | Privacy information remains reachable from Settings after dismissal. |
| AC-34.12 | `[UI]` | Update communication states what user evidence was preserved. |
| AC-34.13 | `[UI]` | Update communication states the required user action. |
| AC-34.14 | `[UI]` | Update communication provides a route to full details. |

## 8. MVP Scope

### 8.1 In scope

- Chrome desktop extension using Manifest V3.
- Popup readiness/start surface, compact HUD, Session Library, Review, and standalone local Viewer.
- Video, optional audio, console, fetch/XHR metadata, limited opt-in bodies, actions, navigation, and Markers.
- Durable chunk/event storage, recovery, capture-health reporting, required privacy review, redaction, `.traceit` export/import, and v1 compatibility adapter.
- Light and dark themes only where contrast can be verified; the system theme is the default.

### 8.2 Explicit non-goals for MVP

- Accounts, cloud storage, remote links, synchronization, or team workspaces.
- AI summaries, diagnosis, reproduction-step generation, or automatic issue writing.
- Jira, Linear, GitHub, Slack, Teams, or email integrations.
- Collaborative review or annotations.
- Firefox, Safari, Edge-specific support, or mobile browsers.
- MP4 metadata embedding as the canonical Report format.
- Capturing all request/response bodies or typed form values by default.
- Claims of HIPAA, PCI-DSS, SOC 2, or GDPR compliance without a separate legal/security assessment.
- Monetization and licensing behavior.
- Migration of data produced by the prior implementation. Legacy support is limited to reading exported Archives (FR-26).
- Localization. MVP ships English only, but no string is hard-coded in a way that prevents adding `_locales` later.
- Enterprise managed-policy configuration, forced installation, and admin-controlled defaults.
- Recorder-extension distribution outside the Chrome Web Store, including extension sideloading instructions as a supported path. This non-goal does not apply to the standalone Viewer distribution required by OQ-1.
- Chrome for Android, ChromeOS-specific capture surfaces, and Chromium forks.

### 8.3 Product surfaces and required state coverage

- **Popup:** checking, ready, permission required, unsupported/restricted page, recording elsewhere, and recovery available.
- **Toolbar action/badge:** idle, recording, paused, degraded, and recoverable; its accessible name/tooltip includes current state and active elapsed time when applicable.
- **HUD:** recording, paused, Marker added, degraded, stopping, and failed. It remains movable, hideable/restorable, keyboard operable, isolated from host-page styles/CSP, and inside the viewport.
- **Session Library:** empty, loading, populated, storage pressure, corrupt/unreadable session, and resumable deletion.
- **Review:** processing, ready, partial, missing video, redaction mode, exporting, and export failed.
- **Settings:** capture defaults, privacy exclusions/body policy, limits, retention, theme/accessibility, diagnostics, support, and version information.
- **Viewer:** import idle, validating, incompatible, corrupt, ready, and below-minimum-width.
- **First-run/update communication:** non-blocking orientation, privacy/data-practice change, permission change, compatibility/migration effect, and evidence preserved after an update.

Every state must expose what happened, what remains usable or preserved, and the next action. Identical actions keep the same label, icon, component, and relative placement across surfaces. Exact `UX-*` state, accessible-name, announcement, viewport, and theme matrices remain binding through `RECREATION-UX-DESIGN.md`.

### 8.4 Experience and tone

Tracet must feel like a professional diagnostic instrument: restrained, exact, calm, trustworthy under pressure, technical without being cryptic, dense where comparison matters, spacious around decisions, honest about missing data, and protective without alarmism.

Diagnostic content uses progressive disclosure without hiding failure or uncertainty. Product language never claims a Capture Session or Report is “safe” or “ready to share” while unresolved warnings remain. The visual system does not use gradients, glow, decorative blobs/cards, hero typography, bouncing success treatments, or branding that outranks evidence state.

### 8.5 Platform and distribution

- Recorder: Chrome desktop Manifest V3, distributed through the Chrome Web Store.
- Viewer: signed static local bundle, desktop-first, offline, browser-neutral, no Chrome extension APIs.
- Review/Viewer: fully supported at 768 px and above; below 768 px, provide a readable unsupported-layout explanation and a keyboard-operable **Download original Report** action.
- Theme: system default with user-selectable light/dark; forced-colors and reduced-motion supported.
- Language: English-only MVP; all user-facing strings remain externalizable.
- Network posture: no account, analytics, upload, sync, remote configuration, crash reporting, third-party SDK egress, or runtime external dependency.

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
| NFR-11 | Archive parsing treats all content as untrusted, rejects path traversal and decompression bombs, and never injects Report HTML/scripts into the Viewer. | AC-NFR-11.1 | `[LOGIC]` | Malicious-fixture corpus with asserted rejection reasons and no script execution. |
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
| NFR-20 | Core session, protocol, repository, redaction, and Archive behavior is testable without rendering React. | AC-NFR-20.1 | `[LOGIC]` | Dependency-boundary lint rule plus a suite that runs with no React renderer. |

### Chrome extension platform and store program

| ID | Requirement | AC | Class | Verification |
| --- | --- | --- | --- | --- |
| NFR-21 | Tracet satisfies the Chrome Web Store single-purpose policy: one narrow, described purpose — capturing and packaging browser diagnostic evidence. | AC-NFR-21.1 | `[MANUAL]` | Recorded review of listing copy, manifest, and shipped features against the stated single purpose. |
| NFR-22 | Tracet ships no remotely hosted code and loads no remote resource at runtime, including fonts, styles, scripts, and analytics. | AC-NFR-22.1 | `[LOGIC]` | Static bundle scan for remote URLs plus a runtime assertion that no external request occurs during full E2E. |
| NFR-23 | Every requested permission is necessary for an implemented feature and carries a written justification published in the store listing and in-product. | AC-NFR-23.1 | `[LOGIC]` | Permission audit script comparing the manifest to the approved, justified list. |
| NFR-24 | Tracet publishes an accurate privacy disclosure and data-use statement covering screen, audio, console, network, and interaction capture, consistent with the implemented behavior. | AC-NFR-24.1 | `[MANUAL]` | Recorded review comparing the published disclosure to the implemented capture and storage behavior. |
| NFR-25 | The shipped package is reviewable: it contains readable, non-obfuscated code, with source maps available to the reviewer where required. | AC-NFR-25.1 | `[LOGIC]` | Build configuration assertion plus an inspection of the packaged output. |
| NFR-26 | The extension declares and honors a minimum supported Chrome version, and fails readiness cleanly on older browsers rather than misbehaving. | AC-NFR-26.1 | `[BROWSER]` | Manifest assertion plus capability-probe tests with simulated missing APIs. |

### Production experience, policy, and release assurance

| ID | Requirement | AC | Class | Criterion |
| --- | --- | --- | --- | --- |
| NFR-27 | All data collection complies with the Chrome Web Store disclosure and informed-consent baseline enforced from 2026-08-01, including local-only processing. | AC-NFR-27.1 | `[MANUAL]` | Chrome Web Store disclosure artifacts match the Data Inventory and observed runtime collection. |
|  |  | AC-NFR-27.2 | `[MANUAL]` | Affirmative-consent compliance review against pre-install and in-product flows. |
|  |  | AC-NFR-27.3 | `[MANUAL]` | Local-only data handling is explicitly covered by disclosure artifacts. |
| NFR-28 | Tracet publishes an accessible privacy policy with accurate collection/use/sharing/retention/deletion details and a Limited Use compliance statement. | AC-NFR-28.1 | `[MANUAL]` | The approved privacy policy is publicly available at the release URL and accessible to keyboard and screen-reader users. |
|  |  | AC-NFR-28.2 | `[MANUAL]` | Collection, use, and sharing claims match the Data Inventory and runtime. |
|  |  | AC-NFR-28.3 | `[MANUAL]` | Retention and deletion claims match the Data Inventory and runtime. |
|  |  | AC-NFR-28.4 | `[MANUAL]` | The published policy contains the required Limited Use statement. |
| NFR-29 | The extension uses a restrictive CSP, validates hostile page/cross-context input, narrows web-accessible resources, and contains no string-compiled or remotely hosted executable logic. | AC-NFR-29.1 | `[LOGIC]` | The packaged manifest uses the approved restrictive CSP. |
|  |  | AC-NFR-29.2 | `[LOGIC]` | Hostile page and cross-context inputs fail validation before privileged effects. |
|  |  | AC-NFR-29.3 | `[LOGIC]` | Packaged web-accessible resources match the approved narrow allowlist. |
|  |  | AC-NFR-29.4 | `[LOGIC]` | Package and runtime contain no string compilation. |
|  |  | AC-NFR-29.5 | `[LOGIC]` | Package and runtime contain no remotely hosted executable logic. |
| NFR-30 | Every store release includes truthful listing metadata, real-product screenshots, required icons, privacy/support URLs, permission explanations, reviewer steps, and working publisher contact details. | AC-NFR-30.1 | `[MANUAL]` | Store title, summary, description, category, and claims match the approved release. |
|  |  | AC-NFR-30.2 | `[MANUAL]` | Store screenshots show the released product and current states. |
|  |  | AC-NFR-30.3 | `[MANUAL]` | The package and listing contain all required icon assets. |
|  |  | AC-NFR-30.4 | `[MANUAL]` | The listing contains the approved public privacy URL. |
|  |  | AC-NFR-30.5 | `[MANUAL]` | The listing contains the approved public support URL. |
|  |  | AC-NFR-30.6 | `[MANUAL]` | Store permission explanations match the signed permission matrix. |
|  |  | AC-NFR-30.7 | `[MANUAL]` | Reviewer steps exercise every permission-dependent feature. |
|  |  | AC-NFR-30.8 | `[MANUAL]` | Publisher contact details are current and tested. |
| NFR-31 | All runtime surfaces work offline, with no loading state caused by an external resource and no analytics, update-time remote configuration, crash upload, or third-party SDK egress. | AC-NFR-31.1 | `[BROWSER]` | Every core runtime flow completes with network access denied. |
|  |  | AC-NFR-31.2 | `[UI]` | No runtime surface presents an external-resource loading state. |
|  |  | AC-NFR-31.3 | `[BROWSER]` | Runtime produces no analytics request. |
|  |  | AC-NFR-31.4 | `[BROWSER]` | Runtime produces no remote-configuration request. |
|  |  | AC-NFR-31.5 | `[BROWSER]` | Runtime produces no crash-upload request. |
|  |  | AC-NFR-31.6 | `[BROWSER]` | Runtime produces no third-party SDK egress. |
| NFR-32 | Review and Viewer are fully usable at widths of 768 px and above; below 768 px the product explains the unsupported layout and provides a keyboard-operable Download original Report action. | AC-NFR-32.1 | `[UI]` | Review and Viewer complete every core investigation flow at widths of 768 px and above. |
|  |  | AC-NFR-32.2 | `[UI]` | Below 768 px, the Viewer displays the unsupported-layout explanation. |
|  |  | AC-NFR-32.3 | `[UI]` | Below 768 px, the Viewer displays Download original Report. |
|  |  | AC-NFR-32.4 | `[UI]` | Download original Report is keyboard operable. |
| NFR-33 | Operational language is calm and exact: every failure names the outcome, known cause, preserved evidence, and next action; no success claim is shown while an applicable warning or gap remains. | AC-NFR-33.1 | `[UI]` | Every failure message names the operation outcome. |
|  |  | AC-NFR-33.2 | `[UI]` | Every failure names the known cause or explicitly states that the cause is unknown. |
|  |  | AC-NFR-33.3 | `[UI]` | Every failure names the preserved evidence or states that none was preserved. |
|  |  | AC-NFR-33.4 | `[UI]` | Every failure provides one applicable next action. |
|  |  | AC-NFR-33.5 | `[UI]` | No success claim is shown while an applicable warning or gap remains. |
| NFR-34 | Release requires zero unverified `AC-*`, `NFR-*`, `UX-*`, or `ARCH-*` identifiers, reproducible build output, retained rollback artifacts, and no unresolved critical/high privacy, security, accessibility, data-loss, or store-policy findings. | AC-NFR-34.1 | `[MANUAL]` | The signed final verification report contains zero unverified owned identifiers. |
|  |  | AC-NFR-34.2 | `[LOGIC]` | The release candidate matches the reproducible unsigned build output. |
|  |  | AC-NFR-34.3 | `[MANUAL]` | The approved rollback artifact is retained with its provenance. |
|  |  | AC-NFR-34.4 | `[MANUAL]` | The final gate contains no unresolved critical/high privacy, security, accessibility, data-loss, or store-policy finding. |
| NFR-35 | Toolbar action/badge and Settings meet WCAG 2.2 AA and the same keyboard, focus, non-color, zoom, forced-colors, and reduced-motion requirements as the five source-owned product surfaces. | AC-NFR-35.1 | `[UI]` | Toolbar action/badge and Settings meet applicable WCAG 2.2 AA success criteria. |
|  |  | AC-NFR-35.2 | `[UI]` | Toolbar action/badge and Settings are keyboard operable. |
|  |  | AC-NFR-35.3 | `[UI]` | Toolbar action/badge and Settings preserve visible logical focus. |
|  |  | AC-NFR-35.4 | `[UI]` | Toolbar action/badge and Settings never rely on color alone. |
|  |  | AC-NFR-35.5 | `[UI]` | Toolbar action/badge and Settings remain usable at 200% zoom. |
|  |  | AC-NFR-35.6 | `[UI]` | Toolbar action/badge and Settings remain usable in forced-colors mode. |
|  |  | AC-NFR-35.7 | `[UI]` | Toolbar action/badge and Settings honor reduced-motion preferences. |
| NFR-36 | Tracet never persists full host-page origins when a sanitized host or domain classification is sufficient; raw URLs and origin-bearing values follow the versioned privacy policy before persistence. | AC-NFR-36.1 | `[LOGIC]` | Tracet does not persist a full host-page origin when the Data Inventory permits only a sanitized host or domain classification. |
|  |  | AC-NFR-36.2 | `[LOGIC]` | Every raw URL or origin-bearing value is transformed by the versioned privacy policy before persistence. |
| NFR-37 | Every input crossing a context, storage, permission, or Archive boundary is validated before any side effect; unknown versions or types and malformed payloads fail with stable typed errors. | AC-NFR-37.1 | `[LOGIC]` | Boundary input is validated before any write, navigation, execution, permission request, or privileged browser call. |
|  |  | AC-NFR-37.2 | `[LOGIC]` | An unknown version, unknown type, or malformed payload returns a stable typed error. |
| NFR-38 | Release dependencies come from the immutable lockfile, pass license allowlisting and vulnerability review, and produce reproducible artifacts; any moderate-or-higher vulnerability exception is owned, justified, and time-boxed. | AC-NFR-38.1 | `[LOGIC]` | Every packaged dependency resolves from the immutable release lockfile. |
|  |  | AC-NFR-38.2 | `[LOGIC]` | Every release dependency passes the approved license allowlist. |
|  |  | AC-NFR-38.3 | `[LOGIC]` | Every release dependency passes vulnerability review or has an approved exception. |
|  |  | AC-NFR-38.4 | `[MANUAL]` | Every moderate-or-higher vulnerability exception names an owner. |
|  |  | AC-NFR-38.5 | `[MANUAL]` | Every moderate-or-higher vulnerability exception records its justification. |
|  |  | AC-NFR-38.6 | `[MANUAL]` | Every moderate-or-higher vulnerability exception records an expiry date. |
| NFR-39 | Two clean builds from the same commit, lockfile, toolchain image, locale, and source-date epoch produce byte-identical unsigned extension and Viewer payloads; signing and store wrapping occur only after comparison. | AC-NFR-39.1 | `[LOGIC]` | Two clean builds from the declared reproducibility inputs produce byte-identical unsigned extension and Viewer payloads. |
|  |  | AC-NFR-39.2 | `[LOGIC]` | Signing and store wrapping occur only after unsigned artifact comparison passes. |
| NFR-40 | The separately distributed Viewer is published over HTTPS with a SHA-256 checksum and a detached signed release manifest whose verification key and rotation history are owned and publicly documented. | AC-NFR-40.1 | `[MANUAL]` | The approved Viewer ZIP is downloadable from the public HTTPS distribution page. |
|  |  | AC-NFR-40.2 | `[MANUAL]` | The distribution page publishes a SHA-256 checksum for the Viewer ZIP. |
|  |  | AC-NFR-40.3 | `[MANUAL]` | The distribution page publishes a detached signed release manifest for the Viewer ZIP. |
|  |  | AC-NFR-40.4 | `[MANUAL]` | Viewer signature verification-key ownership and rotation history are publicly documented. |
|  |  | AC-NFR-40.5 | `[LOGIC]` | The approved verification command accepts the Viewer ZIP, signed release manifest, signature, and pinned public key as inputs. |
|  |  | AC-NFR-40.6 | `[LOGIC]` | A checksum, signature, version, or file-inventory mismatch returns a non-zero result and produces no runnable Viewer directory. |
|  |  | AC-NFR-40.7 | `[LOGIC]` | Only successful verification produces the runnable Viewer directory. |
|  |  | AC-NFR-40.8 | `[LOGIC]` | Viewer verification and launch require no network after the signed release inputs are downloaded. |

Verification evidence for these criteria follows the acceptance class in §0.2 and the story/test ownership added to `RECREATION-PLAN.md`: `[LOGIC]` uses unit, contract, repository, or package-gate results; `[BROWSER]` uses built-extension or Viewer browser evidence; `[UI]` uses Playwright plus applicable accessibility evidence; `[MANUAL]` uses a dated, scoped, signed review record.

## 10. Success Metrics

- **SM-1: Actionable Report rate:** at least 90% of reference scenarios produce a Report containing playable media or a declared media gap plus synchronized technical evidence. Validates FR-11, FR-15, FR-20, FR-23.
- **SM-2: Recovery:** In 100% of automated service-worker-suspension and popup-close scenarios, capture either resumes or creates a recoverable session explicitly labeled `partial`. Validates FR-16 through FR-18.
- **SM-3: Privacy gate:** 100% of exports pass through the same privacy-review operation and exported fixtures contain none of the forbidden header/value classes. Validates FR-21 through FR-24.
- **SM-4: Investigation time:** in usability testing, a Developer can locate a seeded failed request and its adjacent console error within two minutes. Validates FR-20 and FR-27.
- **SM-5: Accessibility:** zero critical keyboard or screen-reader blockers across popup, HUD, Library, Review, and Viewer before release. Validates NFR-14 through NFR-17.
- **SM-6: Disclosure consistency:** 100% of shipped data classes appear consistently in the versioned data inventory, consent flow, privacy policy, Privacy practices tab, store listing, and runtime verification. Validates FR-31, NFR-24, NFR-27, and NFR-28.
- **SM-7: Store release readiness:** 100% of release candidates pass the manifest, permission, CSP, remote-code, egress, listing, privacy, support, reviewer-packet, reproducibility, and zero-unverified-identifier gates before submission. Validates FR-30, FR-34, and NFR-21 through NFR-40.
- **SM-8: Added-surface accessibility:** zero critical keyboard, screen-reader, zoom, contrast, forced-colors, or reduced-motion blockers in the toolbar action/badge and Settings before release. Validates NFR-35.
- **Counter-metric SM-C1:** do not maximize captured data volume; more data increases privacy risk and investigation noise.
- **Counter-metric SM-C2:** do not maximize recording duration; reliability and bounded resource use are more important.
- **Counter-metric SM-C3:** do not maximize permission breadth or install-time consent; broader access increases review friction and user risk without improving the core job.

## 11. Release Acceptance Scenario

The recreation is not MVP-complete until a single automated Playwright scenario (`RA-1`) passes against a real unpacked extension and is confirmed by a recorded manual run:

> A tester starts a configured session, reproduces a failure, adds a Marker, closes and reopens the popup, experiences a forced service-worker suspension, stops the session, reviews a deliberately sensitive event, redacts it, exports the Archive, and sends it to a developer who opens it in the standalone Viewer and reaches the marked failure without installing the recorder.

| AC | Class | Criterion |
| --- | --- | --- |
| AC-RA-1.1 | `[BROWSER]` | The scenario completes end to end in one automated run against a built unpacked extension. |
| AC-RA-1.2 | `[BROWSER]` | The resulting Report identifies every intentionally failed Evidence Stream. |
| AC-RA-1.3 | `[LOGIC]` | The resulting Report contains none of the seeded secret values. |
| AC-RA-1.4 | `[BROWSER]` | The Viewer opens the Report at the Marker with no Chrome extension APIs available. |

### RA-2: Google/Chrome production release gate

No Chrome Web Store package can be submitted until one release candidate satisfies all of the following:

| AC | Class | Criterion |
| --- | --- | --- |
| AC-RA-2.1 | `[BROWSER]` | A clean profile completes disclosure, affirmative consent, capture, privacy review, export, deletion, and re-consent after a simulated data-practice version change. |
| AC-RA-2.2 | `[LOGIC]` | The packaged manifest uses Manifest V3. |
| AC-RA-2.3 | `[LOGIC]` | Static and runtime scans find no remotely hosted executable logic. |
| AC-RA-2.4 | `[MANUAL]` | The signed Data Inventory matches the published privacy policy. |
| AC-RA-2.5 | `[UI]` | Keyboard checks pass across every required surface/state/theme combination. |
| AC-RA-2.6 | `[BROWSER]` | The lifecycle matrix passes on the supported Chrome/OS matrix. |
| AC-RA-2.7 | `[MANUAL]` | The store listing is complete and approved. |
| AC-RA-2.8 | `[MANUAL]` | The final verification report contains zero unverified owned identifiers. |
| AC-RA-2.9 | `[LOGIC]` | The packaged manifest contains only permissions approved by the signed capability audit. |
| AC-RA-2.10 | `[LOGIC]` | The packaged manifest declares no broad host pattern. |
| AC-RA-2.11 | `[LOGIC]` | The packaged manifest declares the selected minimum Chrome version. |
| AC-RA-2.12 | `[MANUAL]` | The final verification report contains zero unresolved critical/high release findings. |
| AC-RA-2.13 | `[LOGIC]` | Static and runtime scans find no string compilation. |
| AC-RA-2.14 | `[LOGIC]` | Static inspection finds no code obfuscation. |
| AC-RA-2.15 | `[LOGIC]` | Static and runtime scans find no undeclared endpoint. |
| AC-RA-2.16 | `[BROWSER]` | Runtime scans find no analytics request. |
| AC-RA-2.17 | `[BROWSER]` | Runtime scans find no crash-upload request. |
| AC-RA-2.18 | `[LOGIC]` | Package and runtime scans find no seeded or production secret. |
| AC-RA-2.19 | `[LOGIC]` | The package contains no asset outside the approved allowlist. |
| AC-RA-2.20 | `[MANUAL]` | The signed Data Inventory matches the published Limited Use statement. |
| AC-RA-2.21 | `[MANUAL]` | The signed Data Inventory matches the Chrome Web Store Privacy practices tab. |
| AC-RA-2.22 | `[MANUAL]` | The signed Data Inventory matches the Chrome Web Store listing. |
| AC-RA-2.23 | `[MANUAL]` | The signed Data Inventory matches in-product consent copy. |
| AC-RA-2.24 | `[MANUAL]` | The signed Data Inventory matches permission explanations. |
| AC-RA-2.25 | `[BROWSER]` | The signed Data Inventory matches observed runtime collection and transmission. |
| AC-RA-2.26 | `[UI]` | Screen-reader checks pass across every required surface/state/theme combination. |
| AC-RA-2.27 | `[UI]` | Zoom checks pass across every required surface/state/theme combination. |
| AC-RA-2.28 | `[UI]` | Contrast checks pass across every required surface/state/theme combination. |
| AC-RA-2.29 | `[UI]` | Forced-colors checks pass across every required surface/state/theme combination. |
| AC-RA-2.30 | `[UI]` | Reduced-motion checks pass across every required surface/state/theme combination. |
| AC-RA-2.31 | `[BROWSER]` | Permission denial and revocation matrices pass on the supported Chrome/OS matrix. |
| AC-RA-2.32 | `[BROWSER]` | Restricted-page scenarios pass on the supported Chrome/OS matrix. |
| AC-RA-2.33 | `[BROWSER]` | Offline scenarios pass on the supported Chrome/OS and Viewer/browser matrices. |
| AC-RA-2.34 | `[BROWSER]` | Storage-pressure scenarios pass on the supported Chrome/OS matrix. |
| AC-RA-2.35 | `[BROWSER]` | Update and migration scenarios pass on the supported Chrome/OS matrix. |
| AC-RA-2.36 | `[LOGIC]` | The malicious-Archive corpus passes on the supported Viewer/browser matrix. |
| AC-RA-2.37 | `[BROWSER]` | Compatibility scenarios pass on the supported Chrome/OS and Viewer/browser matrices. |
| AC-RA-2.38 | `[LOGIC]` | Archive and persistent-data integrity scenarios pass. |
| AC-RA-2.39 | `[MANUAL]` | Store screenshots show the approved release. |
| AC-RA-2.40 | `[MANUAL]` | Public privacy and support URLs are live and approved. |
| AC-RA-2.41 | `[MANUAL]` | Publisher contact and recovery controls are current and approved. |
| AC-RA-2.42 | `[MANUAL]` | Permission justifications are complete and approved. |
| AC-RA-2.43 | `[MANUAL]` | Reviewer steps are complete and approved. |
| AC-RA-2.44 | `[MANUAL]` | Release notes are complete and approved. |
| AC-RA-2.45 | `[MANUAL]` | The rollback artifact is retained and approved. |

## 12. Risks and Product Decisions

| Decision                                        | Rationale                                                                                                       |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `.traceit` is the canonical Report               | A versioned container is easier to validate, evolve, and recover than custom metadata embedded in a video file. |
| Review is required before export                | Browser diagnostics routinely contain credentials and personal data.                                            |
| Bodies and typed values are opt-in              | Data minimization is stronger than trying to redact everything after capture.                                   |
| Viewer and Review share one investigation model | Recorded and imported sessions should not create separate mental models.                                        |
| Partial sessions are first-class                | Silent failure is worse than incomplete but honest evidence.                                                    |
| Cloud and integrations are deferred             | They expand security, compliance, and product scope before local reliability is proven.                         |
| Greenfield rather than refactor                 | The failure modes in §2.2 are structural. A new repository removes the option of inheriting them accidentally.  |
| Legacy support is read-only Archive compatibility | Reading old Reports is a user need; migrating old local databases is not and would import the old schema.  |
| Every runtime asset is bundled; nothing loads remotely | Manifest V3 forbids remotely hosted executable code. Tracet applies the stricter no-remote-resource rule to preserve offline operation, eliminate egress, and avoid leaking use of a diagnostics tool. |
| Non-core permissions are optional and requested at point of use | Install-time permission breadth is the most common cause of both store-review friction and user abandonment. |
| Release rollback means republishing an earlier version | The Chrome Web Store has no instant rollback; every release must be revertible by a build that still exists and still passes its gates. |

### 12.1 Launch risks and mitigations

| Risk | Impact | Required mitigation / gate |
| --- | --- | --- |
| Sensitive evidence reaches persistence or export | User harm, policy violation, loss of trust | Capture-time exclusion, opt-in high-risk streams, versioned secret corpus, protected projection, mandatory review, RA-1 and RA-2 privacy gates. |
| Disclosure, store declarations, and runtime behavior drift | Chrome Web Store rejection or removal | One versioned data inventory; signed comparison across consent, policy, listing, Privacy practices tab, permissions, and runtime before each submission. |
| MV3 lifecycle interruption loses or corrupts evidence | Core value failure | Durable state, bounded incremental writes, idempotency, gap records, suspension/reload/update matrices, explicit partial recovery. |
| Malicious or oversized `.traceit` compromises the Viewer or the device | Security incident or denial of service | Pre-render validation, fixed limits, checksums, no execution/HTML injection, malicious corpus, offline Viewer sandbox. |
| Permission breadth delays review or deters installation | Launch delay and user abandonment | Five-permission maximum working baseline, no broad hosts, point-of-use explanation, manifest audit, reviewer packet. |
| Performance degrades long captures or large Reports | Lost evidence or unusable investigation | Fixed session/Archive bounds, bounded memory, 10,000-event fixture, versioned reference profiles, p95 budgets. |
| Inaccessible capture or review blocks users | Product failure and reputational risk | WCAG 2.2 AA, keyboard/AT/zoom/contrast/forced-colors/reduced-motion matrices, zero critical blockers. |
| Policy changes after approval | Non-compliance between releases | Named owner, policy re-check immediately before submission, monthly monitoring, seven-day critical fix target. |
| Viewer/browser or Archive compatibility drifts | Recipients cannot investigate Reports | Current-plus-two-major Archive support for 24 months, signed golden fixtures, current-plus-two Viewer browser matrix, downgrade refusal. |

## 13. Approved Production Decisions and Release Open Items

### 13.1 Approved production decisions

The product owner approved the following nine decisions on 2026-07-31 in `sprint-change-proposal-2026-07-31.md`. They close the source questions and are binding for UX, architecture, story planning, and readiness reconciliation.

| ID | Recorded production decision |
| --- | --- |
| OQ-1 | The Viewer ships from the official Tracet support site as a versioned static ZIP with a SHA-256 checksum and a detached signed release manifest. It requires no extension installation, Chrome API, hosted runtime origin, account, or runtime network. |
| OQ-2 | A Capture Session defaults to a 60-minute duration limit and 2 GiB storage-growth limit. Warnings occur at 80% and 90% of either limit; the first reached limit triggers normal finalization. An early Foundation benchmark validates these limits before FR-10 implementation. |
| OQ-3 | Body capture is off by default and, when enabled, permits same-origin textual `text/*`, JSON, XML, and URL-encoded bodies up to 256 KiB each and 10 MiB per Capture Session. Multipart, binary, media, compressed, cross-origin, credential, and authentication-endpoint bodies are excluded. |
| OQ-4 | MVP does not provide Archive encryption. The export gate discloses that `.traceit` is plaintext and relies on the user's destination/storage controls. |
| OQ-5 | The Viewer supports v1.0 and v1.1 and, thereafter, the current Archive schema and two previous major schemas for at least 24 months after each schema is superseded. Synthetic signed golden fixtures define support. |
| OQ-6 | Audio remains in MVP but defaults off and requires explicit point-of-use selection and disclosure. |
| OQ-7 | Tracet's internal least-privilege baseline—not a Google-mandated permission list—uses only `storage`, `offscreen`, `activeTab`, `scripting`, and `tabCapture`, with no broad host permission. The Foundation capability audit must verify necessity and may narrow this list; broadening requires a new product/privacy decision, disclosure update, and owner approval. |
| OQ-8 | Ananthan is accountable for the Chrome Web Store publisher account, privacy policy, support channel, listing copy, and policy-change monitoring; submission remains blocked until public privacy/support URLs and publisher recovery controls are recorded. |
| OQ-9 | Planned releases are monthly; critical privacy/security fixes target release within seven calendar days. Archive-reading support follows OQ-5. |

The capture path is a user-initiated tab/source flow consumed in an offscreen document, with an extension-page `getDisplayMedia` fallback when capability detection requires it. Both paths preserve user activation, affirmative consent, bounded durable chunking, and the same product-level behavior.

### 13.2 Fixed product-policy bounds

The following bounds remove implementation-selected ambiguity from the release contract:

- Session titles: 120 Unicode grapheme clusters; trim surrounding whitespace and reject control characters.
- Console serialization: depth 6, 200 members per container, 16 KiB per string, and 256 KiB per event; every truncation is explicit.
- Scroll evidence: at most four milestones per second and only after at least 10% viewport movement.
- Privacy-safe target text: role plus bounded accessible name; never input values, full DOM text, hidden text, or uncontrolled free text.
- Storage pressure: evaluate before capture, every 15 seconds during capture, and before each media-chunk commit; warn when less than 20% of the configured budget or 250 MiB remains, whichever is more conservative.
- Redaction replacement: fixed `[REDACTED]` or user-provided replacement up to 120 grapheme clusters; control characters are rejected.
- Imported Archive: at most 2 GiB compressed, 4 GiB expanded, 512 MiB per entry, 20,000 entries, eight path segments, and a declared or observed expansion ratio of 20:1. Any declared or observed limit breach rejects before rendering.
- Viewer performance: with 10,000 events, filter, selection, and seek commands complete within 100 ms p95 on the versioned reference profile.
- Local retention: automatic deletion off by default; opt-in rules cannot select active, processing, or recoverable sessions and must resume deletion tombstones they created.

### 13.3 Remaining release-configuration items

These items do not change product scope, but each is a release blocker until recorded:

1. Public privacy-policy URL, Limited Use statement URL, support/Viewer distribution URL, support email, publisher account, Viewer-signing key custodian/rotation record, 2FA/recovery custodians, and reviewer contact.
2. Numeric `minimum_chrome_version` selected by the capture/lifecycle capability matrix.
3. Supported recorder OS matrix and Viewer browser/version matrix. The baseline must include the current supported Chrome release on Windows 11, the current and previous macOS releases, and Ubuntu 22.04 and 24.04 LTS. Viewer testing must include the current and two previous stable releases of Chromium, Firefox, and WebKit/Safari-class browsers.
4. Versioned reference hardware/workload profiles for the 100 ms synchronization target, 10 ms p95 interception overhead, 10,000-event Viewer performance, 60-minute/2-GiB capture, and memory ceiling.
5. Versioned forbidden-secret corpus, sensitive-query taxonomy, accessibility severity rubric, usability-test protocol, and final store data inventory.

### 13.4 Decision index

- OQ-1 — standalone local Viewer distribution.
- OQ-2 — 60-minute/2-GiB session safety limits and warning thresholds.
- OQ-3 — same-origin textual body-capture policy and bounds.
- OQ-4 — no application-level Archive encryption in MVP.
- OQ-5 — current plus two prior major Archive schemas for at least 24 months.
- OQ-6 — audio is explicit opt-in and off by default.
- OQ-7 — minimal permission baseline and no broad host permission.
- OQ-8 — Ananthan owns publisher, privacy, support, and listing responsibilities.
- OQ-9 — monthly cadence and seven-day target for critical fixes.

### 13.5 Approved baseline and downstream synchronization

FR-31 through FR-34, NFR-27 through NFR-40, SM-6 through SM-8, and RA-2 are approved, binding production requirements derived from the 2026-07-28 official Google/Chrome review, architecture/UX reconciliation, and the user's “production ready / no skip” direction.

`RECREATION-PLAN.md` still targets the original 30-FR/26-NFR contract. Before implementation begins, its Phase 0–2 sequencing and traceability registry must add ownership for disclosure/data inventory before capture, retention, privacy-safe diagnostics, update communication, Google release readiness, added-surface accessibility, hostile-boundary validation, and supply-chain/reproducibility. The plan must also remove any release path that permits deferred or unverified owned identifiers because NFR-34 requires zero at release.

## 14. Coverage and Testability Audit

### 14.1 Preservation scope

This PRD preserves and extends the authoritative source contract, including:

- all source functional requirements `FR-1` through `FR-30` and the production additions `FR-31` through `FR-34`;
- every source functional acceptance criterion `AC-1.1` through `AC-30.4` plus the added disclosure, retention, diagnostics, and communication criteria;
- all source non-functional requirements `NFR-1` through `NFR-26` plus `NFR-27` through `NFR-40`;
- success metrics `SM-1` through `SM-8` and counter-metrics `SM-C1` through `SM-C3`;
- release acceptance criteria `AC-RA-1.1` through `AC-RA-2.45`;
- the complete MVP scope and explicit non-goals;
- approved production decisions for `OQ-1` through `OQ-9`;
- product-level UX, accessibility, architecture, privacy, security, offline, store-policy, and release constraints extracted from the four named planning artifacts and current official Google sources.

The original owned identifiers remain authoritative where this PRD references them. This audit identifies the remaining release-configuration evidence needed to produce decision-grade verification.

### 14.2 Source decisions closed by approval

The nine source questions are closed by the approved decisions in §13.1. Their dependent requirements are structurally testable; feature work remains blocked only on the downstream reconciliation and readiness gates in the Decision Status.

| Requirement | Source question | Working test contract |
| --- | --- | --- |
| `FR-25`, `FR-27` | `OQ-1` | Launch the signed static Viewer locally with network denied and Chrome extension APIs unavailable. |
| `FR-10`, `NFR-4` | `OQ-2` | Run the 60-minute/2-GiB capture profile and verify both warning thresholds, normal finalization, and the versioned memory ceiling. |
| `FR-13`, `NFR-10` | `OQ-3` | Run the same-origin textual allowlist and binary/cross-origin/credential denylist with per-body and per-session limits. |
| `FR-23` | `OQ-4` | Verify deterministic plaintext Archive output and mandatory plaintext-risk disclosure before download. |
| `FR-26`, `FR-29` | `OQ-5`, `OQ-9` | Verify v1.0/v1.1 and current-plus-two-major golden fixtures, migration, downgrade refusal, and the 24-month support ledger. |
| `FR-2`, `FR-15` | `OQ-6` | Verify audio off by default, explicit disclosure/selection, same-clock capture, and isolated failure. |
| `FR-30`, `NFR-23` | `OQ-7` | Audit the five-permission maximum, no broad host permissions, no unused permissions, and point-of-use behavior. |
| `NFR-21`, `NFR-24`, `NFR-27`–`NFR-30` | `OQ-8` | Verify named ownership and compare the final public privacy/support/store artifacts to the runtime data inventory. |

### 14.3 Release-configuration evidence still required

Section 13.2 fixes product policy bounds. The remaining gaps are versioned corpora, environments, and public release artifacts rather than unbounded product behavior.

| Criterion | Required release evidence | Consequence if absent |
| --- | --- | --- |
| `AC-11.4` | Exact “reference workload,” device/OS/browser profile, and measurement procedure | The 100 ms p95 threshold is precise, but a pass is not reproducible until the workload/profile is versioned. |
| `AC-13.3`, `AC-13.4` | Complete denylisted-header and sensitive-query-parameter policies | `NFR-9` names important forbidden classes, but the full policy/fixtures must be versioned to prove completeness. |
| `AC-NFR-2.1` | Reference workload and measurement environment | The 10 ms p95 budget is precise but not reproducible without a fixed benchmark corpus/profile. |
| `AC-NFR-3.1` | Reference device profile | The 10,000-event input and 100 ms p95 ceiling are fixed; the pass is not comparable until the profile is versioned. |
| `AC-NFR-4.1` | Declared memory ceiling and reference maximum-duration session | Test is explicitly unable to pass meaningfully until these values exist. |
| `AC-NFR-26.1` | Minimum supported Chrome version | Capability-probe behavior is testable, but release compatibility cannot pass until the version is recorded. |
| `AC-NFR-27.1`, `AC-NFR-28.1` | Final public privacy artifacts and versioned data inventory | Disclosure/consent compliance cannot pass against drafts or placeholders. |
| `AC-NFR-30.1`, `AC-RA-2.7` | Complete store listing, support details, publisher controls, and reviewer packet | Chrome Web Store submission is blocked. |

### 14.4 Success metrics needing an operational measurement contract

| Metric | Fixed target | Missing measurement contract |
| --- | --- | --- |
| `SM-1` | At least 90% actionable Report rate | Enumerated reference-scenario corpus, denominator, allowed failure categories, and run environment. |
| `SM-2` | 100% recovery or explicit partial result in automated suspension/popup-close scenarios | Versioned lifecycle scenario matrix and supported Chrome versions. |
| `SM-3` | 100% of exports use the privacy gate and contain no forbidden fixture secrets | Canonical forbidden-secret corpus and policy version, especially the boundary between never-persisted and review-redactable values. |
| `SM-4` | Developer locates the seeded failed request and adjacent console error within two minutes | Participant profile, sample size, task script, start/stop timing rules, success definition, and target confidence level. |
| `SM-5` | Zero critical keyboard or screen-reader blockers | Severity rubric, assistive-technology/browser/OS matrix, and manual-test protocol. |
| `SM-6` | 100% disclosure consistency | Versioned data inventory and final public/store/in-product artifacts. |
| `SM-7` | 100% release candidates pass all Google/production gates | Machine-readable release gate report and signed manual records. |
| `SM-C1`–`SM-C3` | Do not maximize captured volume, duration, or permission breadth | These are directional guardrails, not pass/fail metrics. |

### 14.5 Release acceptance testability

| Criterion | Testability status | Required fixture/environment |
| --- | --- | --- |
| `AC-RA-1.1` | Structurally testable | Built unpacked extension, persistent Chromium profile, deterministic media input, real lifecycle-control helpers, and the complete user journey in one Playwright scenario. |
| `AC-RA-1.2` | Structurally testable | Reference session with intentionally failed/degraded streams and exact expected health/gap manifest assertions. |
| `AC-RA-1.3` | Structurally testable after the privacy policy is finalized | Seeded forbidden-secret corpus aligned with `NFR-9`, `NFR-10`, `FR-13`, and the final privacy taxonomy. |
| `AC-RA-1.4` | Structurally testable | Signed static Viewer bundle, no network, no Chrome extension APIs, and a deterministic Marker-bearing Archive. |
| `AC-RA-2.1`–`AC-RA-2.45` | Structurally testable after release artifacts are populated | Clean profile, packaged release candidate, policy/data inventory, full environment matrices, public URLs, store/reviewer packet, and final verification report. |

### 14.6 Requirements that are manual by design, not untestable

- `AC-NFR-21.1` is explicitly `[MANUAL]`: review store listing copy, manifest, and shipped features against the single-purpose statement.
- `AC-NFR-24.1` is explicitly `[MANUAL]`: compare published privacy/data-use disclosure with actual screen, audio, console, network, and interaction handling.
- `AC-NFR-27.1`, `AC-NFR-28.1`, `AC-NFR-30.1`, and `AC-NFR-34.1` require signed release records.
- Every RA-2 criterion classified `[MANUAL]` requires a signed privacy, store, publisher, reviewer, or final-verification record.
- The release acceptance scenario also requires a recorded manual confirmation run in addition to automation.

These requirements are fully verifiable only when the manual record contains scope, date, operator, and outcome. A missing manual record means **unverified**, not “not applicable.”

### 14.7 Coverage result

- Functional requirements present: **34 of 34** (`FR-1`–`FR-34`).
- Non-functional requirements present: **40 of 40** (`NFR-1`–`NFR-40`).
- Release acceptance criteria present: **49 of 49** (`AC-RA-1.1`–`AC-RA-2.45`).
- Success metrics present: **8 of 8**, plus three counter-metrics.
- Source decisions covered: **9 of 9**, each with an approved decision entry.
- Explicit non-goals: preserved in full.

The requirement set is textually complete and owner-approved. It is not yet downstream-reconciled or release-verification-complete: the Decision Status gates and §13.3/§14.3–§14.5 artifacts must be satisfied before feature implementation or a build can pass the production gate.
