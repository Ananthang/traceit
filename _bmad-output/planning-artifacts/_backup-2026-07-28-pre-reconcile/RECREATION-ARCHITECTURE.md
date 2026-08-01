---
title: Tracet Recreation Architecture
status: final
created: 2026-07-17
updated: 2026-07-28
product: Tracet
build_mode: greenfield
architecture_style: Modular local-first Chrome Manifest V3 extension
document_role: Structural, quality, and verification-tooling contract for a clean-room build
owns:
  - Structural and quality criteria (ARCH-*)
  - Module boundaries and dependency rules
  - Test architecture, coverage thresholds, and quality command definitions
  - Error codes, protocol shape, storage schema, and archive contract
does_not_own:
  - Functional requirements and acceptance criteria (RECREATION-PRD.md, FR-*/AC-*)
  - Interaction, visual, and accessibility criteria (RECREATION-UX-DESIGN.md, UX-*)
  - Sequencing, stories, and traceability reporting (RECREATION-PLAN.md)
inputs:
  - RECREATION-PRD.md
  - RECREATION-UX-DESIGN.md
---

# Tracet Recreation Architecture

## 0. Document Contract Rules

1. This document describes a **new repository**. No file, module, or test from the prior implementation is inherited. References to prior code exist only as recorded evidence in §2.
2. Every enforceable rule carries an `ARCH-n` identifier and is verified by a test, a lint rule, or a script — not by review alone. Rules that can only be reviewed are marked `[MANUAL]` and require a recorded check.
3. Identifiers are permanent; a withdrawn rule keeps its number and is marked `withdrawn`.
4. A rule with no enforcement mechanism is reported as unverified in the verification report (RECREATION-PLAN.md §14).

## 1. Architecture Objective

Build the product defined by RECREATION-PRD.md with strict ownership boundaries, durable recording state, bounded streaming media, versioned messages and archives, and core behavior that is testable without React or a live browser.

The architecture assumes that any popup closes immediately, any service worker suspends between messages, any page navigates, and any individual Evidence Stream can fail.

## 2. Inherited Failure Modes and Derived Constraints

Recorded from the prior implementation. The evidence column is historical; the constraint column is binding on this build.

| Failure mode | Historical evidence | Binding constraint |
| --- | --- | --- |
| Active tab identity lived in process memory | `recordingTabId` service-worker global | Session/tab binding is persisted; no service-worker global is authoritative. |
| Lifecycle state was duplicated across five owners | Popup state, HUD state, persisted UI store, capture-engine flags, injector flags | One durable session state machine; every UI derives from it. |
| Video accumulated in memory | Chunk array held for the session duration | Bounded media chunks are persisted during capture. |
| Final video crossed contexts as `number[]` | Whole-blob message path | Media stays in the recorder runtime and repository; messages carry metadata only. |
| Main-world hooks installed globally at document start | Unconditional fetch/XHR/console patching | Adapters are isolated, explicitly enabled and disabled, prevent self-capture, and document coverage limits. |
| Log queue dropped oldest entries silently | Fixed-size queue with no gap record | Sequence, acknowledge, retry, and persist dropped ranges as Capture Health gaps. |
| Storage schema was write-oriented | Four stores, few indexes, no transactionally complete session record | Versioned repository schema for sessions, streams, events, chunks, health, and review changes. |
| Type contracts exceeded runtime behavior | Export and privacy types with no implementation | Contracts are defined from implemented use cases and enforced by contract tests. |
| Viewer was an import placeholder | Import-success screen with no investigation | Review/Viewer is a first-class bounded module. |
| UI set state before commands confirmed | Optimistic popup and HUD transitions | Commands return typed results; durable state updates drive UI. |

## 3. Architecture Principles

| ID | Principle |
| --- | --- |
| ARCH-01 | Durable state beats process state. No authoritative session fact exists only in service-worker or popup memory. |
| ARCH-02 | One owner per kind of state, per the table in §5. |
| ARCH-03 | Events and media chunks are immutable append-only records with stable IDs. |
| ARCH-04 | Commands request a transition; events report facts. They never share a type. |
| ARCH-05 | Capture streams fail independently and health is rolled up honestly. |
| ARCH-06 | Privacy starts at capture. Data is not collected on the assumption that a later redactor will remove it. |
| ARCH-07 | The Archive is an external API, versioned and validated as strictly as a network contract. |
| ARCH-08 | React is an adapter. Domain, repository, protocol, privacy, and archive code import no React and no Zustand. |

## 4. System Contexts

```mermaid
flowchart LR
  Tester["Tester"] --> Popup["Popup: Prepare"]
  Popup --> SW["MV3 Service Worker: Coordinator"]
  SW --> Recorder["Offscreen Recorder Host"]
  SW --> Content["Content Script: Page Bridge + HUD"]
  Content <--> Main["Main World Capture Adapters"]
  Content --> SW
  Recorder --> DB[("IndexedDB v2")]
  SW --> DB
  Workspace["Session Library + Review"] --> DB
  Workspace --> Exporter["Archive Export Worker"]
  Exporter --> Archive[".tracet Archive"]
  Archive --> Viewer["Standalone Local Viewer"]
  Developer["Developer"] --> Viewer
```

### 4.1 Popup

Responsibilities: read readiness and current-session projections; collect session title and capture preferences; issue Start, Focus HUD, and Stop commands; open the full-tab workspace.

| ID | Rule |
| --- | --- |
| ARCH-09 | The popup does not own the recording timer or lifecycle. |
| ARCH-10 | The popup holds no media, events, or authoritative Capture Health. |
| ARCH-11 | The popup runs no capture adapter. |

### 4.2 Service worker coordinator

Responsibilities: validate and route commands; bind Capture Session to tab/frame/source IDs in durable storage; create and close the offscreen Recorder Host; activate page capture adapters; persist event batches and acknowledgements; reconcile interrupted sessions on startup; expose query projections.

