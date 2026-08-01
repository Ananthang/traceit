---
stepsCompleted:
  - step-01-validate-prerequisites
  - step-02-design-epics
  - step-03-create-stories
  - step-04-final-validation
storyCount: 38
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md
  - _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md
  - _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md
  - _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md
  - _bmad-output/planning-artifacts/RECREATION-PLAN.md
---

# traceit - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for traceit, decomposing the requirements from the approved PRD, final Architecture Spine, final UX design contract, and reconciled plan into implementable stories.

## Requirements Inventory

### Functional Requirements

FR-1: The Tester can see the target tab/source, required permissions, storage readiness, and selected Evidence Streams before starting UJ-1.
FR-2: The Tester can enable or disable video, audio, console, network metadata, network bodies, and user actions before capture.
FR-3: The Tester can provide a session title and optional short context before or after capture.
FR-4: Tracet starts media capture only after an explicit user action and presents the browser's supported source-selection flow.
FR-5: The Tester can start only one Capture Session per browser profile at a time.
FR-6: For UJ-1, the HUD displays elapsed active time and provides controls to pause, resume, add a Marker, and stop recording.
FR-7: The HUD communicates overall and per-stream Capture Health during recording.
FR-8: Pause stops the configured telemetry and media timeline consistently; resume continues the same Capture Session.
FR-9: Stopping transitions through an explicit finalizing state and then opens Review.
FR-10: Tracet enforces a configurable safety limit for duration and storage growth.
FR-11: Every Evidence Stream uses a common session-relative clock suitable for cross-panel seeking in UJ-2.
FR-12: Tracet captures the console level, safely serialized arguments, source context when available, and a timestamp.
FR-13: For fetch and XHR, Tracet captures the request method, sanitized URL, timing, outcome or status, and selected header and body fields.
FR-14: Tracet captures meaningful clicks, submits, scroll milestones, navigation, and Markers without storing raw passwords or unrestricted typed values.
FR-15: Tracet records the selected visual source and optional audio in bounded chunks.
FR-16: The active Capture Session can be reconstructed after popup closure or service-worker suspension for UJ-3.
FR-17: Captured events have stable IDs and can be retried without creating duplicates.
FR-18: On startup, Tracet detects sessions that did not finalize cleanly and offers Recover, Review Partial Session, or Delete.
FR-19: Tracet detects quota pressure before writes fail and applies the user's configured policy.
FR-20: The Tester can play video, navigate a shared timeline, inspect and filter Evidence Streams, edit the title and context, and add or edit Markers.
FR-21: Every export passes through a Review summary that shows included streams, sensitive-data warnings, redactions, and known gaps.
FR-22: The Tester can exclude an event, redact a field/value, or exclude an entire Evidence Stream from the Report.
FR-23: The Tester can export one self-describing `.traceit` Archive.
FR-24: Export reports progress, supports cancellation before final download, and leaves the Capture Session available for retry.
FR-25: The Viewer validates file type, schema support, required entries, limits, and checksums before rendering UJ-2.
FR-26: Through isolated compatibility adapters, the Viewer supports v1.0 and v1.1 inputs and, thereafter, the current Archive schema and two previous major schemas for at least 24 months.
FR-27: The Developer can filter by stream, severity, method, status, and text; inspect details; copy sanitized summaries; and change playback speed.
FR-28: The Tester can list, reopen, rename, export, and delete local Capture Sessions.
FR-29: A published Tracet update must not destroy, orphan, or silently corrupt local evidence. Chrome updating the extension during use must not cause Tracet to fail.
FR-30: The Tester can understand what Tracet is permitted to do and why, before and after installation.
FR-31: Before collecting any evidence, Tracet prominently explains the selected data classes, purpose, local persistence, export behavior, and applicable risk, and obtains affirmative informed consent.
FR-32: The Tester can inspect local storage use and control retention without hidden automatic deletion.
FR-33: The Tester can inspect and export sanitized operational diagnostics separately from captured evidence.
FR-34: Tracet explains capture and data handling without blocking the core workflow and explains update effects when user evidence may be affected.

### Non-Functional Requirements

NFR-1: Recording controls acknowledge commands within 250 ms at the UI boundary, excluding browser source-selection time.
NFR-2: Capture adds no more than 10 ms p95 overhead to intercepted fetch/XHR calls in the reference workload.
NFR-3: The Viewer renders and filters 10,000 events while remaining interactive.
NFR-4: Media memory remains bounded by chunk size and in-flight acknowledgements rather than session duration.
NFR-5: No acknowledged event or media chunk is lost during tested popup closure and service-worker suspension scenarios.
NFR-6: All commands and writes are idempotent or carry conflict detection.
NFR-7: Capture Session status is derived from durable records after process restart.
NFR-8: Partial capture is labeled per stream and preserved when at least one useful stream exists.
NFR-9: Authorization, Cookie, Set-Cookie, proxy credentials, common API-key headers, passwords, and browser authentication material are never persisted.
NFR-10: Network bodies and typed values require explicit opt-in and enforce size/type limits.
NFR-11: Archive parsing treats all content as untrusted, rejects path traversal and decompression bombs, and never injects Report HTML/scripts into the Viewer.
NFR-12: No product analytics or captured evidence leaves the device in MVP.
NFR-13: Extension permissions are minimized and justified in product copy and store documentation.
NFR-14: Popup, HUD, Library, Review, and Viewer meet WCAG 2.2 AA for applicable web content.
NFR-15: All commands are keyboard operable; focus order follows reading order; visible focus is never suppressed.
NFR-16: Recording, pause, degradation, stop, and export states are announced and never rely on color alone.
NFR-17: The HUD remains usable at 200% zoom and does not trap focus or block page interaction unexpectedly.
NFR-18: Message and Archive schemas are versioned independently from the application version.
NFR-19: Unsupported browser/API capabilities fail readiness checks before capture.
NFR-20: Core session, protocol, repository, redaction, and Archive behavior is testable without rendering React.
NFR-21: Tracet satisfies the Chrome Web Store single-purpose policy: one narrow, described purpose — capturing and packaging browser diagnostic evidence.
NFR-22: Tracet ships no remotely hosted code and loads no remote resource at runtime, including fonts, styles, scripts, and analytics.
NFR-23: Every requested permission is necessary for an implemented feature and carries a written justification published in the store listing and in-product.
NFR-24: Tracet publishes an accurate privacy disclosure and data-use statement covering screen, audio, console, network, and interaction capture, consistent with the implemented behavior.
NFR-25: The shipped package is reviewable: it contains readable, non-obfuscated code, with source maps available to the reviewer where required.
NFR-26: The extension declares and honors a minimum supported Chrome version, and fails readiness cleanly on older browsers rather than misbehaving.
NFR-27: All data collection complies with the Chrome Web Store disclosure and informed-consent baseline enforced from 2026-08-01, including local-only processing.
NFR-28: Tracet publishes an accessible privacy policy with accurate collection/use/sharing/retention/deletion details and a Limited Use compliance statement.
NFR-29: The extension uses a restrictive CSP, validates hostile page/cross-context input, narrows web-accessible resources, and contains no string-compiled or remotely hosted executable logic.
NFR-30: Every store release includes truthful listing metadata, real-product screenshots, required icons, privacy/support URLs, permission explanations, reviewer steps, and working publisher contact details.
NFR-31: All runtime surfaces work offline, with no loading state caused by an external resource and no analytics, update-time remote configuration, crash upload, or third-party SDK egress.
NFR-32: Review and Viewer are fully usable at widths of 768 px and above; below 768 px the product explains the unsupported layout and provides a keyboard-operable Download original Report action.
NFR-33: Operational language is calm and exact: every failure names the outcome, known cause, preserved evidence, and next action; no success claim is shown while an applicable warning or gap remains.
NFR-34: Release requires zero unverified `AC-*`, `NFR-*`, `UX-*`, or `ARCH-*` identifiers, reproducible build output, retained rollback artifacts, and no unresolved critical/high privacy, security, accessibility, data-loss, or store-policy findings.
NFR-35: Toolbar action/badge and Settings meet WCAG 2.2 AA and the same keyboard, focus, non-color, zoom, forced-colors, and reduced-motion requirements as the five source-owned product surfaces.
NFR-36: Tracet never persists full host-page origins when a sanitized host or domain classification is sufficient; raw URLs and origin-bearing values follow the versioned privacy policy before persistence.
NFR-37: Every input crossing a context, storage, permission, or Archive boundary is validated before any side effect; unknown versions or types and malformed payloads fail with stable typed errors.
NFR-38: Release dependencies come from the immutable lockfile, pass license allowlisting and vulnerability review, and produce reproducible artifacts; any moderate-or-higher vulnerability exception is owned, justified, and time-boxed.
NFR-39: Two clean builds from the same commit, lockfile, toolchain image, locale, and source-date epoch produce byte-identical unsigned extension and Viewer payloads; signing and store wrapping occur only after comparison.
NFR-40: The separately distributed Viewer is published over HTTPS with a SHA-256 checksum and a detached signed release manifest whose verification key and rotation history are owned and publicly documented.

