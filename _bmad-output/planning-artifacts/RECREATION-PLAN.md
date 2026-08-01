---
stepsCompleted:
  - 1
  - 2
  - 3
  - 4
title: Tracet Recreation Implementation Plan
status: approved
approved: 2026-07-31
updated: 2026-07-31
product: Tracet
build_mode: greenfield
document_role: Canonical epic sequencing, complete story catalog, execution quality contract, and FR/NFR/UX/ARCH traceability
story_count: 74
delivery_strategy: One development-ready story at a time; only completed earlier stories may be prerequisites
legacy_story_id_source: RECREATION-PLAN.md revision 2026-07-28, superseded by this document
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md
  - _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md
  - _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md
  - _bmad-output/planning-artifacts/RECREATION-UX-DESIGN.md
  - _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md
  - _bmad-output/planning-artifacts/RECREATION-ARCHITECTURE.md
  - _bmad-output/planning-artifacts/sprint-change-proposal-2026-07-31.md
---

# Tracet Recreation Implementation Plan

## Overview

This is the fundamentally regenerated, approved implementation plan for Tracet. It decomposes the approved PRD, finalized UX spines, finalized architecture spine, binding UX/ARCH criterion catalogs, and approved sprint-change proposal into development-ready stories. The superseded plan was used only to preserve useful story IDs safely; it is not requirement authority.

## Execution Contract

- Implement one story at a time in the listed order unless a formally approved sprint change revises the sequence.
- A story may depend only on completed earlier stories. No provisional, deferred, unverified, or future-epic dependency can satisfy completion.
- Every story is scoped for one development agent and owns only the entities, stores, schemas, configurations, components, fixtures, and migrations required for that story.
- Every changed executable TypeScript/TSX path requires 100% statements, branches, functions, and lines, globally and per applicable architecture path, with no exclusions, skips, focused tests, lowered thresholds, or retry-only passes.
- Every applicable browser, UI, UX, accessibility, lifecycle, and end-to-end criterion requires deterministic E2E evidence. Non-UI stories must run the complete regression suite without claiming inapplicable UI coverage.
- Google TypeScript style, strict type-checking, zero-warning lint, formatting, complete test suites, security/package checks, traceability, and production build must pass locally without SonarQube.
- AD-20 remains a separate blocking CI-only merge and release gate; its scanner, endpoint, and credentials never enter source, fixtures, product bundles, Archives, or runtime configuration.
- Rendered work must implement the finalized DESIGN and EXPERIENCE contracts at premium Google/Apple-quality execution across applicable states, themes, viewports, zoom, keyboard, assistive-technology, reduced-motion, and forced-colors axes.
- `verify:trace` must map every in-scope identifier to passing executable evidence or a dated signed manual record. The final verdict fails on any missing, provisional, deferred, or unverified identifier.

## Requirements Inventory

### Functional Requirements

FR1 (FR-1): Readiness check. The Tester can see the target tab/source, required permissions, storage readiness, and selected Evidence Streams before starting UJ-1.
FR2 (FR-2): Capture options. The Tester can enable or disable video, audio, console, network metadata, network bodies, and user actions before capture.
FR3 (FR-3): Session identity. The Tester can provide a session title and optional short context before or after capture.
FR4 (FR-4): User-mediated source selection. Tracet starts media capture only after an explicit user action and presents the browser's supported source-selection flow.
FR5 (FR-5): Single active Capture Session. The Tester can start only one Capture Session per browser profile at a time.
FR6 (FR-6): Recording controls. For UJ-1, the HUD displays elapsed active time and provides controls to pause, resume, add a Marker, and stop recording.
FR7 (FR-7): Capture health. The HUD communicates overall and per-stream Capture Health during recording.
FR8 (FR-8): Pause semantics. Pause stops the configured telemetry and media timeline consistently; resume continues the same Capture Session.
FR9 (FR-9): Stop and finalize. Stopping transitions through an explicit finalizing state and then opens Review.
FR10 (FR-10): Recording limits. Tracet enforces a configurable safety limit for duration and storage growth.
FR11 (FR-11): Synchronized evidence. Every Evidence Stream uses a common session-relative clock suitable for cross-panel seeking in UJ-2.
FR12 (FR-12): Console evidence. Tracet captures the console level, safely serialized arguments, source context when available, and a timestamp.
FR13 (FR-13): Network evidence. For fetch and XHR, Tracet captures the request method, sanitized URL, timing, outcome or status, and selected header and body fields.
FR14 (FR-14): User action evidence. Tracet captures meaningful clicks, submits, scroll milestones, navigation, and Markers without storing raw passwords or unrestricted typed values.
FR15 (FR-15): Media evidence. Tracet records the selected visual source and optional audio in bounded chunks.
FR16 (FR-16): Durable session source of truth. The active Capture Session can be reconstructed after popup closure or service-worker suspension for UJ-3.
FR17 (FR-17): Delivery guarantees. Captured events have stable IDs and can be retried without creating duplicates.
FR18 (FR-18): Interrupted-session recovery. On startup, Tracet detects sessions that did not finalize cleanly and offers Recover, Review Partial Session, or Delete.
FR19 (FR-19): Storage pressure. Tracet detects quota pressure before writes fail and applies the user's configured policy.
FR20 (FR-20): Review workspace. The Tester can play video, navigate a shared timeline, inspect and filter Evidence Streams, edit the title and context, and add or edit Markers.
FR21 (FR-21): Required privacy review. Every export passes through a Review summary that shows included streams, sensitive-data warnings, redactions, and known gaps.
FR22 (FR-22): Redaction controls. The Tester can exclude an event, redact a field/value, or exclude an entire Evidence Stream from the Report.
FR23 (FR-23): Versioned export. The Tester can export one self-describing `.tracet` Archive.
FR24 (FR-24): Safe export completion. Export reports progress, supports cancellation before final download, and leaves the Capture Session available for retry.
FR25 (FR-25): Import validation. The Viewer validates file type, schema support, required entries, limits, and checksums before rendering UJ-2.
FR26 (FR-26): Backward compatibility. Through isolated compatibility adapters, the Viewer supports v1.0 and v1.1 inputs and, thereafter, the current Archive schema and two previous major schemas for at least 24 months.
FR27 (FR-27): Investigation tools. The Developer can filter by stream, severity, method, status, and text; inspect details; copy sanitized summaries; and change playback speed.
FR28 (FR-28): Session Library. The Tester can list, reopen, rename, export, and delete local Capture Sessions.
FR29 (FR-29): Extension update continuity. A published Tracet update must not destroy, orphan, or silently corrupt local evidence. Chrome updating the extension during use must not cause Tracet to fail.
FR30 (FR-30): Permission transparency. The Tester can understand what Tracet is permitted to do and why, before and after installation.
FR31 (FR-31): Prominent disclosure and affirmative consent. Before collecting any evidence, Tracet prominently explains the selected data classes, purpose, local persistence, export behavior, and applicable risk, and obtains affirmative informed consent.
FR32 (FR-32): Local retention and deletion controls. The Tester can inspect local storage use and control retention without hidden automatic deletion.
FR33 (FR-33): Privacy-safe diagnostics and support. The Tester can inspect and export sanitized operational diagnostics separately from captured evidence.
FR34 (FR-34): First-run and update communication. Tracet explains capture and data handling without blocking the core workflow and explains update effects when user evidence may be affected.

### NonFunctional Requirements

NFR1 (NFR-1): Recording controls acknowledge commands within 250 ms at the UI boundary, excluding browser source-selection time.
NFR2 (NFR-2): Capture adds no more than 10 ms p95 overhead to intercepted fetch/XHR calls in the reference workload.
NFR3 (NFR-3): The Viewer renders and filters 10,000 events while remaining interactive.
NFR4 (NFR-4): Media memory remains bounded by chunk size and in-flight acknowledgements rather than session duration.
NFR5 (NFR-5): No acknowledged event or media chunk is lost during tested popup closure and service-worker suspension scenarios.
NFR6 (NFR-6): All commands and writes are idempotent or carry conflict detection.
NFR7 (NFR-7): Capture Session status is derived from durable records after process restart.
NFR8 (NFR-8): Partial capture is labeled per stream and preserved when at least one useful stream exists.
NFR9 (NFR-9): Authorization, Cookie, Set-Cookie, proxy credentials, common API-key headers, passwords, and browser authentication material are never persisted.
NFR10 (NFR-10): Network bodies and typed values require explicit opt-in and enforce size/type limits.
NFR11 (NFR-11): Archive parsing treats all content as untrusted, rejects path traversal and decompression bombs, and never injects Report HTML/scripts into the Viewer.
NFR12 (NFR-12): No product analytics or captured evidence leaves the device in MVP.
NFR13 (NFR-13): Extension permissions are minimized and justified in product copy and store documentation.
NFR14 (NFR-14): Popup, HUD, Library, Review, and Viewer meet WCAG 2.2 AA for applicable web content.
NFR15 (NFR-15): All commands are keyboard operable; focus order follows reading order; visible focus is never suppressed.
NFR16 (NFR-16): Recording, pause, degradation, stop, and export states are announced and never rely on color alone.
NFR17 (NFR-17): The HUD remains usable at 200% zoom and does not trap focus or block page interaction unexpectedly.
NFR18 (NFR-18): Message and Archive schemas are versioned independently from the application version.
NFR19 (NFR-19): Unsupported browser/API capabilities fail readiness checks before capture.
NFR20 (NFR-20): Core session, protocol, repository, redaction, and Archive behavior is testable without rendering React.
NFR21 (NFR-21): Tracet satisfies the Chrome Web Store single-purpose policy: one narrow, described purpose — capturing and packaging browser diagnostic evidence.
NFR22 (NFR-22): Tracet ships no remotely hosted code and loads no remote resource at runtime, including fonts, styles, scripts, and analytics.
NFR23 (NFR-23): Every requested permission is necessary for an implemented feature and carries a written justification published in the store listing and in-product.
NFR24 (NFR-24): Tracet publishes an accurate privacy disclosure and data-use statement covering screen, audio, console, network, and interaction capture, consistent with the implemented behavior.
NFR25 (NFR-25): The shipped package is reviewable: it contains readable, non-obfuscated code, with source maps available to the reviewer where required.
NFR26 (NFR-26): The extension declares and honors a minimum supported Chrome version, and fails readiness cleanly on older browsers rather than misbehaving.
NFR27 (NFR-27): All data collection complies with the Chrome Web Store disclosure and informed-consent baseline enforced from 2026-08-01, including local-only processing.
NFR28 (NFR-28): Tracet publishes an accessible privacy policy with accurate collection/use/sharing/retention/deletion details and a Limited Use compliance statement.
NFR29 (NFR-29): The extension uses a restrictive CSP, validates hostile page/cross-context input, narrows web-accessible resources, and contains no string-compiled or remotely hosted executable logic.
NFR30 (NFR-30): Every store release includes truthful listing metadata, real-product screenshots, required icons, privacy/support URLs, permission explanations, reviewer steps, and working publisher contact details.
NFR31 (NFR-31): All runtime surfaces work offline, with no loading state caused by an external resource and no analytics, update-time remote configuration, crash upload, or third-party SDK egress.
NFR32 (NFR-32): Review and Viewer are fully usable at widths of 768 px and above; below 768 px the product explains the unsupported layout and provides a keyboard-operable Download original Report action.
NFR33 (NFR-33): Operational language is calm and exact: every failure names the outcome, known cause, preserved evidence, and next action; no success claim is shown while an applicable warning or gap remains.
NFR34 (NFR-34): Release requires zero unverified `AC-*`, `NFR-*`, `UX-*`, or `ARCH-*` identifiers, reproducible build output, retained rollback artifacts, and no unresolved critical/high privacy, security, accessibility, data-loss, or store-policy findings.
NFR35 (NFR-35): Toolbar action/badge and Settings meet WCAG 2.2 AA and the same keyboard, focus, non-color, zoom, forced-colors, and reduced-motion requirements as the five source-owned product surfaces.
NFR36 (NFR-36): Tracet never persists full host-page origins when a sanitized host or domain classification is sufficient; raw URLs and origin-bearing values follow the versioned privacy policy before persistence.
NFR37 (NFR-37): Every input crossing a context, storage, permission, or Archive boundary is validated before any side effect; unknown versions or types and malformed payloads fail with stable typed errors.
NFR38 (NFR-38): Release dependencies come from the immutable lockfile, pass license allowlisting and vulnerability review, and produce reproducible artifacts; any moderate-or-higher vulnerability exception is owned, justified, and time-boxed.
NFR39 (NFR-39): Two clean builds from the same commit, lockfile, toolchain image, locale, and source-date epoch produce byte-identical unsigned extension and Viewer payloads; signing and store wrapping occur only after comparison.
NFR40 (NFR-40): The separately distributed Viewer is published over HTTPS with a SHA-256 checksum and a detached signed release manifest whose verification key and rotation history are owned and publicly documented.

### Additional Requirements

- AD-1 — Greenfield ports-and-adapters boundary: `src/domain/**` imports no app, UI, use-case implementation, infrastructure, Chrome, DOM, React, Zustand, or adapter symbol. `src/use-cases/**` depends only on domain ports and protocol contracts. Infrastructure implements ports and never imports app/UI. Sibling app surfaces never import each other. Historical code, fixtures, and configuration are not inherited.
- AD-2 — Runtime contexts communicate only through validated contracts: `src/protocol/contract.ts` is the single source-controlled owner of the exact envelope, payload discriminants, command/event catalog from `RECREATION-ARCHITECTURE.md` §7, runtime validators, and generated types used by every producer and handler. A handler validates protocol version, message type, source, destination, sender identity, session binding, and payload before side effects. The page bridge additionally validates origin, `window` source, and a per-session nonce in both directions. Content-script input is attacker-controlled.
- AD-3 — Durable repositories own product truth: IndexedDB owns session lifecycle, tab/source binding, events, media chunks, stream health and gaps, review changes, consent evidence, diagnostics, deletion tombstones, migrations, and producer watermarks. `src/infrastructure/persistence/indexeddb/schema.ts` is the single owner of store names, keys, indexes, transaction groups, schema versions, and the forward-only migration graph; every repository and migration imports it and may not declare a parallel shape. Events and media chunks are immutable append-only records with stable IDs; correction occurs through new records or review projections, never replacement. `chrome.storage.local` owns non-evidence preferences and install-scoped notice acknowledgements only. React, Zustand, ports, timers, badges, and open views are projections or transport, never authoritative state.
- AD-4 — Lifecycle mutations are transactional and idempotent: the session state machine is the sole lifecycle authority; Capture Health is an orthogonal per-stream state plus roll-up, so degradation never replaces active lifecycle status. Lifecycle/entity commands carry idempotency keys and compare-and-swap `revision`; append-only evidence uses its stable compound identity. Start creates the session and selected stream-health records atomically only after current consent succeeds; Stop persists intent before producer notification; `ready` requires every selected stream to finalize or be declared unavailable before Start; `partial` requires a durable gap/failure. Manual and retention deletion use the same resumable tombstone workflow, never select active, processing, or recoverable sessions, and surface typed failures. `src/use-cases/projections/contract.ts` solely owns the exact runtime-validated `CurrentSession`, `SessionListItem`, `ReviewSession`, and `CaptureHealthSummary` discriminated unions; every producer and surface imports that contract.
- AD-5 — Evidence delivery is sequenced, acknowledged, and honestly lossy: each producer has a stable ID and increasing sequence. A repository acknowledgement advances only to the highest contiguous sequence atomically committed with every preceding record or explicit range gap. Producers retain all items above the last acknowledged contiguous watermark and delete them only after receiving that acknowledgement. Replaying an identical `(sessionId, producerId, sequence)` is an idempotent success; a different payload with that identity is an integrity failure. Retry queues are bounded. Overflow or unavailable streams create durable range-specific gap records and roll the session to partial/degraded semantics without discarding preserved evidence.
- AD-6 — One calibrated session time model orders every stream: every record carries source epoch time, monotonic session offset, producer sequence, and calibration ID. Drift changes only future normalization. Equal offsets order lifecycle, marker/action, console, then network completion. Media chunk intervals are reconciled from the recorder clock to the session clock.
- AD-7 — The media runtime is capability-selected, durable, and memory-bounded: `SourceSelectionPort` owns one immutable attempt across the active-tab `tabCapture` and display-picker `getDisplayMedia` paths. The active-tab path consumes its expiring one-use ID into an unbound offscreen stream; the display path invokes its picker within the trusted click. `RecorderPort` receives a stream only after AD-9 authorization. The selected runtime alone owns recording, bounded checksummed chunks, lifecycle, health, teardown, and backpressure.
- AD-8 — Capture adapters are isolated, reversible, and policy-first: console, fetch, XHR, action, and navigation adapters are injected only at point of use, snapshot and restore natives exactly, preserve arguments/results/errors/timing, exclude Tracet activity, and apply capture policy before emission. The HUD uses one closed Shadow DOM root with styles inside it. Restricted origins fail readiness before injection. Re-injection, SPA navigation, reload, and back/forward cache restoration are idempotent. On cross-origin navigation, tab video may continue but page evidence becomes degraded with a durable range gap until a new user gesture restores scoped access; broad host access is not silently substituted. Unsupported surfaces emit explicit unavailable/truncated classifications.
- AD-9 — Consent gates collection while source acquisition preserves the trusted gesture: `Agree and choose source` starts durable consent persistence, then synchronously invokes capability-specific source selection without awaiting storage. The result remains unbound capability state until consent and selection both succeed. Session creation, recorder attachment, producers, collection, and evidence persistence remain blocked. Failure, cancellation, supersession, revision mismatch, popup/context loss, coordinator recovery, or the 30-second post-acquisition deadline disposes provisional capability idempotently.
- AD-10 — The Archive is a hostile, versioned external API: `src/infrastructure/archive/contract/` is the single owner of the generated JSON Schemas, required entry layout and manifest fields from `RECREATION-ARCHITECTURE.md` §13, normalized serializers, writer, reader, and version adapters. `.tracet` is canonical. A worker exports deterministically from the protected projection into a temporary target, streams entries or enforces a measured bounded fallback, and offers download only after finalization. Import validates hostile input in quarantined temporary state, incrementally parses events where possible, commits no trusted-domain record and renders nothing until validation succeeds, and cleans temporary state on failure. Viewer and Review share domain/components, while Viewer and its transitive bundle contain no Chrome API or executable Archive content.
- AD-11 — Platform, storage, protocol, and Archive versions evolve independently: every session records extension, IndexedDB schema, message protocol, and Archive schema versions independently. Forward migrations have representative previous-version tests and preserve the prior data on failure. Older code detects a newer schema and refuses writes. Isolated Archive adapters explicitly support v1.0 and v1.1 and thereafter the current plus two prior major schemas for at least 24 months after supersession; synthetic signed golden fixtures are the executable support contract. Unsupported protocols and Archives fail before side effects.
- AD-12 — MV3 packaging is local-only, least-privilege, and reviewable: ship Manifest V3 with a capability-tested `minimum_chrome_version`; the preferred offscreen/tab-capture route in AD-7 is available only from Chrome 116, while the final product minimum depends on the proven fallback matrix. The approved maximum permission baseline is `storage`, `offscreen`, `activeTab`, `scripting`, and `tabCapture`, with no broad host permission; the signed capability audit may narrow it and must classify each retained permission as required or point-of-use optional with denial, revocation, justification, and Data Inventory evidence. Bundle every executable and runtime asset; prohibit runtime egress, `eval`, `Function`, remote imports, obfuscation, and undeclared files. Register service-worker listeners synchronously at module load, use alarms for durable scheduling beyond a worker event, and persist state instead of prolonging worker life. Package inventory, CSP, narrow web-accessible resources, 16/32/48/128-pixel package icons, permission justifications, data disclosures, object-URL revocation, and reproducibility are release gates.
- AD-13 — Product surfaces have exclusive workflow ownership: Popup owns Prepare, disclosure, consent, and the trusted-gesture chain into source selection; HUD owns Capture; Workspace owns Library, Finalize, Review, Protect, and Export; Settings owns preferences, disclosure replay, retention preview/configuration, diagnostics inspect/export/clear, version/support, and notice history; the toolbar/action badge is a read-only current-session/health projection and starts no independent state machine. Viewer owns hostile-input validation states and read-only recipient investigation. Imported Reports are immutable; Viewer may create only ephemeral filter, selection, playback, original-file download, and protected-copy state and cannot redact, mutate, or re-export. `src/ui/capabilities/contract.ts` solely owns the runtime-validated recorder/Viewer capability discriminated union; shared components require it, default to no capability, and cannot inspect Chrome availability directly. Each surface renders the AD-4 confirmed projections through use cases. The finalized accessible-name, announcement, host-context, state, viewport, theme, assistive-technology, and Viewer capability matrices are executable contracts. WCAG 2.2 AA, keyboard equivalence, visible focus, semantic roles/names, non-color state cues, 200% zoom, forced colors, and reduced motion bind every applicable state.
- AD-14 — Google TypeScript style is the code floor: enforce the official Google TypeScript Style Guide plus Tracet's stricter settings: `strict`, `noImplicitAny`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noFallthroughCasesInSwitch`, and `noImplicitOverride`; no `any`, unchecked trust-boundary assertions, floating promises, `eval`, `Function`, prototype mutation, or swallowed exceptions; use ASCII Google naming including `snake_case` TypeScript/TSX filenames, type-only imports/exports, triple equality, `unknown` plus narrowing, stable error codes, and narrow justified suppressions. Introduce a shared abstraction only after three concrete uses.
- AD-15 — Verification evidence is part of the architecture: the atomic traceability universe is `AC-*`, `AC-NFR-*`, `UX-*`, `ARCH-*`, `SM-*`, and `RA-*`; parent requirements derive from all atomic children and `S-*` remains sequencing metadata. Release requires zero Provisional, Deferred, or Unverified identifiers and zero unresolved critical/high findings. The manifest-owned bootstrap exemption may cover verifier source only, expires before any non-verification production source, and requires self-verification backfill. Unit/component coverage is 100% statements, branches, functions, and lines globally and per architectural path; applicable E2E/UX/runtime/release matrices are fully passing.
- AD-16 — Operations are package and policy operations, not cloud infrastructure: development uses an unpacked local extension and local Viewer; verification uses deterministic fixtures plus packaged release candidates in clean isolated profiles. Production deploys the recorder only through the Chrome Web Store and the Viewer as a signed static ZIP from the official HTTPS support site with fail-closed signature/checksum verification and a documented signing-key recovery process. Recorder evidence covers current supported Chrome on Windows 11, current and previous macOS, and Ubuntu 22.04/24.04 LTS; Viewer evidence covers current and two previous stable Chromium, Firefox, and WebKit/Safari-class releases. Exact rolling version entries are release records, and absent entries are Unverified. Ananthan owns publisher, privacy, support, listing, signing, and policy-monitoring records. Planned releases are monthly; the target for a critical privacy or security fix is seven days, with the actual response recorded. No product backend, account, sync, upload, remote configuration, runtime telemetry, or runtime SonarQube connection exists. Rollback is a reproducible resubmission of a retained prior artifact. Policy, privacy, publisher, support, signing, and reviewer records are manual release dependencies.
- AD-17 — Production privacy capabilities have fixed ownership: `src/policy/` owns the versioned Data Inventory, disclosure, consent-validity, retention-selection, diagnostic-sanitization, and notice-applicability rules. IndexedDB `consents` owns affirmative consent evidence and invalidation; retention and manual deletion share session tombstones; diagnostics use a distinct seven-day/10-MiB bounded store and a local non-`.tracet` format containing only the approved operational schema, never captured content, origins/URLs, typed text, permission tokens, or stable cross-session identity. Settings owns the corresponding review, preview, clear/export, and history workflows. Capture of a data class fails closed unless its current policy version and consent are durably proven. First-run/update notices are version-keyed, preserve product access, state evidence impact, and remain reachable after dismissal.
- AD-18 — One source-owned UI system serves every surface: Vite builds React/TypeScript entry points that consume project-owned Tailwind CSS variables and source-owned shadcn components using Radix behavior. `src/ui/primitives/` contains the reviewed shadcn-derived primitives; `src/ui/components/` contains Tracet composites; neither owns product state. Lucide React is the sole general UI icon family through `src/ui/icons/`; imports are named and tree-shaken, decorative icons are accessibility-hidden, control icons inherit the registered accessible name, and state always includes text plus the required non-color cue. Native media, file, form, and accessibility controls take precedence where they provide stronger semantics. Chrome package icons are separate local brand assets.
- AD-19 — The distributable is MIT and carries its dependency obligations: the repository root contains the canonical MIT `LICENSE`, every published package declares SPDX `MIT`, and generated release evidence includes an exact dependency/license inventory plus `THIRD_PARTY_NOTICES`. Runtime, build-generated, font, icon, and copied-source licenses must be allowlisted and their notice obligations preserved; unknown, unlicensed, or incompatible dependencies block merge and release. SonarQube and other CI-only infrastructure are not bundled and do not change the Tracet package license.
- AD-20 — One deterministic verification verdict governs merge and release: `tools/verification/manifest.ts` owns the source/gate inventory and `yarn verify:release` regenerates a schema-validated verdict bound to the current manifest, commit, lockfile/toolchain, run, and evidence hashes. External scanner output is non-authoritative developer feedback and is not required evidence.
- AD-21 — Releases share one signed compatibility and provenance contract: two clean builds with the same source commit, immutable lockfile, toolchain image, locale, and source-date epoch must produce byte-identical unsigned extension and Viewer payloads; signing and Chrome store wrapping occur only after that comparison passes. The resulting detached signed manifest contains extension and Viewer versions; supported Archive, protocol, and IndexedDB schema ranges; SHA-256 artifact/SBOM/license hashes; signature algorithm; source commit; build inputs; and verification results. The public HTTPS Viewer page publishes the ZIP, SHA-256, detached manifest/signature, pinned public verification key, and Ananthan-owned custodian/rotation history. The offline verifier accepts those files as explicit inputs, exits non-zero and creates no runnable directory on any inventory/checksum/signature/version mismatch, and materializes the Viewer only after full validation. A durable release-publication state machine stages immutable artifacts, verifies every declared range plus compatibility with the previously public counterpart, and advances the public channel pointer only after the Web Store and support-site artifacts are both observable and valid; previous compatible Viewer artifacts remain available for support and rollback.
- AD-22 — Storage pressure has one policy owner and a durable reserved gap journal: `StoragePressurePort` and `src/policy/storage_pressure/` own sensing, thresholds, cadence, and user response. Start preallocates fixed-size per-stream gap slots that evidence writes cannot consume. One terminal slot is reserved; exhausting ordinary slots writes an open-ended gap from the current failure and stops only that producer before later evidence attempts. Failed writes degrade only the affected stream and never trigger deletion without prior explicit opt-in.