| ID | Rule |
| --- | --- |
| ARCH-12 | The coordinator keeps no sole copy of active session identity or state in module globals. |
| ARCH-13 | The coordinator never buffers full video. |
| ARCH-14 | A long-lived port is never the only durability strategy for any record. |

### 4.3 Offscreen Recorder Host

Responsibilities: own the active media stream and `MediaRecorder`; write chunks to IndexedDB as each timeslice arrives; report media health and end events; finalize media metadata after Stop.

The preferred MV3 path is a user-initiated tab/source capture whose stream is consumed in an offscreen document. Browser version and permission support are feature-detected. If the supported Chrome API cannot provide this path, an extension-page `getDisplayMedia` adapter may be used; the user-gesture and durable-chunking rules are unchanged.

### 4.4 Content script and HUD

Responsibilities: render the HUD in a Shadow DOM root; bridge sanitized events from the main world; capture privacy-safe actions and navigation; batch, sequence, send, and retry event records; render from confirmed session projections.

| ID | Rule |
| --- | --- |
| ARCH-15 | The content bridge validates origin, source, nonce, and payload shape before accepting any `window.postMessage` payload. |
| ARCH-16 | Local component state is never treated as lifecycle truth. |
| ARCH-17 | No Tracet data is persisted in the host page's origin. |
| ARCH-18 | The HUD renders inside a closed Shadow DOM root so host page styles cannot alter it. |

### 4.5 Main-world capture adapters

Responsibilities: capture the explicitly supported surface — fetch, XHR, console, navigation signals; preserve native behavior and timing; apply capture-time exclusions and size/type limits; emit JSON-serializable events through a narrow bridge.

Coverage is described honestly: patching fetch and XHR is not complete browser network capture. WebSocket frames, service-worker-owned page requests, browser cache behavior, and some cross-origin bodies may be unavailable.

### 4.6 Session Library and Review

Responsibilities: query sessions through repository projections; play indexed media; render synchronized events and health gaps; create a reversible redaction projection; invoke export as a worker operation.

### 4.7 Standalone Viewer

Responsibilities: treat the Archive as untrusted input; validate manifest, limits, paths, versions, and checksums; normalize through format adapters; reuse the Review domain model and components without Chrome APIs.

| ID | Rule |
| --- | --- |
| ARCH-19 | No Viewer bundle contains a reference to `chrome.*` extension APIs, verified by a build-output scan. |

## 5. State Ownership

| State                                       | Owner                                   | Storage                                       |
| ------------------------------------------- | --------------------------------------- | --------------------------------------------- |
| Capture Session lifecycle                   | Session domain + repository transaction | IndexedDB `sessions`                          |
| Tab/source binding                          | Session repository                      | IndexedDB `sessions`                          |
| Evidence events                             | Event repository                        | IndexedDB `events`                            |
| Media chunks                                | Media repository                        | IndexedDB `mediaChunks`                       |
| Capture Health/gaps                         | Health repository                       | IndexedDB `streamHealth`                      |
| Capture defaults/preferences                | Settings repository                     | `chrome.storage.local`                        |
| Popup/HUD open state, selected tabs/filters | UI store                                | Memory/session storage only                   |
| Review redaction projection                 | Review domain                           | IndexedDB `reviewChanges` until export/delete |
| Archive schema and compatibility            | Archive module                          | Manifest inside `.tracet`                     |

| ID | Rule |
| --- | --- |
| ARCH-20 | Zustand is used only for ephemeral UI state and never persists an authoritative Capture Session value. |

## 6. Session State Machine

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> preparing: Start requested
  preparing --> recording: Source + stores ready
  preparing --> idle: Cancelled
  preparing --> failed: Blocking failure
  recording --> paused: Pause confirmed
  paused --> recording: Resume confirmed
  recording --> stopping: Stop / stream ended / limit
  paused --> stopping: Stop / limit
  recording --> degraded: Stream failure
  degraded --> recording: Stream recovered
  degraded --> stopping: Stop / limit
  stopping --> processing: Producers closed
  processing --> ready: All expected streams finalized
  processing --> partial: One or more gaps/failures
  stopping --> recoverable: Finalization interrupted
  recoverable --> processing: Retry finalization
  recoverable --> partial: Keep available evidence
  ready --> deleted: User deletes
  partial --> deleted: User deletes
  failed --> idle: Acknowledge
```

| ID | Rule |
| --- | --- |
| ARCH-21 | Every transition executes as a repository compare-and-swap on `revision`. |
| ARCH-22 | Every command carries an idempotency key; a repeated command performs its work once. |
| ARCH-23 | `degraded` is a health roll-up overlay; persisted status may remain `recording` with `health=degraded`. |
| ARCH-24 | `ready` requires that every selected stream finalized or was declared unavailable before Start. |
| ARCH-25 | `partial` requires at least one recorded gap or stream failure. |
| ARCH-26 | The transition table is exhaustively tested, including every invalid transition. |

## 7. Versioned Message Protocol

### 7.1 Envelope

```ts
type Context = 'popup' | 'service-worker' | 'content' | 'main-world' | 'offscreen' | 'workspace';

interface Envelope<TType extends string, TPayload> {
  protocolVersion: 1;
  messageId: string;
  correlationId?: string;
  idempotencyKey?: string;
  sessionId?: string;
  source: Context;
  destination: Context;
  sentAtEpochMs: number;
  type: TType;
  payload: TPayload;
}

