---
stepsCompleted:
  - 1
  - 2
  - 3
  - 4
  - 5
  - 6
assessmentStatus: NOT READY
filesIncluded:
  prd:
    - prds/prd-traceit-2026-07-28/prd.md
    - prds/prd-traceit-2026-07-28/addendum.md
  architecture:
    - architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md
  epicsAndStories:
    - RECREATION-PLAN.md
  ux:
    - RECREATION-UX-DESIGN.md
filesExcluded:
  - RECREATION-PRD.md
  - RECREATION-ARCHITECTURE.md
  - ux-designs/ux-traceit-2026-07-29/DESIGN.md
  - ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md
  - _backup-2026-07-28-pre-reconcile/
  - supporting research, reconciliation, polish, and review documents
filesArchived:
  - _archive-2026-07-29-readiness-review/superseded-ux-shells/DESIGN.md
  - _archive-2026-07-29-readiness-review/superseded-ux-shells/EXPERIENCE.md
---

# Implementation Readiness Assessment Report

**Date:** 2026-07-29
**Project:** traceit

## Document Discovery

### Canonical files selected

- PRD: `prds/prd-traceit-2026-07-28/prd.md`
- PRD addendum: `prds/prd-traceit-2026-07-28/addendum.md`
- Architecture: `architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md`
- Epics and stories candidate: `RECREATION-PLAN.md`
- UX: `RECREATION-UX-DESIGN.md`

### Duplicate and archival status

- Exact duplicate copies of `RECREATION-ARCHITECTURE.md`, `RECREATION-PLAN.md`, and `RECREATION-UX-DESIGN.md` already exist under `_backup-2026-07-28-pre-reconcile/`.
- The backup copy of `RECREATION-PRD.md` differs from the active root copy and is an older version, not an exact duplicate.
- No whole-document plus `index.md` sharded-format conflicts were found.
- Legacy `RECREATION-PRD.md` and `RECREATION-ARCHITECTURE.md` are excluded pending content validation against the newer canonical artifacts.
- `RECREATION-UX-DESIGN.md` remains canonical because the newer `DESIGN.md` and `EXPERIENCE.md` files contain only draft frontmatter and no UX contract.
- The two superseded UX shells were moved to `_archive-2026-07-29-readiness-review/superseded-ux-shells/` after validation.
- Supporting research, reconciliation, polish, and review documents are excluded as source artifacts but remain available as audit evidence.

### Discovery warnings

- No file explicitly named as an epics or stories document was found.
- `RECREATION-PLAN.md` is provisionally selected for epic and story validation.

## PRD Analysis

### Functional Requirements

FR-1 — **Readiness check:** The Tester can see the target tab/source, required permissions, storage readiness, and selected Evidence Streams before starting UJ-1.

FR-2 — **Capture options:** The Tester can enable or disable video, audio, console, network metadata, network bodies, and user actions before capture.

FR-3 — **Session identity:** The Tester can provide a session title and optional short context before or after capture.

FR-4 — **User-mediated source selection:** Tracet starts media capture only after an explicit user action and presents the browser's supported source-selection flow.

FR-5 — **Single active Capture Session:** The Tester can start only one Capture Session per browser profile at a time.

FR-6 — **Recording controls:** For UJ-1, the HUD displays elapsed active time and provides controls to pause, resume, add a Marker, and stop recording.

FR-7 — **Capture health:** The HUD communicates overall and per-stream Capture Health during recording.

FR-8 — **Pause semantics:** Pause stops the configured telemetry and media timeline consistently; resume continues the same Capture Session.

FR-9 — **Stop and finalize:** Stopping transitions through an explicit finalizing state and then opens Review.

FR-10 — **Recording limits:** Tracet enforces a configurable safety limit for duration and storage growth.

FR-11 — **Synchronized evidence:** Every Evidence Stream uses a common session-relative clock suitable for cross-panel seeking in UJ-2.

FR-12 — **Console evidence:** Tracet captures the console level, safely serialized arguments, source context when available, and a timestamp.

FR-13 — **Network evidence:** For fetch and XHR, Tracet captures the request method, sanitized URL, timing, outcome or status, and selected header and body fields.

FR-14 — **User action evidence:** Tracet captures meaningful clicks, submits, scroll milestones, navigation, and Markers without storing raw passwords or unrestricted typed values.

FR-15 — **Media evidence:** Tracet records the selected visual source and optional audio in bounded chunks.

FR-16 — **Durable session source of truth:** The active Capture Session can be reconstructed after popup closure or service-worker suspension for UJ-3.

FR-17 — **Delivery guarantees:** Captured events have stable IDs and can be retried without creating duplicates.