### Architecture Criterion Inventory

- ARCH-01: Durable state beats process state. No authoritative session fact exists only in service-worker or popup memory.
- ARCH-02: One owner per kind of state, per the table in §5.
- ARCH-03: Events and media chunks are immutable append-only records with stable IDs.
- ARCH-04: Commands request a transition; events report facts. They never share a type.
- ARCH-05: Capture streams fail independently and health is rolled up honestly.
- ARCH-06: Privacy starts at capture. Data is not collected on the assumption that a later redactor will remove it.
- ARCH-07: The Archive is an external API, versioned and validated as strictly as a network contract.
- ARCH-08: React is an adapter. Domain, repository, protocol, privacy, and archive code import no React and no Zustand.
- ARCH-09: The popup does not own the recording timer or lifecycle.
- ARCH-10: The popup holds no media, events, or authoritative Capture Health.
- ARCH-11: The popup runs no capture adapter.
- ARCH-12: The coordinator keeps no sole copy of active session identity or state in module globals.
- ARCH-13: The coordinator never buffers full video.
- ARCH-14: A long-lived port is never the only durability strategy for any record.
- ARCH-15: The content bridge validates origin, source, nonce, and payload shape before accepting any `window.postMessage` payload.
- ARCH-16: Local component state is never treated as lifecycle truth.
- ARCH-17: No Tracet data is persisted in the host page's origin.
- ARCH-18: The HUD renders inside a closed Shadow DOM root so host page styles cannot alter it.
- ARCH-19: No Viewer bundle contains a reference to `chrome.*` extension APIs, verified by a build-output scan.
- ARCH-20: Zustand is used only for ephemeral UI state and never persists an authoritative Capture Session value.
- ARCH-21: Every transition executes as a repository compare-and-swap on `revision`.
- ARCH-22: Every command carries an idempotency key; a repeated command performs its work once.
- ARCH-23: `degraded` is a health roll-up overlay; persisted status may remain `recording` with `health=degraded`.
- ARCH-24: `ready` requires that every selected stream finalized or was declared unavailable before Start.
- ARCH-25: `partial` requires at least one recorded gap or stream failure.
- ARCH-26: The transition table is exhaustively tested, including every invalid transition.
- ARCH-27: Every handler validates envelope and payload at runtime before any side effect.
- ARCH-28: An unknown `protocolVersion` or unknown message `type` is rejected with a typed error and no side effect.
- ARCH-29: Every command and event in the catalog has a contract test covering valid, malformed, unknown-version, duplicate, and out-of-order inputs.
- ARCH-30: Archive contracts are expressed as generated JSON Schema and validated against it.
- ARCH-31: Producers assign `producerId` and a strictly increasing `sequence`.
- ARCH-32: `events.appendBatch` commits records and the acknowledgement watermark in one transaction.
- ARCH-33: Unacknowledged items are retained in a bounded queue and retried with jitter.
- ARCH-34: Duplicate `(sessionId, producerId, sequence)` records are rejected by a unique index.
- ARCH-35: Queue overflow emits a durable gap record carrying first and last dropped sequence and a reason code.
- ARCH-36: Drift corrections apply to future normalized records and never rewrite stored source timestamps.
- ARCH-37: Equal-offset ordering is deterministic in the documented order: lifecycle, Marker/action, console, network completion.
- ARCH-38: Media chunks record start and end offsets on the Recorder Host clock and are reconciled to the session clock at normalization.
- ARCH-39: Start creates the session record and all selected stream-health records atomically.
- ARCH-40: Stop records the stop intent durably before producers are notified.
- ARCH-41: Finalization updates session status only after producer completion and gap records are committed.
- ARCH-42: Delete removes every store for a session in one multi-store transaction, or leaves a resumable deletion tombstone.
- ARCH-43: Every migration has an upgrade test from the previous schema version with representative data.
- ARCH-44: Complete media is never transferred through `chrome.runtime.sendMessage`.
- ARCH-45: Binary data is never encoded as arrays or Base64 between internal contexts.
- ARCH-46: Peak media memory is bounded by chunk size times in-flight count, independent of session duration, and is asserted by a long-session test.
- ARCH-47: Each adapter snapshots native APIs before wrapping and restores them exactly on stop.
- ARCH-48: Wrapping preserves `this`, arguments, return values, thrown errors, and promise timing.
- ARCH-49: An adapter never captures its own bridge activity or Tracet diagnostics.
- ARCH-50: Serialization enforces depth, item-count, string-length, and byte limits and emits explicit truncation markers.
- ARCH-51: Capture policy is applied before an event is emitted, not after it is received.
- ARCH-52: Every adapter emits explicit `unavailable` and `truncated` classifications rather than empty values.
- ARCH-53: Authentication and cookie headers, password fields, browser credentials, file inputs, and full DOM text are never captured.
- ARCH-54: Network capture defaults to metadata only.
- ARCH-55: URL query parameters are sanitized through a denylist plus user-defined rules before persistence.
- ARCH-56: Body capture requires explicit opt-in and enforces content-type, byte-limit, and same-origin policy before reading.
- ARCH-57: Every captured field carries a classification: safe, sensitive, excluded, truncated, or unavailable.
- ARCH-58: Automatic detectors produce warnings and suggestions only; no code path claims that content is fully safe.
- ARCH-59: User redactions are stored as reversible `reviewChanges` and applied to an export projection.
- ARCH-60: Copy and export operations read the projection, never raw records.
- ARCH-61: Original values are revealed only after a deliberate reveal action permitted by policy.
- ARCH-62: No product copy, manifest text, or UI string describes local storage as encrypted by Tracet unless such a feature is implemented and independently reviewed.
- ARCH-63: The Archive is generated from the redacted projection inside a worker.
- ARCH-64: Export streams entries where supported and enforces a bounded fallback otherwise.
- ARCH-65: Output is written to a temporary target and offered for download only after successful finalization.
- ARCH-66: Export never mutates the source Capture Session.
- ARCH-67: Normalized JSON entries are serialized deterministically so a fixed session produces byte-identical output.
- ARCH-68: Total compressed and uncompressed size, entry count, nesting depth, path shape, filename rules, and per-entry size are enforced before extraction.
- ARCH-69: Path traversal, absolute paths, duplicate critical entries, executable content, invalid JSON, checksum mismatch, and unsupported schema versions are rejected with distinct error codes.
- ARCH-70: Events are parsed incrementally rather than fully materialized where the format allows.
- ARCH-71: Legacy readers live in `infrastructure/archive/legacy/v1` and never leak legacy shapes outside that boundary.
- ARCH-72: No Archive content is inserted as HTML, evaluated, or used to construct a URL that is navigated to.
- ARCH-73: `src/domain/**` imports nothing from `app`, `ui`, `infrastructure`, `protocol` adapters, React, Zustand, or Chrome/DOM globals. — Lint boundary rule, blocking
- ARCH-74: `src/protocol/**` imports nothing from `app`, `ui`, or `infrastructure`. — Lint boundary rule, blocking
- ARCH-75: `infrastructure` depends on domain ports only, never on `app` or `ui`. — Lint boundary rule, blocking
- ARCH-76: No module in `app/popup`, `app/hud`, `app/workspace`, or `app/viewer` imports from another of those folders. — Lint boundary rule, blocking
- ARCH-77: No generic `utils` directory exists; shared behavior lives in a named domain or use-case module. — Lint rule on path names
- ARCH-78: `app/viewer` and its transitive imports contain no Chrome extension API usage. — Lint rule plus build-output scan
- ARCH-79: `any` is never used. Use a precise type, a generic, a discriminated union, or `unknown` with a narrowing function.
- ARCH-80: Chrome, DOM, React, Zustand, Blob, and `window` types never appear in domain module signatures.
- ARCH-81: All browser messages, `postMessage` payloads, storage records, and Archive entries are validated before branching or persisting.
- ARCH-82: A shared abstraction is introduced only after three concrete uses exist.
- ARCH-83: Errors carry stable codes and explicit retryability; exceptions are never swallowed.
- ARCH-84: No captured evidence is written to any log or diagnostic record.
- ARCH-85: No floating promises; every async boundary is awaited or explicitly handled.
- ARCH-86: Every lint suppression carries a narrow justification comment naming the rule and the reason.
- ARCH-87: Effects synchronize with external systems and never form a second lifecycle state machine.
- ARCH-88: Comments explain non-obvious invariants only: idempotency, transaction ordering, privacy exclusions, browser lifecycle workarounds.
- ARCH-89: Every error surfaced to a user maps to one code in this list; adding a code requires updating this section in the same story.
- ARCH-90: Diagnostic records contain code, timestamp, component, session ID, retry count, and sanitized details only.
- ARCH-91: MVP emits no remote telemetry; no bundle contains a non-local network endpoint.
- ARCH-92: Diagnostics are exportable separately from evidence.
- ARCH-93: Mocks are never the only evidence for Manifest V3 lifecycle behavior or media capture.
- ARCH-94: A required test layer is never replaced by a mock at a lower layer.
- ARCH-95: Every test title begins with the identifiers it verifies, e.g. `AC-9.2 repeated stop performs finalization once`.
- ARCH-96: A test may declare multiple identifiers, separated by spaces, all at the start of the title.
- ARCH-97: `verify:trace` parses machine-readable reporter output from every suite, builds the traceability matrix, and exits non-zero when any `AC-*`, `UX-*`, or `ARCH-*` identifier marked implemented has no covering passing test.
- ARCH-98: `verify:trace` also fails when a test references an identifier that does not exist in the document set, preventing silent drift after a renumber.
- ARCH-99: Coverage thresholds are enforced per path pattern, not only globally, so a well-covered module cannot mask an uncovered one.
- ARCH-100: A threshold is never lowered to make a story pass; lowering one requires an ADR with an owner and an expiry date.
- ARCH-101: Coverage is measured on the complete unit suite, never on a focused subset.
- ARCH-102: E2E runs build the extension and load the emitted unpacked directory into a persistent Chromium context; a page-only smoke test is never sufficient evidence for extension behavior.
- ARCH-103: Media capture in tests uses deterministic fake-device and auto-select-source browser flags; no test depends on a human choosing a source.
- ARCH-104: Service-worker suspension is triggered deterministically through the debugging protocol, not by waiting.
- ARCH-105: Locators use roles and accessible names from RECREATION-UX-DESIGN.md §20, or the `data-testid` values declared there. No test uses a CSS class, tag chain, or nth-child selector.
- ARCH-106: No test uses an arbitrary sleep; waiting is expressed as a condition on application state or an assertion with a timeout.
- ARCH-107: Each test isolates its browser profile and removes the sessions and files it creates.
- ARCH-108: No test uses real credentials or third-party network access; the reference page is served locally.
- ARCH-109: Retries exist to aid diagnosis and never convert a failing assertion into a passing story; a test that only passes on retry is a defect.
- ARCH-110: CI keeps trace on first retry, plus failure screenshots and video, and uploads them as artifacts.
- ARCH-111: Dependencies are installed from an immutable lockfile in CI. — `yarn install --immutable`
- ARCH-112: No dependency with a known moderate-or-higher advisory ships without a recorded, time-boxed exception. — Dependency audit command, blocking
- ARCH-113: Every dependency license is on the approved allowlist. — License check script, blocking
- ARCH-114: Declared extension permissions match an approved list, and each has a written justification. — `verify:permissions`
- ARCH-115: No built bundle contains a non-local network endpoint. — `verify:egress` static scan
- ARCH-116: No built bundle or committed fixture contains a seeded secret pattern. — `verify:no-secrets` scan over `dist/`, fixtures, and golden Archives
- ARCH-117: The Viewer bundle contains no `chrome.` API reference. — `verify:viewer-isolation`
- ARCH-118: The extension Content Security Policy forbids remote script and `unsafe-eval`. — Manifest assertion test
- ARCH-119: Bundle sizes stay within declared per-entry budgets. — Build-time size budget check
- ARCH-120: Golden Archives and fixtures contain no real user data; provenance is recorded for each. — `[MANUAL]` recorded check at fixture creation
- ARCH-121: CI runs the same commands, in the same order, on the same Node and Yarn versions as local story verification.
- ARCH-122: `verify:release` prints the named manual checks that remain outstanding and exits non-zero if any is unrecorded for the current build.
- ARCH-123: A successful build alone is never treated as a release signal.
- ARCH-124: No authoritative session value exists only in service-worker or popup memory.
- ARCH-125: Media memory is bounded independently of recording duration, with a recorded measurement.
- ARCH-126: Protocol schemas reject malformed and unknown messages with no side effect.
- ARCH-127: Forced suspension and reload tests preserve, or explicitly gap, acknowledged evidence.
- ARCH-128: Seeded secrets never appear in any persistent store under the capture-time exclusion policy.
- ARCH-129: Export projection and Archive checksums match golden fixtures byte for byte.
- ARCH-130: Legacy fixtures open through isolated adapters with documented fidelity.
- ARCH-131: The Viewer contains no Chrome API dependency.
- ARCH-132: Every PRD NFR has an automated result or a named, recorded manual verification.
- ARCH-133: Every completed story has a recorded green result for the complete unit suite, complete Playwright suite, lint, type-check, format check, security checks, and build.
- ARCH-134: `verify:trace` reports zero implemented requirements without covering tests, and the unverified list is published rather than empty by omission.
- ARCH-135: `verify:manifest`, `verify:package`, and `verify:update` pass, and the store submission checklist (§23.8) is produced and complete.
- ARCH-136: The manifest is Manifest V3 and declares `minimum_chrome_version` matching the capability floor established by the Phase 0 spike. — `verify:manifest`
- ARCH-137: No remotely hosted code exists. No `eval`, no `new Function`, no dynamic import of a remote URL, and no runtime string compilation. — Lint rule plus bundle scan
- ARCH-138: The `extension_pages` Content Security Policy restricts scripts and objects to `'self'` and permits no `unsafe-eval` or `unsafe-inline`. — `verify:manifest`
- ARCH-139: Every font, style, image, icon, and schema is bundled. The build fails if any emitted asset references an external origin. — `verify:egress` extended to assets
- ARCH-140: `web_accessible_resources` entries use the narrowest possible match patterns, and each entry has a recorded justification. — `verify:manifest`
- ARCH-141: The packaged output is not obfuscated or minified beyond readable identifier mangling, so a reviewer can read it. — Build configuration assertion
- ARCH-142: The package contains no test, fixture, mock, source file, or development-only artifact. The shipped file inventory is asserted against an approved list. — `verify:package`
- ARCH-143: Icons are provided at 16, 32, 48, and 128 px and are present in the package. — `verify:manifest`
- ARCH-144: Permissions are split into a required set — the minimum for one core Capture Session — and an optional set. — `verify:permissions`
- ARCH-145: Broad host permissions are avoided; page access uses `activeTab` and point-of-use scripting wherever the chosen capture path allows. — `verify:permissions`
- ARCH-146: Every permission, required or optional, has a justification string stored in the repository and mirrored in the store listing. — `verify:permissions`
- ARCH-147: An optional permission is requested inside a user gesture through the permissions API, and every denial path is implemented and tested. — Browser test
- ARCH-148: Runtime permission revocation is detected and degrades only the affected capability. — Browser test
- ARCH-149: No permission is declared that no implemented feature calls. — Static cross-check of manifest against call sites
- ARCH-150: The service worker holds no module-level mutable state that any handler depends on; every handler re-derives what it needs from durable storage. — Lint rule plus suspension tests
- ARCH-151: All event listeners are registered synchronously at the top level of the worker so events are not missed after a restart. — Lint rule
- ARCH-152: Termination is a normal, tested path. No keepalive port, timer loop, or polling exists to prevent it. — Lifecycle test suite
- ARCH-153: Any scheduled work longer than the worker idle window uses alarms, never `setTimeout` or `setInterval`. — Lint rule
- ARCH-154: The offscreen document is created with an explicit reason and justification, exists as a single instance, and is closed when it is no longer needed. — Browser test
- ARCH-155: Creating the offscreen document is idempotent and recovers correctly if the document was terminated by the browser. — Browser test
- ARCH-156: No extension page assumes it is the only instance of itself; all of them derive state from storage. — Browser test
- ARCH-157: Page instrumentation is injected at point of use through the scripting API, not declaratively at `document_start` across all URLs. — `verify:manifest` plus review
- ARCH-158: Restricted origins — browser internal pages, the Web Store, and other blocked URLs — are detected before injection and reported as readiness blockers, never as capture failures. — Browser test
- ARCH-159: Main-world code is delivered through a declared web-accessible file or an explicit main-world injection, and the bridge between worlds is nonce-authenticated in both directions. — Browser test
- ARCH-160: HUD styles are attached inside its shadow root so that neither the host page's CSS nor its Content Security Policy can alter or block them. — Browser test on a strict-CSP fixture page
- ARCH-161: The content script tolerates repeated injection, navigation, history API routing, and back/forward cache restoration without duplicating listeners or the HUD. — Browser test
- ARCH-162: Extension version, storage schema version, protocol version, and Archive schema version are four independent values, all recorded in every session record. — Unit test
- ARCH-163: An update that changes the storage schema runs a forward migration on first use, with a tested upgrade path from every released schema version. — `verify:update`
- ARCH-164: A failed migration preserves the prior data and reports a recoverable error; it never deletes or partially rewrites records. — `verify:update`
- ARCH-165: Installing an older version over a newer schema is detected and refuses to write. — `verify:update`
- ARCH-166: An extension update or reload during an active session finalizes through the normal stop path and records the reason. — Browser test
- ARCH-167: `chrome.storage.local` holds preferences only, within its documented size limits. No captured evidence is written there. — Lint rule plus test
- ARCH-168: Archive delivery uses a local object URL or the downloads API, and every created object URL is revoked. — Unit and browser test
- ARCH-169: No upload, sync, or remote-delivery code path exists anywhere in the codebase, including behind a disabled flag. — `verify:egress`
- ARCH-170: Releases follow a documented semantic version policy, and every release is reproducible from its tag. — Release script
- ARCH-171: Every published release artifact is retained, since rollback means resubmitting a prior build for review. — Release process, `[MANUAL]`
- ARCH-172: `verify:release` emits a store submission checklist: permission justifications, privacy disclosure statement, single-purpose statement, data-use declaration, minimum Chrome version, listing assets, and the outstanding manual checks. — `verify:release`
- ARCH-173: User-facing strings are routed through one message layer so localization can be added without touching components, even though MVP ships English only. — Lint rule on literal strings in components
- ARCH-174: A release is not submitted while any identifier is in the unverified state, unless it is explicitly deferred with an owner in the verification report. — Release gate, `[MANUAL]`