interface Result<T> {
  ok: boolean;
  value?: T;
  error?: {
    code: string;
    message: string;
    retryable: boolean;
    details?: Record<string, unknown>;
  };
}
```

### 7.2 Command and event catalog

Commands: `session.start`, `session.pause`, `session.resume`, `session.stop`, `session.recover`, `hud.focus`, `events.appendBatch`, `media.finalize`, `review.applyChange`, `archive.export`.

Events: `session.stateChanged`, `stream.healthChanged`, `events.batchAcknowledged`, `media.chunkStored`, `session.limitWarning`, `session.finalized`, `archive.progressed`.

| ID | Rule |
| --- | --- |
| ARCH-27 | Every handler validates envelope and payload at runtime before any side effect. |
| ARCH-28 | An unknown `protocolVersion` or unknown message `type` is rejected with a typed error and no side effect. |
| ARCH-29 | Every command and event in the catalog has a contract test covering valid, malformed, unknown-version, duplicate, and out-of-order inputs. |
| ARCH-30 | Archive contracts are expressed as generated JSON Schema and validated against it. |

### 7.3 Delivery behavior

| ID | Rule |
| --- | --- |
| ARCH-31 | Producers assign `producerId` and a strictly increasing `sequence`. |
| ARCH-32 | `events.appendBatch` commits records and the acknowledgement watermark in one transaction. |
| ARCH-33 | Unacknowledged items are retained in a bounded queue and retried with jitter. |
| ARCH-34 | Duplicate `(sessionId, producerId, sequence)` records are rejected by a unique index. |
| ARCH-35 | Queue overflow emits a durable gap record carrying first and last dropped sequence and a reason code. |

## 8. Time Model

Every record stores `capturedAtEpochMs`, `sessionOffsetMs`, `producerSequence`, and `clockCalibrationId`.

At session start each producer performs a handshake recording `performance.timeOrigin`, `performance.now()`, and coordinator time. Producers compute session-relative offsets from monotonic time. Periodic samples detect drift.

| ID | Rule |
| --- | --- |
| ARCH-36 | Drift corrections apply to future normalized records and never rewrite stored source timestamps. |
| ARCH-37 | Equal-offset ordering is deterministic in the documented order: lifecycle, Marker/action, console, network completion. |
| ARCH-38 | Media chunks record start and end offsets on the Recorder Host clock and are reconciled to the session clock at normalization. |

## 9. IndexedDB v2 Schema

Database `tracet-v2`, schema version managed through explicit migrations.

### `sessions`

Key `sessionId`. Fields: `revision`, `status`, `health`, `createdAt`, `updatedAt`, `title`, `context`, `tabId`, `frameId`, sanitized source URL/title, selected Evidence Streams, privacy policy snapshot, session start/end, active and paused duration, expected and finalized stream counts, total event/chunk counts and byte sizes, interruption/finalization reason. Indexes: `status`, `createdAt`, `updatedAt`, `sourceHost`.

### `events`

Key compound `[sessionId, producerId, sequence]`. Fields: normalized type, source type, offsets, severity/outcome, privacy classification, sanitized structured payload. Indexes: `[sessionId, sessionOffsetMs]`, `[sessionId, type]`, `[sessionId, severity]`, `[sessionId, networkStatus]`.

### `mediaChunks`

Key compound `[sessionId, streamId, sequence]`. Fields: MIME type, start/end offsets, byte length, checksum, Blob, finalized flag. Indexes: `[sessionId, streamId]`, `[sessionId, startOffsetMs]`.

### `streamHealth`

Key compound `[sessionId, streamId, sequence]`. Fields: status, interval, error code, dropped counts and ranges, recovery status.

### `reviewChanges`

Key `changeId`; index `[sessionId, createdAt]`. Fields: target path/event/stream, action (`redact`, `replace`, `exclude`), replacement, reason, reversible state.

### `producerWatermarks`

Key compound `[sessionId, producerId]`. Fields: last committed sequence, last acknowledged batch, updated time.

### Repository transaction rules

| ID | Rule |
| --- | --- |
| ARCH-39 | Start creates the session record and all selected stream-health records atomically. |
| ARCH-40 | Stop records the stop intent durably before producers are notified. |
| ARCH-41 | Finalization updates session status only after producer completion and gap records are committed. |
| ARCH-42 | Delete removes every store for a session in one multi-store transaction, or leaves a resumable deletion tombstone. |
| ARCH-43 | Every migration has an upgrade test from the previous schema version with representative data. |

## 10. Media Capture and Storage

1. A confirmed Start command creates the durable session in `preparing`.
2. The coordinator creates the Recorder Host and obtains a user-authorized stream.
3. `MediaRecorder` emits short chunks, initially targeted at 1–2 seconds after benchmarking.
4. Each chunk is checksummed and written directly to `mediaChunks`.
5. Only a small number of in-flight chunks are retained; backpressure produces a warning or gap and never grows with duration.
6. On Stop or stream end, the Recorder Host flushes the final chunk and writes media metadata.
7. Review uses Media Source Extensions or a generated local Blob depending on measured performance; the choice stays behind a `MediaPlaybackSource` port.

| ID | Rule |
| --- | --- |
| ARCH-44 | Complete media is never transferred through `chrome.runtime.sendMessage`. |
| ARCH-45 | Binary data is never encoded as arrays or Base64 between internal contexts. |
| ARCH-46 | Peak media memory is bounded by chunk size times in-flight count, independent of session duration, and is asserted by a long-session test. |

## 11. Capture Adapter Design

```text
src/capture-adapters/
  console/
  fetch/
  xhr/
  actions/
  navigation/
  bridge/