FR-18 — **Interrupted-session recovery:** On startup, Tracet detects sessions that did not finalize cleanly and offers Recover, Review Partial Session, or Delete.

FR-19 — **Storage pressure:** Tracet detects quota pressure before writes fail and applies the user's configured policy.

FR-20 — **Review workspace:** The Tester can play video, navigate a shared timeline, inspect and filter Evidence Streams, edit the title and context, and add or edit Markers.

FR-21 — **Required privacy review:** Every export passes through a Review summary that shows included streams, sensitive-data warnings, redactions, and known gaps.

FR-22 — **Redaction controls:** The Tester can exclude an event, redact a field/value, or exclude an entire Evidence Stream from the Report.

FR-23 — **Versioned export:** The Tester can export one self-describing `.tracet` Archive.

FR-24 — **Safe export completion:** Export reports progress, supports cancellation before final download, and leaves the Capture Session available for retry.

FR-25 — **Import validation:** The Viewer validates file type, schema support, required entries, limits, and checksums before rendering UJ-2.

FR-26 — **Backward compatibility:** Through isolated compatibility adapters, the Viewer supports v1.0 and v1.1 inputs and, thereafter, the current Archive schema and two previous major schemas for at least 24 months.

FR-27 — **Investigation tools:** The Developer can filter by stream, severity, method, status, and text; inspect details; copy sanitized summaries; and change playback speed.

FR-28 — **Session Library:** The Tester can list, reopen, rename, export, and delete local Capture Sessions.

FR-29 — **Extension update continuity:** A published Tracet update must not destroy, orphan, or silently corrupt local evidence. Chrome updating the extension during use must not cause Tracet to fail.

FR-30 — **Permission transparency:** The Tester can understand what Tracet is permitted to do and why, before and after installation.

FR-31 — **Prominent disclosure and affirmative consent:** Before collecting any evidence, Tracet prominently explains the selected data classes, purpose, local persistence, export behavior, and applicable risk, and obtains affirmative informed consent.

FR-32 — **Local retention and deletion controls:** The Tester can inspect local storage use and control retention without hidden automatic deletion.

FR-33 — **Privacy-safe diagnostics and support:** The Tester can inspect and export sanitized operational diagnostics separately from captured evidence.

FR-34 — **First-run and update communication:** Tracet explains capture and data handling without blocking the core workflow and explains update effects when user evidence may be affected.

**Total FRs: 34**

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

NFR-21: Tracet satisfies the Chrome Web Store single-purpose policy: one narrow, described purpose—capturing and packaging browser diagnostic evidence.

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

**Total NFRs: 40**

### Additional Requirements

- Build mode is greenfield; the prior implementation is evidence only and must not be ported or treated as a design authority.
- The MVP is a Chrome desktop Manifest V3 extension plus a standalone, browser-neutral, local Viewer. Accounts, cloud, analytics, integrations, collaboration, AI, monetization, regulated-compliance claims, and prior local-database migration are out of scope.
- Every acceptance criterion must be atomic, classified as `[UI]`, `[LOGIC]`, `[BROWSER]`, or `[MANUAL]`, and traced to automated evidence or a dated manual record.
- Owner confirmation is required for OQ-1 through OQ-9: Viewer distribution, session limits, network-body policy, plaintext Archive export, compatibility duration, audio default, permission baseline, publisher/privacy/support ownership, and release cadence.
- FR-31 through FR-34, NFR-27 through NFR-40, SM-6 through SM-8, and RA-2 require explicit product-owner approval before becoming the implementation baseline.
- `RECREATION-PLAN.md` must assign owning stories and verification classes to every added identifier before implementation.
- The UX source must assign permanent `UX-*` identifiers for consent, retention, diagnostics, update communication, toolbar/badge, Settings, and unsupported-width Viewer states.
- Public privacy, Limited Use, support, Viewer-distribution, publisher, signing-key, reviewer, and recovery-control artifacts must be populated before release.
- Minimum Chrome version, supported OS/browser matrices, benchmark profiles, privacy/secret corpora, accessibility severity rubric, usability protocol, and final Data Inventory must be versioned.
- Product implementation baseline: TypeScript, React, Zustand/local state, Tailwind, Vite, source-owned accessible components, schema validation, ZIP support, Playwright, axe, ESLint, Prettier, and an immutable lockfile; exact dependency versions must be pinned.
- Durable session/evidence storage uses IndexedDB; settings and consent-policy metadata use `chrome.storage.local`. Events/media are append-only, lifecycle changes are transactional or conflict-aware, migrations preserve old data on failure, and older builds refuse writes to newer schemas.
- Evidence is sanitized before persistence. Network bodies and typed values are opt-in. Cross-context, storage, permission, and Archive inputs are treated as hostile and validated before effects.
- The extension uses restrictive CSP, no `eval`/string compilation/obfuscation/remotely hosted code, locally bundled assets, immutable dependency resolution, vulnerability and license review, secret scanning, and reproducible artifacts.
- The Archive is a deterministic, versioned, ZIP-compatible external contract with manifest, normalized evidence, media, checksums, Capture Health, privacy metadata, and bounded hostile-input parsing.
- The Viewer has no Chrome extension API or runtime network dependency.
- Review and Viewer support widths of 768 px and above; smaller widths must show an accessible limitation state with Download original Report.
- Fixed product bounds include: titles up to 120 grapheme clusters; console depth 6/200 members/16 KiB strings/256 KiB events; four scroll milestones per second after 10% viewport movement; storage-pressure checks before capture, every 15 seconds, and before chunk commits; imported Archives up to 2 GiB compressed/4 GiB expanded/512 MiB per entry/20,000 entries/eight path segments/20:1 expansion; and 100 ms p95 Viewer commands for 10,000 events.
- Automatic retention deletion is off by default and cannot select active, processing, or recoverable sessions.
- Export cancellation, failure, and completion must close writers, remove incomplete output, and revoke temporary URLs without deleting the source session.
- Release requires the RA-1 real-extension end-to-end scenario and all 45 RA-2 production-gate criteria, including zero unverified identifiers and zero unresolved critical/high findings.