### Approved Sequencing and Quality Requirements

- PLAN-R1: Use the approved 34-FR/40-NFR product baseline, UX-01 through UX-380, ARCH-01 through ARCH-174, AD-1 through AD-21, OQ-1 through OQ-9, SM-1 through SM-8, and RA-1/RA-2 as one binding planning universe.
- PLAN-R2: Organize work around user outcomes: Foundation; authorize/start; control/recover; capture synchronized privacy-filtered evidence; review/protect/manage; portable Report investigation; verifiable production release.
- PLAN-R3: Move the 60-minute/2-GiB limit benchmark into Foundation before recording-limit implementation.
- PLAN-R4: Remove provisional cross-epic completion. Assign every atomic criterion to exactly one owning story where all meaningful preconditions exist.
- PLAN-R5: Preserve existing S-* identifiers only when the regenerated story retains the same bounded outcome and ownership; otherwise split or replace without misleading continuity.
- PLAN-R6: Generate a dedicated executable story file for every story, with exact identifiers, Given/When/Then scenarios, error/lifecycle/accessibility/cleanup paths, test layers, explicit dependencies, and no provisional completion.
- PLAN-R7: Every story independently enforces 100% statement, branch, function, and line unit/component coverage for all executable production TypeScript/TSX, globally and per architectural path.
- PLAN-R8: Every story independently enforces 100% applicable E2E trace coverage for all in-scope [UI]/[BROWSER] criteria, UX matrix cells, journeys, lifecycle paths, permission denial/revocation paths, and Viewer browser targets.
- PLAN-R9: Every story passes strict Google TypeScript style, Tracet strict compiler settings, format, zero-warning lint, type-check, complete build, full required test suites, traceability, security, accessibility, package, and clean-environment checks without skips, focused evidence, lowered thresholds, retry-only passes, or unexplained exclusions.
- PLAN-R10: Google/Chrome production quality means Manifest V3 compliance, Chrome Web Store policy, least privilege, truthful disclosure, affirmative consent, accessibility, reviewability, offline/local-only behavior, and store/reviewer readiness. “Premium Google/Apple-level” is operationalized through the finalized DESIGN/EXPERIENCE spines and their exact state, accessibility, interaction, and visual-quality matrices; it does not introduce an unnamed external design standard.
- PLAN-R11: Runtime and product packages contain no SonarQube endpoint, credential, scanner, or dependency. Local deterministic gates must prove story success independently of SonarQube.
- PLAN-RESOLUTION-1: AD-20 is amended: the current-run-bound deterministic repository verdict is the sole merge/release authority. External scanner output is non-authoritative feedback and stories must not require scanner configuration, execution, availability, or results.
- PLAN-R12: Release requires zero provisional, deferred, or unverified identifiers and zero unresolved critical/high privacy, security, accessibility, data-loss, supply-chain, or store-policy findings.

### UX Design Requirements