### Additional Requirements

- AD-1 — Establish the greenfield ports-and-adapters dependency boundary from the first setup story; domain imports no UI, application, infrastructure, browser, DOM, React, Zustand, or adapter code, and sibling surfaces never import one another.
- AD-2 — Make `src/protocol/contract.ts` the sole owner of validated cross-context envelopes, commands, events, discriminants, validators, and generated types; validate sender, source, destination, versions, bindings, origin, window source, and nonce before side effects.
- AD-3 — Make IndexedDB the durable product authority and `schema.ts` the sole owner of stores, keys, indexes, transaction groups, versions, and migrations; keep evidence immutable and keep only preferences/notices in `chrome.storage.local`.
- AD-4 — Implement one compare-and-swap, idempotent lifecycle state machine; separate Capture Health, create Start state only after authorization, persist Stop intent first, derive final status from every selected stream, and use resumable tombstones for deletion.
- AD-5 — Give each producer stable identity and monotonic sequence; acknowledge only contiguous durable records/gaps, retain unacknowledged items, treat identical replay as success and conflicting replay as integrity failure, and persist bounded-loss gaps.
- AD-6 — Put every record on one calibrated session clock carrying source time, monotonic offset, producer sequence, and calibration; use the fixed tie order and reconcile recorder intervals.
- AD-7 — Implement capability-tagged `active_tab` and `display_picker` source selection through one immutable `SourceSelectionPort` attempt; consume expiring tab IDs into an unbound offscreen stream or invoke `getDisplayMedia` in the trusted task, and attach only after AD-9 authorization. Media remains bounded, chunked, checksummed, and metadata-only across messages.
- AD-8 — Inject reversible console, fetch, XHR, action, and navigation adapters only at point of use; exclude Tracet activity, apply policy before emission, use one closed-shadow HUD, fail restricted origins before injection, and make navigation/reinjection idempotent.
- AD-9 — Start consent persistence before synchronously invoking capability-specific source selection without awaiting storage. Until both succeed, create no session, attach no recorder, start no producer, and persist no evidence. Dispose provisional capabilities on failure, cancellation, supersession, revision mismatch, context loss, recovery, or the 30-second post-acquisition deadline. Apply the exact privacy allowlist/exclusions before persistence and use the protected projection for Copy and Export.
- AD-10 — Treat `.traceit` as a hostile versioned API with one contract owner; export deterministically through bounded temporary state and validate hostile input, paths, limits, checksums, schemas, and content in quarantine before rendering.
- AD-11 — Version extension, IndexedDB, protocol, and Archive independently; use forward-only tested migrations that preserve prior data, refuse downgrade writes, and support v1.0/v1.1 then current plus two prior Archive majors for at least 24 months.
- AD-12 — Ship local-only Manifest V3 with capability-tested minimum Chrome version and least-privilege permissions; register worker listeners synchronously, use alarms for durable scheduling, prohibit runtime egress/string compilation/remote assets, and gate package/CSP/resources/icons/disclosures.
- AD-13 — Enforce exclusive surface ownership: Popup Prepare/Consent, HUD Capture, Workspace Library/Finalize/Review/Protect/Export, Settings policy/retention/diagnostics/notices, read-only toolbar projection, and immutable read-only Viewer investigation with one validated capability contract.
- AD-14 — Enforce Google TypeScript style plus the strict compiler/lint floor, no `any`, unchecked trust-boundary assertions, floating promises, string compilation, prototype mutation, swallowed errors, or unjustified suppression; use typed results and stable error codes.
- AD-15 — Track atomic AC, AC-NFR, UX, ARCH, SM, and RA evidence; require zero provisional/deferred/unverified items for release, 100% statements/branches/functions/lines globally and per production path, complete applicable browser/E2E matrices, and all security/accessibility/package/update gates. Bootstrap exemption may cover verifier source only and expires before feature code.
- AD-16 — Verify unpacked local builds and clean packaged candidates; distribute recorder only through Chrome Web Store and Viewer as a signed HTTPS ZIP; maintain exact OS/browser/AT evidence, offline behavior, retained rollback artifacts, owned release records, and no backend, telemetry, uploads, or remote configuration.
- AD-17 — Give `src/policy/` fixed ownership of Data Inventory, disclosure, consent validity, retention, diagnostic sanitization, notices, and storage-pressure policy; keep consent/tombstones/diagnostics durable and ensure diagnostics never contain captured evidence or identity-bearing data.
- AD-18 — Use project-owned Tailwind tokens, source-owned shadcn/Radix primitives, Tracet composites, and Lucide only; prefer stronger native controls and apply finalized interaction/accessibility matrices without putting product state in UI components.
- AD-19 — Ship under canonical MIT metadata; generate exact license inventory and notices, allowlist every dependency/asset license, and block unknown or incompatible inputs.
- AD-20 — Make `tools/verification/manifest.ts` and `yarn verify:release` the sole merge/release authority. Regenerate a schema-validated verdict bound to current manifest, commit, lockfile/toolchain, run, and evidence hashes; external scanners are non-authoritative feedback and never required evidence.
- AD-21 — Require byte-identical clean unsigned builds and one detached signed compatibility/provenance manifest; verify Viewer files offline before materialization, stage publication durably across both channels, and retain prior compatible artifacts.
- AD-22 — Give `StoragePressurePort` and `src/policy/storage_pressure/` sole quota-policy ownership. Preallocate fixed-size per-stream gap journals with one terminal slot before Start; on saturation write an open-ended gap and stop only that producer. Never auto-delete without prior opt-in.
- Greenfield bootstrap must create the architecture seed, independent Vite entry points, immutable Yarn lockfile, exact verified stack pins, strict CI/tooling, local assets, MIT files, verification manifest/bootstrap exemption, release schemas, and dedicated test layers before feature code; there is no starter template to import.
- Phase 0 must resolve the numeric minimum Chrome version and permission split, validate the 60-minute/2-GiB recording limits, select a bounded-memory ZIP implementation, and commit exact remaining tool/fixture pins before dependent stories.
- Every story must deliver one bounded outcome, depend only on exact completed earlier stories, own each atomic criterion exactly once, distinguish ownership from regression coverage, use atomic Given/When/Then scenarios, and keep universal gates in a shared Definition of Done rather than repeating them.
- MVP excludes accounts, backend services, cloud storage, sync, upload, integrations, telemetry, remote configuration, mobile/non-Chrome recording, enterprise policy, monetization, AI analysis, collaborative review, and regulated-compliance claims.

### UX Design Requirements

The UX-DR bundles below organize implementation work; they do not replace the permanent atomic ownership of UX-01 through UX-380.

