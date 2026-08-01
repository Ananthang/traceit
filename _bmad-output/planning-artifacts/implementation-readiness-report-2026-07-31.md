---
stepsCompleted:
  - step-01-document-discovery
  - step-02-prd-analysis
  - step-03-epic-coverage-validation
  - step-04-ux-alignment
  - step-05-epic-quality-review
  - step-06-final-assessment
readinessStatus: NOT READY
assessor: Codex — BMad Implementation Readiness
filesIncluded:
  prd:
    - /Users/ananthan/Projects/extenstion/traceit/_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md
  architecture:
    - /Users/ananthan/Projects/extenstion/traceit/_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md
  epics:
    - /Users/ananthan/Projects/extenstion/traceit/_bmad-output/planning-artifacts/epics.md
  ux:
    - /Users/ananthan/Projects/extenstion/traceit/_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md
    - /Users/ananthan/Projects/extenstion/traceit/_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md
---

# Implementation Readiness Assessment Report

**Date:** 2026-07-31
**Project:** traceit

## Document Inventory

### PRD

- `prds/prd-traceit-2026-07-28/prd.md` — 103,283 bytes; modified 2026-07-31 19:16:12 +0530

### Architecture

- `architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — 35,858 bytes; modified 2026-07-31 22:18:46 +0530

### Epics and Stories

- `epics.md` — 339,385 bytes; modified 2026-07-31 23:18:56 +0530

### UX Design

- `ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — 68,569 bytes; modified 2026-07-31 21:47:11 +0530
- `ux-designs/ux-traceit-2026-07-29/DESIGN.md` — 16,880 bytes; modified 2026-07-31 21:47:11 +0530

### Discovery Notes

- No standard sharded document sets with `index.md` were found.
- Older top-level recreation artifacts and `_backup-2026-07-28-pre-reconcile` copies were excluded by user confirmation.

## PRD Analysis

### Functional Requirements

- **FR-1 — Readiness check:** The Tester can see the target tab/source, required permissions, storage readiness, and selected Evidence Streams before starting UJ-1.
- **FR-2 — Capture options:** The Tester can enable or disable video, audio, console, network metadata, network bodies, and user actions before capture.
- **FR-3 — Session identity:** The Tester can provide a session title and optional short context before or after capture.
- **FR-4 — User-mediated source selection:** Tracet starts media capture only after an explicit user action and presents the browser's supported source-selection flow.
- **FR-5 — Single active Capture Session:** The Tester can start only one Capture Session per browser profile at a time.
- **FR-6 — Recording controls:** For UJ-1, the HUD displays elapsed active time and provides controls to pause, resume, add a Marker, and stop recording.
- **FR-7 — Capture health:** The HUD communicates overall and per-stream Capture Health during recording.
- **FR-8 — Pause semantics:** Pause stops the configured telemetry and media timeline consistently; resume continues the same Capture Session.
- **FR-9 — Stop and finalize:** Stopping transitions through an explicit finalizing state and then opens Review.
- **FR-10 — Recording limits:** Tracet enforces a configurable safety limit for duration and storage growth.
- **FR-11 — Synchronized evidence:** Every Evidence Stream uses a common session-relative clock suitable for cross-panel seeking in UJ-2.
- **FR-12 — Console evidence:** Tracet captures the console level, safely serialized arguments, source context when available, and a timestamp.
- **FR-13 — Network evidence:** For fetch and XHR, Tracet captures the request method, sanitized URL, timing, outcome or status, and selected header and body fields.
- **FR-14 — User action evidence:** Tracet captures meaningful clicks, submits, scroll milestones, navigation, and Markers without storing raw passwords or unrestricted typed values.
- **FR-15 — Media evidence:** Tracet records the selected visual source and optional audio in bounded chunks.
- **FR-16 — Durable session source of truth:** The active Capture Session can be reconstructed after popup closure or service-worker suspension for UJ-3.
- **FR-17 — Delivery guarantees:** Captured events have stable IDs and can be retried without creating duplicates.
- **FR-18 — Interrupted-session recovery:** On startup, Tracet detects sessions that did not finalize cleanly and offers Recover, Review Partial Session, or Delete.
- **FR-19 — Storage pressure:** Tracet detects quota pressure before writes fail and applies the user's configured policy.
- **FR-20 — Review workspace:** The Tester can play video, navigate a shared timeline, inspect and filter Evidence Streams, edit the title and context, and add or edit Markers.
- **FR-21 — Required privacy review:** Every export passes through a Review summary that shows included streams, sensitive-data warnings, redactions, and known gaps.
- **FR-22 — Redaction controls:** The Tester can exclude an event, redact a field/value, or exclude an entire Evidence Stream from the Report.
- **FR-23 — Versioned export:** The Tester can export one self-describing `.tracet` Archive.
- **FR-24 — Safe export completion:** Export reports progress, supports cancellation before final download, and leaves the Capture Session available for retry.
- **FR-25 — Import validation:** The Viewer validates file type, schema support, required entries, limits, and checksums before rendering UJ-2.
- **FR-26 — Backward compatibility:** Through isolated compatibility adapters, the Viewer supports v1.0 and v1.1 inputs and, thereafter, the current Archive schema and two previous major schemas for at least 24 months.
- **FR-27 — Investigation tools:** The Developer can filter by stream, severity, method, status, and text; inspect details; copy sanitized summaries; and change playback speed.
- **FR-28 — Session Library:** The Tester can list, reopen, rename, export, and delete local Capture Sessions.
- **FR-29 — Extension update continuity:** A published Tracet update must not destroy, orphan, or silently corrupt local evidence. Chrome updating the extension during use must not cause Tracet to fail.
- **FR-30 — Permission transparency:** The Tester can understand what Tracet is permitted to do and why, before and after installation.
- **FR-31 — Prominent disclosure and affirmative consent:** Before collecting any evidence, Tracet prominently explains the selected data classes, purpose, local persistence, export behavior, and applicable risk, and obtains affirmative informed consent.
- **FR-32 — Local retention and deletion controls:** The Tester can inspect local storage use and control retention without hidden automatic deletion.
- **FR-33 — Privacy-safe diagnostics and support:** The Tester can inspect and export sanitized operational diagnostics separately from captured evidence.
- **FR-34 — First-run and update communication:** Tracet explains capture and data handling without blocking the core workflow and explains update effects when user evidence may be affected.