### PRD Completeness Assessment

The requirement set is textually comprehensive: 34/34 functional requirements, 40/40 non-functional requirements, 49 release-acceptance criteria, eight success metrics, three counter-metrics, and nine explicit owner decisions are present.

The PRD is nevertheless marked `draft` and explicitly **not approved for implementation**. Its implementation blockers are substantive:

1. OQ-1 through OQ-9 remain assumptions requiring product-owner confirmation.
2. The selected plan still targets only the earlier 30-FR/26-NFR baseline and does not own the newer identifiers.
3. The selected UX artifacts must provide permanent ownership for the added UX states and criteria.
4. Required release configuration, public artifacts, benchmark profiles, policy corpora, and environment matrices remain unpopulated.

Initial PRD result: **complete as a requirements draft, not yet approved or downstream-aligned for implementation**.

## Epic Coverage Validation

The selected plan assigns acceptance-criterion identifiers rather than FR identifiers. Coverage below is therefore derived from the current PRD acceptance criteria claimed by each story.

### Coverage Matrix

| FR | PRD requirement | Epic/story coverage | Status |
| --- | --- | --- | --- |
| FR-1 | Readiness check | Epic 2 / S-201 | ✓ Fully covered |
| FR-2 | Capture options | Epics 1, 2, 4 / S-108, S-201, S-408 | ✓ Fully covered |
| FR-3 | Session identity | Epics 2, 4 / S-201, S-208, S-401 | ✓ Fully covered |
| FR-4 | User-mediated source selection | Epic 2 / S-203 | ✓ Fully covered |
| FR-5 | Single active Capture Session | Epics 1, 2 / S-101, S-202 | ✓ Fully covered |
| FR-6 | Recording controls | Epic 2 / S-204 | ✓ Fully covered |
| FR-7 | Capture health | Epics 3, 4 / S-307, S-404 | ✓ Fully covered |
| FR-8 | Pause semantics | Epics 1–3 / S-101, S-205, S-307 | ✓ Fully covered |
| FR-9 | Stop and finalize | Epics 1–3 / S-101, S-207, S-307 | ✓ Fully covered |
| FR-10 | Recording limits | Epics 1, 2, 4 / S-108, S-210, S-401, S-408 | ✓ Fully covered |
| FR-11 | Synchronized evidence | Epics 1, 4, 6 / S-105, S-402, S-602 | ✓ Fully covered |
| FR-12 | Console evidence | Epic 3 / S-302 | ✓ Fully covered |
| FR-13 | Network evidence | Epics 3, 4 / S-304, S-305, S-306, S-402 | ✓ Fully covered |
| FR-14 | User action evidence | Epics 2, 3 / S-206, S-303 | ✓ Fully covered |
| FR-15 | Media evidence | Epic 2 / S-203 | ✓ Fully covered |
| FR-16 | Durable session source of truth | Epic 2 / S-209 | ✓ Fully covered |
| FR-17 | Delivery guarantees | Epic 1 / S-104 | ✓ Fully covered |
| FR-18 | Interrupted-session recovery | Epic 2 / S-209 | ✓ Fully covered |
| FR-19 | Storage pressure | Epics 3, 4 / S-308, S-408 | ✓ Fully covered |
| FR-20 | Review workspace | Epics 2, 4 / S-208, S-402 | ✓ Fully covered |
| FR-21 | Required privacy review | Epics 4, 5 / S-405, S-407, S-501 | ✓ Fully covered |
| FR-22 | Redaction controls | Epic 4 / S-406 | ✓ Fully covered |
| FR-23 | Versioned export | Epic 5 / S-501 covers AC-23.1–AC-23.6 | ⚠ Partial: AC-23.7 missing |
| FR-24 | Safe export completion | Epic 5 / S-501 covers AC-24.1–AC-24.5 | ⚠ Partial: AC-24.6 missing |
| FR-25 | Import validation | Epic 5 / S-502 covers AC-25.1–AC-25.8 | ⚠ Partial: AC-25.9–AC-25.32 missing |
| FR-26 | Backward compatibility | Epic 5 / S-503, S-504 | ✓ Fully covered |
| FR-27 | Investigation tools | Epics 4, 5 / S-403, S-503 | ✓ Fully covered |
| FR-28 | Session Library | Epics 4, 5 / S-401, S-501 | ✓ Fully covered |
| FR-29 | Extension update continuity | Epic 6 / S-607 | ✓ Fully covered |
| FR-30 | Permission transparency | Epics 0, 2 / S-009, S-201, S-202 cover AC-30.1–AC-30.4 | ⚠ Partial: AC-30.5–AC-30.16 missing |
| FR-31 | Prominent disclosure and affirmative consent | **No story assignment** | ❌ Missing |
| FR-32 | Local retention and deletion controls | S-408 mentions retention generally but claims no FR-32 acceptance criteria | ❌ Missing |
| FR-33 | Privacy-safe diagnostics and support | S-408 mentions diagnostics generally but claims no FR-33 acceptance criteria | ❌ Missing |
| FR-34 | First-run and update communication | **No story assignment** | ❌ Missing |