- UX-DR1 — Generate the exact light/dark semantic token system, forced-colors adaptations, locally bundled Inter/JetBrains Mono roles, allowed type sizes, tabular numerics, 4px spacing scale, fixed control/surface geometry, restrained elevation, and quiet no-gradient/no-glow visual grammar from DESIGN.md.
- UX-DR2 — Implement every approved primitive explicitly: Button, Input, Textarea, Label, Checkbox, Switch, RadioGroup, Select, Slider, Tabs, DropdownMenu, Dialog, AlertDialog, Sheet, Popover, Command, Table, Badge, Alert, Progress, Skeleton, ScrollArea, Separator, Tooltip, Collapsible, ContextMenu, and Toast, including the specified keyboard, focus, error, disabled, tooltip, context-path, skeleton, and destructive-dialog behavior.
- UX-DR3 — Implement every approved composite explicitly: WorkspaceShell, SessionTable, RecorderControlBar, ReviewWorkspace, TimelineEvent, ExportReview, OperationalState, StateIndicator, CaptureOptionRow, CaptureHealthPopover, PlaybackControlBar, TimelineLane, EvidenceRow, Inspector, PrivacyWarning, and DestructiveDialog, preserving capability injection, fixed geometry, protected projections, stream isolation, structured inspection, and one operational-state grammar.
- UX-DR4 — Preserve surface/state ownership and macro journey `Prepare → Capture → Finalize → Review → Protect → Export → Investigate`; use the fixed Ready information order, nonblocking header notices, full-Popup Consent, durable projections, and exact operational copy naming outcome, cause, preserved evidence, and one next action.
- UX-DR5 — Implement UX-175..UX-200 and related announcement/failure leaves for disclosure and consent: exact policy row/classes/defaults, independent high-risk switches, sticky Consent actions, Back/no-session behavior, capability-specific trusted source selection, durable consent before session/attachment/collection, re-consent invalidation, typed policy/persistence failures, focus restoration, and canonical deduplicated announcements.
- UX-DR6 — Implement toolbar UX-201..UX-206 and related release leaves with exactly idle/recording/paused/degraded/recoverable states, text-plus-color, accessible name and minute-boundary elapsed updates, Popup-only navigation, and the complete OS/Chrome/assistive-technology evidence matrix.
- UX-DR7 — Implement retention/storage/deletion UX-207..UX-224 and related leaves: automatic deletion off, exact fields, full candidate preview, exclusion of active/processing/recoverable sessions, preserved invalid input, persistent tombstone progress, durable completion semantics, storage-use/largest-session routes, exact failures/announcements, and deterministic post-delete focus.
- UX-DR8 — Implement diagnostics/support/version UX-225..UX-238 and related leaves: exact dialog/list fields, local network-free non-`.traceit` export, progress/readiness, resumable clear, seven-day/10-MiB disclosure, version inventory, support details, exact success/failure announcements, focus ownership, and no captured evidence or user text.
- UX-DR9 — Implement first-run/update UX-239..UX-254 and related leaves as nonblocking versioned header notices with preserved access, exact impact/evidence language, Product notices history, consent routing for privacy changes, durable dismissal/focus behavior, and correct ready/partial update finalization.
- UX-DR10 — Implement Review/Viewer capability split UX-255..UX-263 and related leaves: exact capability matrix, complete omission of recorder-only controls in Viewer, immutable read-only investigation, native video plus one PlaybackControlBar, accessible one-tab-stop Evidence grid with the exact keyboard model, stable rows/selection/counts, 10,000-event performance, and named contained scrolling.
- UX-DR11 — Implement responsive behavior exactly: Popup Ready at 360×520 with only Consent body scrolling; Workspace Inspector modes at ≥1440, 1100–1439, and 768–1099; Viewer below 768 with wider-window message, valid-original download, and complete accessible single-column investigation at 767/375 and 100%/200%; preserve focus through mode changes and avoid two-dimensional page scrolling.
- UX-DR12 — Implement point-of-use privacy/export honesty UX-264..UX-267 and UX-374..UX-377: plaintext Archive/destination responsibility, network-body allowlist and 256-KiB/10-MiB ceilings, explicit multipart/binary/media/compressed/cross-origin/credential exclusions, and honest WebSocket/service-worker/cache/cross-origin coverage limitations.
- UX-DR13 — Implement hostile Viewer and all registered failure roots with the exact alert headings, unchanged-original statement, sole registered action, cause/preservation/retry copy, initiator-or-Retry focus behavior, and no false success state.
- UX-DR14 — Implement permission denial/revocation with `{Capability} permission unavailable`, exact explanation/fallback, one `Retry {capability} permission` action, and continuation of unrelated healthy streams.
- UX-DR15 — Enforce announcement ownership and accessibility floor: canonical event/revision dedupe, hydration suppression, exact politeness/strings, no duplicate owners, WCAG 2.2 AA, visible 2px focus, 36/44px targets, 200% reflow, reduced motion, semantic tables/grids/lists, externalizable strings, full keyboard/pointer equivalence, safe dialog focus, and no hover/drag/color/shortcut-only action.
- UX-DR16 — Execute the full cross-product state, viewport, light/dark, forced-colors, reduced-motion, keyboard, 200%-zoom, screen-reader, axe, host-context, toolbar, recorder-Chrome, and Viewer Chromium/Firefox/WebKit/Safari-class matrices; any missing cell remains Unverified. Host fixtures must cover reset/important CSS, transformed roots, extreme z-index, font/writing inheritance, CSP, reinjection/navigation/BFCache, keyboard interference, and HUD move/hide/restore.
- UX-DR17 — Preserve all nine end-to-end UX journeys as acceptance evidence: capture/export with gap, redaction, and plaintext warning; standalone immutable Viewer investigation; popup/worker interruption recovery; decline/consent/re-consent; retention preview/cleanup; diagnostics review/download; update impact/preservation; durable Library deletion/focus; and optional-permission denial with degraded continuation.

### FR Coverage Map

FR-1: Epic 1 — Capture readiness before Start.
FR-2: Epic 1 — Evidence-stream capture options.
FR-3: Epic 1 — Session title and context.
FR-4: Epic 1 — User-mediated capability-specific source selection.
FR-5: Epic 1 — Single active Capture Session.
FR-6: Epic 1 — HUD recording controls and elapsed active time.
FR-7: Epic 1 — Overall and per-stream Capture Health.
FR-8: Epic 1 — Consistent pause and resume semantics.
FR-9: Epic 1 — Durable Stop, finalization, and Review entry.
FR-10: Epic 1 — Configurable duration and storage-growth limits.
FR-11: Epic 1 — Common synchronized Evidence Stream clock.
FR-12: Epic 1 — Privacy-filtered console evidence.
FR-13: Epic 1 — Privacy-filtered fetch/XHR evidence.
FR-14: Epic 1 — Safe actions, navigation, and Marker evidence.
FR-15: Epic 1 — Bounded video and optional-audio evidence.
FR-16: Epic 1 — Durable reconstruction after runtime suspension.
FR-17: Epic 1 — Stable IDs, acknowledgement, and idempotent retry.
FR-18: Epic 1 — Interrupted-session recovery choices.
FR-19: Epic 1 — Proactive quota-pressure policy and durable gaps.
FR-20: Epic 1 — Local synchronized Review investigation.
FR-21: Epic 2 — Required privacy and gap review before export.
FR-22: Epic 2 — Reversible event, field, and stream protection.
FR-23: Epic 2 — Self-describing deterministic `.traceit` export.
FR-24: Epic 2 — Export progress, cancellation, and safe retry.
FR-25: Epic 3 — Hostile Report validation before rendering.
FR-26: Epic 3 — Isolated current and legacy Archive compatibility.
FR-27: Epic 3 — Read-only Developer investigation tools.
FR-28: Epic 2 — Local Session Library management.
FR-29: Epic 4 — Evidence-safe extension updates.
FR-30: Epic 1 — Permission transparency before and after installation.
FR-31: Epic 1 — Prominent disclosure and affirmative durable consent.
FR-32: Epic 2 — Visible storage use, retention, and durable deletion.
FR-33: Epic 2 — Separate privacy-safe operational diagnostics.
FR-34: Epic 4 — Nonblocking first-run and update communication.

## Epic List

### Epic 1: Tester Captures and Investigates a Trustworthy Local Session

The Tester can configure, consent to, select a source for, record, control, stop, recover, and locally investigate a durable synchronized Capture Session containing every enabled Evidence Stream.

**FRs covered:** FR-1 through FR-20, FR-30, FR-31