UX-DR1 (UX-01): Every interactive control is one of the approved source-owned `shadcn/ui` primitives built on Radix behavior, styled through Tracet tokens.
UX-DR2 (UX-02): The approved primitive inventory is: Button, Input, Textarea, Label, Checkbox, Switch, RadioGroup, Select, Slider, Tabs, DropdownMenu, Dialog, AlertDialog, Sheet, Popover, Command, Table, Badge, Alert, Progress, Skeleton, ScrollArea, Separator, Tooltip, Collapsible, ContextMenu, and Toast.
UX-DR3 (UX-03): Familiar control icons come from Lucide; no second icon set is introduced.
UX-DR4 (UX-04): No second component system, and no screen-specific replacement for an approved primitive, may be introduced.
UX-DR5 (UX-05): Native browser controls are used where they provide better media, file, or accessibility behavior than a custom control.
UX-DR6 (UX-06): The popup owns Prepare. The HUD owns Capture. The full-tab workspace owns everything after Stop.
UX-DR7 (UX-07): An imported Report enters directly at Investigate with no intermediate confirmation screen.
UX-DR8 (UX-08): No gradients, glow effects, decorative blobs, hero typography, or illustrations appear in any surface.
UX-DR9 (UX-09): The first visual signal in any recorder surface is current capture state, not branding.
UX-DR10 (UX-10): Every semantic state pairs color with an icon, a text label, or a pattern.
UX-DR11 (UX-11): All text and controls pass WCAG 2.2 AA contrast in both light and dark themes.
UX-DR12 (UX-12): Semantic tokens are used only for their tabled purpose; no surface repurposes a state color for emphasis.
UX-DR13 (UX-13): The UI family is used for navigation, labels, descriptions, and commands.
UX-DR14 (UX-14): The data family is used for elapsed time, timestamps, methods, status codes, URLs, identifiers, and payloads.
UX-DR15 (UX-15): Type sizes come only from `typography.scale_px`; no viewport-width font scaling is used anywhere.
UX-DR16 (UX-16): Letter spacing is `0`; uppercase is limited to short protocol tokens such as `GET` or `REC`.
UX-DR17 (UX-17): Popup width is fixed at 360 px and content height never exceeds the available browser window.
UX-DR18 (UX-18): The Ready state has exactly one full-width primary action at the bottom.
UX-DR19 (UX-19): The popup shell uses dividers and unframed groups; it contains no nested cards.
UX-DR20 (UX-20): Each capture option is a compact switch row with a one-line consequence, not a feature card.
UX-DR21 (UX-21): HUD height is a stable 48 px in every state.
UX-DR22 (UX-22): HUD width varies only between 220 px and 360 px, and the timer and Stop control never change position between states.
UX-DR23 (UX-23): Default placement is bottom center with a 16 px safe margin; user placement is remembered per site.
UX-DR24 (UX-24): The HUD is clamped within the viewport at all times.
UX-DR25 (UX-25): The HUD can be repositioned by a keyboard-accessible Move command; dragging is never the only method.
UX-DR26 (UX-26): Secondary detail collapses into the capture-health popover; disabled controls are never displayed.
UX-DR27 (UX-27): The desktop layout places media and timeline in the main column with a 400 px inspector on the right.
UX-DR28 (UX-28): Timeline height and time geometry are stable across filtering, selection, and playback states.
UX-DR29 (UX-29): Workspace regions use full-width bands, dividers, and a single selected-detail panel; no decorative containers.
UX-DR30 (UX-30): Base surfaces use borders before shadows.
UX-DR31 (UX-31): The HUD uses exactly one restrained shadow, sufficient to separate it from arbitrary page content.
UX-DR32 (UX-32): Popovers and dialogs sit exactly one elevation level above their anchor; no nested shadows or glowing controls exist.
UX-DR33 (UX-33): Controls and panels use 6–8 px radii from the `rounded` tokens.
UX-DR34 (UX-34): Pills are used only for compact state labels and filter tokens.
UX-DR35 (UX-35): The recording indicator is the only circular element; action controls are rectangles or icon buttons.
UX-DR36 (UX-36): No oversized circular Record control is used on any surface.
UX-DR37 (UX-37): Ready-state content appears in the order above.
UX-DR38 (UX-38): Readiness issues render only when at least one issue exists.
UX-DR39 (UX-39): During an active session the popup shows session title, elapsed active time, capture-health summary, Focus HUD, and Stop.
UX-DR40 (UX-40): During an active session, Open Session Library remains available but visually secondary.
UX-DR41 (UX-41): The HUD contains only: move handle, state icon with elapsed time, Pause or Resume, Add Marker, Stop, Capture Health, and More.
UX-DR42 (UX-42): The HUD never contains Start or Export.
UX-DR43 (UX-43): The More menu contains hide HUD, keyboard controls, and report a capture problem.
UX-DR44 (UX-44): The Library provides search and status filters above the session table.
UX-DR45 (UX-45): Each row shows title, source host, date, duration, size, capture health, and export status.
UX-DR46 (UX-46): Row actions are open, rename, export or re-export, and delete.
UX-DR47 (UX-47): A storage summary and a link to retention settings are present on the Library surface.
UX-DR48 (UX-48): The top bar shows title, capture health, privacy state, save status, and Export.
UX-DR49 (UX-49): The media region provides playback and an explicit missing-media state; it never shows an empty frame that appears to be loading.
UX-DR50 (UX-50): Playback controls are persistent and visible without hover: Play/Pause, seek slider, elapsed and total time, previous event, next event, playback speed, volume, and full screen.
UX-DR51 (UX-51): Play/Pause is never hidden behind hover, a menu, the video surface, or an overlay.
UX-DR52 (UX-52): The shared timeline displays markers, actions, console severity, network outcomes, pause gaps, and degradation intervals.
UX-DR53 (UX-53): The evidence list is filterable, virtualized, and synchronized with playback position.
UX-DR54 (UX-54): The Inspector shows structured fields first and raw payload second.
UX-DR55 (UX-55): A privacy summary showing included streams, warnings, excluded values, and redaction count is reachable from the top bar.
UX-DR56 (UX-56): Settings covers capture defaults, privacy exclusions and body policy, duration and storage limits, retention behavior, theme and accessibility preferences, and diagnostics and version information.
UX-DR57 (UX-57): Every error message states outcome, cause when known, preserved data, and next action.
UX-DR58 (UX-58): No surface reports success while an unresolved warning or known gap applies to that operation.
UX-DR59 (UX-59): The same action uses the same component, label, icon, size, variant, and relative placement on every surface.
UX-DR60 (UX-60): The required reusable composites exist and are the only implementation of their region: `WorkspaceShell`, `SessionTable`, `RecorderControlBar`, `ReviewWorkspace`, `TimelineEvent`, `ExportReview`, and `OperationalState`.
UX-DR61 (UX-61): `OperationalState` is the single implementation of empty, loading, degraded, error, recovery, and read-only treatments across surfaces.
UX-DR62 (UX-62): `Card` is excluded from the default inventory; page sections, settings groups, timeline lanes, and workspace regions are unframed and separated by dividers.
UX-DR63 (UX-63): An exceptional state modifies an approved screen; it never introduces a new shell or visual direction.
UX-DR64 (UX-64): Checking — Skeleton matching final rows; Start disabled.
UX-DR65 (UX-65): Ready — Target, options, title, Start.
UX-DR66 (UX-66): Permission required — Inline blocker with one Grant/Choose action.
UX-DR67 (UX-67): Unsupported page — Explains why and still allows Session Library access.
UX-DR68 (UX-68): Recording elsewhere — Active session summary, Focus HUD, Stop.
UX-DR69 (UX-69): Recovery available — Interrupted session summary with Recover, Review Partial, Delete.
UX-DR70 (UX-70): Recording — Recording state icon, live timer, Pause, Marker, Stop.
UX-DR71 (UX-71): Paused — Paused state icon, frozen active timer, Resume, Stop.
UX-DR72 (UX-72): Marker added — Acknowledgement that changes neither HUD width nor control positions, plus marker count.
UX-DR73 (UX-73): Degraded — Warning state plus health detail while healthy capture continues.
UX-DR74 (UX-74): Stopping — Controls disabled, progress text, timer frozen.
UX-DR75 (UX-75): Failed — Preserved-data summary and Open Recovery action.
UX-DR76 (UX-76): Processing — Step label: validating, indexing, or finalizing media.
UX-DR77 (UX-77): Ready — Media, timeline, list, and inspector available.
UX-DR78 (UX-78): Partial — Persistent capture-health banner and gaps drawn on the timeline.
UX-DR79 (UX-79): Missing video — Technical timeline remains usable; no empty media frame pretending to load.
UX-DR80 (UX-80): Redaction mode — Changes previewed against the export projection with undo supported.
UX-DR81 (UX-81): Exporting — Progress by stage; cancel available where safe.
UX-DR82 (UX-82): Export failed — Cause, preserved session, Retry.
UX-DR83 (UX-83): Incompatible — Detected version, current support range, non-destructive exit.
UX-DR84 (UX-84): Corrupt — Failed validation and the entries that remain recoverable.
UX-DR85 (UX-85): Empty — `No sessions yet` plus Start Recording.
UX-DR86 (UX-86): Loading — Stable row skeletons matching final row height.
UX-DR87 (UX-87): Storage pressure — Persistent warning listing the largest sessions with a route to Settings.
UX-DR88 (UX-88): Corrupt session — Row remains visible with Recover and Delete; it is never silently hidden.
UX-DR89 (UX-89): `Space` toggles playback when focus is in the Review workspace and not inside a text input.
UX-DR90 (UX-90): `Left`/`Right` seek by the configured step; `Shift` applies the larger step.
UX-DR91 (UX-91): `M` adds a Marker during recording and at the current playback time in Review.
UX-DR92 (UX-92): `/` moves focus to Evidence search in Review.
UX-DR93 (UX-93): `Esc` closes the topmost popover or dialog, or exits redaction mode.
UX-DR94 (UX-94): Every shortcut is listed in the keyboard dialog and duplicates a reachable control; no shortcut is the only path to an action.
UX-DR95 (UX-95): The extension action shortcut is user-configurable and never overrides a browser-reserved binding.
UX-DR96 (UX-96): Selecting an Evidence row highlights it and seeks only when `Follow selection` is enabled.
UX-DR97 (UX-97): Wheel and trackpad scroll the timeline horizontally only while the pointer is over the timeline.
UX-DR98 (UX-98): HUD drag starts only from the explicit handle and never from a control.
UX-DR99 (UX-99): Opening a dialog moves focus to its heading or first safe control.
UX-DR100 (UX-100): Closing a dialog or popover returns focus to the invoking control.
UX-DR101 (UX-101): Live updates never move focus.
UX-DR102 (UX-102): Virtualized rows preserve logical focus and expose position and total count.
UX-DR103 (UX-103): All Tracet-owned surfaces meet WCAG 2.2 AA.
UX-DR104 (UX-104): Primary pointer targets are 44 × 44 px where space permits; compact desktop icon controls are at least 36 × 36 px with adequate separation.
UX-DR105 (UX-105): Focus is visible using `{colors.*.focus}` with a minimum two-pixel treatment and is never suppressed.
UX-DR106 (UX-106): Recording started, paused, resumed, degraded, stopping, saved, and export completed/failed are announced using the strings in §22.
UX-DR107 (UX-107): `aria-live` messages are concise and deduplicated; the same state is not announced twice.
UX-DR108 (UX-108): Reduced-motion disables pulsing, bouncing, animated progress decoration, and smooth-seek transitions.
UX-DR109 (UX-109): Absence of captions or transcript tracks is disclosed rather than silently omitted.
UX-DR110 (UX-110): Data tables and lists expose headers, row counts, selection, sort state, and filter results semantically.
UX-DR111 (UX-111): The HUD is usable at 200% zoom, movable without drag, and hideable and restorable without losing access to any control.
UX-DR112 (UX-112): The HUD never traps keyboard focus and never blocks interaction with the host page outside its own bounds.
UX-DR113 (UX-113): All surfaces remain usable in forced-colors mode; state is never conveyed by color alone.
UX-DR114 (UX-114): 1440 px and above — Media/timeline main area plus persistent Inspector.
UX-DR115 (UX-115): 1100–1439 px — Inspector narrows; Evidence list retains its minimum readable width.
UX-DR116 (UX-116): 768–1099 px — Inspector becomes a resizable bottom panel; top actions collapse into a menu.
UX-DR117 (UX-117): Below 768 px — Unsupported for MVP; a readable explanation and a file-download path are shown instead of a compressed workspace.
UX-DR118 (UX-118): All widths — Long titles truncate with a tooltip or wrap in a designated two-line region; they never resize controls.
UX-DR119 (UX-119): Target, title, options summary, and Start are all visible without scrolling in a 360 × 520 px popup.
UX-DR120 (UX-120): Start is the only visually dominant control in the Ready state.
UX-DR121 (UX-121): Advanced configuration links to Settings; the popup is not a configuration dashboard.
UX-DR122 (UX-122): Timer and Stop keep identical positions between healthy and degraded states.
UX-DR123 (UX-123): Only Pause/Resume swaps in place; no other control moves on state change.
UX-DR124 (UX-124): Capture health opens in a popover anchored to its own control.
UX-DR125 (UX-125): The first viewport shows media, timeline, and enough Evidence rows to establish their relationship.
UX-DR126 (UX-126): Play/Pause and the seek slider are visible directly below the media without hover or opening a menu.
UX-DR127 (UX-127): Export is visible but disabled with a stated reason until finalization completes.
UX-DR128 (UX-128): Privacy warnings are reachable from both the top-bar summary and the affected Inspector fields.
UX-DR129 (UX-129): The initial screen is a utilitarian file drop/select surface, not a marketing landing page.
UX-DR130 (UX-130): Supported format, local-processing statement, and size limit appear next to the picker.
UX-DR131 (UX-131): A successful import opens the workspace immediately with no celebratory intermediate screen.
UX-DR132 (UX-132): Every control in §20 exposes exactly the listed role and accessible name.
UX-DR133 (UX-133): A change to any accessible name in §20 is made in this document in the same story as the code change.
UX-DR134 (UX-134): Tests use `data-testid` only for the rows in §20 that declare one.
UX-DR135 (UX-135): No control relies on an icon alone for its accessible name.
UX-DR136 (UX-136): Each surface renders every listed state without layout shift in the listed viewports.
UX-DR137 (UX-137): The 375 px Viewer case shows the unsupported-width explanation and a download path, not a compressed workspace.
UX-DR138 (UX-138): Capture starts — `Recording started` — polite
UX-DR139 (UX-139): Pause confirmed — `Recording paused` — polite
UX-DR140 (UX-140): Resume confirmed — `Recording resumed` — polite
UX-DR141 (UX-141): Marker persisted — `Marker added` — polite
UX-DR142 (UX-142): Stream degrades — `{Stream} capture degraded` — assertive
UX-DR143 (UX-143): Stream fails — `{Stream} capture stopped at {mm:ss}` — assertive
UX-DR144 (UX-144): Stop begins — `Recording stopping` — polite
UX-DR145 (UX-145): Finalization completes — `Session saved` — polite
UX-DR146 (UX-146): Auto-stop on limit — `Recording stopped at the {duration — storage} limit` — assertive
UX-DR147 (UX-147): Export completes — `Export complete` — polite
UX-DR148 (UX-148): Export fails — `Export failed` — assertive
UX-DR149 (UX-149): Storage pressure detected — `Storage is nearly full` — assertive
UX-DR150 (UX-150): Every `[UI]` acceptance criterion in RECREATION-PRD.md is exercised through the roles and names in §20.
UX-DR151 (UX-151): Automated accessibility scanning runs on every surface in every state listed in §21.
UX-DR152 (UX-152): Keyboard-only traversal is verified for every surface: reach, operate, and return focus for every control.
UX-DR153 (UX-153): Visual-state rules that automation cannot assert reliably are recorded as manual checks with scope, date, operator, and outcome.
UX-DR154 (UX-154): A component may not ship without its `OperationalState` variants for the states listed in §12 that apply to it.
UX-DR155 (UX-155): Every font, icon, image, and style is bundled in the extension package. No surface loads a remote font, stylesheet, script, or image at runtime.
UX-DR156 (UX-156): The declared UI and data font families are shipped as local asset files, subset where practical, with their licences recorded in the repository.
UX-DR157 (UX-157): If a bundled font fails to load, the declared system fallback stack renders without changing control sizes or line boxes.
UX-DR158 (UX-158): Extension icons are provided at 16, 32, 48, and 128 px and remain legible on light and dark browser toolbars.
UX-DR159 (UX-159): Store listing imagery is generated from the same tokens and components as the product; no separate marketing visual language is created.
UX-DR160 (UX-160): The toolbar action badge distinguishes idle, recording, paused, degraded, and recoverable-session states by text as well as color.
UX-DR161 (UX-161): The action tooltip states the current capture state and elapsed active time when a session is active.
UX-DR162 (UX-162): The badge never encodes information that appears nowhere else; it is a summary of state already available in the popup and HUD.
UX-DR163 (UX-163): The HUD renders identically regardless of host page styles, fonts, `!important` rules, stacking contexts, or CSS resets.
UX-DR164 (UX-164): The HUD renders correctly on host pages with a restrictive Content Security Policy, without requiring the page to permit inline styles.
UX-DR165 (UX-165): The HUD never inherits or depends on any host-page font, color, or layout value.
UX-DR166 (UX-166): The HUD is positioned so it does not permanently obscure a host page's own fixed controls, and it can be moved or hidden if it does.
UX-DR167 (UX-167): Each permission request states what is being requested, why, and what stops working if it is refused.
UX-DR168 (UX-168): An optional permission is requested at the moment the user asks for the capability, never on install or first launch.
UX-DR169 (UX-169): On a page where extensions cannot run — browser internal pages, the Web Store, and other restricted origins — the popup explains the limitation and still offers the Session Library.
UX-DR170 (UX-170): Every surface functions with no network connection; nothing shows a loading or offline state caused by an external dependency.
UX-DR171 (UX-171): First run shows a short orientation covering what Tracet captures, where it is stored, and how to start — no account, no tour, no dismissible interstitial before the product is usable.
UX-DR172 (UX-172): The default theme follows the operating system preference, and the user can override it.
UX-DR173 (UX-173): After an update that ended an active session or migrated stored data, the user is told what happened and what was preserved, once.
UX-DR174 (UX-174): A session that cannot be read by the current version is shown with its version and a stated next action, never hidden.
UX-DR175 (UX-175): Ready shows a button named `Review data collection, policy {version}` immediately after selected streams and before blockers.
UX-DR176 (UX-176): Activating `Start recording` on first capture or after an affected data-practice version change replaces Ready with the full-popup Consent surface.
UX-DR177 (UX-177): Consent is a labeled region containing a level-1 heading named `Review data collection`.
UX-DR178 (UX-178): Consent states that selected evidence is stored locally.
UX-DR179 (UX-179): Consent states that selected evidence may contain personal or sensitive data.
UX-DR180 (UX-180): Consent states that evidence leaves the device only through explicit user-controlled export.
UX-DR181 (UX-181): Consent lists `Screen/video`, `Audio`, `Console`, `Network metadata`, `Network bodies`, `Actions`, `Navigation`, and `Typed values` as separate data classes when selected.
UX-DR182 (UX-182): Every listed consent data class exposes its collection purpose and default state.
UX-DR183 (UX-183): A consent data-class Switch renders only when that class is independently configurable.
UX-DR184 (UX-184): Consent content may scroll, while the heading and `Back` / `Agree and choose source` action region remain visible.
UX-DR185 (UX-185): `Back` returns to Ready without creating a session or collecting evidence.
UX-DR186 (UX-186): `Agree and choose source` supplies the user activation that opens the browser source picker.
UX-DR187 (UX-187): Entering Consent moves focus to `Review data collection`.
UX-DR188 (UX-188): Activating `Back` returns focus to `Start recording`.
UX-DR189 (UX-189): A consent requirement alone never disables `Start recording`; activating it opens Consent instead of creating a session.
UX-DR190 (UX-190): Pre-install or store-installation consent never satisfies in-product collection consent.
UX-DR191 (UX-191): A selected class without current consent remains disabled until point-of-use consent succeeds.
UX-DR192 (UX-192): A material privacy-practice change invalidates only affected consent and blocks affected collection until re-consent.
UX-DR193 (UX-193): Policy-unavailable Consent states the cause.
UX-DR194 (UX-194): Consent-persistence failure blocks capture.
UX-DR195 (UX-195): `Back` is the sole decline action and returns to Ready.
UX-DR196 (UX-196): Consent-saved state is exposed separately from session creation and source selection.
UX-DR197 (UX-197): Source-picker cancellation after saved consent returns to Ready.
UX-DR198 (UX-198): `Audio` is off by default and requires explicit selection plus point-of-use disclosure.
UX-DR199 (UX-199): `Network bodies` is off by default and requires explicit selection plus point-of-use disclosure.
UX-DR200 (UX-200): `Typed values` is off by default and requires explicit selection plus point-of-use disclosure.
UX-DR201 (UX-201): Toolbar action/badge supports exactly idle, recording, paused, degraded, and recoverable states.
UX-DR202 (UX-202): Toolbar state is conveyed by text in addition to color.
UX-DR203 (UX-203): Toolbar action accessible name is `Tracet: {Idle — Recording — Paused — Degraded — Recoverable}`.
UX-DR204 (UX-204): While recording or paused, toolbar action appends elapsed active time as `, {mm:ss — hh:mm:ss}` to its accessible name.
UX-DR205 (UX-205): Toolbar action only opens Popup and never changes lifecycle state directly.
UX-DR206 (UX-206): Toolbar badge exposes no state unavailable in Popup or HUD.
UX-DR207 (UX-207): Automatic retention deletion is off by default.
UX-DR208 (UX-208): Retention opt-in is a Switch named `Automatically delete old sessions`.
UX-DR209 (UX-209): Retention controls are contained in a group named `Retention rule`.
UX-DR210 (UX-210): The retention-age field is named `Delete sessions older than (days)`.
UX-DR211 (UX-211): Before activation, retention previews the exact configured rule.
UX-DR212 (UX-212): Before activation, retention previews every currently affected session.
UX-DR213 (UX-213): Active sessions are excluded from the retention candidate preview.
UX-DR214 (UX-214): Processing sessions are excluded from the retention candidate preview.
UX-DR215 (UX-215): Recoverable sessions are excluded from the retention candidate preview.
UX-DR216 (UX-216): An invalid retention rule preserves entered values.
UX-DR217 (UX-217): Cleanup-in-progress exposes persistent stage progress until transactional deletion or resumable tombstone completion.
UX-DR218 (UX-218): Retention-cleanup failure states the cause.
UX-DR219 (UX-219): A session is not announced or displayed as deleted before transactional deletion or tombstone cleanup completes.
UX-DR220 (UX-220): Disabling retention does not delete any session.
UX-DR221 (UX-221): Settings exposes current Tracet storage use.
UX-DR222 (UX-222): Settings exposes the configured per-session storage budget.
UX-DR223 (UX-223): Settings lists the largest sessions with routes to Review or Delete.
UX-DR224 (UX-224): Library storage pressure remains persistent and routes directly to the Settings storage/retention section.
UX-DR225 (UX-225): `Review diagnostics` opens the dialog named `Export diagnostics`.
UX-DR226 (UX-226): Opening `Export diagnostics` moves focus to its heading.
UX-DR227 (UX-227): `Export diagnostics` lists the exact diagnostic fields and values before download.
UX-DR228 (UX-228): `Download diagnostics` creates a local network-free diagnostic file distinct from `.tracet`.
UX-DR229 (UX-229): Preparing diagnostics exposes persistent stage progress.
UX-DR230 (UX-230): Diagnostics-ready state enables `Download diagnostics`.
UX-DR231 (UX-231): Diagnostics-preparation failure states the cause.
UX-DR232 (UX-232): `Clear diagnostics` requires a confirmation dialog named `Clear diagnostics`.
UX-DR233 (UX-233): Clearing diagnostics is not displayed as complete until all diagnostic records are removed or a resumable failure is exposed.
UX-DR234 (UX-234): Diagnostics disclosure states that captured evidence and user-entered text are excluded.
UX-DR235 (UX-235): Diagnostics storage copy states the seven-day expiry and 10 MiB cap.
UX-DR236 (UX-236): Settings exposes product, storage, protocol, Archive schema, and active privacy-policy versions in `Version information`.
UX-DR237 (UX-237): Settings exposes configured support contact and support URL in `Tracet support`.
UX-DR238 (UX-238): Closing the diagnostics dialog returns focus to `Review diagnostics`.
UX-DR239 (UX-239): First run shows a non-blocking region named `Getting started with Tracet` inside the Popup product/state header.
UX-DR240 (UX-240): First-run orientation states what Tracet captures.
UX-DR241 (UX-241): First-run orientation requires no account and does not block Ready, Library, or Settings.
UX-DR242 (UX-242): `Dismiss orientation` removes the first-run region without changing access or consent state.
UX-DR243 (UX-243): Dismissed first-run and privacy information remains reachable from Settings in `Product notices`.
UX-DR244 (UX-244): Update communication is a region named `Tracet updated`.
UX-DR245 (UX-245): Update notice appears once per applicable product/data-practice version.
UX-DR246 (UX-246): Update notice states the specific compatibility, permission, privacy-practice, or active-session evidence impact.
UX-DR247 (UX-247): Update notice states what evidence was preserved or that none was affected.
UX-DR248 (UX-248): Update notice states the required action or explicitly states that no action is required.
UX-DR249 (UX-249): Update notice exposes a button named `Review update changes`.
UX-DR250 (UX-250): Update details remain reachable from `Product notices` after the inline notice is dismissed.
UX-DR251 (UX-251): A privacy-practice impact routes affected users to Consent and blocks only affected collection until re-consent.
UX-DR252 (UX-252): An update-ended capture is `ready` only when every selected producer finalizes without a committed gap.
UX-DR253 (UX-253): An update-ended capture is `partial` when any selected producer has a committed gap or failure.
UX-DR254 (UX-254): Rendering a first-run or update region never moves focus.
UX-DR255 (UX-255): Review exposes exactly the capability rows marked Present for Review in the Review/Viewer Capability and Locator Matrix.
UX-DR256 (UX-256): Viewer omits Marker editing, redaction, exclusion, reset/undo, privacy acknowledgement, Export/re-export, Settings, and Chrome-only actions.
UX-DR257 (UX-257): Viewer supports playback, filtering, selection, Inspector detail, and `Copy sanitized summary` through read-only capabilities.
UX-DR258 (UX-258): Viewer capability omission does not alter timeline geometry.
UX-DR259 (UX-259): Below 768 px, Viewer replaces the investigation workspace with a region named `Viewer requires a wider window`.
UX-DR260 (UX-260): A valid imported Report in the below-width state exposes a button named `Download original Report`.
UX-DR261 (UX-261): `Download original Report` is keyboard-operable and downloads the unchanged original file.
UX-DR262 (UX-262): If import is invalid or failed, `Download original Report` is omitted and its cause remains visible in the unsupported-width region.
UX-DR263 (UX-263): At a top-level Viewer layout viewport below 768 CSS px, the default wide investigation workspace is not compressed; the accessible single-column investigation view owns the same read-only capability set.
UX-DR264 (UX-264): Before Report download, Export states that `.tracet` is plaintext and protection depends on the chosen destination/storage.
UX-DR265 (UX-265): Enabling network bodies discloses the same-origin textual allowlist and the 256 KiB-per-body and 10 MiB-per-session bounds.
UX-DR266 (UX-266): Network-body disclosure lists multipart, binary, media, compressed, cross-origin, credential, and authentication-endpoint bodies as excluded.
UX-DR267 (UX-267): Network evidence surfaces include the exact coverage-limit disclosure set owned by `UX-374`–`UX-377`.
UX-DR268 (UX-268): Every added surface/state in the State, Viewport, Theme, and Test Matrix is tested in light, dark, and forced-colors.
UX-DR269 (UX-269): Every added surface/state in the State, Viewport, Theme, and Test Matrix is tested with reduced motion.
UX-DR270 (UX-270): Every added surface/state in the State, Viewport, Theme, and Test Matrix is tested by keyboard-only reach, operation, and focus return.
UX-DR271 (UX-271): Every added surface/state in the State, Viewport, Theme, and Test Matrix is tested at 200% zoom.
UX-DR272 (UX-272): Every applicable added surface/state in the State, Viewport, Theme, and Test Matrix is tested with the supported screen-reader protocol.
UX-DR273 (UX-273): Review and Viewer capability tests assert both the presence of allowed commands and absence of prohibited commands.
UX-DR274 (UX-274): A missing required matrix cell is reported unverified and blocks release.
UX-DR275 (UX-275): Consent persistence completes — `Data collection consent saved` — polite
UX-DR276 (UX-276): Retention is enabled — `Automatic session deletion enabled` — polite
UX-DR277 (UX-277): Retention is disabled — `Automatic session deletion disabled` — polite
UX-DR278 (UX-278): Diagnostics become downloadable — `Diagnostics ready to download` — polite
UX-DR279 (UX-279): Diagnostics preparation fails — `Diagnostics could not be prepared` — assertive
UX-DR280 (UX-280): A data-practice change invalidates affected consent — `Review data collection changes before recording` — assertive
UX-DR281 (UX-281): An applicable update notice appears — `Tracet updated. Review what changed` — polite
UX-DR282 (UX-282): Each added live-region event is emitted once for its canonical event key. — — — —
UX-DR283 (UX-283): No success announcement is emitted while an applicable warning or required action remains. — — — —
UX-DR284 (UX-284): No active session or evidence collection begins until current consent is persisted and browser source selection succeeds.
UX-DR285 (UX-285): Legacy combined Review/Viewer criteria and registry rows apply only to the scopes in the Legacy Review/Viewer Supersession table.
UX-DR286 (UX-286): Runtime responsive decisions use the current layout viewport in CSS pixels and never attempt to infer browser zoom from device-pixel ratio, screen size, or prior viewport state.
UX-DR287 (UX-287): At any layout viewport below 768 CSS px, `Viewer requires a wider window` exposes `Open accessible investigation view`.
UX-DR288 (UX-288): When resize or zoom changes Viewer layout mode, focus stays on the active control when it remains present and otherwise moves to the Viewer workspace heading.
UX-DR289 (UX-289): Policy-unavailable Consent renders an `alert` named `Data collection policy unavailable`.
UX-DR290 (UX-290): Consent-persistence failure renders an `alert` named `Consent could not be saved`.
UX-DR291 (UX-291): An invalid retention rule renders an `alert` named `Retention rule is invalid`.
UX-DR292 (UX-292): Retention-cleanup failure renders an `alert` named `Retention cleanup failed`.
UX-DR293 (UX-293): Diagnostics-preparation failure renders an `alert` named `Diagnostics could not be prepared`.
UX-DR294 (UX-294): Settings persistence failure renders an `alert` named `Settings could not be saved`.
UX-DR295 (UX-295): Permission denial or revocation renders an `alert` named `{Capability} permission unavailable`.
UX-DR296 (UX-296): An asynchronous failure leaves focus on the initiating control or its replacement retry control.
UX-DR297 (UX-297): Every invalid form control exposes `aria-invalid="true"` and references its registered alert through `aria-errormessage`.
UX-DR298 (UX-298): Activating `Dismiss orientation` moves focus to the programmatically focusable heading `Prepare recording`.
UX-DR299 (UX-299): Activating `Dismiss update notice` moves focus to the programmatically focusable heading `Prepare recording`.
UX-DR300 (UX-300): Closing update details returns focus to `Review update changes` when present, otherwise to the `Product notices` heading.
UX-DR301 (UX-301): Popup owns live announcements for consent saved, re-consent required, and update impact.
UX-DR302 (UX-302): Settings owns live announcements for retention and diagnostics transitions.
UX-DR303 (UX-303): Every announced transition has the canonical key `{event type}:{entity ID}:{durable revision}`.
UX-DR304 (UX-304): Initial hydration never announces a transition whose canonical key was already acknowledged.
UX-DR305 (UX-305): A later transition with a new durable revision may announce once even when its event type repeats.
UX-DR306 (UX-306): Elapsed-time changes in the toolbar accessible name are never live-region announcements.
UX-DR307 (UX-307): Session media is a native `<video>` element without the native `controls` attribute, named `Session recording`; the single registered PlaybackControlBar owns playback commands.
UX-DR308 (UX-308): Playback position is a non-live `<output>` named `Playback position`.
UX-DR309 (UX-309): Elapsed recording time is a non-live `<output>` named `Elapsed recording time`.
UX-DR310 (UX-310): The Evidence grid is one Tab stop and keeps DOM focus on the grid while `aria-activedescendant` identifies the active row.
UX-DR311 (UX-311): `ArrowUp` and `ArrowDown` move the active Evidence row by one result.
UX-DR312 (UX-312): `Home` and `End` move the active Evidence row to the first and last result.
UX-DR313 (UX-313): `PageUp` and `PageDown` move the active Evidence row by one rendered viewport.
UX-DR314 (UX-314): Evidence exposes `aria-rowcount`; every rendered row exposes stable ID, `aria-rowindex`, and `aria-selected`.
UX-DR315 (UX-315): Filtering preserves the active row when it remains present and otherwise activates the first result without moving DOM focus.
UX-DR316 (UX-316): An empty Evidence result removes `aria-activedescendant`, keeps focus on the grid, announces zero results, and leaves `Clear filters` next in Tab order.
UX-DR317 (UX-317): The Evidence grid keyboard and screen-reader model is verified with the 10,000-event reference fixture.
UX-DR318 (UX-318): At narrow or zoomed widths, each essential data table scrolls horizontally only inside a named, keyboard-scrollable table viewport; the page itself does not scroll in two dimensions.
UX-DR319 (UX-319): Moving a table into or out of its contained-scroll mode preserves focus on the same control or row.
UX-DR320 (UX-320): Toolbar accessibility evidence covers the recorded Windows 11, current/previous macOS, and Ubuntu 22.04/24.04 Chrome/AT release matrix; a missing version/tool slot is Unverified.
UX-DR321 (UX-321): Every manual toolbar record stores OS, Chrome, AT/inspector, state, expected name, observed name, operator, date, and outcome.
UX-DR322 (UX-322): Toolbar names are checked at idle, recording start, `01:00`, pause, degraded, and recoverable boundaries without per-second speech churn.
UX-DR323 (UX-323): HUD isolation evidence covers every Host-Context Matrix fixture.
UX-DR324 (UX-324): Retention cleanup completes transactionally — `Retention cleanup complete` — polite
UX-DR325 (UX-325): Retention cleanup leaves a resumable tombstone — `Retention cleanup interrupted. Retry required` — assertive
UX-DR326 (UX-326): Diagnostics are cleared — `Diagnostics cleared` — polite
UX-DR327 (UX-327): Diagnostics clearing fails — `Diagnostics could not be cleared` — assertive
UX-DR328 (UX-328): Policy-unavailable Consent preserves access to Session Library.
UX-DR329 (UX-329): Policy-unavailable Consent preserves access to Settings.
UX-DR330 (UX-330): Policy-unavailable Consent blocks capture.
UX-DR331 (UX-331): Policy-unavailable Consent exposes a button named `Retry data collection policy`.
UX-DR332 (UX-332): Consent-persistence failure exposes its cause.
UX-DR333 (UX-333): Consent-persistence failure exposes a button named `Retry consent`.
UX-DR334 (UX-334): Source-picker cancellation creates no active session.
UX-DR335 (UX-335): Source-picker cancellation preserves successfully persisted consent.
UX-DR336 (UX-336): The retention-count field is named `Keep at least this many sessions`.
UX-DR337 (UX-337): `Retention preview` is programmatically associated with `Retention rule`.
UX-DR338 (UX-338): Retention-cleanup failure lists every preserved or pending session.
UX-DR339 (UX-339): Retention-cleanup failure exposes `Retry retention cleanup`.
UX-DR340 (UX-340): Diagnostics-preparation failure states whether diagnostic data was preserved.
UX-DR341 (UX-341): Diagnostics-preparation failure exposes `Retry diagnostics`.
UX-DR342 (UX-342): Unsupported Archive schema renders an OperationalState heading named `Report version is not supported`.
UX-DR343 (UX-343): Corrupt or structurally invalid input renders an OperationalState heading named `Report is corrupt`.
UX-DR344 (UX-344): A forbidden or unsafe Archive entry renders an OperationalState heading named `Report contains an unsafe entry`.
UX-DR345 (UX-345): Checksum mismatch renders an OperationalState heading named `Report checksum failed`.
UX-DR346 (UX-346): Archive or entry size-limit failure renders an OperationalState heading named `Report exceeds the supported size limit`.
UX-DR347 (UX-347): Every Viewer import rejection state exposes its cause.
UX-DR348 (UX-348): Settings-persistence failure exposes a button named `Retry settings save`.
UX-DR349 (UX-349): Transactionally completed retention cleanup removes only the completed session rows.
UX-DR350 (UX-350): A resumable retention tombstone keeps its session row visible and exposes `Retry retention cleanup`.
UX-DR351 (UX-351): Diagnostics clearing exposes a persistent progress state until durable completion or failure.
UX-DR352 (UX-352): Completed diagnostics clearing closes `Export diagnostics`.
UX-DR353 (UX-353): Failed diagnostics clearing preserves remaining records and exposes `Retry clearing diagnostics`.
UX-DR354 (UX-354): After a deleted session row is removed, focus moves to the next `Session actions for {title}` control, the previous one, or the `Session library` heading in that order.
UX-DR355 (UX-355): After diagnostics are cleared, focus moves to `Review diagnostics`.
UX-DR356 (UX-356): A diagnostics-clear failure leaves focus on `Retry clearing diagnostics`.
UX-DR357 (UX-357): An already acknowledged canonical event key is suppressed across all non-owning surfaces.
UX-DR358 (UX-358): `Open accessible investigation view` exposes the complete read-only Viewer capability set in a single-column layout at any current viewport width or zoom level.
UX-DR359 (UX-359): Closing update details falls back only to a registered, programmatically focusable `Product notices` heading.
UX-DR360 (UX-360): After completed diagnostics clearing, the Settings diagnostics section renders its empty/minimal state.
UX-DR361 (UX-361): Evidence exposes column headers named `Timestamp`, `Stream`, `Summary`, `Severity`, and `Outcome` in that order.
UX-DR362 (UX-362): Every Evidence row owns one `gridcell` for each registered column header.
UX-DR363 (UX-363): Every Evidence timestamp cell is named `Time {time}`.
UX-DR364 (UX-364): Every Evidence stream, summary, severity, and outcome cell exposes its visible text as its accessible name.
UX-DR365 (UX-365): Evidence accessibility-tree tests assert every rendered `gridcell` is owned by its row and associated with the registered column order.
UX-DR366 (UX-366): The toolbar accessible name updates elapsed time on state transitions and minute boundaries, never every second.
UX-DR367 (UX-367): An invalid retention rule states its cause through `Retention rule is invalid`.
UX-DR368 (UX-368): An invalid retention rule blocks enabling automatic deletion.
UX-DR369 (UX-369): First-run orientation states that evidence is stored locally.
UX-DR370 (UX-370): First-run orientation states how capture starts.
UX-DR371 (UX-371): First-run orientation states where privacy controls live.
UX-DR372 (UX-372): Viewer capability omission leaves no disabled prohibited control.
UX-DR373 (UX-373): Viewer capability omission leaves no empty prohibited menu group.
UX-DR374 (UX-374): Network coverage disclosure states that WebSocket frames are not captured.
UX-DR375 (UX-375): Network coverage disclosure states that page-service-worker requests may be unavailable.
UX-DR376 (UX-376): Network coverage disclosure states that cache behavior may prevent observation.
UX-DR377 (UX-377): Network coverage disclosure states that some cross-origin bodies are unavailable.
UX-DR378 (UX-378): Every Viewer import rejection state states whether the unchanged original file remains available.
UX-DR379 (UX-379): Every Viewer import rejection state exposes exactly one next action from the rejection-state registry.
UX-DR380 (UX-380): A denied or revoked optional permission exposes one button named `Retry {capability} permission`.