### Missing Requirements

#### Critical missing FRs

**FR-31 — Prominent disclosure and affirmative consent**

- Impact: Capture could begin without the PRD-required data-class disclosure, consent record, re-consent behavior, and consistency checks against the Data Inventory and public/store artifacts. This is a privacy and Chrome Web Store gate.
- Recommendation: Add a Phase 0 Data Inventory/disclosure contract story and a pre-capture consent story that must complete before S-202/S-203 can start collection.

**FR-32 — Local retention and deletion controls**

- Impact: Automatic-deletion defaults, opt-in behavior, protected session states, affected-session preview, and resumable retention deletion have no acceptance-criterion owner.
- Recommendation: Expand S-108 for policy/repository behavior and S-408 for the Settings interaction, explicitly claiming AC-32.1–AC-32.15.

**FR-33 — Privacy-safe diagnostics and support**

- Impact: Diagnostic contents, seven-day expiry, 10 MiB cap, local-only export, clearing behavior, support metadata, and evidence-exclusion guarantees are unassigned.
- Recommendation: Create a diagnostics repository/export story and expand S-408 for review, clear, version, and support UI, claiming AC-33.1–AC-33.20.

**FR-34 — First-run and update communication**

- Impact: First-run orientation, persisted access to privacy/update information, update-effect communication, and preserved-evidence messaging have no story owner.
- Recommendation: Add a first-run/update communication story before S-607 and claim AC-34.1–AC-34.14.

#### Critical partial-coverage gaps

**FR-23 / AC-23.7**

- Missing: Complete manifest inventory of product, Archive, storage, and protocol versions; Viewer compatibility; stream/health/gap/privacy summaries; entry sizes/compression; and integrity metadata.
- Recommendation: Add AC-23.7 to S-501.

**FR-24 / AC-24.6**

- Missing: Cleanup of writers, temporary entries, and delivery URLs across cancellation, failure, and success.
- Recommendation: Add AC-24.6 to S-501 with failure-injection evidence.

**FR-25 / AC-25.9–AC-25.32**

- Missing: Applicable recovery actions, schema validation, declared-versus-observed limits, inactive text-only rendering, executable-content rejection, bounded pre-decompression checks, streaming aborts, link/device/path/normalization collision rejection, and bounded parser allocation.
- Recommendation: Expand S-502 or split hostile-Archive validation into a prerequisite security story.

**FR-30 / AC-30.5–AC-30.16**

- Missing: Signed permission matrix mappings, user gestures, fallback behavior, denial/revocation evidence, store and in-product explanations, and exact packaged required/optional permission comparison.
- Recommendation: Expand S-009 and S-608 with a signed permission-matrix artifact and package gates.

### Coverage Statistics

- Total PRD FRs: **34**
- FRs with at least some epic/story presence: **30**
- FRs fully covered against the current PRD: **26**
- FRs partially covered: **4**
- FRs entirely missing: **4**
- Presence coverage: **88.2%**
- Complete current-contract coverage: **76.5%**
- Extra FRs in the plan but not the PRD: **0**