**Enabling scope:** Begin with the greenfield repository, pinned Node/Yarn/TypeScript/React/Vite/Tailwind stack, Manifest V3 entry points, ports-and-adapters boundaries, canonical protocol and persistence contracts, immutable lockfile, MIT files, local-only assets, deterministic verification manifest/verdict, CI and test layers, finalized design tokens, source-owned shadcn/Radix primitives, and Lucide React icon catalog. shadcn CLI 4.8.2 is bootstrap-only; generated components become source-owned. Lucide React 1.27.0 is the sole React UI icon library. Chrome package icons remain separate local brand assets. Complete Chrome capability, permission, recording-limit, and bootstrap-verification evidence before dependent capture behavior. This enabling work is implemented as bounded just-in-time work inside the epic and is not a separate technical epic.

**Natural dependency:** None. The epic must include every real media and telemetry producer, durable lifecycle/projection contract, health/gap behavior, and non-protective Review capability before completion; it may not defer them to a future epic.

### Epic 2: Tester Protects, Exports, and Manages Local Evidence

The Tester can understand evidence risk, apply reversible protection, export or safely retry a deterministic `.traceit`, manage local sessions and retention, and inspect privacy-safe diagnostics.

**FRs covered:** FR-21 through FR-24, FR-28, FR-32, FR-33

**Enabling scope:** Add Review-protection projections, privacy warnings, Session Library management, resumable tombstones, retention policy/preview, bounded diagnostics, Archive writer contract, bounded ZIP implementation, and export fixtures only when their first user outcome needs them.

**Natural dependency:** Epic 1 only. Export is complete and self-validating without relying on the future Viewer.

### Epic 3: Developer Opens and Investigates a Portable Report

The Developer can safely validate and open supported current or legacy `.traceit` Reports and investigate synchronized evidence in an immutable, offline, browser-neutral Viewer without installing the recorder.

**FRs covered:** FR-25 through FR-27

**Enabling scope:** Implement hostile-input quarantine, compatibility adapters and signed golden fixtures, Viewer capability restrictions, browser-neutral packaging, accessible below-width investigation, and the Chromium/Firefox/WebKit/Safari-class verification matrix just in time for this outcome.

**Natural dependency:** Epic 2's finalized Archive contract and exported fixtures. It requires no future epic for functional correctness.

### Epic 4: Users Keep Evidence and Understand Product Updates

Users retain evidence across extension updates and receive truthful, nonblocking communication about first use, update effects, preserved evidence, and any required action.

**FRs covered:** FR-29, FR-34

**Enabling scope:** Complete update/migration continuity, active-session update finalization, Product notices history, clean-build reproducibility, signed compatibility/provenance evidence, policy/store records, staged recorder/Viewer publication, rollback retention, and final cross-product verification. Release work validates earlier behavior but never re-owns its atomic criteria.

**Natural dependency:** Epics 1 through 3. This final epic introduces no future dependency and no new unrelated product behavior.

## Definition of Done

The following gates apply to **every** story in this document and are enforced once here rather than repeated per story:

- TypeScript compiles with zero errors under the strict compiler floor (no `any`, no unchecked trust-boundary assertions) — AD-14
- Zero lint violations under the Google TypeScript Style baseline — AD-14
- `yarn build` succeeds for every affected entry point (service worker, popup, HUD, offscreen, Workspace, Viewer)
- All new/changed code is covered by tests appropriate to its layer (Vitest for domain/use-case logic testable without React per AD-20; Playwright for cross-surface flows)
- `yarn verify:release`'s manifest gate reflects the story's criteria as verified, not provisional — AD-15
- No new floating promises, swallowed errors, prototype mutation, string-compiled logic, or unjustified lint suppressions
- No new remote resource load, runtime egress, or third-party SDK — NFR-22, NFR-31

## Epic 1 Stories

### Story 1.1: Repository, Toolchain, and MV3 Bootstrap

As an implementation team,
I want a pinned, greenfield repository with the full MV3 toolchain and boundary rules in place,
So that every later story builds on a reproducible, correctly-structured foundation with no starter-template drift.

**Acceptance Criteria:**

**Given** no existing repository
**When** the bootstrap is complete
**Then** the repo contains pinned Node, Yarn, TypeScript, React, Vite, and Tailwind versions recorded in an immutable Yarn lockfile

**Given** the bootstrapped repository
**When** the build is run
**Then** independent Vite entry points exist for each MV3 surface (service worker, popup, HUD, offscreen document, Library/Workspace app) and each builds standalone

**Given** the bootstrapped repository
**When** any source file is added
**Then** ports-and-adapters folder boundaries are enforced (domain code imports no UI/application/infrastructure/browser/DOM/React/Zustand/adapter code; sibling surfaces never import one another), per AD-1

**Given** the bootstrapped repository
**When** CI runs on a pull request
**Then** strict lint/typecheck/build steps execute and fail the build on violation

**And** the repository includes canonical MIT license files and notices (AD-19 seed) and only local-only bundled assets (no remote fonts/icons/scripts)

### Story 1.2: Protocol, Persistence, and Verification Contract Skeletons

As an implementation team,
I want the canonical cross-context protocol, persistence schema, and release-verification skeletons established before any feature code,
So that every later story has one authoritative contract to extend rather than inventing ad hoc messaging or storage.

**Acceptance Criteria:**

**Given** the bootstrapped repository from Story 1.1
**When** `src/protocol/contract.ts` is added
**Then** it is the sole owner of envelope, command, event, and discriminant types, with validators stubbed for sender, source, destination, version, binding, origin, window source, and nonce checks (AD-2)

**Given** `src/protocol/contract.ts` exists
**When** any cross-context message is constructed
**Then** it must pass through this contract — no other module defines competing message shapes

**Given** the bootstrapped repository
**When** `schema.ts` is added
**Then** it is the sole owner of IndexedDB stores, keys, indexes, transaction groups, versions, and migration scaffolding, with evidence stores modeled as immutable and only preferences/notices routed to `chrome.storage.local` (AD-3)

**Given** `schema.ts` exists as the registry
**When** a later story needs a concrete store (e.g., `consents`, `sessions`, `events`, `diagnostics`, deletion tombstones)
**Then** that story adds only the store(s) it needs to the registry — no story pre-creates stores for capabilities not yet being built

**Given** the verification tooling scaffold
**When** `tools/verification/manifest.ts` and `yarn verify:release` are added
**Then** they exist as the stated sole merge/release authority, with a schema-validated verdict structure and a bootstrap exemption scoped only to verifier source itself (AD-15, AD-20)

**And** no feature code merges without passing the scaffolded verification gate, even in its bootstrap-exempt state

### Story 1.3: Design Tokens and Primitive Scaffold

As a Tester,
I want the product's visual foundation (tokens, typography, shadcn-derived primitives, icons) established before any screen is built,
So that every later UI story is visually and behaviorally consistent from the first pixel.

**Acceptance Criteria:**

**Given** the bootstrapped repository
**When** the design token system is generated
**Then** light/dark semantic tokens, forced-colors adaptations, and a 4px spacing scale exist and are the only source of color/spacing values (UX-DR1)

**Given** the token system
**When** typography is configured
**Then** Inter and JetBrains Mono are locally bundled (no remote font loading) with the approved type-size roles and tabular numerics enabled

**Given** the token/typography foundation
**When** shadcn CLI 4.8.2 is run in bootstrap mode
**Then** the approved primitive set (Button, Input, Textarea, Label, Checkbox, Switch, RadioGroup, Select, Slider, Tabs, DropdownMenu, Dialog, AlertDialog, Sheet, Popover, Command, Table, Badge, Alert, Progress, Skeleton, ScrollArea, Separator, Tooltip, Collapsible, ContextMenu, Toast) is generated directly into `src/ui/primitives/` using Radix behavior underneath (AD-18)

**Given** the generated primitives in `src/ui/primitives/`
**When** bootstrap completes
**Then** the shadcn CLI is not a runtime or build-time dependency going forward — generated components are source-owned, reviewed, and versioned like any other project code, and `src/ui/primitives/` owns no product state

**Given** `src/ui/primitives/` and `src/ui/components/`
**When** later stories need a composite (e.g., RecorderControlBar, ReviewWorkspace)
**Then** composites are built in `src/ui/components/` on top of the primitives, never bypassing them for raw Radix/HTML equivalents