**Total FRs: 34**

### Non-Functional Requirements

- **NFR-1:** Recording controls acknowledge commands within 250 ms at the UI boundary, excluding browser source-selection time.
- **NFR-2:** Capture adds no more than 10 ms p95 overhead to intercepted fetch/XHR calls in the reference workload.
- **NFR-3:** The Viewer renders and filters 10,000 events while remaining interactive.
- **NFR-4:** Media memory remains bounded by chunk size and in-flight acknowledgements rather than session duration.
- **NFR-5:** No acknowledged event or media chunk is lost during tested popup closure and service-worker suspension scenarios.
- **NFR-6:** All commands and writes are idempotent or carry conflict detection.
- **NFR-7:** Capture Session status is derived from durable records after process restart.
- **NFR-8:** Partial capture is labeled per stream and preserved when at least one useful stream exists.
- **NFR-9:** Authorization, Cookie, Set-Cookie, proxy credentials, common API-key headers, passwords, and browser authentication material are never persisted.
- **NFR-10:** Network bodies and typed values require explicit opt-in and enforce size/type limits.
- **NFR-11:** Archive parsing treats all content as untrusted, rejects path traversal and decompression bombs, and never injects Report HTML/scripts into the Viewer.
- **NFR-12:** No product analytics or captured evidence leaves the device in MVP.
- **NFR-13:** Extension permissions are minimized and justified in product copy and store documentation.
- **NFR-14:** Popup, HUD, Library, Review, and Viewer meet WCAG 2.2 AA for applicable web content.
- **NFR-15:** All commands are keyboard operable; focus order follows reading order; visible focus is never suppressed.
- **NFR-16:** Recording, pause, degradation, stop, and export states are announced and never rely on color alone.
- **NFR-17:** The HUD remains usable at 200% zoom and does not trap focus or block page interaction unexpectedly.
- **NFR-18:** Message and Archive schemas are versioned independently from the application version.
- **NFR-19:** Unsupported browser/API capabilities fail readiness checks before capture.
- **NFR-20:** Core session, protocol, repository, redaction, and Archive behavior is testable without rendering React.
- **NFR-21:** Tracet satisfies the Chrome Web Store single-purpose policy: one narrow, described purpose — capturing and packaging browser diagnostic evidence.
- **NFR-22:** Tracet ships no remotely hosted code and loads no remote resource at runtime, including fonts, styles, scripts, and analytics.
- **NFR-23:** Every requested permission is necessary for an implemented feature and carries a written justification published in the store listing and in-product.
- **NFR-24:** Tracet publishes an accurate privacy disclosure and data-use statement covering screen, audio, console, network, and interaction capture, consistent with the implemented behavior.
- **NFR-25:** The shipped package is reviewable: it contains readable, non-obfuscated code, with source maps available to the reviewer where required.
- **NFR-26:** The extension declares and honors a minimum supported Chrome version, and fails readiness cleanly on older browsers rather than misbehaving.
- **NFR-27:** All data collection complies with the Chrome Web Store disclosure and informed-consent baseline enforced from 2026-08-01, including local-only processing.
- **NFR-28:** Tracet publishes an accessible privacy policy with accurate collection/use/sharing/retention/deletion details and a Limited Use compliance statement.
- **NFR-29:** The extension uses a restrictive CSP, validates hostile page/cross-context input, narrows web-accessible resources, and contains no string-compiled or remotely hosted executable logic.
- **NFR-30:** Every store release includes truthful listing metadata, real-product screenshots, required icons, privacy/support URLs, permission explanations, reviewer steps, and working publisher contact details.
- **NFR-31:** All runtime surfaces work offline, with no loading state caused by an external resource and no analytics, update-time remote configuration, crash upload, or third-party SDK egress.
- **NFR-32:** Review and Viewer are fully usable at widths of 768 px and above; below 768 px the product explains the unsupported layout and provides a keyboard-operable Download original Report action.
- **NFR-33:** Operational language is calm and exact: every failure names the outcome, known cause, preserved evidence, and next action; no success claim is shown while an applicable warning or gap remains.
- **NFR-34:** Release requires zero unverified `AC-*`, `NFR-*`, `UX-*`, or `ARCH-*` identifiers, reproducible build output, retained rollback artifacts, and no unresolved critical/high privacy, security, accessibility, data-loss, or store-policy findings.
- **NFR-35:** Toolbar action/badge and Settings meet WCAG 2.2 AA and the same keyboard, focus, non-color, zoom, forced-colors, and reduced-motion requirements as the five source-owned product surfaces.
- **NFR-36:** Tracet never persists full host-page origins when a sanitized host or domain classification is sufficient; raw URLs and origin-bearing values follow the versioned privacy policy before persistence.
- **NFR-37:** Every input crossing a context, storage, permission, or Archive boundary is validated before any side effect; unknown versions or types and malformed payloads fail with stable typed errors.
- **NFR-38:** Release dependencies come from the immutable lockfile, pass license allowlisting and vulnerability review, and produce reproducible artifacts; any moderate-or-higher vulnerability exception is owned, justified, and time-boxed.
- **NFR-39:** Two clean builds from the same commit, lockfile, toolchain image, locale, and source-date epoch produce byte-identical unsigned extension and Viewer payloads; signing and store wrapping occur only after comparison.
- **NFR-40:** The separately distributed Viewer is published over HTTPS with a SHA-256 checksum and a detached signed release manifest whose verification key and rotation history are owned and publicly documented.