Coverage result: **insufficient for implementation start** until the four missing FRs and four partial FRs receive explicit story and verification ownership.

## UX Alignment Assessment

### UX Document Status

**Found, but the initial canonical selection required correction.**

- `RECREATION-UX-DESIGN.md` is the only substantive UX contract. It is marked `final`, owns `UX-*`, the accessible-name/role/locator registry, announcement strings, state matrices, key flows, design tokens, responsive behavior, and accessibility obligations.
- `ux-designs/ux-traceit-2026-07-29/DESIGN.md` and `EXPERIENCE.md` are draft shells containing frontmatter only. They define no flows, components, states, criteria, or verification contract and cannot be implementation inputs.
- The draft shells use the product name `Traceit`, while the PRD, architecture spine, plan, and substantive UX contract use `Tracet`.

Assessment basis was therefore corrected to use `RECREATION-UX-DESIGN.md`. The two shell files are excluded; they are not exact duplicates and were not archived as duplicates.

### UX ↔ PRD Alignment

#### Aligned areas

- The substantive UX contract implements the same primary journeys as the PRD: prepare/capture/finalize/review/protect/export/investigate and interrupted-session recovery.
- Popup, HUD, Session Library, Review, Settings, Viewer, toolbar/badge, partial states, privacy review, redaction, capture health, and import failure states are represented.
- The UX contract supports the PRD's original FR-1–FR-30 baseline with permanent `UX-01`–`UX-174` criteria.
- Privacy review is mandatory; bodies/typed values default off; missing evidence is explicit; Viewer and Review use one investigation model; the HUD contains neither Start nor Export.
- WCAG 2.2 AA, keyboard equivalence, visible focus, non-color state cues, 200% zoom, forced colors, reduced motion, accessible names, announcements, and required state/viewport matrices are explicit.

#### Misalignments

1. **Expanded PRD requirements lack permanent UX ownership.** FR-31–FR-34 add consent, Data Inventory-driven disclosure, retention controls, diagnostics/support, and first-run/update behavior. The PRD addendum supplies temporary UI descriptions, but the final UX registry does not assign permanent `UX-*` identifiers to all new controls and states.
2. **Consent flow is absent from the canonical UX registry.** There is no permanent role/name/state contract for the full-popup `Review data collection` flow, policy version, data-class list, `Back`, or `Agree and choose source`.
3. **Retention is under-specified.** UX-56 names retention generally, but the final UX source lacks permanent criteria for opt-in, exact-rule preview, affected-session preview, cleanup-in-progress/failure, and tombstone recovery.
4. **Diagnostics are under-specified.** UX-56 mentions diagnostics/version information but lacks permanent controls/states for reviewing exact contents, preparing/downloading, clearing, failures, size/expiry behavior, and support metadata.
5. **Update/first-run expansion is incomplete.** UX-171 and UX-173 cover portions of orientation/update behavior, but not the full FR-34 state set, persistence/replay paths, privacy-practice re-consent, compatibility/permission impacts, and all accessible names.
6. **Added surface test matrix is missing.** The PRD addendum requires consent, retention, diagnostics, update notice, toolbar/badge, Settings, and below-width Viewer combinations across light/dark/forced-colors/reduced-motion/keyboard/zoom/screen reader. These are not incorporated into the binding UX §21 matrix.

### UX ↔ Architecture Alignment

#### Supported by architecture

- Ports-and-adapters boundaries and browser-neutral shared components support consistent Review/Viewer UX.
- Durable repositories and projections support popup closure, worker suspension, recovery, cross-surface state consistency, and honest partial states.
- The offscreen recorder and bounded persistence support responsive recording, health reporting, and memory-bounded media.
- The calibrated time model supports synchronized media, timeline, evidence list, and Inspector selection.
- The privacy projection supports reversible redaction and identical preview/copy/export output.
- Shadow DOM isolation, restrictive CSP, local assets, toolbar/badge projection, responsive ownership, and accessible shared composites support the canonical UX requirements.
- AD-17 reserves appropriate modules/stores for disclosure, consent, retention, diagnostics, and update history.

#### Architectural gaps or blocked support

1. `ARCHITECTURE-SPINE.md` binds FR-1–FR-30 and NFR-1–NFR-26; FR-31–FR-34 and NFR-27–NFR-40 are explicitly conditional and non-implementable until owner approval.
2. AD-17 reserves ownership for the expanded UX but remains `RELEASE-CONDITIONAL`; it is not an adopted implementation contract.
3. No stories claim the conditional architecture/UX behavior, so reserved modules do not create executable implementation coverage.
4. The architecture identifies an impossible OQ-2 sequence: S-007 waits for an S-602 pilot, while S-602 occurs after S-210, which OQ-2 blocks. The plan must move benchmark evidence earlier.
5. Architecture treats no application-level Archive encryption as resolved, while the PRD continues to label OQ-4 an owner-confirmation assumption. The documents must be synchronized.