### FR Coverage Map

FR1 (FR-1): Epic 1 - Readiness check
FR2 (FR-2): Epic 1 - Capture options
FR3 (FR-3): Epic 1 - Session identity
FR4 (FR-4): Epic 1 - User-mediated source selection
FR5 (FR-5): Epic 1 - Single active Capture Session
FR6 (FR-6): Epic 2 - Recording controls
FR7 (FR-7): Epic 2 - Capture Health
FR8 (FR-8): Epic 2 - Pause semantics
FR9 (FR-9): Epic 2 - Stop and finalize
FR10 (FR-10): Epic 2 - Recording limits
FR11 (FR-11): Epic 3 - Synchronized evidence
FR12 (FR-12): Epic 3 - Console evidence
FR13 (FR-13): Epic 3 - Network evidence
FR14 (FR-14): Epic 3 - User-action evidence
FR15 (FR-15): Epic 3 - Media evidence
FR16 (FR-16): Epic 2 - Durable session source of truth
FR17 (FR-17): Epic 3 - Delivery guarantees
FR18 (FR-18): Epic 2 - Interrupted-session recovery
FR19 (FR-19): Epic 2 - Storage pressure
FR20 (FR-20): Epic 4 - Review workspace
FR21 (FR-21): Epic 4 - Required privacy review
FR22 (FR-22): Epic 4 - Redaction controls
FR23 (FR-23): Epic 5 - Versioned export
FR24 (FR-24): Epic 5 - Safe export completion
FR25 (FR-25): Epic 5 - Import validation
FR26 (FR-26): Epic 5 - Backward compatibility
FR27 (FR-27): Epic 5 - Investigation tools
FR28 (FR-28): Epic 4 - Session Library
FR29 (FR-29): Epic 6 - Extension update continuity
FR30 (FR-30): Epic 1 - Permission transparency
FR31 (FR-31): Epic 1 - Prominent disclosure and affirmative consent
FR32 (FR-32): Epic 4 - Local retention and deletion controls
FR33 (FR-33): Epic 4 - Privacy-safe diagnostics and support
FR34 (FR-34): Epic 6 - First-run and update communication

## Epic List

### Foundation Workstream: Contract Lock and Enabling Verification

Lock the approved product baseline and Data Inventory, establish deterministic verification and traceability, complete the Chrome capability/permission audit, and validate the 60-minute/2-GiB limits before feature implementation. This is an enabling workstream, not a user-value epic, and owns no FR.

### Epic 1: Tester Authorizes and Safely Starts Capture

The tester can understand readiness, configure collection, provide informed consent, select a source, and initiate one permitted Capture Session safely.
**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR30, FR31

### Epic 2: Tester Controls and Recovers a Durable Recording

The tester can control capture, understand Capture Health, stop and finalize safely, handle limits and storage pressure, and recover interrupted sessions.
**FRs covered:** FR6, FR7, FR8, FR9, FR10, FR16, FR18, FR19

### Epic 3: Tester Captures Synchronized, Privacy-Filtered Evidence

The tester obtains synchronized media, console, network, action, navigation, and Marker evidence with reliable delivery and capture-time privacy protection.
**FRs covered:** FR11, FR12, FR13, FR14, FR15, FR17

### Epic 4: Tester Reviews, Protects, and Manages Local Evidence

The tester can investigate captured evidence, redact and approve its protected projection, manage sessions and retention, and export privacy-safe diagnostics.
**FRs covered:** FR20, FR21, FR22, FR28, FR32, FR33

### Epic 5: Developer Opens and Investigates a Portable Report

The tester can produce a complete `.tracet` Report, while the developer can safely validate, open, and investigate it in the standalone Viewer.
**FRs covered:** FR23, FR24, FR25, FR26, FR27

### Epic 6: Users Receive a Verifiable Production Release

Users retain evidence across updates and receive accurate first-run/update communication through a reproducible, policy-compliant release.
**FRs covered:** FR29, FR34


## Epic 0: Foundation Workstream — Contract Lock and Enabling Verification

Establish a deterministic, policy-bound implementation substrate before feature code. The workstream locks the approved contract, project scaffold, verification system, capability evidence, privacy inventory, and release foundations required by Epics 1–6.

### Story 0.1: Greenfield Project Setup and Toolchain Bootstrap (S-001)

As an implementation team,
I want a complete reproducible project scaffold with strict tooling,
So that every subsequent story starts from a buildable, testable, architecture-aligned repository.

**Acceptance Criteria:**

**Given** an empty repository
**When** project setup completes
**Then** it contains the approved root configuration, immutable Yarn lockfile, Node pin, TypeScript configurations, Vite configuration, ESLint, Prettier, `.gitignore`, `.editorconfig`, CI workflow, Husky, and lint-staged setup
**And** no configuration is inherited from the historical implementation.

**Given** the architecture structural seed
**When** the repository is inspected
**Then** it contains the approved `app`, `use-cases`, `domain`, `protocol`, `infrastructure`, `policy`, `ui`, `tests`, and `release` boundaries
**And** only the minimum files needed to compile each boundary are created.

**Given** the required application contexts
**When** `build` runs
**Then** Vite emits independently addressable Popup, HUD, Workspace, Viewer, service-worker, content-script, and offscreen-recorder entries
**And** every emitted HTML, script, stylesheet, and asset reference resolves locally.

**Given** production permission decisions belong to S-009
**When** the bootstrap extension is built
**Then** it uses a minimal no-feature development Manifest V3 scaffold sufficient for build verification
**And** it makes no permission, privacy, capture, or store-readiness claim.

**Given** the approved technology stack
**When** dependencies are installed
**Then** Node, Yarn, TypeScript, React, Vite, Vitest, Playwright, ESLint, Prettier, and supporting packages use the architecture-approved pins
**And** `yarn install --immutable` succeeds without modifying the lockfile.

**Given** the TypeScript and lint configuration
**When** planted violations are checked
**Then** all strict compiler options, Google TypeScript style, zero-warning lint, no `any`, no floating promises, no string compilation, and no unjustified suppressions are enforced.

**Given** the canonical quality-command inventory
**When** `package.json` is inspected
**Then** every architecture-required command exists
**And** each command either performs its real check or is explicitly identified as a bootstrap target owned by a named Foundation story.

**Given** executable production TypeScript/TSX introduced by S-001
**When** the complete unit suite runs
**Then** statements, branches, functions, and lines each reach 100% globally and per applicable path
**And** exclusions, skips, focused tests, lowered thresholds, and retry-only passes are rejected.

**Given** the bootstrap build
**When** the complete E2E command runs
**Then** it verifies that every expected entry and local asset exists and loads as appropriate
**And** it does not falsely claim extension lifecycle, UI, accessibility, or permission coverage owned by later stories.

**Given** SonarQube is unavailable locally
**When** the complete local story gate runs
**Then** format, lint, type-check, unit coverage, E2E smoke, and build succeed independently
**And** no product artifact contains a SonarQube endpoint, credential, scanner, or runtime dependency.

**Given** the project's distribution contract
**When** repository metadata is inspected
**Then** it contains the canonical MIT license, SPDX package metadata, and executable third-party-notice generation
**And** unknown or incompatible licenses fail closed.

**Given** a clean working tree
**When** the S-001 gate runs from installation through build
**Then** every required command succeeds with zero warnings
**And** the evidence record contains exact commands, tool versions, coverage, E2E scope, outputs, and remaining bootstrap-owned work
**And** verify:trace maps every S-001-owned setup identifier to non-provisional evidence.


### Story 0.2: Approved Contract Registry and Versioned Data Inventory (S-011)

As a product, privacy, and implementation team,
I want one machine-readable requirements registry and Data Inventory,
So that every later story implements the approved contract and collection fails closed when policy evidence is missing.

**Acceptance Criteria:**

**Given** all approved source documents
**When** the contract registry is generated
**Then** it enumerates 34 FRs, 40 NFRs, 445 atomic PRD criteria, 380 UX criteria, 174 ARCH criteria, 21 adopted ADs, OQ-1 through OQ-9, and SM-1 through SM-8
**And** every identifier records its owning document, source location, verification class, and current status.

**Given** duplicate, missing, malformed, renumbered, or unknown identifiers
**When** registry validation runs
**Then** validation exits non-zero with the exact conflicting identifiers
**And** no incomplete registry is published.

**Given** a collectable data class
**When** it is represented in the versioned Data Inventory
**Then** it records necessity, purpose, default state, permission, persistence location, transmission, recipients, export behavior, retention, deletion, third parties, human access, disclosure ownership, and verification ownership.

**Given** the approved product scope
**When** the initial inventory is inspected
**Then** screen/video, audio, console, network metadata, network bodies, actions, navigation, typed values, session metadata, consent evidence, and operational diagnostics are represented separately
**And** no unregistered data class can be selected for collection.

**Given** high-risk optional evidence
**When** defaults are evaluated
**Then** audio, network bodies, and typed values are disabled by default
**And** each requires its own point-of-use disclosure and current consent.

**Given** authentication material, cookies, passwords, file-input values, unrestricted DOM text, permission tokens, or stable cross-session identities
**When** the inventory is validated
**Then** they are classified as forbidden from persistence where required
**And** they cannot be downgraded to merely sensitive without an approved contract amendment.

**Given** local-only MVP operation
**When** transmission and recipient fields are evaluated
**Then** runtime transmission is `none` for every evidence class
**And** user-controlled local export is represented separately from runtime transmission.

**Given** a Data Inventory revision
**When** a material collection, purpose, persistence, recipient, retention, or sharing rule changes
**Then** the policy receives a new immutable version
**And** the affected consent classes are deterministically identifiable for invalidation.

**Given** a missing, unknown, malformed, or incompatible policy version
**When** a consumer requests collection authorization
**Then** the policy API returns a stable typed failure before source selection, session creation, persistence, or another side effect
**And** collection fails closed.

**Given** executable production TypeScript introduced by S-011
**When** the complete unit suite runs
**Then** statements, branches, functions, and lines each reach 100% globally and for `src/policy/**`
**And** success, invalid input, missing policy, version mismatch, forbidden-class, and invalidation branches are covered.

**Given** S-011 introduces no rendered user interface
**When** E2E applicability is calculated
**Then** no UX or browser criterion is falsely marked covered
**And** the complete existing E2E suite still passes without skips, focused tests, arbitrary waits, or retry-only evidence.

**Given** SonarQube is unavailable locally
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, unit coverage, contract validation, E2E regression, traceability, and build pass independently
**And** no runtime or distributable artifact contains SonarQube configuration.

**Given** the complete S-011 implementation
**When** its story gate and traceability generation run
**Then** every owned identifier is mapped to passing evidence
**And** no criterion is marked provisional or deferred to a future story.


### Story 0.3: Architecture Boundaries and 100% Coverage Enforcement (S-002)

As an implementation team,
I want automated architecture-boundary and coverage enforcement,
So that later stories cannot introduce coupling, untested code, or false quality evidence.

**Acceptance Criteria:**

**Given** the approved module dependency graph
**When** source imports are linted
**Then** domain, use-case, protocol, infrastructure, UI, and application boundaries enforce AD-1 and ARCH-73 through ARCH-78
**And** a deliberate violation of every prohibited direction fails independently.

**Given** `src/domain/**`
**When** its dependency graph and public signatures are inspected
**Then** it contains no application, UI, infrastructure, React, Zustand, Chrome, DOM, Blob, or `window` dependency
**And** its complete test suite runs without a renderer or browser global.

**Given** `src/use-cases/**` and `src/protocol/**`
**When** their imports are inspected
**Then** use cases depend only on domain ports and protocol contracts
**And** protocol modules contain no application, UI, infrastructure, or runtime-adapter dependency.

**Given** infrastructure and application surfaces
**When** their imports are inspected
**Then** infrastructure implements domain ports without importing application/UI code
**And** Popup, HUD, Workspace, Viewer, Settings, and toolbar surfaces do not import sibling application surfaces.