```

```ts
interface CaptureAdapter {
  readonly stream: EvidenceStreamType;
  start(policy: CapturePolicy, emit: (event: RawCaptureEvent) => void): Result<void>;
  pause(): void;
  resume(): void;
  stop(): void;
  health(): StreamHealth;
}
```

| ID | Rule |
| --- | --- |
| ARCH-47 | Each adapter snapshots native APIs before wrapping and restores them exactly on stop. |
| ARCH-48 | Wrapping preserves `this`, arguments, return values, thrown errors, and promise timing. |
| ARCH-49 | An adapter never captures its own bridge activity or Tracet diagnostics. |
| ARCH-50 | Serialization enforces depth, item-count, string-length, and byte limits and emits explicit truncation markers. |
| ARCH-51 | Capture policy is applied before an event is emitted, not after it is received. |
| ARCH-52 | Every adapter emits explicit `unavailable` and `truncated` classifications rather than empty values. |

## 12. Privacy Architecture

### Capture-time controls

| ID | Rule |
| --- | --- |
| ARCH-53 | Authentication and cookie headers, password fields, browser credentials, file inputs, and full DOM text are never captured. |
| ARCH-54 | Network capture defaults to metadata only. |
| ARCH-55 | URL query parameters are sanitized through a denylist plus user-defined rules before persistence. |
| ARCH-56 | Body capture requires explicit opt-in and enforces content-type, byte-limit, and same-origin policy before reading. |
| ARCH-57 | Every captured field carries a classification: safe, sensitive, excluded, truncated, or unavailable. |

### Review-time controls

| ID | Rule |
| --- | --- |
| ARCH-58 | Automatic detectors produce warnings and suggestions only; no code path claims that content is fully safe. |
| ARCH-59 | User redactions are stored as reversible `reviewChanges` and applied to an export projection. |
| ARCH-60 | Copy and export operations read the projection, never raw records. |
| ARCH-61 | Original values are revealed only after a deliberate reveal action permitted by policy. |

### At-rest encryption decision

Application-level encryption with a key stored in the same browser profile provides limited protection and adds recovery risk. MVP relies on local browser and OS profile protection plus strict data minimization.

| ID | Rule |
| --- | --- |
| ARCH-62 | No product copy, manifest text, or UI string describes local storage as encrypted by Tracet unless such a feature is implemented and independently reviewed. |

## 13. Archive Contract

Canonical extension `.tracet`.

```text
manifest.json
session.json
events.ndjson
health.json
media/
  video.webm
  audio.webm           # optional
checksums.json
attachments/           # optional, constrained
```

Manifest minimum fields: `archiveFormat: "tracet"`, `schemaVersion`, `minimumViewerVersion`, `createdAt`, `exportedAt`, application version, stream inventory and Capture Health summary, privacy policy snapshot, redaction count, unresolved warning count, content sizes and compression methods, integrity algorithm and checksum file reference.

### Export rules

| ID | Rule |
| --- | --- |
| ARCH-63 | The Archive is generated from the redacted projection inside a worker. |
| ARCH-64 | Export streams entries where supported and enforces a bounded fallback otherwise. |
| ARCH-65 | Output is written to a temporary target and offered for download only after successful finalization. |
| ARCH-66 | Export never mutates the source Capture Session. |
| ARCH-67 | Normalized JSON entries are serialized deterministically so a fixed session produces byte-identical output. |

### Import rules

| ID | Rule |
| --- | --- |
| ARCH-68 | Total compressed and uncompressed size, entry count, nesting depth, path shape, filename rules, and per-entry size are enforced before extraction. |
| ARCH-69 | Path traversal, absolute paths, duplicate critical entries, executable content, invalid JSON, checksum mismatch, and unsupported schema versions are rejected with distinct error codes. |
| ARCH-70 | Events are parsed incrementally rather than fully materialized where the format allows. |
| ARCH-71 | Legacy readers live in `infrastructure/archive/legacy/v1` and never leak legacy shapes outside that boundary. |
| ARCH-72 | No Archive content is inserted as HTML, evaluated, or used to construct a URL that is navigated to. |

## 14. Repository Structure and Dependency Rules

```text
src/
  app/
    popup/
    hud/
    workspace/
    viewer/
  domain/
    session/
    evidence/
    review/
    privacy/
  protocol/
    envelopes/
    commands/
    events/
    validation/
  infrastructure/
    chrome/
      coordinator/
      offscreen-recorder/
      content-bridge/
      main-world/
    persistence/
      indexeddb/
      migrations/
    archive/
      current/
      legacy/
  ui/
    components/
    tokens/
  testing/
    fixtures/
    builders/