### Warnings

- Do not archive `RECREATION-UX-DESIGN.md`; it is the current substantive UX contract.
- The draft UX shell files are misleading but are not duplicates. Archive or delete them only after explicitly designating the root UX document as canonical.
- UX is comprehensive for the older baseline but **not aligned to the expanded production PRD**.
- Architecture can support the expanded UX design, but the applicable requirements are conditional and unowned.

UX alignment result: **not implementation-ready** until the expanded UX delta receives permanent `UX-*` ownership, the binding test matrix is updated, owner approval is recorded, and the plan assigns implementation stories.

## Epic Quality Review

### Epic-by-Epic Assessment

| Epic | User-value focus | Independence | Story quality | Result |
| --- | --- | --- | --- | --- |
| Epic 0 — Repository and quality harness | Technical milestone; no independently usable product outcome | S-006 remains provisional until Epic 5; S-007 depends on Phase 6 evidence for OQ-2 | Several oversized setup/tooling stories; S-003 numerically depends forward on S-004 | 🔴 Fails best-practice structure |
| Epic 1 — Durable core | Technical subsystem rather than user outcome | Supplies prerequisites but is not independently usable by a user | S-103 appears to create the broad schema before feature slices need all entities | 🟠 Major restructuring needed |
| Epic 2 — First vertical slice | Clear user outcome: prepare, record video/Marker, stop, review, recover | Not independent: several criteria are explicitly deferred to Epics 3 and 4 | Strong evidence statements, but multiple stories cannot reach final done state | 🔴 Independence failure |
| Epic 3 — Evidence streams | Clear user value: richer technical evidence with privacy and health | Depends appropriately on earlier foundation, but also repairs provisional Epic 2 claims | Adapter stories are mostly bounded; cross-epic re-verification signals earlier incompleteness | 🟠 Major dependency concern |
| Epic 4 — Review, privacy, and library | Clear user outcome: investigate, protect, manage sessions | Not independent: S-401 and S-407 defer completion to Epic 5 | S-408 is oversized and does not claim the expanded retention/diagnostic criteria | 🔴 Independence and coverage failure |
| Epic 5 — Archive and Viewer | Clear user outcome: portable report and recipient investigation | Uses prior outputs appropriately, but must finish provisional checks from Epics 0 and 4 | S-501/S-502 become oversized under the current PRD and omit current criteria | 🟠 Major sizing/coverage issue |
| Epic 6 — Hardening and release | Technical assurance/release milestone; user value is indirect trust | Depends on all earlier epics as expected for release, but S-602 is incorrectly required by Phase 0/2 decisions | Matrix stories are broad verification programs, not independently demonstrable user stories | 🔴 Sequencing and epic-focus failure |

### 🔴 Critical Violations

#### 1. Impossible forward dependency for OQ-2

- S-007 is expected to resolve OQ-2 only after an S-602 pilot measurement.
- S-602 is in Epic 6.
- OQ-2 blocks S-210 in Epic 2 and AC-NFR-4.1.
- Result: Phase 2 depends on Phase 6, creating a cycle and making the planned order impossible.
- Remediation: Move a bounded duration/storage/memory benchmark spike into Phase 0 immediately after the recorder capability spike. Use its result to approve provisional limits before S-108/S-210.

#### 2. Epic 2 cannot complete independently

- S-205 marks AC-8.4 provisional until S-307 in Epic 3.
- S-207 marks AC-9.3 and AC-9.4 provisional until S-307.
- S-208 marks AC-3.3 provisional until S-401 in Epic 4.
- S-210 marks AC-10.5 provisional until S-401.
- The plan itself says provisional criteria count as uncovered at every gate.
- Remediation: Either narrow Epic 2 acceptance so its vertical slice is genuinely complete, or bring the minimum producer and Library projection necessary for these criteria into Epic 2.

#### 3. Epic 4 cannot complete independently

- S-401 marks AC-28.1 and AC-28.4 provisional until S-501 in Epic 5.
- S-407 marks AC-21.5 provisional until S-501.
- Remediation: Move the minimal Archive writer/export-state seam into Epic 4 or redefine Epic 4 so it does not claim criteria requiring Epic 5.

#### 4. Epic 0 contains checks that cannot pass meaningfully until Epic 5

- S-006 creates `verify:viewer-isolation` and bundle budgets before a Viewer exists, then relies on S-503 for real verification.
- A technical foundation epic therefore remains provisional across five epics.
- Remediation: S-006 should create only reusable verification infrastructure. Assign the first meaningful Viewer checks solely to S-503 and do not claim them earlier.