**And** Lucide React 1.27.0 is installed as the sole icon library for in-app UI icons via `src/ui/icons/` (named, tree-shaken imports; decorative icons accessibility-hidden; control icons inherit accessible names), with Chrome package icons remaining separate local brand assets

### Story 1.4: Tester Sees Capture Readiness Before Starting

As a Tester,
I want to see the target tab, required permissions, storage readiness, and my selected Evidence Streams before I start recording,
So that I know capture will actually work before I commit to it.

**Acceptance Criteria:**

**Given** the Popup is opened
**When** readiness is checked
**Then** the target tab/source, each required permission's grant state, current storage headroom, and the currently selected Evidence Streams are all shown (FR-1)

**Given** a required permission is not yet granted
**When** the Tester views readiness
**Then** Tracet explains what the permission is for and how it will be used, before and independent of the start action (FR-30)

**Given** storage headroom is insufficient for a safe minimum session
**When** readiness is checked
**Then** Start is disabled with a specific, named reason rather than failing silently later

**And** readiness re-evaluates live if permission state or storage changes while the Popup is open

### Story 1.5: Tester Configures Evidence Streams and Session Details

As a Tester,
I want to enable or disable each Evidence Stream and set a session title and optional context before capture,
So that I only collect what I actually need and can identify the session later.

**Acceptance Criteria:**

**Given** the Popup readiness view
**When** the Tester toggles video, audio, console, network metadata, network bodies, or user actions
**Then** each toggle is independently settable and the readiness summary reflects the current selection (FR-2)

**Given** network bodies or typed user-action values are enabled
**When** the Tester enables them
**Then** an explicit opt-in is required beyond the base toggle, consistent with NFR-10's size/type-limited, non-default treatment

**Given** the configuration view
**When** the Tester provides a session title and optional short context
**Then** both are accepted before or after capture and persist with the session (FR-3)

**And** leaving all fields at their defaults still allows Start once consent (Story 1.6) and source selection (Story 1.8) succeed

### Story 1.6: Tester Gives Informed Consent Before Any Capture

As a Tester,
I want a clear, affirmative consent step before any evidence is collected,
So that I understand what will be captured, why, and what happens to it, before it happens.

**Acceptance Criteria:**

**Given** the Tester has not yet consented in this session
**When** they attempt to start capture
**Then** Tracet prominently explains the selected data classes, purpose, local persistence, export behavior, and applicable risk before proceeding (FR-31)

**Given** the consent view
**When** the Tester reviews it
**Then** each high-risk data class (e.g., network bodies, audio) has an independent switch rather than being bundled into a single accept-all (UX-DR5)

**Given** consent has not been durably recorded
**When** any attempt is made to create a session, attach a recorder, start a producer, or persist evidence
**Then** none of those actions occur — consent persistence must complete before source selection is invoked, per AD-9's ordering

**Given** the Tester declines or backs out of consent
**When** they return to the Popup
**Then** no partial session, capability, or evidence exists, and they land back at a safe, non-recording state

**And** re-consent is required if the disclosed policy changes materially (feeds Story 4.2's update-communication routing)

### Story 1.7: Synchronized Session Clock

As a Tester,
I want every Evidence Stream to share one common clock,
So that I can seek across video, console, network, and action events at the same moment in Review.

**Acceptance Criteria:**

**Given** multiple Evidence Streams are active
**When** any event or media chunk is recorded
**Then** it carries source time, a monotonic offset, producer sequence, and calibration data against one session-relative clock (FR-11, AD-6)

**Given** two events from different producers claim the same instant
**When** they are ordered for display
**Then** a fixed, deterministic tie-order rule resolves the ordering consistently (AD-6)

**Given** a paused interval recorded by the lifecycle state machine
**When** the clock is evaluated afterward
**Then** paused time is correctly excluded from elapsed active time — this is later surfaced in the HUD (Story 1.14) and Review (Story 1.22)

**And** this clock is foundational: every producer story in this epic (1.9–1.12) stamps its events against it, and Review's cross-panel seeking (Story 1.22) relies on it for synchronization

### Story 1.8: Tester Starts Capture via Explicit Source Selection

As a Tester,
I want to explicitly pick the tab or screen to capture through the browser's native picker,
So that I always know exactly what's being recorded and capture never starts invisibly.

**Acceptance Criteria:**

**Given** consent has been durably recorded (Story 1.6) and readiness passed (Story 1.4)
**When** the Tester clicks Start
**Then** Tracet invokes the browser's native source-selection flow (`active_tab` or `getDisplayMedia`, capability-tagged) and starts media capture only after that explicit user action completes (FR-4)

**Given** the Tester already has one active Capture Session in this browser profile
**When** they attempt to start another
**Then** the attempt is blocked with a clear explanation, and the existing session is unaffected (FR-5)

**Given** source selection is cancelled by the Tester
**When** cancellation occurs
**Then** all provisional capabilities acquired so far are disposed and no session, recorder, or evidence is created (AD-9)

**And** source selection that does not complete within the 30-second post-acquisition deadline is treated as failure and disposed the same way (AD-9)

### Story 1.9: Console Evidence Capture

As a Tester,
I want console output captured safely during recording,
So that I have exact error/log context without leaking unsafe data or breaking the page.

**Acceptance Criteria:**

**Given** the console stream is enabled (Story 1.5) and a session is active (Story 1.8)
**When** a console call occurs on the page
**Then** Tracet captures the level, safely serialized arguments, source context when available, and a timestamp on the shared session clock (Story 1.7) (FR-12)

**Given** an argument is not safely serializable (e.g., circular reference, DOM node)
**When** serialization is attempted
**Then** it fails safely with a bounded placeholder rather than throwing or capturing unsafe raw references

**Given** the console adapter is injected
**When** it activates
**Then** it excludes Tracet's own activity from the captured stream and applies privacy policy before emission (AD-8)

**And** capture adds no more than 10ms p95 overhead to intercepted calls in the reference workload (NFR-2)

### Story 1.10: Network (Fetch/XHR) Evidence Capture

As a Tester,
I want fetch and XHR calls captured with method, sanitized URL, timing, and outcome,
So that I can diagnose network issues without exposing credentials or secrets.

**Acceptance Criteria:**

**Given** the network metadata stream is enabled (Story 1.5)
**When** a fetch or XHR call occurs
**Then** Tracet captures the method, sanitized URL, timing, and outcome/status on the shared session clock (Story 1.7) (FR-13)

**Given** Authorization, Cookie, Set-Cookie, proxy-credential, common API-key, or password headers are present
**When** the call is captured
**Then** those values are never persisted, regardless of any header-capture setting (NFR-9)

**Given** network bodies are opted into (Story 1.5)
**When** a body is captured
**Then** it respects the configured allowlist and the 256-KiB per-item / 10-MiB session size/type limits (NFR-10, UX-DR12)

**And** capture adds no more than 10ms p95 overhead to intercepted fetch/XHR calls in the reference workload (NFR-2)

### Story 1.11: User Action, Navigation, and Marker Evidence Capture

As a Tester,
I want meaningful clicks, submits, scroll milestones, navigation, and my Markers captured,
So that I can reconstruct what I did without exposing passwords or unrestricted typed input.

**Acceptance Criteria:**

**Given** the user-actions stream is enabled (Story 1.5)
**When** the Tester clicks, submits a form, hits a scroll milestone, or navigates
**Then** Tracet captures a meaningful event for it on the shared clock (Story 1.7) (FR-14)

**Given** a password field or unrestricted typed value is involved
**When** the corresponding action occurs
**Then** the raw value is never stored — only a bounded, policy-safe representation is (FR-14)

**Given** a navigation or re-injection occurs (e.g., SPA route change)
**When** the action adapter re-attaches
**Then** attachment is idempotent — no duplicate listeners, no missed window (AD-8)

**And** this story defines the Marker event shape in this stream; the HUD's Add Marker control (Story 1.14) emits into it once built — this story is fully testable standalone by emitting a Marker event directly

### Story 1.12: Video/Audio Evidence Capture

As a Tester,
I want the selected visual source and optional audio recorded in bounded chunks,
So that long recordings don't consume unbounded memory and chunks survive interruptions.

**Acceptance Criteria:**

**Given** the selected source from Story 1.8
**When** recording is active
**Then** video (and audio, if enabled) is captured in bounded, checksummed chunks rather than one unbounded buffer, timestamped against the shared session clock (Story 1.7) (FR-15, AD-7)

**Given** media chunks are produced
**When** they cross the message boundary
**Then** only metadata-only messages cross contexts — media bytes themselves stay in the recording context (AD-7)

**Given** the offscreen recorder is attached
**When** attachment occurs
**Then** it happens only after AD-9 consent/authorization succeeds, never before

**And** media memory usage remains bounded by chunk size and in-flight acknowledgements, not by session duration (NFR-4)

### Story 1.13: Stable Event IDs and Idempotent Retry

As a Tester,
I want captured events to have stable IDs and safe retry,
So that a flaky message delivery never duplicates or loses evidence.

**Acceptance Criteria:**

**Given** each producer built in Stories 1.9–1.12
**When** it emits an event
**Then** the event carries a stable ID and a monotonic per-producer sequence number (FR-17, AD-5)

**Given** a retried delivery of the same event
**When** it is processed
**Then** identical replay is treated as success (no duplicate), while conflicting replay (same ID, different content) is treated as an integrity failure (AD-5)

**Given** an acknowledgement gap occurs
**When** it cannot be closed
**Then** the gap is persisted as a bounded-loss record rather than silently dropped (AD-5)

**And** all commands and writes are idempotent or carry conflict detection (NFR-6)

### Story 1.14: HUD Recording Controls and Elapsed Time

As a Tester,
I want a HUD with pause, resume, add-marker, and stop controls and a visible elapsed-time counter,
So that I can control an active session without leaving the page I'm testing.

**Acceptance Criteria:**

**Given** a Capture Session is active (Story 1.8) with its producers running (Stories 1.9–1.12)
**When** the HUD renders
**Then** it displays elapsed active time and exposes Pause, Resume, Add Marker, and Stop controls (FR-6)

**Given** the HUD is injected into the page
**When** it renders
**Then** it uses one closed-shadow DOM boundary so host page CSS/JS cannot alter or observe it (AD-8)

**Given** the Tester adds a Marker
**When** the action is taken
**Then** a Marker event is emitted into the action stream established in Story 1.11, recorded on the shared session clock (Story 1.7) at that exact moment

**And** all HUD controls are keyboard operable with visible focus and are announced via the shared announcement grammar (UX-DR15), not color alone

### Story 1.15: Capture Health Visibility

As a Tester,
I want to see overall and per-stream Capture Health while recording,
So that I know immediately if a stream is degraded or has stopped, instead of finding out after the fact.

**Acceptance Criteria:**

**Given** an active Capture Session with its producers (Stories 1.9–1.12) reporting status
**When** the HUD (Story 1.14) is open
**Then** it communicates overall session health and per-stream health (e.g., healthy, degraded, stopped) using text plus a non-color cue (FR-7, NFR-16)

**Given** a single stream degrades (e.g., a producer starts dropping events)
**When** health is evaluated
**Then** that stream's health reflects the degradation without misrepresenting the health of unaffected streams (NFR-8's partial-capture labeling)

