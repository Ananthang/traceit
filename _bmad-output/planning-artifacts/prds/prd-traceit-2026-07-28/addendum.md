---
title: Tracet PRD Addendum
status: approved
created: 2026-07-28
updated: 2026-07-31
---

# Tracet PRD Addendum

## Decision and Readiness Status

This addendum is binding with the approved PRD. The product-owner decisions are closed; architecture, UX, plan, and Google-derived deltas are not implementation-ready until downstream artifacts assign permanent ownership and implementation readiness returns Ready. The blocking checklist is PRD §Decision Status; the detailed downstream synchronization work is §10 below.

## 1. Purpose

This addendum preserves binding implementation, packaging, verification, and design detail that informs the Product Requirements Document but does not belong in its capability-level narrative. The authoritative details remain in:

- `RECREATION-ARCHITECTURE.md` for `ARCH-*` criteria and structural decisions.
- `RECREATION-UX-DESIGN.md` for `UX-*` criteria, exact states, roles, accessible names, announcements, design tokens, and responsive behavior.
- `RECREATION-PLAN.md` for `S-*` stories, sequencing, traceability, evidence generation, and release execution.

When this addendum summarizes a source, the source identifier remains authoritative.

## 2. Architecture Decisions Preserved

- Use Chrome Manifest V3 contexts with a popup, durable coordinator, offscreen Recorder Host, isolated page adapters, content-script HUD, full-tab workspace, and standalone Viewer.
- Keep authoritative lifecycle state in durable storage; UI and service-worker memory are projections.
- Persist evidence and media incrementally in bounded chunks. Never retain or message whole-session media as one value.
- Use versioned, validated cross-context messages with idempotency keys, stable event identities, acknowledgements, bounded retries, and explicit gap records.
- Normalize all streams onto a calibrated session-relative clock while preserving source timestamps.
- Keep capture adapters isolated and restore intercepted browser APIs to their original behavior.
- Store raw capture separately from reversible review changes; generate copy, preview, and export from one protected projection.
- Treat `.tracet` as a ZIP-compatible, deterministic, versioned external contract with a manifest, normalized evidence, media, checksums, Capture Health, and privacy metadata.
- Keep the standalone Viewer free of Chrome extension APIs and all runtime network dependencies.
- Version application, storage schema, internal protocol, and Archive schema independently.

## 3. Product Technology Baseline

The source architecture selects TypeScript, React, Zustand/local state, Tailwind, Vite, source-owned accessible components, a schema validator, a ZIP implementation, Playwright, axe, ESLint, Prettier, and an immutable package lockfile. Exact dependency versions must be pinned by the implementation baseline and changed only through reviewed upgrades.

The codebase must maintain strict TypeScript boundaries, dependency-direction enforcement, no generic catch-all utility layer, no hidden browser dependencies in domain code, and testable core behavior without React.

## 4. Storage and Protocol Baseline

- IndexedDB is the durable local store for sessions, events, chunks, Capture Health, review changes, migrations, and resumable deletion.
- `chrome.storage.local` stores user settings, disclosure/consent policy metadata, and small extension configuration; settings are not mixed into session evidence storage.
- Event and media records are append-only and carry stable identities.
- Multi-record lifecycle transitions are transactional or conflict-aware.
- Storage migrations preserve prior data on failure.
- An older build refuses writes to a newer schema.
- Internal errors use stable typed codes; user-facing copy maps those codes to outcome, preserved data, and next action.

Exact store names, keys, indexes, record fields, transaction boundaries, protocol envelopes, retry timing, checksums, and clock-calibration mechanics remain owned by `RECREATION-ARCHITECTURE.md`.

## 5. Privacy and Security Mechanisms

- Sanitize before persistence. Authorization, cookie, proxy-credential, common API-key, password, browser-authentication, and file-input values never enter durable evidence.
- Do not persist full host-page origins when a sanitized host or domain classification is sufficient for the diagnostic purpose. Apply the URL/origin policy before persistence, not during review.
- Network bodies and typed values are off by default and require explicit opt-in.
- Use same-origin, content-type, and byte policies for body capture.
- Authenticate and validate page-to-extension messages; treat page content, cross-context input, and imported Reports as hostile.
- Validate version, type, shape, sender/origin, nonce, size, and policy before any write, navigation, execution, permission request, or privileged browser call.
- Use a restrictive extension CSP; do not use `eval`, string compilation, hidden interpreters, obfuscation, or remotely hosted executable code.
- Package all runtime assets locally to preserve offline/no-egress behavior.
- Use immutable dependency resolution, vulnerability review, license allowlisting, package inspection, secret scanning, and reproducible release artifacts.
- MVP does not add application-level encryption to local storage or `.tracet` Reports. Product copy and Chrome Web Store listing text must not describe local-only storage as Tracet-encrypted.