**Given** the Viewer entry and its transitive dependency graph
**When** isolation verification runs
**Then** no Chrome-extension API reference is reachable
**And** a planted indirect `chrome.*` dependency fails the gate.

**Given** authoritative Capture Session data
**When** state ownership checks run
**Then** React, Zustand, timers, service-worker globals, and open views cannot persist or become the sole owner of that data
**And** a planted authoritative UI-store field fails the check.

**Given** shared implementation code
**When** path and abstraction rules run
**Then** no generic `utils` directory is accepted
**And** shared abstractions require a named domain/use-case owner and three concrete uses.

**Given** all executable production TypeScript/TSX
**When** the coverage orchestrator enumerates files
**Then** every production file appears exactly once in coverage input
**And** missing, duplicated, unrecognized, excluded, or zero-test production files fail with their exact paths.

**Given** the complete unit/component suite
**When** coverage is calculated
**Then** statements, branches, functions, and lines each equal 100% globally and per architecture path
**And** one well-covered module cannot conceal another module below 100%.

**Given** a developer attempts to weaken quality enforcement
**When** they add a coverage exclusion, lower a threshold, focus or skip a test, suppress a boundary rule, or rely on retry-only success
**Then** the appropriate deterministic gate fails
**And** no generated report can classify the story as complete.

**Given** S-002 adds no user-facing behavior
**When** E2E applicability is evaluated
**Then** it claims no UI/browser identifiers
**And** the complete existing E2E suite and build still pass as regression gates.

**Given** SonarQube is unavailable locally
**When** the complete local gate runs
**Then** Google TypeScript style, strict type-check, zero-warning boundary linting, unit coverage, traceability, E2E regression, and build succeed independently
**And** local success does not consume a SonarQube report.

**Given** the finished S-002 change
**When** all canonical story commands run from a clean working tree
**Then** every command succeeds with zero warnings and 100% required coverage
**And** every owned identifier—including AD-1, AD-14, AD-15, UX-06, ARCH-08, ARCH-20, ARCH-73 through ARCH-88, ARCH-99 through ARCH-101, and AC-NFR-20.1—has non-provisional evidence.


### Story 0.4: Browser, E2E, and Accessibility Verification Harness (S-004)

As an implementation and verification team,
I want a deterministic real-browser verification harness,
So that every later Chrome, Viewer, UX, accessibility, and lifecycle claim can be proven without manual timing or mock-only evidence.

**Acceptance Criteria:**

**Given** the approved browser project matrix
**When** Playwright configuration is inspected
**Then** it defines extension Chromium, Viewer Chromium, Viewer Firefox, Viewer WebKit, viewport, accessibility, and performance projects
**And** each project records its browser, viewport, theme, capability scope, and applicable identifier set.

**Given** a built unpacked extension
**When** the extension harness starts
**Then** it loads the emitted extension in an isolated persistent Chromium profile
**And** exposes deterministic access to the extension ID, Popup, service worker, extension pages, and content-script test surface.

**Given** media-dependent browser scenarios
**When** capture tests run
**Then** deterministic fake-device and source-selection flags provide repeatable media input
**And** no automated test requires a human to select a source.

**Given** a running Manifest V3 service worker
**When** lifecycle tests request suspension or restart
**Then** the helper triggers it through the debugging protocol and verifies termination
**And** it never substitutes an arbitrary wait for lifecycle control.

**Given** the local reference-page corpus
**When** browser scenarios execute
**Then** it can deterministically emit console levels, fetch/XHR outcomes, clicks, submissions, scrolling, navigation, large bodies, circular objects, seeded secrets, failures, hostile messages, and restrictive-CSP conditions
**And** it requires no real credential or third-party network access.

**Given** the finalized UX locator registries
**When** UI tests compile or execute
**Then** controls are located only by registered roles, exact accessible names, or explicitly approved test IDs
**And** CSS-structure selectors, tag chains, positional selectors, invented accessible names, and undeclared test IDs fail the gate.

**Given** an asynchronous UI or browser assertion
**When** the test waits for completion
**Then** it waits on observable application state or an assertion timeout
**And** arbitrary sleeps are rejected statically.

**Given** the finalized UX state matrix
**When** a rendered surface is registered
**Then** the harness can execute its required light, dark, forced-colors, reduced-motion, keyboard-only, 200% zoom, and applicable screen-reader axes
**And** a missing required matrix cell is reported as unverified rather than silently omitted.

**Given** an accessibility scenario
**When** axe and keyboard verification run
**Then** serious or critical violations fail the test and every control's reach, operation, and focus return can be asserted
**And** manual-only evidence uses a schema containing scope, environment, operator, date, expected result, observed result, and outcome.

**Given** isolated browser execution
**When** any scenario finishes or fails
**Then** its profile, sessions, temporary Archives, object URLs, downloads, and generated state are cleaned deterministically
**And** one scenario cannot pass because another scenario left state behind.

**Given** a test failure or retry
**When** CI artifacts are collected
**Then** the first retry retains trace, screenshot, video, console, network, and relevant extension logs
**And** a test that passes only on retry remains a defect and cannot complete the story.

**Given** executable harness and helper TypeScript introduced by S-004
**When** its complete unit suite runs
**Then** statements, branches, functions, and lines each reach 100%
**And** success, configuration error, unavailable browser, cleanup failure, timeout, suspension failure, and artifact-retention branches are covered.

**Given** the bootstrap extension and Viewer entries
**When** the complete E2E smoke suite runs
**Then** it loads both applications, exercises the worker-suspension helper, runs a locator-registry assertion, and completes an accessibility scan
**And** it does not claim product criteria whose feature behavior does not yet exist.

**Given** SonarQube is unavailable locally
**When** format, lint, type-check, unit coverage, browser smoke, E2E, accessibility smoke, and build run
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, unit coverage, browser smoke, E2E, accessibility smoke, and build make the full local S-004 result independently green
**And** no test or product runtime requires a SonarQube endpoint.

**Given** S-004 creates evidence before S-005 creates the traceability parser
**When** the story completes under the architecture's narrow bootstrap exemption
**Then** all results are retained in machine-readable reporter output for deterministic S-005 ingestion
**And** its explicit verification scope includes ARCH-93, ARCH-94, ARCH-102..ARCH-107, ARCH-109, and ARCH-110
**And** no requirement is classified as provisionally covered merely because its feature target is absent.


### Story 0.5: Premium Visual Foundation and Design Tokens (S-003)

As a Tracet user,
I want every product surface to share an exact accessible visual foundation,
So that the product feels coherent, trustworthy, and premium under diagnostic pressure.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-001, S-004
**When** S-003 begins
**Then** its primary implementation and verification scope includes UX-08..UX-16, UX-30..UX-36, UX-103..UX-105, UX-108, UX-113, UX-155..UX-157, UX-172, AD-18, ARCH-139, ARCH-173
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the DESIGN spine is transformed into typed tokens, bundled fonts, exact themes, forced-colors mappings, reduced-motion rules, and drift checks
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** missing tokens, semantic color misuse, remote assets, failed fallback fonts, contrast failures, or decorative visual drift fail deterministically
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-003
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-003 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 0.6: Approved UI Primitives and Operational States (S-013)

As a Tracet user,
I want one source-owned accessible component system for every surface,
So that controls and failure states behave consistently without design-system drift.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-003
**When** S-013 begins
**Then** its primary implementation and verification scope includes UX-01..UX-05, UX-10, UX-57..UX-63, UX-104..UX-113, UX-132..UX-135, UX-150..UX-154, AD-13, AD-18
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the approved shadcn/Radix primitive inventory, Lucide catalog, capability-safe composites, and OperationalState variants are implemented with registered semantics
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** a second component system, duplicate composite, decorative Card use, missing state, inaccessible icon, or divergent action pattern fails
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-013
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-013 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 0.7: Complete Traceability Tooling (S-005)

As a implementation and release team,
I want a generated identifier-to-evidence registry across every suite,
So that no requirement can disappear or be declared complete by omission.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-002, S-004, S-011
**When** S-005 begins
**Then** its primary implementation and verification scope includes ARCH-95..ARCH-98, ARCH-122, ARCH-132..ARCH-134, AD-15, NFR-34
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** verify:trace enumerates all approved IDs, parses every reporter, assigns one story owner, and publishes Covered, Manually verified, or Unverified results
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** unknown IDs, missing evidence, duplicate owners, unrecorded manual checks, provisional/deferred release states, or absent suites fail
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-005
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-005 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 0.8: Security, Supply-Chain, and Independent Local Quality Gates (S-006)

As an implementation and security team,
I want deterministic local security and dependency gates,
So that unsafe dependencies, secrets, egress, licensing, or missing quality evidence cannot enter the product.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-001, S-002, S-005
**When** S-006 begins
**Then** its primary implementation and verification scope includes ARCH-111..ARCH-119, ARCH-121..ARCH-123, AD-15, AD-19, AD-20, NFR-38
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** dependency, license, permission, egress, secret, Viewer-isolation, CSP, package, and bundle-budget checks run locally and fail on planted violations
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** missing targets, incomplete coverage inputs, unknown licenses, moderate-or-higher advisories without owned expiry, or unavailable SonarQube cannot weaken local proof
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-006
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-006 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 0.9: Chrome Capability Audit and Recording-Limits Benchmark (S-007)

As a tester and release owner,
I want evidence-based Chrome capability, permission, and recording-limit decisions,
So that capture starts only on a proven supported platform with realistic safety limits.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-004, S-006, S-011
**When** S-007 begins
**Then** its primary implementation and verification scope includes OQ-2, OQ-6, OQ-7, AC-NFR-19.1, AC-NFR-26.1, ARCH-125, ARCH-136, ARCH-144..ARCH-149, AD-7, AD-12
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** a real MV3 spike proves the selected source/recorder path, minimum Chrome floor, permission split, and 60-minute/2-GiB profile with 80/90-percent warnings
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** unsupported APIs, broader permissions, unbounded memory, missing reference profiles, or inconclusive measurements block the decision
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-007
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-007 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 0.10: Synthetic Verification Corpora and Golden Inputs (S-008)

As a verification team,
I want versioned synthetic corpora for privacy, lifecycle, performance, compatibility, and hostile input,
So that all critical behavior is tested without real user data or third-party systems.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-004, S-006, S-007
**When** S-008 begins
**Then** its primary implementation and verification scope includes ARCH-108, ARCH-116, ARCH-120, AC-NFR-9.1, AC-NFR-11.1, SM-1..SM-5 inputs
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** synthetic v1.0/v1.1 Archives, hostile ZIPs, secrets, events, media, lifecycle cases, 10,000-event inputs, and accessibility fixtures have recorded provenance
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** real user data, production secrets, unverifiable provenance, mutable goldens, or incomplete corpus manifests fail
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-008
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-008 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 0.11: Manifest V3 and Signed Permission Baseline (S-009)

As a tester and Chrome Web Store reviewer,
I want a least-privilege reviewable extension package contract,
So that installation requests only justified access and every denial remains usable.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-006, S-007, S-008
**When** S-009 begins
**Then** its primary implementation and verification scope includes AC-30.4..AC-30.16, AC-NFR-22.1, AC-NFR-23.1, AC-NFR-25.1, AC-NFR-26.1, UX-158, UX-167..UX-170, UX-380, ARCH-136..ARCH-149, AD-12
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the production Manifest V3, CSP, icons, web-accessible resources, permission matrix, minimum version, and package inventory match approved evidence
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** eval, remote code/assets, broad hosts, unused or undocumented permissions, missing icons, obfuscation, or dev files fail packaging
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-009
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-009 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 0.12: Versioning, Reproducible Packaging, and Release Policy (S-010)

As a release owner,
I want one deterministic version and packaging policy,
So that extension and Viewer artifacts can be reproduced, compared, retained, and rolled back honestly.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-006, S-009
**When** S-010 begins
**Then** its primary implementation and verification scope includes ARCH-162, ARCH-170..ARCH-172, AD-11, AD-16, NFR-39
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** semantic versioning, four independent schema/version values, source-date inputs, clean-build comparison, artifact retention, and release-checklist generation are executable
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** non-identical unsigned builds, missing provenance, unsigned comparison bypass, or absent rollback artifacts fail
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-010
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-010 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 0.13: Signed Compatibility and Provenance Contract (S-012)

As a release owner and Report recipient,
I want one signed compatibility manifest schema shared by recorder and Viewer,
So that published artifacts cannot claim incompatible versions or unverifiable provenance.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-010
**When** S-012 begins
**Then** its primary implementation and verification scope includes AD-21, NFR-39, NFR-40 contract inputs, RA-2 provenance inputs
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the compatibility manifest schema records versions, supported ranges, artifact/SBOM/license hashes, build inputs, signature metadata, and verification results
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** missing ranges, mismatched counterparts, unpinned keys, invalid signatures, or partial publication state fail closed
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-012
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-012 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

## Epic 1: Tester Authorizes and Safely Starts Capture

The tester understands readiness and permissions, chooses evidence, gives informed consent, selects a source, and starts exactly one authorized session.

### Story 1.1: Capture Preferences and Safe Defaults (S-108)

As a tester,
I want persistent capture preferences with privacy-safe defaults,
So that each Ready view reflects one approved source of configuration truth.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites Foundation complete
**When** S-108 begins
**Then** its primary implementation and verification scope includes AC-2.2, AC-10.1, ARCH-167, UX-172, UX-198..UX-200, AD-3, AD-9
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** fresh profiles default bodies, typed values, and audio off while approved non-evidence preferences persist in chrome.storage.local
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** invalid preferences, unknown policy versions, oversized settings, or evidence-shaped values are rejected without losing prior settings
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-108
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-108 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 1.2: Consent Policy and Durable Evidence (S-111)

As a tester and privacy owner,
I want versioned affirmative-consent evidence per selected data class,
So that collection can be authorized and invalidated deterministically.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-108
**When** S-111 begins
**Then** its primary implementation and verification scope includes AC-31.4, AC-31.6, AC-31.14, AC-31.17, AC-31.22, ARCH-39, AD-9, AD-17
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** a consent use case validates current policy, selected classes, product version, timestamp, and durable consent before session creation
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** missing policy, persistence failure, pre-install consent, stale consent, or affected policy changes fail closed with typed outcomes
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-111
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-111 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 1.3: Popup Ready, Readiness, and Capture Options (S-201)

As a tester,
I want a truthful Ready surface with target, storage, permissions, title, streams, and blockers,
So that I know exactly what can be captured and how to fix one blocking issue.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-108, S-111, S-013
**When** S-201 begins
**Then** its primary implementation and verification scope includes AC-1.1..AC-1.9, AC-2.1..AC-2.6, AC-3.1, AC-3.2, AC-3.4, UX-17..UX-20, UX-37, UX-38, UX-64..UX-67, UX-119..UX-121, UX-132 popup rows, UX-175, ARCH-09..ARCH-11
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** Ready, checking, permission-required, unsupported, and invalid-title states use registered names, exact ordering, stable geometry, and one corrective action
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** stale probes, restricted pages, failed storage checks, invalid titles, disabled dependencies, or unavailable policy remain truthful and actionable
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-201
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-201 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 1.4: Full-Popup Disclosure, Consent, and Re-consent (S-112)

As a tester,
I want a complete data-collection disclosure and affirmative-consent flow,
So that I can agree, decline, retry, or re-consent before any evidence is collected.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-201
**When** S-112 begins
**Then** its primary implementation and verification scope includes AC-31.1..AC-31.3, AC-31.5, AC-31.8..AC-31.10, AC-31.12, AC-31.13, AC-31.16, AC-31.18, AC-31.21, AC-31.25, AC-31.27..AC-31.30, UX-176..UX-200, UX-275, UX-280, UX-284, UX-289, UX-290, UX-297..UX-305, UX-328..UX-335
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** Consent lists every selected class, purpose, default, local storage, sensitivity, and explicit-export statement before Agree and choose source
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** Back, persistence failure, unavailable policy, source cancellation, stale policy, or declined consent creates no active session and collects no evidence
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-112
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-112 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 1.5: Single Active Session, Toolbar Projection, and Permission Handling (S-202)

As a tester,
I want one confirmed active-session path and transparent optional permissions,
So that duplicate starts and permission failures cannot create conflicting recording truth.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-112
**When** S-202 begins
**Then** its primary implementation and verification scope includes AC-5.1..AC-5.3, AC-30.1..AC-30.3, UX-39, UX-40, UX-68, UX-160..UX-162, UX-201..UX-206, UX-295, UX-306, UX-320..UX-322, UX-366, UX-380, ARCH-12..ARCH-14, ARCH-147..ARCH-153
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the coordinator derives state durably, exposes one active-session projection, registers listeners synchronously, and requests optional access at point of use
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** duplicate starts, denied/revoked permissions, worker restart, restricted origin, or failed commands affect only the named capability and never invent state
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-202
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-202 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 1.6: User-Activated Source Selection and Session Activation (S-113)

As a tester,
I want a trusted source-selection handoff after durable consent,
So that capture starts only from my explicit action and cancellation leaves no session.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-202
**When** S-113 begins
**Then** its primary implementation and verification scope includes AC-4.1..AC-4.5, AC-31.3, AC-31.12, UX-184..UX-197, UX-284, UX-334, UX-335, ARCH-154..ARCH-156, AD-7
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** Agree and choose source preserves trusted activation, opens the supported picker, and activates the durable session only after consent and source success
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** picker cancellation, denial, discarded source, consent-write failure, duplicate offscreen creation, or terminated offscreen context returns a typed safe state
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-113
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-113 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

## Epic 2: Tester Controls and Recovers a Durable Recording

The tester controls a repository-owned session, understands health and limits, stops safely, and recovers interruptions without hidden evidence loss.

### Story 2.1: Transactional Session State Machine (S-101)

As a tester,
I want one durable and idempotent recording lifecycle,
So that every command has a legal confirmed outcome despite duplication or concurrency.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-113
**When** S-101 begins
**Then** its primary implementation and verification scope includes AC-5.4, AC-5.5, AC-8.2, AC-8.5, AC-9.2, AC-NFR-6.1, ARCH-21..ARCH-26, AD-4
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the exhaustive state machine applies compare-and-swap revisions and idempotency keys to every valid transition
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** invalid, stale, duplicate, concurrent, or out-of-order transitions return typed results with no partial side effects
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-101
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-101 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 2.2: Validated Runtime Protocol and Typed Results (S-102)

As a tester,
I want every runtime context to exchange only versioned validated commands and events,
So that malformed or hostile messages cannot cause browser or storage effects.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-101
**When** S-102 begins
**Then** its primary implementation and verification scope includes AC-NFR-18.1, AC-NFR-37.1, AC-NFR-37.2, ARCH-04, ARCH-27..ARCH-30, ARCH-126, AD-2
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** one protocol contract owns envelopes, payload discriminants, validators, generated types, and stable typed results
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** unknown version/type, wrong source/destination, invalid sender/session, malformed payload, duplicate, or out-of-order input fails before side effects
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-102
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-102 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 2.3: IndexedDB Schema, Transactions, and Migration Base (S-103)

As a tester,
I want durable session records that survive runtime disappearance,
So that my recording truth can be reconstructed without process memory.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-102
**When** S-103 begins
**Then** its primary implementation and verification scope includes ARCH-02, ARCH-03, ARCH-39..ARCH-43, ARCH-162, AD-3, AD-11
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the canonical schema owns only stores and transaction groups needed by current lifecycle, health, consent, watermarks, and tombstones
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** transaction abort, quota error, migration failure, newer-schema downgrade, or partial write preserves prior consistent data and reports recovery
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-103
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-103 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 2.4: Canonical Session and Health Projections (S-106)

As a tester,
I want consistent current-session, list, review, and health projections,
So that Popup, HUD, toolbar, and workspace show the same durable truth.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-103
**When** S-106 begins
**Then** its primary implementation and verification scope includes AC-1.8, ARCH-01, ARCH-09..ARCH-14, ARCH-20, AD-3, AD-13
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** runtime-validated discriminated unions project durable state without exposing storage shapes or runtime objects
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** missing/corrupt records, stale revisions, partial health, or absent optional streams produce explicit typed projections rather than optimistic defaults
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-106
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-106 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 2.5: Stable Error and Local Diagnostic Model (S-107)