**Total NFRs: 40**

### Additional Requirements

- The build is greenfield and must not import the prior implementation's state topology, runtime behavior, or data as an implementation source.
- The MVP is local-first and offline: Chrome desktop recorder plus standalone browser-neutral Viewer; no accounts, cloud, analytics, integrations, collaboration, AI, monetization, or regulated-compliance claims.
- Every acceptance criterion is atomic, has one of `[UI]`, `[LOGIC]`, `[BROWSER]`, or `[MANUAL]` as its verification class, and must be individually implemented and traced or explicitly reported unverified.
- The Viewer/Archive, extension lifecycle, privacy review, redaction, disclosure/consent, local retention, diagnostics, accessibility, hostile-input validation, offline operation, Chrome Web Store readiness, dependency review, and reproducible-build constraints are release-contract requirements.
- Product-policy bounds are fixed for titles, console serialization, scroll milestones, privacy-safe target text, storage pressure, redaction replacement, Archive size/entry/path/ratio limits, Viewer performance, and local retention behavior.
- Approved product decisions OQ-1 through OQ-9 govern Viewer distribution, recording limits, body-capture policy, plaintext Archives, compatibility duration, audio consent, permission baseline, release ownership, and cadence.
- Release requires RA-1 end-to-end automation plus a manual confirmation and all 45 RA-2 production-gate criteria.
- The following release evidence remains required: public privacy/Limited Use/support/Viewer URLs; support and publisher contacts; signing-key and recovery custody; numeric minimum Chrome version; recorder and Viewer platform matrices; reference performance profiles; forbidden-secret and sensitive-query corpora; accessibility severity rubric; usability protocol; and final Data Inventory.
- Downstream planning must map every approved FR, NFR, UX, ARCH, and acceptance identifier to owning stories and verification classes without provisional or deferred completion.

### PRD Completeness Assessment

The PRD is textually complete, owner-approved, explicitly numbered, and unusually strong in acceptance-class and release-gate definition. It contains all declared **34 FRs**, **40 NFRs**, **49 release acceptance criteria**, **8 success metrics**, **3 counter-metrics**, and **9 approved product decisions**. Its remaining gaps are not missing product requirements; they are downstream traceability and operational release-evidence gaps. The PRD itself explicitly blocks feature implementation until UX, architecture, epics/stories, and verification ownership are reconciled and this readiness assessment returns **Ready**.

## Epic Coverage Validation

### Coverage Matrix