## 6. UX and Design Contracts Preserved

Tracet must feel like one calm, exact diagnostic instrument across the popup, toolbar badge, HUD, Session Library, Review, Settings, and Viewer.

- Popup: preparation and active-session summary, not a dashboard.
- HUD: compact active-capture control; never Start or Export.
- Review/Viewer: shared investigation model with media, stable timeline, virtualized evidence list, Inspector, and privacy controls.
- State is never conveyed by color alone. Operational copy names the outcome, known cause, preserved evidence, and next action.
- Hover, drag, color, and shortcuts are never the only interaction path.
- Light, dark, forced-colors, reduced-motion, keyboard, screen-reader, and 200% zoom behavior are release-tested.
- Review and Viewer are fully supported at widths of 768 px and above. At narrower widths, the interface explains the limitation without compressing the investigation workspace.
- The visual language excludes gradients, glow, decorative blobs/cards, hero typography, and celebratory motion that competes with evidence state.

Exact tokens, dimensions, roles, accessible names, announcements, state matrices, viewports, themes, and reusable component contracts remain owned by `RECREATION-UX-DESIGN.md`.

## 7. Verification and Release Mechanics

- Every `AC-*`, `NFR-*`, `UX-*`, and `ARCH-*` identifier must be traced to an automated result or a dated manual record. For this production target, release requires zero unverified identifiers.
- Browser evidence must cover popup closure, service-worker suspension, reload/navigation, tab close, stream end, permission denial/revocation, strict-CSP pages, hostile host styles, storage pressure, corrupted/malicious Reports, update/migration, and clean-profile installation.
- Mocks are not sufficient evidence for media capture, extension lifecycle, permission behavior, or the end-to-end release scenario.
- Domain privacy logic retains the architecture's 100% statement/function coverage floor; domain branch coverage retains its 95% floor. Threshold reductions cannot be used to make a story pass.
- Release requires reproducible build output; dependency and license checks; manifest and package inspection; no remote endpoints or seeded secrets; Chrome Web Store listing, privacy, and support artifacts; reviewer instructions; retained rollback artifacts; and a generated final verification report.

On cancellation, failure, and success, incomplete export writers must be closed, temporary Archive entries must be removed, and object URLs must be revoked. Supply-chain release evidence must include the immutable lockfile, license allowlist, vulnerability review with an owner and time limit for each exception, packaged-asset allowlist, secret and endpoint scan, provenance, and reproducible artifact comparison.

## 8. Google/Chrome Primary-Source Baseline

The production interpretation of “Google standard application” is limited to testable Chrome platform and Chrome Web Store requirements, not inferred Material Design requirements.

Mandatory baselines:

- [Chrome Web Store Program Policies](https://developer.chrome.com/docs/webstore/program-policies/policies)
- [July 2026 Chrome Web Store policy update](https://developer.chrome.com/blog/cws-policy-updates-2026), enforced from 2026-08-01
- [User Data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)
- [Chrome Web Store privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy)
- [Manifest V3 requirements](https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements)
- [Chrome Web Store review process](https://developer.chrome.com/docs/webstore/review-process)

The release team must re-check these sources immediately before every submission because policy can change independently of the product release cadence.

Release evidence separates two gates: (1) pre-install listing disclosure and installation consent through the Chrome Web Store flow and (2) in-product, data-class-specific consent before the first collection. Neither gate substitutes for the other.

## 9. Approved Production Decisions

The product owner approved these conservative decisions on 2026-07-31. They are binding for downstream planning:

- Standalone Viewer: a versioned static ZIP from the official HTTPS support and distribution page, with a SHA-256 checksum and a release manifest with a detached signature; no extension installation or runtime network access required. The approved verifier consumes the ZIP, manifest, signature, and pinned public key; any mismatch exits non-zero and produces no runnable Viewer directory. Only successful verification extracts the runnable static bundle.
- Session safety limit: 60 minutes or 2 GiB growth, whichever comes first; warnings at 80% and 90%.
- Network bodies: off by default; same-origin textual content only; 256 KiB per body and 10 MiB per session.
- Archive encryption: not included in MVP; plaintext export risk is disclosed before download.
- Compatibility: current Archive schema plus two prior major schemas for at least 24 months.
- Audio: off by default and enabled only by explicit user choice.
- Permissions: no broad host permissions; required `storage`, `offscreen`, `activeTab`, `scripting`, and `tabCapture`, subject to the Phase 0 capability audit; no unused future permissions.
- Publisher/privacy/support ownership: release cannot proceed until a named owner and public privacy/support URLs are recorded.
- Release cadence: monthly planned releases; critical security/privacy fixes targeted within seven calendar days.
- Local retention: no automatic deletion by default; any retention cleanup requires explicit opt-in.

## 10. Downstream Plan Synchronization

The consolidated PRD adds owned identifiers beyond the current `RECREATION-PLAN.md` baseline. The plan remains authoritative for sequencing and story ownership, so it must be updated before implementation:

- Foundation: operationalize the approved Google-derived requirements, version the Data Inventory/privacy taxonomy, record public ownership/URLs, validate the permission baseline and platform matrices, and add traceability rows for every new identifier. The capability audit may narrow the approved permission baseline; broadening requires a new product/privacy decision.
- Before any capture story: implement and verify FR-31 disclosure/consent and its data-inventory contract.
- Library/Settings work: own FR-32 retention behavior and NFR-35 Settings accessibility.
- Diagnostics/support work: own FR-33, sanitized diagnostic export, support/version information, and no-evidence-in-diagnostics checks.
- Update/release work: own FR-34, NFR-27 through NFR-40, SM-6 through SM-8, and RA-2.
- Release policy: remove the architecture's optional deferral path for this production target; zero unverified identifiers is mandatory.
- Sequencing: run the approved 60-minute/2-GiB limit benchmark in Foundation before FR-10 implementation rather than waiting for Phase 6. A benchmark-driven change to those approved values requires a new product decision.

No new identifier can be considered implementation-ready until the plan assigns an owning story and verification class.

## 11. UX Delta Contract for Added Requirements

The consolidated PRD adds UI behavior not present in the original `UX-*` registry. These definitions are binding until `RECREATION-UX-DESIGN.md` is updated with permanent `UX-*` identifiers.

### 11.1 Consent within the 360 × 520 popup

The Ready popup keeps the source-owned order: target/source, title, selected streams, blockers, and Start. A concise privacy row names the disclosure-policy version and opens the full disclosure.

On the first capture—or after a data-practice version change—Start opens a full-popup consent step rather than a modal layered over the constrained layout:

- Heading: **Review data collection**
- Intro: states local storage, possible personal/sensitive data, and explicit export.
- Data-class list: selected screen/video, audio, console, network metadata, network bodies, actions/navigation, and typed values, each with purpose and default state.
- Secondary action: **Back**
- Primary action: **Agree and choose source**

The consent step uses a labeled region or form with a semantic heading; the primary action is a button whose accessible name matches its visible label. The click on **Agree and choose source** is the user activation that opens the browser source picker. Focus moves to the heading on entry and returns to Start on Back. The content may scroll, but the heading and actions remain visible and no information is hidden behind hover or disclosure-only controls.

### 11.2 Added accessible-name and role baseline

| Element | Role | Accessible name / state |
| --- | --- | --- |
| Toolbar action | button | `Tracet: {Idle|Recording|Paused|Degraded|Recoverable}`; active elapsed time appended while recording/paused |
| Privacy summary row | button | `Review data collection, policy {version}` |
| Consent data class | list item with text; switch only when independently configurable | Visible data-class name; switch exposes checked/disabled state and reason |
| Consent confirmation | button | `Agree and choose source` |
| Retention opt-in | switch | `Automatically delete old sessions`; checked state |
| Retention rule | group | `Retention rule`; labelled age/count fields and preview |
| Diagnostics review | button | `Review diagnostics` |
| Diagnostics dialog | dialog | `Export diagnostics`; focus lands on heading and returns to invoker |
| Diagnostics download | button | `Download diagnostics` |
| Update notice | status/region | `Tracet updated`; concise effect and preserved-data summary |
| Update details | button | `Review update changes` |
| Unsupported-width Viewer | region | `Viewer requires a wider window`; includes `Download original Report` button |

Live regions announce consent saved, retention enabled/disabled, diagnostics ready/failed, data-practice re-consent required, and update impact once per transition. Success is not announced while a warning or required action remains.

### 11.3 Added state coverage matrix

The toolbar action/badge, Settings, consent, diagnostics, update notice, and unsupported-width Viewer state must be covered in light, dark, forced-colors, reduced-motion, keyboard-only, 200% zoom, and applicable screen-reader tests.

- **Consent:** first use, policy changed, selected high-risk class, policy unavailable, consent persistence failed, user declined, consent saved, Back, and source-picker cancellation after consent.
- **Retention:** off/default, enabled, invalid rule, preview, cleanup in progress, cleanup failed, storage pressure.
- **Diagnostics:** empty/minimal, review ready, preparing, download ready, failed.
- **Update notice:** no user impact, compatibility impact, permission impact, privacy-practice impact, active-session evidence preserved/partial.
- **Toolbar action/badge:** idle, recording, paused, degraded, recoverable.
- **Viewer below 768 px:** explanation, original Report available, original Report unavailable because the Report is invalid or the import failed.

The updated UX source must assign permanent `UX-*` identifiers and add these states to its binding surface/state/viewport/theme matrix before implementation begins.