#### 5. Current PRD coverage is structurally incomplete

- FR-31–FR-34 have no story ownership.
- FR-23, FR-24, FR-25, and FR-30 have missing acceptance criteria.
- The plan's open-question table covers only OQ-1–OQ-6; OQ-7–OQ-9 are absent.
- Remediation: Rebuild the story catalog from the current 34-FR/40-NFR contract before story execution.

#### 6. Technical epics replace user-outcome epics

- Epic 0, Epic 1, and Epic 6 are organized as repository/tooling, durable-core, and hardening/release milestones.
- These are necessary enablers but fail the workflow standard that each epic deliver a standalone user outcome.
- Remediation: Organize the roadmap around demonstrable outcomes such as “Tester safely starts capture,” “Tester recovers a partial session,” and “Developer investigates a protected report.” Attach technical enablers to the first user story that needs them or explicitly designate a small, time-boxed enabling track outside the epic hierarchy.

### 🟠 Major Issues

#### 1. Story catalog lacks executable story acceptance structure

- Stories list `Covers:` identifier ranges and an `Evidence:` paragraph but do not contain a user-story statement or Given/When/Then acceptance scenarios.
- The underlying PRD criteria are atomic and testable, but implementers must reconstruct each story by cross-reading multiple documents.
- Remediation: Generate one dedicated story file per story using the plan's own story-record template, include the user outcome, list exact identifiers, and add Given/When/Then scenarios for success, validation, failure, lifecycle, empty/loading, accessibility, and cleanup paths.

#### 2. Forward numeric dependency inside Epic 0

- S-003 appears before S-004 but declares `Depends on: S-004`.
- The dependency graph may permit execution, but the catalog order violates the expected within-epic progression and increases execution mistakes.
- Remediation: Renumber/reorder S-004 before S-003 or merge the minimum accessibility harness into the earlier prerequisite.

#### 3. Oversized stories

- S-001 combines repository creation, strict TypeScript, multi-entry build, lint, formatting, hooks, CI, and all canonical commands.
- S-003 combines token generation, assets/licences, full primitive inventory, shared operational-state component, themes, and forced-colors support.
- S-004 combines the full Playwright matrix, extension loader, deterministic media, service-worker controls, axe, locator conformance, and a broad adversarial reference site.
- S-408 combines capture defaults, privacy/body policy, limits, retention, theme, accessibility, diagnostics, support, and version information.
- S-501/S-502 must grow substantially to satisfy the expanded export/import criteria.
- S-603/S-604 are multi-domain verification programs rather than small independent stories.
- Remediation: Split by one observable behavior and one primary boundary; keep cross-cutting release matrices as verification work packages linked to the user stories they validate.

#### 4. Broad schema creation precedes feature need

- S-103 establishes the IndexedDB v2 schema and migrations before most session, evidence, health, review, consent, diagnostics, and deletion behavior lands.
- This risks speculative tables/indexes and contradicts just-in-time entity creation.
- Remediation: Bootstrap only the session/migration substrate, then add stores and migrations with the first story that uses each domain entity.

#### 5. Some dependencies are implicit rather than declared

- Several later hardening stories list no explicit `Depends on` relation despite requiring completed feature epics and declared test environments.
- S-602 needs reference profiles and an implemented recorder/Viewer.
- S-603 requires all capture/import/privacy surfaces.
- S-604 requires all UX surfaces and final state matrices.
- Remediation: Add explicit dependency lines and prerequisite artifact checks to every hardening story.

#### 6. Plan status is misleading

- `RECREATION-PLAN.md` is marked `final`, but it targets 30 FRs/26 NFRs while the selected PRD contains 34 FRs/40 NFRs.
- Remediation: Change the plan to draft/superseded until it is reconciled and validated against the current PRD.

### 🟡 Minor Concerns

- Story numbering does not reflect execution order (`S-606` executes after S-607/S-608).
- Product naming varies between `Tracet` and `Traceit` in the draft UX shells.
- `shadcn/ui` is named as a “source-owned” primitive inventory while the architecture emphasizes source-owned accessible components; the exact ownership/build approach should be phrased consistently.
- The plan references Yarn/Corepack while the PRD addendum says exact versions are selected later; the architecture spine now pins versions, so all three sources should use one definitive baseline.

### Positive Quality Signals

- The plan has unusually strong traceability states: Covered, Manually verified, Provisional, Deferred, and Unverified.
- It explicitly rejects silent gaps, lowered thresholds, skipped tests, mock-only browser evidence, and green-suite-as-completion reasoning.
- Browser lifecycle, hostile Archive, privacy, accessibility, performance, update, packaging, and clean-environment evidence are treated as first-class.
- The sequencing pressure test already identified and repaired many hidden dependencies.