| FR Number | PRD Requirement | Epic Coverage | Status |
| --- | --- | --- | --- |
| FR-1 | The Tester can see the target tab/source, required permissions, storage readiness, and selected Evidence Streams before starting UJ-1. | Epic 1 — Readiness check | ✓ Covered |
| FR-2 | The Tester can enable or disable video, audio, console, network metadata, network bodies, and user actions before capture. | Epic 1 — Capture options | ✓ Covered |
| FR-3 | The Tester can provide a session title and optional short context before or after capture. | Epic 1 — Session identity | ✓ Covered |
| FR-4 | Tracet starts media capture only after an explicit user action and presents the browser's supported source-selection flow. | Epic 1 — User-mediated source selection | ✓ Covered |
| FR-5 | The Tester can start only one Capture Session per browser profile at a time. | Epic 1 — Single active Capture Session | ✓ Covered |
| FR-6 | For UJ-1, the HUD displays elapsed active time and provides controls to pause, resume, add a Marker, and stop recording. | Epic 2 — Recording controls | ✓ Covered |
| FR-7 | The HUD communicates overall and per-stream Capture Health during recording. | Epic 2 — Capture Health | ✓ Covered |
| FR-8 | Pause stops the configured telemetry and media timeline consistently; resume continues the same Capture Session. | Epic 2 — Pause semantics | ✓ Covered |
| FR-9 | Stopping transitions through an explicit finalizing state and then opens Review. | Epic 2 — Stop and finalize | ✓ Covered |
| FR-10 | Tracet enforces a configurable safety limit for duration and storage growth. | Epic 2 — Recording limits | ✓ Covered |
| FR-11 | Every Evidence Stream uses a common session-relative clock suitable for cross-panel seeking in UJ-2. | Epic 3 — Synchronized evidence | ✓ Covered |
| FR-12 | Tracet captures the console level, safely serialized arguments, source context when available, and a timestamp. | Epic 3 — Console evidence | ✓ Covered |
| FR-13 | For fetch and XHR, Tracet captures the request method, sanitized URL, timing, outcome or status, and selected header and body fields. | Epic 3 — Network evidence | ✓ Covered |
| FR-14 | Tracet captures meaningful clicks, submits, scroll milestones, navigation, and Markers without storing raw passwords or unrestricted typed values. | Epic 3 — User-action evidence | ✓ Covered |
| FR-15 | Tracet records the selected visual source and optional audio in bounded chunks. | Epic 3 — Media evidence | ✓ Covered |
| FR-16 | The active Capture Session can be reconstructed after popup closure or service-worker suspension for UJ-3. | Epic 2 — Durable session source of truth | ✓ Covered |
| FR-17 | Captured events have stable IDs and can be retried without creating duplicates. | Epic 3 — Delivery guarantees | ✓ Covered |
| FR-18 | On startup, Tracet detects sessions that did not finalize cleanly and offers Recover, Review Partial Session, or Delete. | Epic 2 — Interrupted-session recovery | ✓ Covered |
| FR-19 | Tracet detects quota pressure before writes fail and applies the user's configured policy. | Epic 2 — Storage pressure | ✓ Covered |
| FR-20 | The Tester can play video, navigate a shared timeline, inspect and filter Evidence Streams, edit the title and context, and add or edit Markers. | Epic 4 — Review workspace | ✓ Covered |
| FR-21 | Every export passes through a Review summary that shows included streams, sensitive-data warnings, redactions, and known gaps. | Epic 4 — Required privacy review | ✓ Covered |
| FR-22 | The Tester can exclude an event, redact a field/value, or exclude an entire Evidence Stream from the Report. | Epic 4 — Redaction controls | ✓ Covered |
| FR-23 | The Tester can export one self-describing `.tracet` Archive. | Epic 5 — Versioned export | ✓ Covered |
| FR-24 | Export reports progress, supports cancellation before final download, and leaves the Capture Session available for retry. | Epic 5 — Safe export completion | ✓ Covered |
| FR-25 | The Viewer validates file type, schema support, required entries, limits, and checksums before rendering UJ-2. | Epic 5 — Import validation | ✓ Covered |
| FR-26 | Through isolated compatibility adapters, the Viewer supports v1.0 and v1.1 inputs and, thereafter, the current Archive schema and two previous major schemas for at least 24 months. | Epic 5 — Backward compatibility | ✓ Covered |
| FR-27 | The Developer can filter by stream, severity, method, status, and text; inspect details; copy sanitized summaries; and change playback speed. | Epic 5 — Investigation tools | ✓ Covered |
| FR-28 | The Tester can list, reopen, rename, export, and delete local Capture Sessions. | Epic 4 — Session Library | ✓ Covered |
| FR-29 | A published Tracet update must not destroy, orphan, or silently corrupt local evidence. Chrome updating the extension during use must not cause Tracet to fail. | Epic 6 — Extension update continuity | ✓ Covered |
| FR-30 | The Tester can understand what Tracet is permitted to do and why, before and after installation. | Epic 1 — Permission transparency | ✓ Covered |
| FR-31 | Before collecting any evidence, Tracet prominently explains the selected data classes, purpose, local persistence, export behavior, and applicable risk, and obtains affirmative informed consent. | Epic 1 — Prominent disclosure and affirmative consent | ✓ Covered |
| FR-32 | The Tester can inspect local storage use and control retention without hidden automatic deletion. | Epic 4 — Local retention and deletion controls | ✓ Covered |
| FR-33 | The Tester can inspect and export sanitized operational diagnostics separately from captured evidence. | Epic 4 — Privacy-safe diagnostics and support | ✓ Covered |
| FR-34 | Tracet explains capture and data handling without blocking the core workflow and explains update effects when user evidence may be affected. | Epic 6 — First-run and update communication | ✓ Covered |