As a tester and support operator,
I want stable actionable errors without captured evidence in logs,
So that failures can be explained and retried without privacy leakage.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-106
**When** S-107 begins
**Then** its primary implementation and verification scope includes ARCH-83, ARCH-89..ARCH-92, NFR-33 foundation, AD-16
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** each current operation maps to a stable code, retryability, sanitized details, and exact user-message inputs
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** unknown causes, captured content, raw URLs, credentials, swallowed exceptions, or message-string parsing fail validation
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-107
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-107 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 2.6: Hostile-Page Runtime and Isolated HUD Host (S-211)

As a tester,
I want one safely injected and isolated page runtime,
So that recording controls remain usable without being changed by the captured page.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-202, S-102
**When** S-211 begins
**Then** its primary implementation and verification scope includes ARCH-15, ARCH-17, ARCH-18, ARCH-157..ARCH-161, UX-163..UX-166, UX-169, UX-323, AD-8
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** point-of-use injection creates exactly one closed-Shadow-DOM host and nonce-authenticated bridge across navigation, reload, SPA, and bfcache
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** restricted origins, hostile CSS/CSP, duplicate injection, forged messages, focus interference, or cross-origin navigation fail or degrade safely
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-211
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-211 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 2.7: HUD Controls and Confirmed Command States (S-204)

As a tester,
I want stable recording controls with confirmed outcomes,
So that I can pause, resume, mark, stop, move, hide, and inspect health without layout churn.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-211, S-106
**When** S-204 begins
**Then** its primary implementation and verification scope includes AC-6.1..AC-6.7, UX-21..UX-26, UX-41..UX-43, UX-70..UX-75, UX-122..UX-124, UX-138, UX-144, UX-309, ARCH-16..ARCH-18
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the registered HUD renders from confirmed projections with fixed timer/Stop geometry, keyboard move, isolated styles, and exact announcements
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** failed commands, host interference, hidden HUD, 200-percent zoom, forced colors, reduced motion, or degraded health remain actionable without false pending state
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-204
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-204 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 2.8: Pause and Resume Semantics (S-205)

As a tester,
I want one consistent active-time pause model,
So that paused time and evidence boundaries remain trustworthy.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-204
**When** S-205 begins
**Then** its primary implementation and verification scope includes AC-8.1, AC-8.3, AC-8.6, UX-71, UX-123, UX-139, UX-140, ARCH-21..ARCH-26
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** Pause and Resume persist ordered boundaries, freeze active time, halt current enabled producers, and continue the same session
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** duplicate commands, delayed acknowledgement, worker restart, or media failure cannot create overlapping active/paused intervals
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-205
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-205 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 2.9: Markers During Capture (S-206)

As a tester,
I want a durable Marker at the current session offset,
So that I can identify the failure moment while recording or paused.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-205
**When** S-206 begins
**Then** its primary implementation and verification scope includes AC-6.3, AC-14.6, UX-72, UX-91, UX-141, ARCH-03, ARCH-37
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** Add marker and the M shortcut create one ordered durable Marker with optional note and stable acknowledgement
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** duplicates, invalid notes, paused state, retry, or failed persistence cannot create false marker counts or success announcements
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-206
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-206 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 2.10: Idempotent Stop and Honest Finalization (S-207)

As a tester,
I want a durable Stop/finalize path with recovery,
So that my session is never declared saved before current producers finish or record gaps.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-206
**When** S-207 begins
**Then** its primary implementation and verification scope includes AC-9.1, AC-9.2, AC-9.5, AC-9.6, UX-74..UX-76, UX-144, UX-145, ARCH-40, ARCH-41, AD-4
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** Stop persists intent before notification, exposes progress, executes once, and routes completed or recoverable results to the Review entry
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** repeated Stop, interrupted finalization, unavailable producer, failed drain, or navigation preserves data and exposes one retry path without false success
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-207
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-207 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 2.11: Durable Recovery and Partial-Session Decisions (S-209)

As a tester,
I want recovery choices after Popup closure, worker suspension, or interrupted finalization,
So that usable evidence survives and incomplete evidence is labeled honestly.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-207
**When** S-209 begins
**Then** its primary implementation and verification scope includes AC-16.1..AC-16.4, AC-18.1..AC-18.5, AC-NFR-5.1, AC-NFR-7.1, UX-69, UX-75, ARCH-124, ARCH-127
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** startup reconciliation reconstructs active/recoverable sessions and offers Recover, Review partial, or named Delete actions
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** corruption, missing producer, failed recovery, stale memory, or incomplete finalization cannot transition to ready without required evidence
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-209
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-209 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 2.12: Measured Duration and Storage Limits (S-210)

As a tester,
I want warnings and safe auto-stop at approved limits,
So that long capture cannot exhaust resources silently.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-207, S-007
**When** S-210 begins
**Then** its primary implementation and verification scope includes AC-10.1..AC-10.4, UX-146, OQ-2, ARCH-46, ARCH-125
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** 60-minute and 2-GiB limits use benchmarked defaults, warn once at 80 and 90 percent, and stop through normal finalization at the first hard limit
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** configuration error, competing limits, restart, or stop failure records the exact reason and retains recoverable evidence
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-210
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-210 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 2.13: Storage Pressure and Honest Write Failure (S-308)

As a tester,
I want early storage-pressure detection and isolated degradation,
So that quota problems do not silently delete sessions or stop healthy streams.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-103, S-210
**When** S-308 begins
**Then** its primary implementation and verification scope includes AC-19.1..AC-19.5, UX-87, UX-149, UX-224, ARCH-05, ARCH-35
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** headroom is evaluated before capture, every 15 seconds, and before media writes with the approved conservative warning threshold
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** quota failure, failed warning projection, or partial write records the exact gap, preserves healthy streams, and never auto-deletes without opt-in
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-308
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-308 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

## Epic 3: Tester Captures Synchronized, Privacy-Filtered Evidence

Every enabled evidence stream is synchronized, policy-filtered before persistence, acknowledged durably, and honest about gaps or unavailable coverage.

### Story 3.1: Capture-Time Privacy Policy Engine (S-309)

As a tester and privacy owner,
I want one policy-first classification and exclusion engine,
So that forbidden evidence cannot reach persistence while optional evidence remains explicit.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-011, S-108
**When** S-309 begins
**Then** its primary implementation and verification scope includes AC-NFR-9.1, AC-NFR-10.1, AC-NFR-36.1, AC-NFR-36.2, ARCH-06, ARCH-53..ARCH-57, AD-9
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** every captured field is authorized, transformed, classified, bounded, or excluded before emission and persistence
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** credentials, cookies, password/file values, raw origins, typed values without opt-in, or unknown classes fail closed and leave auditable policy reasons
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-309
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-309 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 3.2: Acknowledged Evidence Delivery and Durable Gaps (S-104)

As a tester,
I want sequenced retryable evidence delivery,
So that acknowledged events are never lost or duplicated and overflow is visible.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-102, S-103, S-309
**When** S-104 begins
**Then** its primary implementation and verification scope includes AC-17.1..AC-17.6, ARCH-03, ARCH-31..ARCH-35, AD-5
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** producer sequences, contiguous acknowledgements, transactionally stored batches, retry queues, idempotent replay, and explicit range gaps are implemented
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** conflicting duplicate identity, out-of-order batch, overflow, restart, partial transaction, or lost acknowledgement cannot create silent loss
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-104
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-104 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 3.3: Calibrated Session Clock and Deterministic Ordering (S-105)

As a tester and Report recipient,
I want one session-relative clock across media and events,
So that cross-panel seeking and sequence reconstruction remain stable.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-104
**When** S-105 begins
**Then** its primary implementation and verification scope includes AC-11.1..AC-11.3, ARCH-36..ARCH-38, AD-6
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** producers record calibration, epoch time, monotonic offset, sequence, drift samples, and deterministic equal-offset order
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** clock drift, restart, equal timestamps, invalid calibration, or late events never rewrites source timestamps or destabilizes ordering
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-105
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-105 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 3.4: Validated Main-World Bridge and Adapter Contract (S-301)

As a tester,
I want reversible page adapters behind a hostile-input bridge,
So that page behavior is preserved and only policy-approved JSON evidence crosses contexts.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-211, S-104, S-309
**When** S-301 begins
**Then** its primary implementation and verification scope includes ARCH-15, ARCH-47..ARCH-52, ARCH-159, AD-2, AD-8
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** adapters snapshot/restore native APIs, preserve call semantics, exclude Tracet activity, validate nonce/origin/source/payload, and emit explicit unavailable/truncated states
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** forged, replayed, malformed, oversized, self-generated, or post-stop payloads fail before privileged effects or persistence
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-301
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-301 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 3.5: Bounded Media Recorder and Durable Chunks (S-203)

As a tester,
I want video and optional audio persisted incrementally,
So that media survives long sessions without full-session memory or messaging.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-113, S-105, S-309
**When** S-203 begins
**Then** its primary implementation and verification scope includes AC-15.1..AC-15.6, AC-NFR-4.1, ARCH-44..ARCH-46, ARCH-154..ARCH-156, AD-7
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the selected recorder context owns MediaRecorder, writes short checksummed chunks, uses calibrated offsets, and finalizes bounded metadata
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** stream end, backpressure, missing audio, offscreen termination, failed chunk write, or external stop creates typed health/gap evidence without whole-blob transport
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-203
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-203 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 3.6: Console Evidence Adapter (S-302)

As a tester,
I want safely serialized console evidence with preserved page behavior,
So that developers receive useful errors without breaking or over-collecting the page.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-301
**When** S-302 begins
**Then** its primary implementation and verification scope includes AC-12.1..AC-12.6, ARCH-47..ARCH-52
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** supported console methods capture level, bounded arguments, source availability, and session offset while preserving identity, return, and native output
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** cycles, BigInt, DOM nodes, functions, symbols, throwing getters, oversized values, or Tracet diagnostics serialize safely or are excluded explicitly
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-302
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-302 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 3.7: Privacy-Safe Actions and Navigation Evidence (S-303)

As a tester,
I want bounded clicks, submissions, scroll milestones, navigation, and targets,
So that the Report explains user flow without recording passwords or unrestricted text.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-301
**When** S-303 begins
**Then** its primary implementation and verification scope includes AC-14.1..AC-14.5, AC-14.7, ARCH-51, ARCH-53
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** interactive actions use stable privacy-safe descriptors, bounded scroll policy, value-free submit defaults, and ordered navigation boundaries
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** password/file inputs, hidden/full DOM text, uncontrolled free text, excessive scrolling, or cross-origin loss are excluded or explicitly gapped
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-303
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-303 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 3.8: Fetch Metadata and Honest Coverage Limits (S-304)

As a tester and developer,
I want sanitized fetch timing, outcomes, and coverage disclosures,
So that failed requests can be investigated without claiming complete interception.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-301
**When** S-304 begins
**Then** its primary implementation and verification scope includes AC-13.1, AC-13.3..AC-13.5, AC-13.8, AC-13.9, AC-NFR-2.1, UX-267, UX-374..UX-377
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** fetch metadata captures sanitized method/URL/timing/outcome while preserving native errors, aborts, streaming, identity, and promise timing
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** sensitive parameters, forbidden headers, unavailable responses, WebSockets, service-worker requests, cache, and cross-origin limitations remain excluded and disclosed
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-304
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-304 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 3.9: XHR Metadata with Native Semantics (S-305)

As a tester and developer,
I want sanitized XHR timing and outcomes on the shared evidence model,
So that XHR failures align with media and console evidence without altering the page.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-304
**When** S-305 begins
**Then** its primary implementation and verification scope includes AC-13.2, AC-13.8, ARCH-47..ARCH-52
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** XHR open/send/listener behavior, ready-state ordering, abort/error timing, method, sanitized URL, status, and offsets are preserved and captured
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** sync/async XHR, reuse, abort, timeout, response restrictions, or handler exceptions cannot change native behavior or leak excluded data
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-305
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-305 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 3.10: Explicitly Opt-In Bounded Network Bodies (S-306)

As a tester,
I want policy-bounded same-origin textual body evidence,
So that useful payload context is available only when I knowingly enable it.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-305
**When** S-306 begins
**Then** its primary implementation and verification scope includes AC-13.6, AC-13.7, AC-NFR-10.1, UX-265, UX-266, OQ-3, ARCH-56
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** enabled bodies accept only approved same-origin textual types within 256-KiB per-body and 10-MiB per-session limits with explicit classification
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** multipart, binary, media, compressed, cross-origin, credential, authentication-endpoint, oversized, malformed, or disabled bodies are excluded before persistence
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-306
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-306 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 3.11: Capture Health, Pause Integrity, and End-to-End Gaps (S-307)

As a tester,
I want per-stream health and honest finalization across real producers,
So that one stream can fail without corrupting healthy evidence or completion claims.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-203, S-302..S-306
**When** S-307 begins
**Then** its primary implementation and verification scope includes AC-7.1..AC-7.7, AC-8.4, AC-9.3, AC-9.4, AC-NFR-8.1, UX-73, UX-78, UX-142, UX-143, ARCH-05, AD-5
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** fault injection proves health transitions, five-second persistence, independent streams, paused-interval exclusion, producer drain, and durable range gaps
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** mid-batch Stop, overflow, permission loss, reload, adapter failure, or failed drain results in accurate partial/degraded states and preserved healthy evidence
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-307
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-307 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

## Epic 4: Tester Reviews, Protects, and Manages Local Evidence

The tester investigates synchronized evidence, applies reversible protection, confirms the export projection, and manages local storage, retention, settings, and diagnostics honestly.

### Story 4.1: Session Library and Durable Deletion (S-401)

As a tester,
I want a truthful searchable local session library,
So that I can find, rename, recover, open, and delete evidence without hidden loss.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-106, S-013, S-308
**When** S-401 begins
**Then** its primary implementation and verification scope includes AC-3.3, AC-10.5, AC-28.2..AC-28.8, UX-44..UX-47, UX-85..UX-88, UX-354, ARCH-42
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** Library loading, empty, populated, pressure, corrupt, and tombstone states show registered columns and actions while deletion completes transactionally or remains resumable
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** corrupt records, failed deletion, stale filters, rename conflict, active/recoverable state, or interrupted tombstone remains visible with one next action
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-401
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-401 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 4.2: Synchronized Review Workspace (S-402)

As a tester,
I want media, timeline, Evidence grid, and Inspector on one clock,
So that I can understand what happened around the selected failure.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-401, S-105, S-203, S-013
**When** S-402 begins
**Then** its primary implementation and verification scope includes AC-3.5, AC-20.1..AC-20.8, AC-11.5, AC-NFR-3.1, UX-27..UX-29, UX-48..UX-55, UX-76..UX-79, UX-114..UX-118, UX-125..UX-128, UX-307..UX-319, UX-357, UX-361..UX-365
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** browser-neutral Review capabilities render persistent playback, fixed timeline geometry, virtualized Evidence, missing-media treatment, and structured details at all supported widths
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** 10,000 events, empty/missing media, selection changes, filtering, zoom, contained table scroll, or no Chrome API preserve focus, geometry, and responsiveness
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-402
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-402 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 4.3: Keyboard-Complete Investigation Tools (S-403)

As a tester and developer,
I want filtering, search, selection, playback speed, seeking, and protected copy,
So that I can investigate efficiently with keyboard, pointer, or assistive technology.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-402
**When** S-403 begins
**Then** its primary implementation and verification scope includes AC-27.1..AC-27.8, UX-89..UX-102, UX-310..UX-317
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** stream/severity/status/text filters, playback speed, shortcuts, active-descendant grid navigation, follow-selection, empty results, and sanitized copy use registered controls
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** filter removal, virtualization, dialog close, live updates, empty results, page navigation keys, or shortcut conflicts preserve logical focus and playback position
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-403
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-403 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 4.4: Capture Health and Gap Visualization (S-404)

As a tester,
I want exact stream gaps and causes in Review,
So that I can distinguish preserved evidence from missing intervals.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-402, S-307
**When** S-404 begins
**Then** its primary implementation and verification scope includes AC-7.2 Review scope, UX-52, UX-55, UX-78, ARCH-05
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** health summary, timeline intervals, per-stream causes, preserved evidence, and partial state use the canonical durable health projection
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** overlapping gaps, unknown cause, unavailable stream, missing video, filtered events, or recovered stream never produces an all-clear claim
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-404
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-404 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 4.5: Sensitive-Data Detection and Warning Model (S-405)

As a tester,
I want bounded privacy warnings without false safety claims,
So that I can locate likely sensitive content before export.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-402, S-309
**When** S-405 begins
**Then** its primary implementation and verification scope includes AC-21.2, ARCH-58, NFR-9, NFR-33
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** versioned detectors produce classified warnings and suggestions against the current protected projection with source and field class
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** false positives, unknown values, detector failure, excluded raw values, or unresolved warnings never mutate evidence or claim complete safety
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-405
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-405 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 4.6: Reversible Redaction and Protected Projection (S-406)

As a tester,
I want exclude, redact, replace, undo, reset, reveal, and protected copy operations,
So that the Report can be protected without mutating the captured source.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-405
**When** S-406 begins
**Then** its primary implementation and verification scope includes AC-22.1..AC-22.8, ARCH-59..ARCH-61, UX-80
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** review changes are durable reversible records and Preview, Inspector Copy, and later Export consume the same protected projection
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** invalid target, control characters, oversized replacement, deleted source, failed persistence, reveal policy, undo, or reset preserves raw evidence and reports one outcome
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-406
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-406 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 4.7: Privacy Review and Export Readiness (S-407)

As a tester,
I want an exact included-stream, warning, redaction, gap, and plaintext-risk summary,
So that no Report can be approved without a deliberate informed review.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-406, S-404
**When** S-407 begins
**Then** its primary implementation and verification scope includes AC-21.1, AC-21.3, AC-21.4, AC-21.6, UX-55, UX-58, UX-264, UX-283
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the registered Export review lists the protected projection, unresolved warnings, acknowledgements, gaps, included streams, and plaintext destination risk before confirmation
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** unresolved warning, changed projection, missing acknowledgement, new gap, failed save, or applicable warning blocks or invalidates confirmation without false success
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-407
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-407 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 4.8: Settings Shell, Preferences, and Notice History (S-408)

As a tester,
I want one accessible Settings workspace for capture, privacy, limits, theme, support, versions, and notices,
So that configuration remains understandable and reachable outside the Popup.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-401, S-108, S-013
**When** S-408 begins
**Then** its primary implementation and verification scope includes UX-56, UX-172, UX-236, UX-237, UX-243, UX-250, UX-294, UX-348, UX-359, ARCH-173
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** Settings loading, ready, invalid, save-failed, permission, disclosure, version, support, theme, and notice-history states use registered semantics
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** failed saves preserve input, invalid values identify correction, asynchronous errors preserve focus, and no setting writes evidence or requires network access
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-408
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-408 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 4.9: Retention Selection and Resumable Deletion Policy (S-411)

As a tester,
I want explicit policy-driven retention with protected session classes,
So that automatic cleanup cannot silently remove active, processing, or recoverable evidence.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-401, S-103
**When** S-411 begins
**Then** its primary implementation and verification scope includes AC-32.2, AC-32.4, AC-32.6, AC-32.10..AC-32.12, AC-32.14, AC-32.15, AD-4, AD-17
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the policy computes exact candidates from age/count rules, defaults off, excludes protected states, and uses the same durable tombstone workflow as manual deletion
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** invalid rule, changed candidate, failed transaction, restart, protected session, or tombstone retry preserves evidence and records a typed recoverable result
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-411
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-411 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 4.10: Retention, Storage, and Cleanup Experience (S-412)