```

Dependency direction:

```text
app/ui -> use cases -> domain
infrastructure -> domain ports
domain -> nothing browser/framework-specific
```

| ID | Rule | Enforcement |
| --- | --- | --- |
| ARCH-73 | `src/domain/**` imports nothing from `app`, `ui`, `infrastructure`, `protocol` adapters, React, Zustand, or Chrome/DOM globals. | Lint boundary rule, blocking |
| ARCH-74 | `src/protocol/**` imports nothing from `app`, `ui`, or `infrastructure`. | Lint boundary rule, blocking |
| ARCH-75 | `infrastructure` depends on domain ports only, never on `app` or `ui`. | Lint boundary rule, blocking |
| ARCH-76 | No module in `app/popup`, `app/hud`, `app/workspace`, or `app/viewer` imports from another of those folders. | Lint boundary rule, blocking |
| ARCH-77 | No generic `utils` directory exists; shared behavior lives in a named domain or use-case module. | Lint rule on path names |
| ARCH-78 | `app/viewer` and its transitive imports contain no Chrome extension API usage. | Lint rule plus build-output scan |

## 15. Technology Baseline

This is a new repository. The versions below are the declared baseline; the generated lockfile becomes the source of truth for patch versions after bootstrap. A new dependency requires an ADR note, a bundle-size justification, and a license and vulnerability check.

| Layer | Selected technology | Baseline / usage rule |
| --- | --- | --- |
| Runtime | Chrome Manifest V3 | Service worker coordinates; content scripts, offscreen document, and extension pages have explicit ownership. Minimum supported Chrome version is fixed in Phase 0 by capability spike. |
| Language | TypeScript 5.x | `strict`, `noImplicitAny`, `noUncheckedIndexedAccess`, `noFallthroughCasesInSwitch`, `exactOptionalPropertyTypes`, `noImplicitOverride`. |
| JavaScript runtime | Node.js LTS + Yarn (Berry) with Corepack | Version pinned in `.nvmrc` and `packageManager`; CI and local tooling use the same major. |
| UI | React 18 | React is an adapter for projections, never the owner of recording truth. |
| UI primitives | Source-owned shadcn/Radix primitives + `lucide-react` | Only the inventory approved in RECREATION-UX-DESIGN.md UX-02; components live in the repository. |
| Styling | Tailwind CSS 3.x, CSS variables, PostCSS | Tokens are project-owned and generated from the UX document frontmatter. |
| Build | Vite 5 with explicit multi-entry extension build | Entries: popup, HUD, workspace, viewer, service worker, content script, offscreen. Manifest and emitted paths are validated. |
| Domain state | Pure TypeScript reducers and state machines | No React, Zustand, Chrome, or DOM imports. |
| Ephemeral UI state | Zustand 5 or local React state | Persisted only for preferences and view settings. |
| Durable persistence | IndexedDB behind repository ports | Versioned migrations and multi-store transactions. |
| Runtime validation | A schema library with static type inference, or explicit validators | Every cross-context message and every imported Archive is validated before side effects. |
| Archive | ZIP-compatible `.tracet` via a maintained ZIP library | Export from a redacted projection; stream or bound memory; verify checksums on import. |
| Unit/component tests | Vitest or Jest 29 + Testing Library + fake-indexeddb | One runner only; chosen in Phase 0 and recorded as an ADR. |
| Browser/E2E tests | Playwright 1.x | Persistent Chromium context with the unpacked build; see §18. |
| Accessibility tests | `@axe-core/playwright` | Runs across the surface and state matrix in RECREATION-UX-DESIGN.md §21. |
| Lint | ESLint 9 flat config + TypeScript, React, and import-boundary plugins | Blocking; `--max-warnings=0`. |
| Formatting | Prettier 3 | Checked in CI, applied through lint-staged. |
| Git hooks | Husky + lint-staged | Pre-commit runs staged lint and format plus the full type check. |

### 15.1 Coding standards

| ID | Rule |
| --- | --- |
| ARCH-79 | `any` is never used. Use a precise type, a generic, a discriminated union, or `unknown` with a narrowing function. |
| ARCH-80 | Chrome, DOM, React, Zustand, Blob, and `window` types never appear in domain module signatures. |
| ARCH-81 | All browser messages, `postMessage` payloads, storage records, and Archive entries are validated before branching or persisting. |
| ARCH-82 | A shared abstraction is introduced only after three concrete uses exist. |
| ARCH-83 | Errors carry stable codes and explicit retryability; exceptions are never swallowed. |
| ARCH-84 | No captured evidence is written to any log or diagnostic record. |
| ARCH-85 | No floating promises; every async boundary is awaited or explicitly handled. |
| ARCH-86 | Every lint suppression carries a narrow justification comment naming the rule and the reason. |
| ARCH-87 | Effects synchronize with external systems and never form a second lifecycle state machine. |
| ARCH-88 | Comments explain non-obvious invariants only: idempotency, transaction ordering, privacy exclusions, browser lifecycle workarounds. |

## 16. Error Model and Observability

Stable error codes, never parsed message strings:

`READINESS_PERMISSION_REQUIRED`, `READINESS_UNSUPPORTED_PAGE`, `READINESS_CAPABILITY_MISSING`, `SESSION_ALREADY_ACTIVE`, `SESSION_NOT_FOUND`, `SESSION_REVISION_CONFLICT`, `CAPTURE_SOURCE_CANCELLED`, `CAPTURE_PERMISSION_DENIED`, `CAPTURE_STREAM_ENDED`, `EVENT_QUEUE_OVERFLOW`, `EVENT_SEQUENCE_DUPLICATE`, `STORAGE_QUOTA_PRESSURE`, `STORAGE_WRITE_FAILED`, `MEDIA_CHUNK_WRITE_FAILED`, `FINALIZATION_INTERRUPTED`, `LIMIT_DURATION_REACHED`, `LIMIT_STORAGE_REACHED`, `REVIEW_CHANGE_INVALID`, `EXPORT_CANCELLED`, `EXPORT_FAILED`, `ARCHIVE_UNSUPPORTED_VERSION`, `ARCHIVE_INTEGRITY_FAILED`, `ARCHIVE_LIMIT_EXCEEDED`, `ARCHIVE_STRUCTURE_INVALID`, `PROTOCOL_VERSION_UNSUPPORTED`, `PROTOCOL_PAYLOAD_INVALID`.

| ID | Rule |
| --- | --- |
| ARCH-89 | Every error surfaced to a user maps to one code in this list; adding a code requires updating this section in the same story. |
| ARCH-90 | Diagnostic records contain code, timestamp, component, session ID, retry count, and sanitized details only. |
| ARCH-91 | MVP emits no remote telemetry; no bundle contains a non-local network endpoint. |
| ARCH-92 | Diagnostics are exportable separately from evidence. |

## 17. Test Architecture

### 17.1 Layers

| Layer | Scope |
| --- | --- |
| Unit | Session transitions and idempotency; time calibration and ordering; event normalization and serialization limits; capture policy and exclusions; redaction projection and undo; schema validators; archive normalizers. |
| Repository integration | IndexedDB migrations, compound indexes, transactions, conflicts, quota failures, deletion, recovery, duplicate batches, watermarks, chunk ordering, interrupted finalization. |
| Contract and golden files | Every protocol command and event, request and response; current Archive fixtures; supported legacy fixtures; corrupt, oversized, decompression-bomb, checksum-failed, and unsupported-version fixtures. |
| Component | Every UI composite in RECREATION-UX-DESIGN.md UX-60 across its applicable states. |
| Browser integration | Main-world behavior preservation; bridge rejection of forged events; service-worker suspension around each command; navigation, reload, tab close, stream end, permission revocation. |
| End to end | Real unpacked extension across popup, HUD, Library, Review, export, and Viewer; accessibility automation; performance budgets. |

| ID | Rule |
| --- | --- |
| ARCH-93 | Mocks are never the only evidence for Manifest V3 lifecycle behavior or media capture. |
| ARCH-94 | A required test layer is never replaced by a mock at a lower layer. |

### 17.2 Traceability annotation

| ID | Rule |
| --- | --- |
| ARCH-95 | Every test title begins with the identifiers it verifies, e.g. `AC-9.2 repeated stop performs finalization once`. |
| ARCH-96 | A test may declare multiple identifiers, separated by spaces, all at the start of the title. |
| ARCH-97 | `verify:trace` parses machine-readable reporter output from every suite, builds the traceability matrix, and exits non-zero when any `AC-*`, `UX-*`, or `ARCH-*` identifier marked implemented has no covering passing test. |
| ARCH-98 | `verify:trace` also fails when a test references an identifier that does not exist in the document set, preventing silent drift after a renumber. |

### 17.3 Coverage thresholds

Thresholds are enforced by the test runner configuration and are blocking. Statement, branch, function, and line coverage are all measured; branch coverage is reported per module in the verification report.

| Path | Statements | Branches | Functions |
| --- | --- | --- | --- |
| `src/domain/**` | 95% | 95% | 95% |
| `src/domain/privacy/**` | 100% | 95% | 100% |
| `src/protocol/**` | 95% | 90% | 95% |
| `src/infrastructure/archive/**` | 95% | 90% | 95% |
| `src/infrastructure/persistence/**` | 90% | 85% | 90% |
| `src/infrastructure/chrome/**` | 80% | 70% | 80% |
| `src/ui/components/**` | 85% | 75% | 85% |
| `src/app/**` | 80% | 70% | 80% |
| Global floor | 88% | 82% | 88% |

| ID | Rule |
| --- | --- |
| ARCH-99 | Coverage thresholds are enforced per path pattern, not only globally, so a well-covered module cannot mask an uncovered one. |
| ARCH-100 | A threshold is never lowered to make a story pass; lowering one requires an ADR with an owner and an expiry date. |
| ARCH-101 | Coverage is measured on the complete unit suite, never on a focused subset. |

## 18. Playwright and Browser Coverage

| ID | Rule |
| --- | --- |
| ARCH-102 | E2E runs build the extension and load the emitted unpacked directory into a persistent Chromium context; a page-only smoke test is never sufficient evidence for extension behavior. |
| ARCH-103 | Media capture in tests uses deterministic fake-device and auto-select-source browser flags; no test depends on a human choosing a source. |
| ARCH-104 | Service-worker suspension is triggered deterministically through the debugging protocol, not by waiting. |
| ARCH-105 | Locators use roles and accessible names from RECREATION-UX-DESIGN.md §20, or the `data-testid` values declared there. No test uses a CSS class, tag chain, or nth-child selector. |
| ARCH-106 | No test uses an arbitrary sleep; waiting is expressed as a condition on application state or an assertion with a timeout. |
| ARCH-107 | Each test isolates its browser profile and removes the sessions and files it creates. |
| ARCH-108 | No test uses real credentials or third-party network access; the reference page is served locally. |
| ARCH-109 | Retries exist to aid diagnosis and never convert a failing assertion into a passing story; a test that only passes on retry is a defect. |
| ARCH-110 | CI keeps trace on first retry, plus failure screenshots and video, and uploads them as artifacts. |

### Project matrix

| Project | Browser | Scope | Notes |
| --- | --- | --- | --- |
| `extension-chromium` | Chromium, persistent context | Popup, HUD, service worker, capture, Review, export | The only project able to load the MV3 extension. |
| `viewer-chromium` | Chromium | Standalone Viewer | Import, validation, investigation. |
| `viewer-firefox` | Firefox | Standalone Viewer | Confirms Viewer independence from Chrome APIs. |
| `viewer-webkit` | WebKit | Standalone Viewer | Confirms Viewer independence from Chrome APIs. |
| `viewport-1440` / `1280` / `1100` / `768` / `375` | Chromium | Responsive rules UX-114 to UX-118 | 375 asserts the unsupported-width path only. |
| `a11y` | Chromium | Axe scans across the UX §21 matrix | Blocking on serious and critical violations. |
| `performance` | Chromium | NFR-1 to NFR-4 budgets | Runs against generated 10,000-event fixtures. |

Extension E2E cannot run in Firefox or WebKit; that is a stated platform limitation, not a coverage gap to hide. Firefox and WebKit coverage exists for the Viewer only.

## 19. Security and Supply-Chain Verification

| ID | Rule | Mechanism |
| --- | --- | --- |
| ARCH-111 | Dependencies are installed from an immutable lockfile in CI. | `yarn install --immutable` |
| ARCH-112 | No dependency with a known moderate-or-higher advisory ships without a recorded, time-boxed exception. | Dependency audit command, blocking |
| ARCH-113 | Every dependency license is on the approved allowlist. | License check script, blocking |
| ARCH-114 | Declared extension permissions match an approved list, and each has a written justification. | `verify:permissions` |
| ARCH-115 | No built bundle contains a non-local network endpoint. | `verify:egress` static scan |
| ARCH-116 | No built bundle or committed fixture contains a seeded secret pattern. | `verify:no-secrets` scan over `dist/`, fixtures, and golden Archives |
| ARCH-117 | The Viewer bundle contains no `chrome.` API reference. | `verify:viewer-isolation` |
| ARCH-118 | The extension Content Security Policy forbids remote script and `unsafe-eval`. | Manifest assertion test |
| ARCH-119 | Bundle sizes stay within declared per-entry budgets. | Build-time size budget check |
| ARCH-120 | Golden Archives and fixtures contain no real user data; provenance is recorded for each. | `[MANUAL]` recorded check at fixture creation |

## 20. Quality Commands

Canonical commands. Aliases are permitted only when they invoke the same underlying check. A command not present in `package.json` is a bootstrap task, never an assumed gate.

```text
format:check
lint                 # eslint --max-warnings=0
type-check
test:unit            # complete unit + component suite with coverage thresholds
test:contracts
test:repository
test:browser
test:e2e             # complete Playwright suite, all projects
test:a11y
test:performance
build                # extension + viewer
verify:permissions
verify:egress
verify:no-secrets
verify:viewer-isolation
verify:archives      # golden round-trip + malicious fixture corpus
verify:deps          # audit + license allowlist
verify:trace         # requirement-to-test traceability matrix
verify:manifest      # manifest schema, CSP, permissions, minimum_chrome_version, icon set
verify:package       # packaged file inventory: no tests, fixtures, or dev-only files shipped
verify:update        # storage migration and update-during-capture behavior across released versions
verify:release       # runs the deterministic gates above and prints required manual checks
verify:clean         # clean-environment reproduction of the full pipeline
```

| ID | Rule |
| --- | --- |
| ARCH-121 | CI runs the same commands, in the same order, on the same Node and Yarn versions as local story verification. |
| ARCH-122 | `verify:release` prints the named manual checks that remain outstanding and exits non-zero if any is unrecorded for the current build. |
| ARCH-123 | A successful build alone is never treated as a release signal. |

## 21. Architecture Decision Records

### ADR-001: Durable session state in IndexedDB

**Decision:** persist lifecycle, tab/source binding, revisions, and health; derive UI from repository projections. **Rejected:** service-worker globals and persisted UI stores as source of truth.

### ADR-002: Offscreen media runtime with chunk persistence

**Decision:** use an extension-owned recorder context and write bounded chunks during capture. **Rejected:** content-script full-session blob accumulation and whole-file messaging.

### ADR-003: `.tracet` is canonical

**Decision:** a versioned Archive is the evidence contract; optional plain video is secondary. **Rejected:** custom MP4 metadata as the primary store.

### ADR-004: Data minimization before redaction

**Decision:** exclude credentials, default bodies and typed values off, then add review-time redaction. **Rejected:** capture everything followed by regex cleanup.

### ADR-005: Explicit protocol and runtime validation

**Decision:** versioned command/event envelopes, stable errors, schemas, acknowledgements, idempotency. **Rejected:** arbitrary action strings with `any` payloads.

### ADR-006: UI framework state is non-authoritative

**Decision:** React and Zustand manage view state only. **Rejected:** sharing serialized UI store objects across contexts.

### ADR-007: Partial sessions are valid domain objects

**Decision:** persist stream gaps and failures and support review and export with explicit warnings. **Rejected:** treating all Stop results as complete or deleting failed sessions.

### ADR-008: Greenfield repository rather than in-place refactor

**Decision:** build in a new repository seeded only by this document set; the prior implementation contributes recorded evidence, not code. **Rejected:** a `src-v2` boundary inside the old repository, which preserves the option of inheriting the §2 failure modes accidentally and makes "done" ambiguous.

### ADR-009: Traceability is generated from test output

**Decision:** tests declare requirement identifiers in their titles; `verify:trace` generates the matrix and fails on any implemented requirement without a covering passing test. **Rejected:** a hand-maintained matrix updated by the same agent that judges completion.

### ADR-010: Everything ships in the package

**Decision:** every font, style, script, icon, and schema is bundled; no runtime request leaves the device. **Rejected:** CDN-hosted fonts and styles, which violate the Manifest V3 remote-code rule, leak browsing signals from a diagnostics tool, and break offline use.

### ADR-011: Minimal required permissions, optional permissions at point of use

**Decision:** the manifest declares the smallest permission set a core Capture Session needs; everything else is an optional permission requested inside the user gesture that needs it, with a working denial path. **Rejected:** broad host permissions at install, which slow store review, alarm users, and outlive the feature that needed them.

### ADR-012: Four independent version numbers

**Decision:** extension version, storage schema version, protocol version, and Archive schema version change independently and are all recorded in every session. **Rejected:** a single product version, which forces unnecessary migrations and makes compatibility questions unanswerable after the fact.

### ADR-013: Rollback is a republished build, not a switch

**Decision:** every release artifact is retained and reproducible from its tag, because the Chrome Web Store has no instant rollback and a revert means resubmitting a previous version through review. **Rejected:** treating "we can roll back" as a safety net for an unverified release.

## 22. Architecture Release Gates

| ID | Gate |
| --- | --- |
| ARCH-124 | No authoritative session value exists only in service-worker or popup memory. |
| ARCH-125 | Media memory is bounded independently of recording duration, with a recorded measurement. |
| ARCH-126 | Protocol schemas reject malformed and unknown messages with no side effect. |
| ARCH-127 | Forced suspension and reload tests preserve, or explicitly gap, acknowledged evidence. |
| ARCH-128 | Seeded secrets never appear in any persistent store under the capture-time exclusion policy. |
| ARCH-129 | Export projection and Archive checksums match golden fixtures byte for byte. |
| ARCH-130 | Legacy fixtures open through isolated adapters with documented fidelity. |
| ARCH-131 | The Viewer contains no Chrome API dependency. |
| ARCH-132 | Every PRD NFR has an automated result or a named, recorded manual verification. |
| ARCH-133 | Every completed story has a recorded green result for the complete unit suite, complete Playwright suite, lint, type-check, format check, security checks, and build. |
| ARCH-134 | `verify:trace` reports zero implemented requirements without covering tests, and the unverified list is published rather than empty by omission. |
| ARCH-135 | `verify:manifest`, `verify:package`, and `verify:update` pass, and the store submission checklist (§23.8) is produced and complete. |

## 23. Chrome Extension Platform Standards

The extension is not only an application; it is a package that a reviewer inspects, a browser installs and silently updates, and a content script that runs inside documents Tracet does not control. These rules exist so that none of those facts is discovered late.

### 23.1 Manifest and packaging

| ID | Rule | Enforcement |
| --- | --- | --- |
| ARCH-136 | The manifest is Manifest V3 and declares `minimum_chrome_version` matching the capability floor established by the Phase 0 spike. | `verify:manifest` |
| ARCH-137 | No remotely hosted code exists. No `eval`, no `new Function`, no dynamic import of a remote URL, and no runtime string compilation. | Lint rule plus bundle scan |
| ARCH-138 | The `extension_pages` Content Security Policy restricts scripts and objects to `'self'` and permits no `unsafe-eval` or `unsafe-inline`. | `verify:manifest` |
| ARCH-139 | Every font, style, image, icon, and schema is bundled. The build fails if any emitted asset references an external origin. | `verify:egress` extended to assets |
| ARCH-140 | `web_accessible_resources` entries use the narrowest possible match patterns, and each entry has a recorded justification. | `verify:manifest` |
| ARCH-141 | The packaged output is not obfuscated or minified beyond readable identifier mangling, so a reviewer can read it. | Build configuration assertion |
| ARCH-142 | The package contains no test, fixture, mock, source file, or development-only artifact. The shipped file inventory is asserted against an approved list. | `verify:package` |
| ARCH-143 | Icons are provided at 16, 32, 48, and 128 px and are present in the package. | `verify:manifest` |

### 23.2 Permissions

| ID | Rule | Enforcement |
| --- | --- | --- |
| ARCH-144 | Permissions are split into a required set — the minimum for one core Capture Session — and an optional set. | `verify:permissions` |
| ARCH-145 | Broad host permissions are avoided; page access uses `activeTab` and point-of-use scripting wherever the chosen capture path allows. | `verify:permissions` |
| ARCH-146 | Every permission, required or optional, has a justification string stored in the repository and mirrored in the store listing. | `verify:permissions` |
| ARCH-147 | An optional permission is requested inside a user gesture through the permissions API, and every denial path is implemented and tested. | Browser test |
| ARCH-148 | Runtime permission revocation is detected and degrades only the affected capability. | Browser test |
| ARCH-149 | No permission is declared that no implemented feature calls. | Static cross-check of manifest against call sites |

### 23.3 Service worker lifecycle

| ID | Rule | Enforcement |
| --- | --- | --- |
| ARCH-150 | The service worker holds no module-level mutable state that any handler depends on; every handler re-derives what it needs from durable storage. | Lint rule plus suspension tests |
| ARCH-151 | All event listeners are registered synchronously at the top level of the worker so events are not missed after a restart. | Lint rule |
| ARCH-152 | Termination is a normal, tested path. No keepalive port, timer loop, or polling exists to prevent it. | Lifecycle test suite |
| ARCH-153 | Any scheduled work longer than the worker idle window uses alarms, never `setTimeout` or `setInterval`. | Lint rule |

### 23.4 Offscreen document and page contexts

| ID | Rule | Enforcement |
| --- | --- | --- |
| ARCH-154 | The offscreen document is created with an explicit reason and justification, exists as a single instance, and is closed when it is no longer needed. | Browser test |
| ARCH-155 | Creating the offscreen document is idempotent and recovers correctly if the document was terminated by the browser. | Browser test |
| ARCH-156 | No extension page assumes it is the only instance of itself; all of them derive state from storage. | Browser test |

### 23.5 Content script and main world

| ID | Rule | Enforcement |
| --- | --- | --- |
| ARCH-157 | Page instrumentation is injected at point of use through the scripting API, not declaratively at `document_start` across all URLs. | `verify:manifest` plus review |
| ARCH-158 | Restricted origins — browser internal pages, the Web Store, and other blocked URLs — are detected before injection and reported as readiness blockers, never as capture failures. | Browser test |
| ARCH-159 | Main-world code is delivered through a declared web-accessible file or an explicit main-world injection, and the bridge between worlds is nonce-authenticated in both directions. | Browser test |
| ARCH-160 | HUD styles are attached inside its shadow root so that neither the host page's CSS nor its Content Security Policy can alter or block them. | Browser test on a strict-CSP fixture page |
| ARCH-161 | The content script tolerates repeated injection, navigation, history API routing, and back/forward cache restoration without duplicating listeners or the HUD. | Browser test |

### 23.6 Versioning, update, and storage continuity

| ID | Rule | Enforcement |
| --- | --- | --- |
| ARCH-162 | Extension version, storage schema version, protocol version, and Archive schema version are four independent values, all recorded in every session record. | Unit test |
| ARCH-163 | An update that changes the storage schema runs a forward migration on first use, with a tested upgrade path from every released schema version. | `verify:update` |
| ARCH-164 | A failed migration preserves the prior data and reports a recoverable error; it never deletes or partially rewrites records. | `verify:update` |
| ARCH-165 | Installing an older version over a newer schema is detected and refuses to write. | `verify:update` |
| ARCH-166 | An extension update or reload during an active session finalizes through the normal stop path and records the reason. | Browser test |
| ARCH-167 | `chrome.storage.local` holds preferences only, within its documented size limits. No captured evidence is written there. | Lint rule plus test |

### 23.7 Export delivery

| ID | Rule | Enforcement |
| --- | --- | --- |
| ARCH-168 | Archive delivery uses a local object URL or the downloads API, and every created object URL is revoked. | Unit and browser test |
| ARCH-169 | No upload, sync, or remote-delivery code path exists anywhere in the codebase, including behind a disabled flag. | `verify:egress` |

### 23.8 Release and store submission

| ID | Rule | Enforcement |
| --- | --- | --- |
| ARCH-170 | Releases follow a documented semantic version policy, and every release is reproducible from its tag. | Release script |
| ARCH-171 | Every published release artifact is retained, since rollback means resubmitting a prior build for review. | Release process, `[MANUAL]` |
| ARCH-172 | `verify:release` emits a store submission checklist: permission justifications, privacy disclosure statement, single-purpose statement, data-use declaration, minimum Chrome version, listing assets, and the outstanding manual checks. | `verify:release` |
| ARCH-173 | User-facing strings are routed through one message layer so localization can be added without touching components, even though MVP ships English only. | Lint rule on literal strings in components |
| ARCH-174 | A release is not submitted while any identifier is in the unverified state, unless it is explicitly deferred with an owner in the verification report. | Release gate, `[MANUAL]` |