### Missing Requirements

- **Critical missing FRs:** None.
- **High-priority missing FRs:** None.
- **FR identifiers present in epics but absent from the PRD:** None.

### Coverage Statistics

- Total PRD FRs: **34**
- FRs claimed covered in epics: **34**
- Missing PRD FRs: **0**
- Extraneous epic FRs: **0**
- Parent-level FR coverage: **100%**

## UX Alignment Assessment

### UX Document Status

**Found and finalized.** The assessment used both confirmed UX artifacts:

- `ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — final, updated 2026-07-31; owns interaction, state, accessibility, capability, and verification behavior.
- `ux-designs/ux-traceit-2026-07-29/DESIGN.md` — final, updated 2026-07-31; owns tokens, typography, layout, elevation, shapes, and component visuals.

The UX contract contains permanent criteria `UX-01` through `UX-380`, exact accessible-name/role registries, a Review/Viewer capability matrix, host-context and toolbar release matrices, and a state/viewport/theme/test matrix.

### UX ↔ PRD Alignment

- The UX macro journey `Prepare → Capture → Finalize → Review → Protect → Export → Investigate` matches PRD journeys UJ-1 through UJ-3 and the RA-1 release journey.
- UX supplies explicit flows for all 34 functional requirements, including consent/re-consent (FR-31), retention (FR-32), diagnostics/support (FR-33), update communication (FR-34), permission denial/revocation (FR-30), and session deletion (FR-28).
- Privacy behavior aligns with the PRD: high-risk evidence defaults off; consent precedes collection; forbidden values are excluded before persistence; Review and Export share the protected projection; plaintext Archive risk is disclosed.
- Capture degradation, partial sessions, recovery, and preserved-evidence language align with PRD FR-7 through FR-19 and NFR-5 through NFR-8.
- Accessibility specifications operationalize PRD NFR-14 through NFR-17 and NFR-32/NFR-35 with keyboard, screen-reader, 200% zoom, contrast, forced-colors, reduced-motion, viewport, and focus-return requirements.
- Viewer behavior aligns with PRD FR-25 through FR-27: local validation precedes rendering, recipient investigation is read-only, and no recorder installation or Chrome API is required.
- The UX-owned accessible single-column Viewer below 768 px extends the PRD's below-width explanation/download behavior. This is an explicitly numbered UX interaction refinement and is covered by architecture and epics, not an unowned feature.

### UX ↔ Architecture Alignment

- Architecture frontmatter explicitly binds `FR-1..FR-34`, `NFR-1..NFR-40`, and `UX-01..UX-380`.
- AD-13 supports exclusive surface ownership and the Review/Viewer capability split; AD-18 supports the source-owned shadcn/Radix, Tailwind-token, Lucide, and native-control system in DESIGN/EXPERIENCE.
- AD-3 through AD-6 support durable projections, Capture Health, recovery, common-clock seeking, and fixed timeline behavior.
- AD-7/AD-8 support the isolated closed-Shadow-DOM HUD, bounded recorder, hostile-page behavior, and capture lifecycle.
- AD-9/AD-10 support privacy-first persistence, reversible protected projections, local export, hostile Archive validation, and browser-neutral Viewer behavior.
- AD-12, AD-15, AD-16, and AD-21 support local assets, offline operation, permission/release verification, accessibility/performance matrices, signed Viewer distribution, and provenance.
- Architecture assigns implementation locations for every product surface and major capability and includes the required performance, security, accessibility, and release verification layers.

### Alignment Issues

#### HIGH — Consent persistence and source-picker ordering conflict

- **UX contract:** `UX-186` and EXPERIENCE Interaction Primitives require `Agree and choose source` to start consent persistence and invoke the browser source picker synchronously in the same trusted activation task without awaiting storage. Session creation and stream attachment wait for both outcomes; persistence failure discards the selected source.
- **Architecture contract:** AD-9 says missing policy or current consent fails closed **before source selection or persistence**, requiring current consent before the picker is entered.
- **PRD contract:** AC-31.12 blocks capture when consent cannot be persisted, while AC-4.1 requires media capture to remain within user activation. It does not resolve whether the picker may precede durable consent.
- **Impact:** Implementers cannot satisfy both the UX one-action trusted-gesture chain and AD-9's pre-selection durable-consent ordering. This creates divergent privacy and browser-activation implementations at the start of every capture.
- **Required resolution:** Amend either AD-9 to allow provisional source selection while prohibiting session creation, stream attachment, and evidence collection until consent persistence succeeds, or revise UX to use a separate post-persistence user action for source selection. The PRD/UX/architecture/story acceptance criteria must state the same atomic ordering.

### Warnings

- Public privacy/support/Viewer URLs, exact platform/version matrices, accessibility manual-test protocol, final Data Inventory/taxonomies, and reference performance profiles remain release-evidence inputs. Their absence blocks the dependent release gates but is not evidence that the UX or architecture omitted the required product behavior.
- No mockup or wireframe is promoted; UX is intentionally spine-based. This is acceptable because exact states, controls, roles, accessible names, responsive behavior, tokens, and verification matrices are specified textually.

## Epic Quality Review

### Review Scope

- Epics reviewed: **7** (`Epic 0` through `Epic 6`)
- Stories reviewed: **74**
- BDD triplets present: **544 Given / 544 When / 544 Then**
- Parent FR coverage remains **34/34**, but parent coverage does not cure the sequencing and atomic-ownership defects below.

### Epic-Level Compliance

| Epic | User-value focus | Independence | Quality verdict |
| --- | --- | --- | --- |
| Epic 0 — Foundation Workstream | Fails: explicitly an enabling technical workstream and owns no FR | Precedes all product value | 🔴 Technical epic; must not be represented as a user-value epic |
| Epic 1 — Tester Authorizes and Safely Starts Capture | User-oriented title and goal | Fails: durable consent/session creation and active-session projection require later Epic 2 infrastructure; useful capture also requires Epic 3 producers | 🔴 Hidden forward dependencies; cannot stand alone |
| Epic 2 — Tester Controls and Recovers a Durable Recording | User-oriented title and goal | Fails: pause, limits, finalization, and storage-pressure behavior require recorder/evidence producers planned in Epic 3 | 🔴 Hidden forward dependencies; cannot stand alone |
| Epic 3 — Tester Captures Synchronized, Privacy-Filtered Evidence | Clear user outcome at epic completion | Uses only prior-epic and earlier within-epic prerequisites | 🟠 Outcome is valid, but many stories are technical components rather than independently valuable slices |
| Epic 4 — Tester Reviews, Protects, and Manages Local Evidence | Clear user outcome | Depends only on prior work | 🟠 Generally sound ordering; several policy/domain stories are enabling tasks paired with later UI stories |
| Epic 5 — Developer Opens and Investigates a Portable Report | Clear user outcome | Depends only on prior work | 🟠 Sound main outcome, but Story 5.6 introduces unapproved functionality |
| Epic 6 — Users Receive a Verifiable Production Release | Indirect user/release value | Depends only on prior work | 🔴 Primarily a technical/release-verification epic with oversized gate stories and an unresolved architecture conflict |

### 🔴 Critical Violations

#### C1 — Epic 0 is a technical epic with no user value

The document explicitly describes Epic 0 as an “enabling workstream, not a user-value epic, and owns no FR,” but then structures it as `## Epic 0` with 13 stories. Its stories cover project setup, registry generation, boundary enforcement, test harnesses, security gates, capability spikes, packaging, and provenance. This violates the workflow rule that epics deliver user outcomes rather than technical milestones.