**And** the Capture Health popover (UX-DR3) exposes enough detail per stream to distinguish "healthy," "degraded with preserved gap," and "stopped"

### Story 1.16: Pause and Resume Semantics

As a Tester,
I want Pause to consistently stop capture and Resume to continue the same session,
So that I can step away or skip an irrelevant section without losing or corrupting the recording.

**Acceptance Criteria:**

**Given** an active Capture Session with its producers (Stories 1.9–1.12) running
**When** the Tester presses Pause (Story 1.14's control)
**Then** the configured telemetry producers and the media timeline stop consistently together — no stream continues capturing after Pause is acknowledged (FR-8)

**Given** a paused Capture Session
**When** the Tester presses Resume
**Then** the same session continues (not a new session), and the session clock (Story 1.7) accounts for the paused interval correctly (FR-8, AD-6)

**Given** rapid Pause/Resume toggling
**When** commands are issued
**Then** the lifecycle state machine treats them as one compare-and-swap sequence — no duplicate pause or resume side effects (AD-4)

**And** Pause/Resume commands are acknowledged within 250ms at the UI boundary (NFR-1)

### Story 1.17: Stop, Finalize, and Enter Review

As a Tester,
I want Stop to reliably finalize my session and take me into Review,
So that I always end up with a complete, reviewable recording rather than an ambiguous in-between state.

**Acceptance Criteria:**

**Given** an active or paused Capture Session (Story 1.16)
**When** the Tester presses Stop
**Then** stop intent is persisted first, before any stream is torn down (AD-4)

**Given** stop intent is persisted
**When** finalization runs
**Then** the session transitions through an explicit finalizing state, deriving final status from every selected stream (Stories 1.9–1.12), before Review opens (FR-9)

**Given** finalization completes
**When** Review opens
**Then** the Tester lands in Review for that specific session with no additional navigation required

**And** if the browser or extension is interrupted mid-finalization, the durable stop intent ensures the session finalizes correctly on next startup (feeds Story 1.21's recovery)

### Story 1.18: Configurable Safety Limits

As a Tester,
I want Tracet to enforce a configurable duration and storage-growth limit,
So that an unattended or forgotten recording can't silently consume unbounded disk space or run forever.

**Acceptance Criteria:**

**Given** a configured duration limit
**When** an active session reaches it
**Then** Tracet stops the session automatically through the same durable Stop path as Story 1.17 (FR-10)

**Given** a configured storage-growth limit
**When** an active session's storage footprint approaches it
**Then** Tracet applies the same limit enforcement, independent of elapsed time

**Given** default limits
**When** no explicit configuration is made
**Then** Tracet uses a validated safe default (bounded by the Phase 0 60-minute/2-GiB benchmark) rather than being unbounded by default

**And** the Tester can adjust the limit in Settings, with the new value taking effect for the next session

### Story 1.19: Storage-Quota Pressure Handling

As a Tester,
I want Tracet to react to storage pressure before writes fail,
So that I get a clean, understood stopping point instead of silent data loss.

**Acceptance Criteria:**

**Given** an active Capture Session with producers (Stories 1.9–1.12) writing evidence
**When** storage quota pressure is detected
**Then** Tracet applies the Tester's configured policy before any write actually fails (FR-19)

**Given** the storage-pressure policy triggers
**When** it acts
**Then** it preallocates fixed-size per-stream gap journals with one terminal slot before Start (Story 1.8), so a saturation event writes one open-ended gap and stops only that specific producer — other streams continue (AD-22)

**Given** storage pressure resolves
**When** capacity is recovered
**Then** Tracet does not auto-delete existing evidence without prior explicit opt-in (AD-22)

**And** the Tester sees a clear, specific warning naming which stream stopped and why, not a generic failure

### Story 1.20: Durable Session Reconstruction After Suspension

As a Tester,
I want my active session to survive popup closure or service-worker suspension,
So that a normal browser behavior doesn't silently kill my recording.

**Acceptance Criteria:**

**Given** an active Capture Session with its full lifecycle (Stories 1.8, 1.16, 1.17) and producers (Stories 1.9–1.12) running
**When** the popup is closed or the service worker is suspended
**Then** the session can be fully reconstructed from durable records on next wake (FR-16)

**Given** reconstruction occurs
**When** state is derived
**Then** it is derived from durable records after process restart, not from in-memory state that no longer exists (NFR-7)

**Given** service-worker listeners must survive suspension
**When** the worker restarts
**Then** listeners are registered synchronously and durable scheduling uses alarms, not timers (AD-12)

**And** no acknowledged event or media chunk is lost across a tested popup-closure or suspension scenario (NFR-5)

### Story 1.21: Startup Recovery of Unclean Sessions

As a Tester,
I want Tracet to detect a session that didn't finalize cleanly and offer me a real choice,
So that a crash or forced browser close doesn't silently destroy or corrupt my evidence.

**Acceptance Criteria:**

**Given** Tracet starts up
**When** a session exists whose stop/finalize sequence did not complete
**Then** Tracet detects it and offers Recover, Review Partial Session, or Delete (FR-18)

**Given** the Tester chooses Recover
**When** recovery runs
**Then** the session resumes from its last durable state consistent with Story 1.20's reconstruction

**Given** the Tester chooses Review Partial Session
**When** they proceed
**Then** they enter Review with all streams correctly labeled per their actual completeness (NFR-8's partial-capture labeling)

**And** the Tester choosing Delete removes the session through a resumable-tombstone deletion path (the same mechanism later reused and extended by Epic 2's Library and retention management, Stories 2.5–2.6)

### Story 1.22: Local Review Investigation

As a Tester,
I want to play back video, navigate a shared timeline, inspect/filter streams, and edit title/markers,
So that I can investigate my own session immediately without exporting first.

**Acceptance Criteria:**

**Given** a finalized Capture Session (Story 1.17) with its Evidence Streams (Stories 1.9–1.12)
**When** Review opens
**Then** the Tester can play video, navigate a shared timeline synchronized via the session clock (Story 1.7), and seek across all captured streams together (FR-20)

**Given** Review is open
**When** the Tester inspects streams
**Then** they can filter Evidence Streams and inspect individual events

**Given** Review is open
**When** the Tester edits the session
**Then** they can edit the title and short context, and add or edit Markers, with changes persisted durably

**And** Review at this stage shows all evidence unfiltered by privacy protection — redaction/exclusion is Epic 2's Review-protection layer (Story 2.1), not duplicated here

## Epic 2 Stories

### Story 2.1: Reversible Evidence Protection

As a Tester,
I want to exclude an event, redact a field/value, or exclude an entire stream before sharing my session,
So that I can remove sensitive data without destroying the underlying recording.

**Acceptance Criteria:**

**Given** a finalized session in Review
**When** the Tester excludes an event, redacts a specific field/value, or excludes an entire Evidence Stream
**Then** the action is recorded as a reversible protection projection over the evidence, not a mutation of the underlying immutable evidence (FR-22, AD-3's evidence-immutability rule)

**Given** a protection action is applied
**When** the Tester later undoes it
**Then** the original data is fully restored, because nothing was destructively deleted

**Given** a stream is excluded
**When** later views (Review, Export Review) render
**Then** that exclusion is consistently respected everywhere the protected projection is used (AD-9's "protected projection for Copy and Export")

**And** protection actions are available directly from the same Review surface used in Story 1.22, not a separate mode

### Story 2.2: Privacy and Gap Review Before Export

As a Tester,
I want a mandatory summary of what's included, what's sensitive, what's redacted, and what's missing before I export,
So that I never export evidence I didn't mean to share.

**Acceptance Criteria:**

**Given** the Tester initiates export
**When** the Export Review screen renders
**Then** it shows included streams, sensitive-data warnings, applied redactions (from Story 2.1), and known gaps (from Stories 1.13/1.19) before any file is produced (FR-21)

**Given** a stream contains unredacted sensitive-looking content (e.g., a captured network body)
**When** Export Review renders
**Then** a specific plaintext/privacy warning is shown, not a generic notice (UX-DR12)

**Given** the Tester has not yet reviewed this summary
**When** they attempt to export
**Then** export cannot proceed — Export Review is a mandatory gate, not a dismissible step

**And** the summary reflects the current state of protections applied in Story 2.1 exactly, with no stale cache

### Story 2.3: Deterministic `.traceit` Archive Export

As a Tester,
I want to export one self-describing `.traceit` file,
So that I have a single portable artifact that fully represents my reviewed, protected session.

**Acceptance Criteria:**

**Given** the Tester confirms Export Review (Story 2.2)
**When** export runs
**Then** Tracet produces one self-describing `.traceit` Archive containing the protected projection of the session (FR-23)

**Given** the same session and protection state
**When** exported twice
**Then** the Archive writer produces a deterministic output — no export is treated as more or less authoritative than another (AD-10)

**Given** export writes the Archive
**When** it assembles content
**Then** it uses bounded temporary state (not one giant in-memory buffer) via the bounded ZIP implementation selected in Phase 0

**Given** the Archive writer completes
**When** the `.traceit` file is finalized
**Then** it is a valid ZIP-format container per the Phase 0-selected bounded-memory ZIP implementation — this is not a separate export format, it *is* the `.traceit` file

**And** the Archive is versioned independently of the extension's application version (NFR-18, AD-11)

### Story 2.4: Export Progress, Cancellation, and Safe Retry

As a Tester,
I want to see export progress, cancel before the file downloads, and retry if something goes wrong,
So that a large export doesn't feel stuck or force me to lose the underlying session.

**Acceptance Criteria:**

**Given** an export is running
**When** the Tester watches it
**Then** Tracet reports progress rather than showing an indefinite spinner (FR-24)

**Given** the Tester cancels before the final download
**When** cancellation is triggered
**Then** no partial file is delivered, and the underlying Capture Session remains available for retry, untouched (FR-24)

**Given** export fails partway (e.g., disk pressure mid-write)
**When** failure is detected
**Then** the Tester sees a specific cause, confirmation the source session is preserved, and one clear retry action (NFR-33's operational-language contract)

**Given** export completes, is cancelled, or fails
**When** cleanup runs
**Then** any temporary delivery URL is revoked, writers are closed, and incomplete temporary output is removed — without ever touching the source Capture Session (AC-24.6)

**And** on successful completion, the browser download is offered with a deterministic filename derived from the session title and date, and retry after failure or cancellation produces the same deterministic output guarantee as Story 2.3

### Story 2.5: Local Session Library Management

As a Tester,
I want to list, reopen, rename, export, and delete my local Capture Sessions,
So that I can manage my recordings without hunting through files manually.

**Acceptance Criteria:**

**Given** one or more finalized sessions exist
**When** the Library view opens
**Then** the Tester sees all local Capture Sessions with enough summary info to identify each (FR-28)

**Given** a session in the Library
**When** the Tester reopens, renames, exports, or deletes it
**Then** each action operates on that specific session correctly and durably (FR-28)

**Given** the Tester deletes a session
**When** deletion is confirmed
**Then** it uses a resumable-tombstone deletion mechanism (consistent with Story 1.21's recovery-flow Delete option), not an immediate hard delete

**And** the Library reflects session state changes (e.g., a session becoming reviewable after finalization) without requiring a manual refresh

### Story 2.6: Storage Use, Retention Control, and Durable Deletion

As a Tester,
I want to see my storage use and control retention myself, with no hidden automatic deletion,
So that I stay in control of what evidence exists on disk.

**Acceptance Criteria:**

**Given** the Settings/Library view
**When** the Tester checks storage
**Then** they can inspect current local storage use and see retention policy state, with automatic deletion off by default (FR-32, UX-DR7)

**Given** the Tester initiates a retention cleanup
**When** the candidate list is generated
**Then** it shows a full preview of exactly what will be deleted, excluding active, processing, or recoverable sessions (UX-DR7)

**Given** the Tester confirms deletion
**When** it runs
**Then** deletion proceeds via the same resumable-tombstone mechanism established in Story 2.5, with persistent progress — an interrupted deletion can resume rather than leaving orphaned state (AD-4's tombstone rule)

**And** after deletion completes, focus and the Library view land in a deterministic, accessible post-delete state (UX-DR7)

### Story 2.7: Privacy-Safe Operational Diagnostics

As a Tester,
I want to inspect and export sanitized operational diagnostics separately from my captured evidence,
So that I can report a Tracet bug without exposing my recorded session content.

**Acceptance Criteria:**

**Given** the Tester opens Diagnostics
**When** it renders
**Then** it shows sanitized operational data only — no captured evidence content and no identity-bearing data ever appears (FR-33, AD-17)

**Given** the Tester exports diagnostics
**When** export runs
**Then** it produces a local, network-free, non-`.traceit` file distinct from evidence Archives (UX-DR8)

**Given** diagnostics accumulate over time
**When** retention is evaluated
**Then** a disclosed retention window (7-day/10-MiB, per UX-DR8) applies, and the Tester can clear diagnostics on demand

**And** diagnostics export/clear reports success or failure with the same named-outcome operational language as other flows (NFR-33)

## Epic 3 Stories

### Story 3.1: Hostile Archive Validation Before Rendering

As a Developer,
I want the Viewer to fully validate a `.traceit` file before rendering anything,
So that opening an untrusted or corrupted Archive can never compromise my machine or silently show wrong data.

**Acceptance Criteria:**

**Given** a `.traceit` file is opened in the Viewer
**When** validation runs
**Then** file type, schema support, required entries, size limits, and checksums are all verified before any rendering begins (FR-25)

**Given** the Archive contains a path-traversal attempt or a decompression-bomb pattern
**When** validation runs
**Then** it is rejected outright with a specific cause, never partially processed (NFR-11)

**Given** the Archive contains a Report with embedded HTML/script-like content
**When** it is rendered
**Then** nothing from the Report is ever injected as executable HTML/script into the Viewer (NFR-11)

**And** every validation failure uses the exact hostile-input failure grammar (UX-DR13): heading, unchanged-original statement, one registered action, cause/preservation/retry copy — never a false success state

### Story 3.2: Current and Legacy Archive Compatibility

As a Developer,
I want the Viewer to open both the current and older-but-supported `.traceit` schema versions,
So that an Archive exported from an older Tracet version still opens correctly.

**Acceptance Criteria:**

**Given** a `.traceit` file at schema v1.0 or v1.1
**When** it is opened
**Then** an isolated compatibility adapter for that version renders it correctly (FR-26)

**Given** the current schema and its two previous major versions
**When** any of them is opened within 24 months of that major's release
**Then** they all render correctly through their respective isolated adapters (FR-26, AD-11)

**Given** a schema version outside supported range
**When** it is opened
**Then** the Viewer fails clearly and specifically rather than attempting a best-effort partial render

**And** each adapter is verified against a signed golden fixture for its schema version, not just the current schema's fixtures

### Story 3.3: Developer Investigation Tools

As a Developer,
I want to filter, inspect, copy, and control playback speed while investigating a Report,
So that I can efficiently find the specific evidence relevant to my bug.

**Acceptance Criteria:**

**Given** an opened, validated Report
**When** the Developer investigates
**Then** they can filter by stream, severity, method, and status, and by free text (FR-27)

**Given** a specific event
**When** the Developer inspects it
**Then** full details are shown and a sanitized summary can be copied without exposing anything Story 2.1's protections excluded (FR-27, AD-9's protected-projection rule)

**Given** video is present
**When** the Developer plays it back
**Then** they can change playback speed while staying synchronized to the shared session clock (FR-27)

**And** the Evidence grid remains accessible and performant at 10,000 events (NFR-3), with one accessible tab-stop and the exact keyboard model from UX-DR10

### Story 3.4: Viewer Packaging and Responsive Investigation

As a Developer,
I want the Viewer to work as a standalone, offline, browser-neutral bundle at any reasonable window size,
So that I can investigate a Report without installing the recorder extension or resizing my browser just right.

**Acceptance Criteria:**

**Given** the Viewer is distributed
**When** it is opened
**Then** it runs fully offline with no recorder-only controls present — only the read-only investigation capability set (FR-27, AD-13, UX-DR10)

**Given** the Viewer window is 768px or wider
**When** it renders
**Then** the full investigation layout is available and usable

**Given** the Viewer window is narrower than 768px
**When** it renders
**Then** it shows a clear wider-window message plus a keyboard-operable "Download original Report" action, rather than a broken partial layout (NFR-32, UX-DR11)

**And** the Viewer is verified against the Chromium/Firefox/WebKit/Safari-class matrix (AD-16, UX-DR16), with any untested cell marked Unverified rather than assumed working

## Epic 4 Stories

### Story 4.1: Evidence-Safe Extension Updates

As a Tester,
I want an extension update to never destroy, orphan, or corrupt my local evidence,
So that I can trust Tracet across Chrome's automatic update cycle.

**Acceptance Criteria:**

**Given** a published Tracet update installs
**When** it runs
**Then** existing IndexedDB data survives via forward-only tested migrations that preserve prior data and refuse downgrade writes (FR-29, AD-11)

**Given** a Capture Session is active when Chrome updates the extension mid-use
**When** the update takes effect
**Then** the active session finalizes safely rather than corrupting or silently losing data (FR-29)

**Given** a migration is required
**When** it runs
**Then** it is covered by a tested migration path with a fixture proving prior-version data survives intact

**And** no update path ever requires or performs a destructive schema change without a preserving migration first

### Story 4.2: First-Run and Update Communication

As a Tester,
I want clear, nonblocking communication about what Tracet does on first run and what changed on update,
So that I understand the product and any impact to my evidence without being blocked from working.

**Acceptance Criteria:**

**Given** first run
**When** the Tester opens Tracet
**Then** they see a nonblocking explanation of capture and data handling that never blocks the core workflow (FR-34)

**Given** an update changes behavior that affects the Tester's evidence or privacy posture
**When** the update completes
**Then** Tracet explains the effect using a nonblocking, versioned header notice (FR-34, UX-DR9)

**Given** an update changes the privacy/consent policy materially
**When** the notice is shown
**Then** it routes into the same consent flow from Story 1.6 rather than silently applying the new policy

**And** all such notices accumulate in a durable Product notices history the Tester can revisit (UX-DR9)

### Story 4.3: Reproducible Clean Builds and Signed Release Provenance

As an implementation and release team,
I want two clean builds from the same commit to be byte-identical, and the signed artifact to carry verifiable provenance,
So that what ships is provably exactly what was reviewed — nothing injected in between.

**Acceptance Criteria:**

**Given** the same commit, lockfile, toolchain image, locale, and source-date epoch
**When** two clean builds are produced
**Then** the unsigned extension and Viewer payloads are byte-identical (NFR-39)

**Given** byte-identical unsigned builds are confirmed
**When** signing occurs
**Then** signing and store wrapping happen only after that comparison passes, never before (NFR-39)

**Given** a release candidate
**When** it is packaged
**Then** it includes a detached signed compatibility/provenance manifest and artifact/SBOM hashes (AD-21)

**And** dependencies come only from the immutable lockfile, pass license allowlisting and vulnerability review, with any moderate-or-higher vulnerability exception explicitly owned, justified, and time-boxed (NFR-38)

### Story 4.4: Store Listing, Policy Records, and Staged Publication

As an implementation and release team,
I want accurate store metadata, published policy documents, and staged publication for both the recorder and the Viewer,
So that the release is compliant, truthful, and safely rolled out.

**Acceptance Criteria:**

**Given** a release candidate
**When** the store listing is prepared
**Then** it includes truthful metadata, real-product screenshots, required icons, privacy/support URLs, permission explanations, and reviewer steps (NFR-30)

**Given** the extension requests permissions
**When** the listing and in-product copy are checked
**Then** every permission is necessary for an implemented feature and carries a written justification in both places (NFR-13, NFR-23)

**Given** the Viewer is published
**When** publication occurs
**Then** it is distributed as a signed HTTPS ZIP with a SHA-256 checksum and a publicly documented, owned verification key with rotation history (NFR-40, AD-16)

**And** prior compatible artifacts are retained for rollback, and staged publication does not remove rollback capability at any point (AD-21)

### Story 4.5: Final Cross-Product Verification and Release Gate

As an implementation and release team,
I want release to require zero unverified criteria and no unresolved critical/high findings across the whole product,
So that "released" always means fully verified, never "verified except for the parts we skipped."

**Acceptance Criteria:**

**Given** a release candidate
**When** `yarn verify:release` runs (the authority established in Story 1.2)
**Then** it regenerates a schema-validated verdict bound to the current manifest, commit, lockfile/toolchain, run, and evidence hashes (AD-20)

**Given** any `AC-*`, `NFR-*`, `UX-*`, or `ARCH-*` identifier remains unverified
**When** the release gate evaluates
**Then** release is blocked — zero unverified identifiers is a hard requirement (NFR-34)

**Given** external scanners (e.g., SonarQube) produce findings
**When** the gate evaluates them
**Then** they are treated as non-authoritative feedback, never as required evidence overriding the internal verification manifest (AD-20)

**And** release additionally requires no unresolved critical/high privacy, security, accessibility, data-loss, or store-policy findings, plus reproducible build output and retained rollback artifacts (NFR-34)