As a tester,
I want previewable opt-in retention and transparent cleanup progress,
So that I control local storage without hidden automatic deletion.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-411, S-408
**When** S-412 begins
**Then** its primary implementation and verification scope includes AC-32.1, AC-32.3, AC-32.5, AC-32.7..AC-32.9, AC-32.13, UX-207..UX-224, UX-276, UX-277, UX-291, UX-292, UX-324, UX-325, UX-336..UX-339, UX-349, UX-350, UX-354, UX-367, UX-368
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** Settings shows use, budget, largest sessions, exact rule/candidate preview, opt-in, progress, completion, tombstones, focus destination, and one retry path
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** invalid inputs, cleanup failure, disable action, changed candidates, partial deletion, or resumable state remains visible and never announces deletion early
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-412
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-412 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 4.11: Bounded Privacy-Safe Diagnostics Domain (S-413)

As a tester and support operator,
I want local operational diagnostics separate from captured evidence,
So that support can diagnose failures without exporting a Report or leaking user content.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-107, S-103
**When** S-413 begins
**Then** its primary implementation and verification scope includes AC-33.1, AC-33.3, AC-33.5..AC-33.9, AC-33.11, AC-33.16..AC-33.20, AD-17, ARCH-84, ARCH-90..ARCH-92
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** a distinct store retains only the approved bounded schema for seven days and 10 MiB, evicts oldest records, exports locally in a non-tracet format, and clears durably
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** captured content, entered text, origin/URL, permission token, stable identity, network delivery, invalid code, failed clear, or cap breach is excluded or reported
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-413
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-413 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 4.12: Diagnostics, Version, and Support Experience (S-414)

As a tester,
I want review, prepare, download, retry, and clear diagnostics with exact disclosure,
So that I can inspect precisely what support data will leave my device.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-413, S-408
**When** S-414 begins
**Then** its primary implementation and verification scope includes AC-33.2, AC-33.4, AC-33.10, AC-33.12..AC-33.15, UX-225..UX-238, UX-278, UX-279, UX-293, UX-326, UX-327, UX-340, UX-341, UX-351..UX-356, UX-360
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the registered dialog lists exact contents/exclusions/expiry/cap, exposes progress and local download, shows versions/support, and clears only after confirmation
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** prepare/clear failure, remaining records, network denial, missing support config, focus return, or retry state remains truthful and actionable
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-414
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-414 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

## Epic 5: Developer Opens and Investigates a Portable Report

The tester exports a deterministic protected Archive and the developer validates and investigates it locally in a browser-neutral Viewer.

### Story 5.1: Deterministic Protected Archive Export (S-501)

As a tester,
I want one self-describing tracet Report from the confirmed protected projection,
So that the exact reviewed evidence can be downloaded, retried, and reopened.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-407, S-401
**When** S-501 begins
**Then** its primary implementation and verification scope includes AC-21.5, AC-23.1..AC-23.7, AC-24.1..AC-24.6, AC-28.1, AC-28.4, ARCH-63..ARCH-67, ARCH-168, ARCH-169, UX-81, UX-82, UX-147, UX-148, UX-264, AD-10
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** a worker streams deterministic normalized entries, manifest, health/privacy summaries, sizes, versions, and checksums to temporary output offered only after finalization
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** cancel, writer failure, projection change, cleanup failure, object-URL leak, partial output, or direct writer bypass preserves the source and exposes retry without a Report
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-501
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-501 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 5.2: Archive Contract and Pre-Render Validation (S-502)

As a developer,
I want schema, structure, limits, version, and checksum validation before rendering,
So that invalid Reports are rejected specifically without entering the trusted domain.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-501, S-008
**When** S-502 begins
**Then** its primary implementation and verification scope includes AC-25.1..AC-25.8, AC-25.10, AC-25.12, ARCH-07, ARCH-30, ARCH-68..ARCH-70, ARCH-129
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the canonical generated schema validates type, central metadata, required entries, version, JSON, filenames, checksums, and staged progress before domain construction
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** unsupported version, missing/duplicate critical entry, invalid JSON, checksum mismatch, bad type, or malformed structure rejects with one specific cause and next action
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-502
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-502 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 5.3: Bounded Hostile Archive Parser (S-506)

As a developer and security reviewer,
I want fail-closed streaming validation of untrusted Archives,
So that malicious or oversized input cannot execute content or exhaust the Viewer.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-502, S-008
**When** S-506 begins
**Then** its primary implementation and verification scope includes AC-25.9, AC-25.11, AC-25.13..AC-25.32, AC-NFR-11.1, ARCH-68..ARCH-72, UX-342..UX-347, UX-378, UX-379
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** bounded central-directory/manifest reads enforce compressed/expanded/entry/path/ratio/allocation limits and reject links, devices, traversal, collisions, executable content, active markup, CSS, URLs, and privileged commands
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** declared/observed mismatch, streaming limit breach, normalization collision, decompression amplification, symlink/hard-link/device entry, or cleanup failure aborts before rendering and materialization
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-506
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-506 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 5.4: Browser-Neutral Read-Only Viewer (S-503)

As a developer,
I want local playback, filtering, selection, Inspector, and protected copy without installing Tracet,
So that I can investigate a Report without Chrome APIs or mutation controls.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-506, S-403
**When** S-503 begins
**Then** its primary implementation and verification scope includes AC-26.4, AC-27.1..AC-27.8 Viewer scope, UX-07, UX-83, UX-84, UX-129..UX-131, UX-137, UX-255..UX-263, UX-273, UX-285..UX-288, UX-307..UX-319, UX-358, UX-372, UX-373, ARCH-19, ARCH-78, ARCH-117, ARCH-131
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** Viewer uses explicit read-only capabilities, opens valid input directly, supports Chromium/Firefox/WebKit, preserves shared timeline geometry, and provides accessible single-column investigation below 768 px
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** Chrome API access, mutation/export/settings commands, prohibited shortcuts/menu gaps, invalid original download, unavailable media, narrow width, zoom transition, or offline mode remains safe and truthful
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-503
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-503 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 5.5: Isolated Legacy Archive Compatibility (S-504)

As a developer,
I want supported legacy Reports normalized through isolated adapters,
So that older evidence remains readable without leaking legacy shapes into current code.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-503, S-008
**When** S-504 begins
**Then** its primary implementation and verification scope includes AC-26.1..AC-26.5, OQ-5, ARCH-71, ARCH-130, AD-11
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** v1.0, v1.1, and current-plus-two prior major fixtures normalize to the current immutable domain with support ledger and explicit unavailable fields
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** unsupported/downgrade schema, malformed legacy field, fidelity loss, source mutation, or legacy type outside its adapter fails or discloses exact limitations
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-504
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-504 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 5.6: Optional Plain Video Secondary Export (S-505)

As a tester,
I want an explicitly limited plain-video secondary output,
So that I can share media alone without mistaking it for the technical Report.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-501
**When** S-505 begins
**Then** its primary implementation and verification scope includes PRD §8.1 secondary output, NFR-33, ARCH-62
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the optional output derives from finalized media, is labeled secondary, contains no claim of full Report evidence, privacy completeness, or Archive compatibility
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** missing media, partial session, failed conversion, cancellation, or plaintext risk preserves the source and never produces a misleading complete artifact
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-505
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-505 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

## Epic 6: Users Receive a Verifiable Production Release

Updates, accessibility, security, performance, reproducibility, public distribution, store review, and release evidence prove one production candidate with zero unverified identifiers.

### Story 6.1: First-Run Orientation and Update Communication (S-611)

As a tester,
I want non-blocking first-run guidance and exact update-impact notices,
So that I understand capture, privacy controls, preserved evidence, and required action.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-408, S-112, S-209
**When** S-611 begins
**Then** its primary implementation and verification scope includes AC-34.1..AC-34.14, UX-171, UX-173, UX-174, UX-239..UX-254, UX-281, UX-298..UX-300, UX-369..UX-371, AD-17
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** orientation and version-keyed update notices remain reachable, do not move focus or block access, and state capture/storage/privacy plus specific compatibility/permission/practice/evidence impact
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** dismissal, no-impact update, partial/ready update result, affected consent, failed history load, or missing action remains truthful and preserves access
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-611
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-611 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 6.2: Extension Update and Storage Continuity (S-607)

As a tester,
I want forward migration, downgrade refusal, and update-during-capture finalization,
So that Chrome updates cannot silently destroy, orphan, or corrupt local evidence.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-103, S-207, S-611
**When** S-607 begins
**Then** its primary implementation and verification scope includes AC-29.1..AC-29.6, ARCH-43, ARCH-162..ARCH-167, AD-11
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** every released schema upgrades with representative data, failed migration preserves prior data, downgrade refuses writes, and active updates use normal finalization with version evidence
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** injected migration failure, newer schema, update during each lifecycle state, missing producer, or reload results in recoverable/partial/ready truth and one notice
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-607
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-607 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 6.3: Complete Lifecycle Reliability Matrix (S-601)

As a tester,
I want tested durability across browser and storage interruption,
So that the recorder preserves or explicitly gaps evidence under real MV3 failure modes.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-607, Epic 3 complete
**When** S-601 begins
**Then** its primary implementation and verification scope includes AC-NFR-5.1..AC-NFR-8.1, ARCH-124, ARCH-127, SM-2
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** automation covers Popup closure, worker suspension around every command/ack, reload/navigation/crash/tab close/focus change, source end, permission loss, storage abort, flood, retry, duplicate/out-of-order, and interrupted finalization/export
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** any acknowledged loss, silent gap, conflicting session, retry-only pass, unsupported waiver, or unowned matrix row fails release evidence
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-601
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-601 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 6.4: Reference Performance and Resource Matrix (S-602)

As a tester and developer,
I want measured control, interception, Viewer, media, export, and import budgets,
So that long recordings and large Reports remain responsive and bounded.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-601, S-008
**When** S-602 begins
**Then** its primary implementation and verification scope includes AC-11.4, AC-NFR-1.1..AC-NFR-4.1, ARCH-46, ARCH-125, SM-1, SM-4
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** versioned reference profiles measure command latency, 10-ms p95 interception overhead, 10,000-event Viewer operations, alignment, long-session memory, and near-limit Archive work
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** missing profile, thermal/background variance, unbounded memory, p95 breach, incomparable environment, or selective sample omission fails with raw measurements retained
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-602
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-602 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 6.5: Production Privacy and Security Matrix (S-603)

As a tester, privacy owner, and security reviewer,
I want adversarial proof of exclusion, validation, CSP, offline operation, and zero egress,
So that sensitive evidence and hostile inputs cannot escape approved boundaries.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-506, S-009, S-309
**When** S-603 begins
**Then** its primary implementation and verification scope includes AC-NFR-9.1..AC-NFR-13.1, AC-NFR-22.1, AC-NFR-29.1..AC-NFR-29.5, AC-NFR-31.1..AC-NFR-31.6, AC-NFR-36.1..AC-NFR-37.2, ARCH-62, ARCH-114..ARCH-120, ARCH-128, ARCH-137..ARCH-140, ARCH-169, UX-170
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** seeded secrets, hostile messages/pages/Archives, static packages, runtime network denial, CSP, permissions, and persistence scans prove policy exclusions and no remote behavior
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** one seeded hit, undeclared endpoint, remote resource, string compilation, active imported content, permission drift, hidden upload path, or unsupported safety claim blocks release
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-603
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-603 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 6.6: Complete Accessibility and Premium Experience Matrix (S-604)

As a tester and Report recipient,
I want WCAG 2.2 AA and premium interaction evidence for every surface/state,
So that keyboard, screen-reader, zoom, contrast, forced-colors, and reduced-motion users can complete every journey.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites all feature UI stories complete
**When** S-604 begins
**Then** its primary implementation and verification scope includes AC-NFR-14.1..AC-NFR-17.1, AC-NFR-32.1..AC-NFR-32.4, AC-NFR-33.1..AC-NFR-33.5, AC-NFR-35.1..AC-NFR-35.7, UX-11, UX-103..UX-113, UX-136, UX-137, UX-150..UX-154, UX-268..UX-274, UX-282, UX-283, UX-296, UX-320..UX-323, SM-5, SM-8
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** every required matrix cell runs axe, keyboard, focus, roles/names, announcements, screen reader, 200-percent zoom, contrast, forced colors, reduced motion, responsive behavior, and exact failure copy
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** missing cell/version/tool, serious/critical violation, focus loss, color-only state, inaccessible table/timeline, duplicate announcement, false success, or manual record without evidence blocks release
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-604
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-604 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 6.7: Dependency, License, and Reproducible-Build Assurance (S-612)

As a release owner and security reviewer,
I want immutable, licensed, vulnerability-reviewed, byte-reproducible release inputs,
So that the distributable can be trusted and rebuilt without hidden supply-chain exceptions.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-006, S-010, S-611, S-607, S-601, S-602, S-603, S-604, and Epics 1..5 complete
**When** S-612 begins
**Then** its primary implementation and verification scope includes AC-NFR-38.1..AC-NFR-38.6, AC-NFR-39.1, AC-NFR-39.2, AD-19, AD-20
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** two clean builds from identical declared inputs produce byte-identical unsigned extension/Viewer payloads and exact SBOM/license/notices with owned time-boxed exceptions
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** lockfile drift, unknown/incompatible license, advisory without owner/justification/expiry, missing production file, non-identical build, or failed deterministic gates blocks signing regardless of external scanner availability
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-612
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-612 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 6.8: Signed Offline Viewer Distribution and Verification (S-507)

As a Report recipient and release owner,
I want a verifiable static Viewer ZIP from the official HTTPS support site,
So that I can authenticate and run the Viewer locally without extension APIs or network.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-503, S-612, S-012
**When** S-507 begins
**Then** its primary implementation and verification scope includes AC-NFR-40.1..AC-NFR-40.8, OQ-1, AD-16, AD-21
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the page publishes ZIP, SHA-256, detached signed manifest/signature, pinned verification key, and owned rotation history; the offline verifier materializes only fully verified inventory
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** checksum/signature/version/inventory mismatch, unavailable key, tampered file, partial input, or post-download network denial exits non-zero and creates no runnable Viewer
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-507
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-507 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 6.9: Atomic Compatibility and Provenance Publication (S-613)

As a release owner,
I want one staged publication state for Web Store and Viewer counterparts,
So that public artifacts never advertise an incompatible or partially published release.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-507, S-607
**When** S-613 begins
**Then** its primary implementation and verification scope includes AD-21, NFR-39, NFR-40, RA-2 compatibility/provenance inputs
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the signed release manifest binds versions/ranges/hashes/build results, verifies compatibility with the prior public counterpart, stages immutable artifacts, and moves the channel pointer only after both targets are observable
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** partial upload, incompatible range, stale counterpart, failed observation, signature drift, or rollback attempt preserves the prior channel and records recoverable state
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-613
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-613 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 6.10: End-to-End Release Acceptance Journey (S-605)

As a tester and developer,
I want one automated and recorded complete capture-to-investigation journey,
So that the product's core job is proven across lifecycle interruption and privacy protection.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-613, all Epics 1..5 complete
**When** S-605 begins
**Then** its primary implementation and verification scope includes AC-RA-1.1..AC-RA-1.4, SM-1..SM-5
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** one built-extension Playwright scenario covers consent, capture, Marker, Popup reopen, forced worker suspension, deliberate degradation, Stop, review, redaction, export, transfer, Viewer import, and Marker investigation without recorder installation
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** seeded secret, unidentified failed stream, unavailable Viewer, missing manual confirmation, retry-only pass, network dependency, or incomplete trace blocks acceptance
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-605
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-605 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 6.11: Chrome Web Store and Public Policy Readiness (S-608)

As a tester, publisher, and Chrome Web Store reviewer,
I want truthful complete listing, privacy, Limited Use, permission, support, reviewer, and rollback records,
So that the submitted extension matches its runtime behavior and single purpose.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-603, S-604, S-605, S-612
**When** S-608 begins
**Then** its primary implementation and verification scope includes AC-30.5..AC-30.16, AC-31.7, AC-31.11, AC-31.15, AC-31.19, AC-31.20, AC-31.23, AC-31.24, AC-31.26, AC-31.31, AC-NFR-21.1, AC-NFR-23.1, AC-NFR-24.1, AC-NFR-27.1..AC-NFR-30.8, UX-159, ARCH-135, ARCH-170..ARCH-174, SM-6, SM-7
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** signed Data Inventory comparisons cover privacy policy, Limited Use, Privacy practices, listing, consent copy, permissions, runtime behavior, real screenshots/icons, public URLs, publisher controls, reviewer steps, notes, and rollback
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** placeholder/private URL, stale screenshot, inconsistent data claim, incomplete permission explanation, unavailable contact/recovery, unreviewable code, or missing signed record blocks submission
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-608
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-608 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 6.12: Google/Chrome Production Release Gate (S-614)

As a tester and release owner,
I want one release candidate that passes every automated and manual production gate,
So that no package ships with unverified scope or critical/high risk.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-608
**When** S-614 begins
**Then** its primary implementation and verification scope includes AC-RA-2.1..AC-RA-2.45, AC-NFR-34.1..AC-NFR-34.4, SM-6..SM-8, AD-15
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** the complete clean-profile, manifest, permissions, privacy, accessibility, lifecycle, offline, storage, update, compatibility, malicious-Archive, integrity, public-artifact, reviewer, reproducibility, and rollback matrices pass on recorded platforms
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** any Provisional, Deferred, Unverified, missing manual signature, unsupported matrix slot, unresolved critical/high finding, failed clean build, or policy inconsistency exits non-zero and forbids submission
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-614
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story changes user-visible or browser behavior
**When** component, browser, E2E, and accessibility verification runs
**Then** every applicable [UI]/[BROWSER] criterion and UX matrix cell in scope has passing trace evidence across required states, roles, names, themes, viewports, keyboard, zoom, forced colors, reduced motion, and supported browsers
**And** the finalized DESIGN/EXPERIENCE premium standard is met without CSS-structure selectors, arbitrary waits, skipped cells, retry-only evidence, or false success copy.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-614 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.

### Story 6.13: Clean-Environment Validation and Final Verification Report (S-606)

As a product owner, developer, and release reviewer,
I want a generated evidence-backed completion report from an empty environment,
So that completion is decided by the approved contract rather than suite optimism.

**Acceptance Criteria:**

**Given** the approved contract and completed prerequisites S-614
**When** S-606 begins
**Then** its primary implementation and verification scope includes ARCH-122, ARCH-132..ARCH-135, NFR-34, PLAN-R12, final traceability contract
**And** it depends only on completed earlier stories and introduces no future-story or provisional completion dependency.

**Given** the story's normal operating conditions
**When** its primary capability is exercised
**Then** a clean clone installs immutably and runs every canonical command in order, loads fresh extension/Viewer journeys, collects artifacts, and generates identifier, coverage, E2E, accessibility, security, dependency, build, deployment, manual, and limitation sections
**And** every created entity, store, schema, configuration, component, or fixture is limited to what this story needs.

**Given** invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions
**When** the capability cannot complete normally
**Then** empty-by-omission sections, hand-edited trace data, non-zero unverified count, incomplete manual register, command mismatch, warning, retry-only pass, missing artifact, or unresolved finding declares the build incomplete
**And** the outcome names the cause, preserved data or none, retryability, and exactly one applicable next action without a false success claim.

**Given** executable TypeScript/TSX or verification code introduced or changed by S-606
**When** the complete unit/component suite runs
**Then** statements, branches, functions, and lines each equal 100% globally and per applicable architecture path
**And** success, failure, validation, boundary, state-transition, cleanup, and error branches are covered without exclusions, skips, focused tests, lowered thresholds, or retry-only passes.

**Given** this story introduces no new rendered interaction
**When** E2E applicability is calculated
**Then** no UI, browser, or UX identifier is falsely claimed
**And** the complete existing browser, E2E, and accessibility suites still pass as regression gates.

**Given** SonarQube is unavailable to the developer
**When** the complete local story gate runs
**Then** Google TypeScript style, strict type-check, zero-warning lint, format, full unit/contract/repository/browser/E2E/accessibility suites, security/package checks, traceability, and build pass independently
**And** no product runtime or distributable artifact contains a SonarQube endpoint, credential, scanner, or dependency.

**Given** all S-606 acceptance evidence
**When** verify:trace and the story record are generated
**Then** every in-scope identifier is Covered or supported by a dated signed manual record
**And** no in-scope identifier is Provisional, Deferred, Unverified, silently unowned, or satisfied only by another future epic.