**Remediation:** Reclassify Epic 0 as a prerequisite/enabling-work plan outside the user-value epic sequence, or distribute the minimum enabling work into the first user-value stories. Preserve S-identifiers only where the bounded outcome remains unchanged.

#### C2 — Epic 1 and Epic 2 contain hidden forward dependencies

The written prerequisite lines claim only completed earlier dependencies, but the behavior cannot be implemented in that order:

- Story 1.2 (`S-111`) requires durable affirmative-consent evidence in IndexedDB, while the canonical IndexedDB schema and transaction base are not created until Story 2.3 (`S-103`).
- Story 1.3 (`S-201`) owns AC-1.8, which requires readiness derived from durable state, but canonical session/health projections are not created until Story 2.4 (`S-106`).
- Story 1.5 (`S-202`) says the coordinator derives durable state and exposes one active-session projection, yet the state machine (`S-101`), protocol (`S-102`), schema (`S-103`), and projection contract (`S-106`) are all later Epic 2 stories.
- Story 1.6 (`S-113`) activates a durable session before the transactional session state machine and persistence base exist.
- Story 2.8 (`S-205`) promises Pause halts every enabled producer, but media and evidence producers are implemented later in Epic 3.
- Story 2.12 (`S-210`) promises enforced duration/storage auto-stop, but the bounded media recorder is later Story 3.5 (`S-203`).

**Impact:** Epic 1 cannot safely start capture by itself, and Epic 2 cannot control a real recording without Epic 3. This breaks epic independence and makes several stories impossible to complete without future work or provisional evidence.

**Remediation:** Re-sequence the state machine, protocol, persistence, projections, and minimal recorder/producer slice before any story that claims durable Start/Pause/Stop/limit behavior. Prefer vertical user-value slices that include the minimum storage, runtime, UI, and tests required for a complete outcome.

#### C3 — Atomic criteria have multiple owning stories

Architecture AD-15 and PLAN-R4 require exactly one owning story per atomic criterion. The epic plan assigns overlapping scopes, including:

- AC-2.2: `S-108` and the AC-2.1..AC-2.6 range in `S-201`.
- AC-10.1: `S-108` and the AC-10.1..AC-10.4 range in `S-210`.
- AC-31.3 and AC-31.12: `S-112` and `S-113`.
- AC-6.3: the AC-6.1..AC-6.7 range in `S-204` and explicit ownership in `S-206`.
- AC-9.2: `S-101` and `S-207`.
- AC-13.8: `S-304` and `S-305`.
- AC-26.4: `S-503` and the AC-26.1..AC-26.5 range in `S-504`.
- AC-27.1..AC-27.8: `S-403` and Viewer-scoped reuse in `S-503` without distinct atomic PRD identifiers.
- AC-28.4: the AC-28.2..AC-28.8 range in `S-401` and `S-501`.
- AC-30.5..AC-30.16: included by the AC-30.4..AC-30.16 range in `S-009` and again in `S-608`.

**Impact:** Traceability cannot produce one authoritative owner or verdict; story completion may double-count evidence or permit one story to pass on another's implementation.

**Remediation:** Build a machine-expanded atomic ownership table, split scope-specific criteria into separately owned IDs where necessary, and assign every atomic ID to exactly one story. Other stories may depend on or regression-test an ID but must not claim ownership.

#### C4 — Unresolved SonarQube architecture conflict is carried into executable stories

`PLAN-CONFLICT-1` states that AD-20's blocking SonarQube requirement conflicts with the user's success-without-SonarQube direction and requires an architecture amendment or explicit preservation decision **before final story acceptance criteria are frozen**. Nevertheless, AD-20 is assigned to Stories 0.8 (`S-006`) and 6.7 (`S-612`), and `S-612` makes SonarQube analysis blocking for merge and release.

**Impact:** The plan knowingly freezes acceptance criteria around an unresolved architecture decision. Teams cannot know whether local deterministic evidence is sufficient or CI SonarQube availability is a mandatory completion gate.

**Remediation:** Resolve the decision in architecture first, then reconcile PLAN-R11/PLAN-CONFLICT-1, AD-20, S-006, S-612, and every story's local-gate wording before implementation starts.

### 🟠 Major Issues

#### M1 — Story 5.6 adds unapproved plain-video export scope

Story 5.6 (`S-505`) defines an “Optional Plain Video Secondary Export,” but it owns no FR and cites “PRD §8.1 secondary output.” The approved PRD §8.1 does not define a plain-video secondary-export capability; it defines `.tracet` export/import and media capture, while only stating that MP4 metadata is not the canonical Report format.

**Remediation:** Remove S-505 or obtain an explicit product requirement with acceptance criteria and downstream UX/architecture ownership before retaining it.

#### M2 — Multiple stories are epic-sized

Examples include:

- `S-004`: complete multi-browser extension/Viewer E2E, lifecycle, locator, accessibility, cleanup, and artifact harness.
- `S-003`: visual tokens, bundled fonts, themes, forced colors, reduced motion, and drift checks across every surface.
- `S-013`: the full primitive inventory, composite system, and all OperationalState variants.
- `S-112`: full disclosure, consent, re-consent, policy/persistence failures, focus, announcements, and source cancellation across a large criterion set.
- `S-202`: active-session rules, toolbar projection, service-worker behavior, and permission denial/revocation.
- `S-307`: end-to-end Capture Health, pause integrity, producer drain, gaps, and fault injection across every producer.
- `S-402`: media, timeline, 10,000-row Evidence grid, Inspector, responsive modes, focus, and accessibility.
- `S-503`: the complete read-only Viewer across Chromium, Firefox, WebKit, narrow layouts, and capability absence.
- `S-604`, `S-608`, `S-614`, and `S-606`: product-wide accessibility, store readiness, all 45 RA-2 gates, and clean-environment final verification.

**Remediation:** Split each into bounded independently verifiable outcomes with one clear user/operational result and exact atomic ownership, while keeping shared quality gates in the Definition of Done.

#### M3 — Acceptance criteria mix behavior with a repeated global Definition of Done

Most stories repeat broad criteria for 100% coverage, every applicable E2E/accessibility matrix cell, all security/package checks, Sonar-unavailable local success, and zero provisional/unverified identifiers. These are cross-cutting completion policies, not story-specific acceptance behavior.

Many criteria also combine multiple conditions into one assertion, such as “invalid, hostile, interrupted, denied, unavailable, boundary, or cleanup conditions” followed by numerous possible failures and a generic outcome. This conflicts with the PRD's atomic-criterion rule and makes independent pass/fail evidence ambiguous. Phrases such as “premium standard is met” and “limited to what this story needs” are not independently measurable without expanding them into exact checks.

**Remediation:** Move universal gates into a referenced story Definition of Done. Keep story ACs atomic, behavior-specific, and directly testable; split distinct error/lifecycle paths into separate criteria.

#### M4 — Persistence schema is created ahead of first need and after some earlier needs

Story 2.3 (`S-103`) creates a canonical schema covering lifecycle, health, consent, producer watermarks, and tombstones. Consent is needed earlier in Epic 1, while producer watermarks and tombstones are not needed until Epics 3 and 4. This simultaneously creates a hidden backward dependency and violates just-in-time entity creation.