These strengths should be preserved during restructuring; they do not offset the remaining forward dependency, missing requirements, or provisional cross-epic completion defects.

## Summary and Recommendations

### Overall Readiness Status

## NOT READY FOR FEATURE IMPLEMENTATION

Tracet has a strong and unusually detailed planning foundation, but the current document set is not a single approved, traceable implementation contract.

You may start **planning reconciliation and time-boxed Phase 0 validation spikes**. Do not start production feature stories until the blocking items below are closed.

### Critical Issues Requiring Immediate Action

1. **Approve or reject the expanded product baseline.** OQ-1 through OQ-9 and FR-31–FR-34/NFR-27–NFR-40 remain conditional assumptions. The PRD explicitly says implementation is not approved.
2. **Reconcile the implementation plan with the current PRD.** FR-31–FR-34 are unassigned. FR-23, FR-24, FR-25, and FR-30 are only partially assigned. The plan still targets the older 30-FR/26-NFR baseline.
3. **Complete permanent UX ownership.** Consent, retention, diagnostics/support, update communication, toolbar/Settings additions, and their state/accessibility matrices need permanent `UX-*` identifiers.
4. **Make the architecture binding and consistent.** Adopt or reject AD-17, synchronize the Archive-encryption decision, and resolve all conditional production identifiers.
5. **Remove the OQ-2 sequencing cycle.** Phase 2 cannot depend on the S-602 Phase 6 benchmark. Move a bounded duration/storage/memory pilot into Phase 0.
6. **Restore epic/story independence.** Epic 2 and Epic 4 currently depend on later epics to re-verify their claimed criteria. Provisional criteria cannot satisfy their gates.

### Recommended Next Steps

1. Record explicit product-owner decisions for OQ-1 through OQ-9 and approve/reject the expanded production identifiers.
2. Update the PRD status from `draft` only after those decisions are reflected in the owned criteria.
3. Update `RECREATION-UX-DESIGN.md` with permanent criteria, accessible names, states, announcements, viewports, themes, and tests for the expanded features.
4. Update `ARCHITECTURE-SPINE.md` so every approved requirement is binding rather than conditional.
5. Regenerate the epic/story plan against all 34 FRs and 40 NFRs:
   - add complete ownership for FR-31–FR-34;
   - add missing AC-23.7, AC-24.6, AC-25.9–AC-25.32, and AC-30.5–AC-30.16;
   - add OQ-7–OQ-9 to the blocking-decision table.
6. Move the OQ-2 benchmark spike into Phase 0 and remove every forward/circular dependency.
7. Restructure technical epics around observable user outcomes, or separate small enabling work packages from the user-value epic hierarchy.
8. Create dedicated executable story files with exact identifiers, user outcomes, Given/When/Then scenarios, error/lifecycle/accessibility paths, test layers, and dependencies.
9. Split oversized stories, especially S-001, S-003, S-004, S-408, S-501/S-502, S-603, and S-604.
10. Re-run this implementation-readiness assessment after PRD, UX, architecture, and plan synchronization.

### Archive and Duplicate Disposition

- Exact duplicates of `RECREATION-ARCHITECTURE.md`, `RECREATION-PLAN.md`, and `RECREATION-UX-DESIGN.md` were already archived under `_backup-2026-07-28-pre-reconcile/`; no additional move was required.
- The backup `RECREATION-PRD.md` is not an exact duplicate and was preserved.
- The empty draft `DESIGN.md` and `EXPERIENCE.md` shells were not duplicates, but were conclusively superseded and misleading. They were moved into `_archive-2026-07-29-readiness-review/superseded-ux-shells/`.
- No substantive PRD, architecture, plan, or UX contract was deleted.

### Start Decision

**Do not start feature implementation yet.**

Safe work that can begin now:

- product-owner decision workshop for OQ-1–OQ-9;
- current-contract traceability reconciliation;
- UX delta authoring;
- Phase 0 capability and benchmark spikes that do not commit to conditional product behavior;
- story-plan restructuring.

Start production stories only after:

- the PRD is approved;
- every approved FR/NFR/UX/ARCH identifier has an owner;
- the OQ-2 cycle is removed;
- no epic gate depends on future-epic provisional coverage;
- this assessment is re-run with a ready result.

### Final Note

This assessment identified **12 material issues** across four categories: requirements approval, traceability, UX/architecture alignment, and epic/story quality. Six are blocking and six are major structural issues. Address all blocking issues before feature implementation.

**Assessment date:** 2026-07-29  
**Assessor:** Codex with the BMad product, UX, architecture, engineering, analysis, and documentation review room