**Remediation:** Introduce the schema foundation with the first durable-consent/session story, then add stores and transaction groups incrementally in the first story that needs health, watermarks, review changes, diagnostics, or tombstones.

#### M5 — Several prerequisites are not exact dependency edges

Prerequisites such as `Foundation complete`, `Epic 3 complete`, `all feature UI stories complete`, and `all Epics 1..5 complete` are aggregate labels rather than exact story IDs. They are not stable enough for machine validation and can silently expand as stories are added.

**Remediation:** Expand aggregate prerequisites into exact story IDs or a versioned milestone whose membership is machine-readable and frozen for the story.

### 🟡 Minor Concerns

- Story 0.7 uses “As a implementation and release team” rather than “As an implementation and release team.”
- `NonFunctional Requirements` is inconsistently styled; use “Non-Functional Requirements.”
- The plan uses both `FR7 — Capture Health` and PRD title casing `Capture health`; normalize display labels while preserving identifiers.

### Positive Compliance Findings

- All 74 stories use recognizable user-story framing and contain balanced Given/When/Then structures.
- Explicitly named story prerequisites are generally backward-only; the blocking failures are hidden capability dependencies and aggregate prerequisite ambiguity.
- Error, interruption, denial, recovery, cleanup, accessibility, and verification concerns are consistently considered.
- Architecture specifies no starter template. Story 0.1 correctly starts from an empty greenfield repository and includes toolchain, build, CI, licensing, and local-asset setup.
- Parent-level FR traceability is complete and every epic has a stated outcome and FR list.

### Required Quality Remediation Order

1. Resolve the AD-20/PLAN-CONFLICT-1 SonarQube decision and the UX/AD-9 source-picker ordering conflict.
2. Replace duplicate atomic ownership with a one-ID/one-story registry.
3. Re-sequence persistence, state machine, protocol, projections, and minimal producers to eliminate hidden forward dependencies.
4. Reframe Epic 0 as enabling work and convert Epics 1–3 into independently valuable vertical slices.
5. Remove or approve S-505 scope.
6. Split epic-sized stories and move universal gates into a shared Definition of Done.

## Summary and Recommendations

### Overall Readiness Status

**NOT READY**

The planning set has complete parent-level functional traceability (**34/34 FRs**) and strong UX, accessibility, privacy, recovery, and verification detail. It is not safe to begin implementation, however, because the approved contracts disagree about consent/source-picker ordering, an explicit SonarQube decision remains unresolved, early epics depend on capabilities planned in later epics, and multiple stories claim ownership of the same atomic criteria. These are execution blockers rather than documentation polish.

### Critical Issues Requiring Immediate Action

1. **Unify consent and source-picker ordering.** Reconcile UX-186, AD-9, PRD AC-31.12/AC-4.1, and the affected story criteria into one implementable trusted-user-activation sequence.
2. **Resolve the SonarQube gate decision.** Amend or explicitly preserve AD-20, then align PLAN-R11, PLAN-CONFLICT-1, S-006, S-612, and the repeated local-gate language.
3. **Eliminate hidden forward dependencies.** Move the minimum state machine, protocol, persistence, projection, recorder, and producer capabilities ahead of stories that promise durable Start/Pause/Stop/limit behavior.
4. **Restore one atomic criterion to one owning story.** Machine-expand every criterion range, assign one authoritative owner per atomic ID, and distinguish ownership from dependency or regression coverage.
5. **Reframe the execution plan around independently valuable slices.** Treat Epic 0 as enabling work rather than a user-value epic and restructure Epics 1–3 so each completed epic provides a usable, verifiable outcome without future-epic implementation.

### Recommended Next Steps

1. Update the architecture decision record for the consent/picker sequence and the SonarQube policy before changing story acceptance criteria.
2. Rebuild the atomic ownership registry and exact dependency graph; replace aggregate prerequisites with exact story IDs or frozen machine-readable milestones.
3. Re-sequence and split the epics/stories into vertical slices. Split the identified epic-sized stories and move universal quality gates into a shared Definition of Done.
4. Remove Story S-505 or approve it through an explicit PRD requirement with matching UX and architecture ownership.
5. Correct the three minor editorial inconsistencies while revising the epic plan.
6. Rerun Implementation Readiness. Proceed to Sprint Planning only after the assessment returns **READY**.

### Final Note

This assessment identified **13 issues requiring attention**: **5 implementation-blocking issues** (one high-severity cross-contract conflict plus four critical epic-quality violations), **5 major issues**, and **3 minor concerns**. The strongest aspect is complete parent-level FR coverage; the dominant risk is that coverage is not yet converted into a consistent, uniquely owned, dependency-valid execution plan.

### Assessment Metadata

- **Assessment date:** 2026-07-31
- **Assessor:** Codex — BMad Implementation Readiness
- **Artifacts assessed:** PRD, Architecture Spine, Epics and Stories, UX Experience, and UX Design
