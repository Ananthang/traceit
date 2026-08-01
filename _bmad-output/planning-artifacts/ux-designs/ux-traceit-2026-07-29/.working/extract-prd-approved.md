# Approved PRD UX Extraction

Extraction date: 2026-07-31  
Purpose: binding UX input for the Tracet UX spines; this file does not assign new `UX-*` identifiers.

## Source authority and scope

Sources read in full:

- `../../../../RECREATION-PRD.md` — original 30-FR/26-NFR baseline, `status: final`, updated 2026-07-28.
- `../../../../prds/prd-traceit-2026-07-28/prd.md` — approved consolidated 34-FR/40-NFR contract, updated 2026-07-31. This is the controlling product source for approved additions and decisions.
- `../../../../prds/prd-traceit-2026-07-28/addendum.md` — approved binding implementation/design detail, updated 2026-07-31. Its §11 UX delta definitions remain binding until permanent `UX-*` ownership is assigned in `RECREATION-UX-DESIGN.md`.

Identifier ownership remains strict: `FR-*`, `AC-*`, `NFR-*`, `SM-*`, and `OQ-*` stay owned by the PRD; interaction, visual, accessible-name, announcement, state, viewport, and theme criteria must be owned as atomic `UX-*` requirements in `RECREATION-UX-DESIGN.md`. UX must reference, not restate or silently reinterpret, PRD acceptance criteria.

The approved baseline is not implementation-ready until `RECREATION-UX-DESIGN.md` gives permanent `UX-*` ownership to every approved added UI behavior, architecture and plan are synchronized, and implementation readiness returns **Ready**. Release additionally requires zero unverified `AC-*`, `NFR-*`, `UX-*`, or `ARCH-*` identifiers (`NFR-34`, `AC-NFR-34.1`, `AC-RA-2.8`).

## Product and experience invariants

- Form factor: Chrome desktop Manifest V3 recorder plus a signed, static, desktop-first, browser-neutral, offline local Viewer (`OQ-1`). The Viewer has no Chrome extension APIs, hosted runtime origin, account, or runtime network.
- Core journey/surface allocation: prepare in Popup, control in HUD, review and investigate in the full-tab Review/Viewer model; Session Library and Settings provide local management and support. Toolbar action/badge is a required browser-chrome surface.
- The product is local-first and offline. No account, analytics, upload, sync, remote configuration, crash upload, third-party SDK egress, or runtime external dependency (`NFR-12`, `NFR-22`, `NFR-31`). No runtime surface may show an external-resource loading state (`AC-NFR-31.2`).
- Review is mandatory before export; no code path may produce an Archive without the same privacy-review operation (`FR-21`).
- Partial sessions are first-class. Every relevant state must say what happened, what remains usable/preserved, and what the user can do next. A success claim is forbidden while an applicable warning or gap remains (`NFR-33`).
- Identical actions retain the same label, icon, component, and relative placement across surfaces.
- Tone: restrained, exact, calm, trustworthy under pressure, technical without being cryptic, dense where comparison matters, spacious around decisions, honest about missing data, protective without alarmism. No gradients, glow, decorative blobs/cards, hero typography, bouncing/celebratory success treatment, or branding that outranks evidence state.
- English-only MVP; all user-facing strings remain externalizable.
- System theme is the default, with user-selectable light/dark. Forced-colors and reduced-motion are supported.

## Named journeys that surfaces must close

- `UJ-1`: Maya, a QA engineer, names a session, confirms the active tab and capture options, starts, uses the HUD, adds a Marker, stops, sees a degraded network-body stream, reviews/redacts a token-like console value, confirms export contents, and downloads a Report. Climax: a clear privacy summary and playable sequence around the failure Marker before export.
- `UJ-2`: Dev opens a `.tracet` Archive in the standalone local Viewer, lands at Maya's Marker, selects a failed request, sees synchronized video and adjacent console evidence, and copies a sanitized request summary. Climax: understanding the failure without installing Tracet or reproducing it.
- `UJ-3`: Maya closes the Popup, the service worker is suspended, and a reload interrupts one telemetry source. Durable state reconstructs the active session; the HUD announces degradation; Review preserves and labels the Report as partial. Climax: usable evidence is preserved without misrepresenting completeness.
- `RA-1`: one real-unpacked-extension Playwright run must cover configured start, Marker, Popup close/reopen, forced service-worker suspension, Stop, sensitive evidence review/redaction, export, and opening at the Marker in the standalone Viewer without Chrome extension APIs (`AC-RA-1.1`–`AC-RA-1.4`).
- `RA-2`: a clean profile must complete disclosure, affirmative consent, capture, privacy review, export, deletion, and re-consent after a simulated data-practice version change (`AC-RA-2.1`).

## Required surfaces and information architecture

### Popup — fixed 360 × 520 preparation/summary surface

Binding behaviors:

- Readiness shows target tab title and sanitized source host, permission status for selected streams, storage headroom plus configured budget, and the selected Evidence Streams (`FR-1`, `AC-1.1`–`AC-1.4`).
- While checking, render skeleton rows matching the final layout and keep Start disabled (`AC-1.7`).
- A blocking readiness issue disables Start and exposes exactly one named corrective-action control (`AC-1.5`, `AC-1.6`). Unsupported pages/missing APIs are typed blockers; denied capture permission is a readiness blocker, not a failed recording (`AC-1.9`, `AC-4.5`).
- Independently expose video, audio, console, network metadata, network bodies, and user-actions controls. A dependency-disabled option remains visible and states why (`AC-2.1`, `AC-2.5`). Network bodies and typed field values are off by default (`AC-2.2`); audio is also off by default and requires explicit point-of-use selection/disclosure (`OQ-6`).
- Accept a session title. No title yields a deterministic timestamp name. The fixed title bound is 120 Unicode grapheme clusters; trim surrounding whitespace and reject control characters without discarding the session (`FR-3`, PRD §13.2).
- Start must preserve user activation for browser source selection (`AC-4.1`). Source-picker cancellation returns to Ready, creates no active session, and uses `CAPTURE_SOURCE_CANCELLED` (`AC-4.2`–`AC-4.4`).
- While another session is active, replace Ready with the active-session summary; provide **Focus HUD** and **Stop** and do not offer Start (`AC-5.1`, `AC-5.2`).
- Interrupted sessions expose **Recover**, **Review Partial Session**, and **Delete** (`AC-18.2`). Delete confirmation names the session (`AC-18.5`).
- The Ready order remains target/source, title, selected streams, blockers, and Start. Add a concise privacy row that names the disclosure-policy version and opens the full disclosure.

Required Popup states: checking, ready, permission required, unsupported/restricted page, recording elsewhere, recovery available, plus the consent states below.

### Full-Popup Consent — required addition before collection

Consent is a full-Popup step, not a modal over the constrained Ready layout. It opens from Start on first capture and after an applicable data-practice version change. Required contract:

- Heading: **Review data collection**.
- Intro explicitly states local storage, possible personal/sensitive data, and explicit user-controlled export.
- Before first capture, name every selected class and explain its collection purpose: screen/video, audio, console, network metadata, network bodies, actions, navigation, and typed values (`AC-31.1`, `AC-31.16`).
- Disclosure states evidence is stored locally (`AC-31.2`), may contain personal/sensitive data (`AC-31.8`), and leaves the device only through explicit user-controlled export (`AC-31.9`).
- Data-class list shows purpose and default state for selected screen/video, audio, console, network metadata, network bodies, actions/navigation, and typed values. A class uses a switch only if independently configurable.
- Secondary action: **Back**. Primary action: **Agree and choose source**.
- **Agree and choose source** is a button whose accessible name matches its visible label. Its click supplies the user activation that opens the browser source picker.
- Use a labeled region or form with a semantic heading. Focus moves to the heading on entry and returns to Start on Back.
- Content may scroll; heading and actions remain visible. No consent information is hidden behind hover or disclosure-only controls.
- Capture remains blocked until in-product affirmative consent succeeds (`AC-31.3`). Pre-install installation consent does not authorize collection (`AC-31.17`). A previously unconsented class remains disabled until point-of-use consent (`AC-31.18`).
- A material privacy-practice change invalidates affected consent, presents the new disclosure, and blocks affected collection until re-consent (`AC-31.6`, `AC-31.10`, `AC-31.25`).
- If consent persistence fails, capture stays blocked; state the cause and provide **Retry** (`AC-31.12`, `AC-31.27`, `AC-31.28`).
- Declining, leaving, or selecting Back returns to Ready, creates no active session, and collects no evidence (`AC-31.13`, `AC-31.29`, `AC-31.30`).
- Consent persistence includes disclosure-policy version, selected data classes, timestamp, and product version (`AC-31.4`); UX exposes the resulting current/changed/failed states, not internal storage mechanics.
- Source-picker cancellation after successful consent returns to Ready per `FR-4`; consent and session creation must remain distinguishable states.

Required Consent states: first use, policy changed, selected high-risk class, policy unavailable, consent persistence failed, user declined, consent saved, Back, and source-picker cancellation after consent.

### Toolbar action/badge

- Required states: idle, recording, paused, degraded, recoverable.
- State must be conveyed by text as well as color. The accessible name/tooltip includes current state and active elapsed time while recording or paused.
- It summarizes state already exposed in Popup/HUD; it does not introduce an independent lifecycle source.
- `NFR-35` extends WCAG 2.2 AA, keyboard, logical visible focus, non-color, 200% zoom, forced-colors, and reduced-motion obligations to this surface.

### HUD — compact active-capture control

- Recording: live elapsed active time updated at least once per second, Pause, Add Marker, Stop (`AC-6.1`–`AC-6.4`).
- Paused: frozen active timer and Resume; Pause and Resume never coexist and occupy the same location (`AC-6.2`, `AC-8.6`). Add Marker remains available (`AC-6.3`).
- Stop is present in every active state. Invalid actions are omitted, not rendered disabled (`AC-6.4`, `AC-6.5`). Every command resolves to success or failure and cannot remain pending (`AC-6.6`).
- Always show one overall Capture Health state. Per-stream status, last-event time, and cause are reachable (`AC-7.1`, `AC-7.2`). Every health state uses icon plus text in addition to color (`AC-7.4`).
- A degraded/failed stream does not disable healthy streams. Each health transition is announced exactly once (`AC-7.5`, `AC-7.6`).
- Stop enters explicit stopping/finalizing progress; finalization failure is recoverable with Retry and never displays success; Review opens automatically after successful completion (`AC-9.1`, `AC-9.5`, `AC-9.6`).
- Pre-limit warnings appear at 80% and 90% of the 60-minute or 2-GiB session-growth limits (`OQ-2`). The first reached limit triggers normal finalization; Review and Library show the stop reason (`FR-10`).
- External stream end states its cause and preserved data, not a silent stop (`AC-15.4`).
- HUD remains movable, hideable/restorable, keyboard-operable, within viewport, isolated from host styles and restrictive CSP, and usable at 200% zoom without trapping focus or unexpectedly blocking the page (`NFR-17`).
- HUD never contains Start or Export.

Required HUD states: recording, paused, Marker added, degraded, stopping, failed.

### Session Library

- List status, date, duration, size, capture gaps, and export state; support open to Review, rename, export/re-export, and delete (`AC-28.1`–`AC-28.5`).
- Empty state says **No sessions yet** and offers **Start Recording** (`AC-28.7`).
- Corrupt/unreadable sessions remain visible with **Recover** and **Delete**, never hidden (`AC-28.8`).
- Storage pressure is persistent, names largest sessions, and routes to Settings (`AC-19.2`).
- Show the stop reason for limit-triggered sessions (`AC-10.5`).
- Deletion confirmation names the session. Resumable deletion/tombstone state must be visible; deletion cannot be represented as complete until it is complete.

Required Library states: empty, loading, populated, storage pressure, corrupt/unreadable session, resumable deletion.

### Review — required privacy checkpoint and investigation workspace

- Persistent media controls; shared timeline; filterable evidence; Inspector; title/context editing; Marker add/rename/remove (`FR-20`).
- Timeline shows Markers, actions, console severity, network outcomes, pause gaps, and degradation intervals (`AC-20.2`). Selection highlights and opens Inspector detail; follow-selection seeks media to the same offset and preserves adjacent events (`AC-20.3`–`AC-20.5`).
- Missing video remains a usable technical timeline with an explicit missing-media state; never a blank frame that looks like loading (`AC-20.8`).
- Privacy/export summary lists included streams, outstanding sensitive-data warnings by stream and field class, applied redactions, and known capture gaps. Export requires explicit confirmation; accepting an unresolved warning requires a separately explicit acknowledgement recorded in the Archive (`AC-21.1`–`AC-21.6`).
- Redaction supports exclude event, redact/replace field/value, exclude entire stream, undo each change, reset all changes. Preview, Inspector copy, and final Archive use the same protected redacted projection (`FR-22`). Replacement is `[REDACTED]` or user text up to 120 grapheme clusters; reject control characters.
- Export is staged, cancellable before download is offered, retryable after failure, and never presents a partial file as a Report. Failure states cause, preserved data, and **Retry** (`FR-24`).
- `OQ-4`: before download, the export gate discloses that `.tracet` is plaintext and relies on the user's destination/storage controls. Do not claim Tracet encryption.
- Update/migration/readability effects must state what was preserved and where to find it (`AC-29.4`).

Required Review states: processing/finalizing, ready, partial, missing video, redaction mode, exporting, export failed.

### Viewer — standalone local investigation/import surface

- The signed static Viewer is a versioned ZIP from the official Tracet support/distribution site with a SHA-256 checksum and detached signed release manifest (`OQ-1`, `NFR-40`). Runtime remains local/offline.
- Import starts idle, shows validation by stage for large Archives, and validates before rendering (`FR-25`). Every rejection names the specific cause and provides one applicable next action (`AC-25.7`–`AC-25.9`).
- Imported strings are text only; active HTML, scripts, CSS, executable URLs, navigation targets, privileged commands, and forbidden file types/behaviors are rejected before extraction/rendering (`AC-25.12`–`AC-25.16`). UX exposes stable, specific rejection outcomes without exposing unsafe content.
- Legacy Reports disclose source format and unavailable capabilities (`AC-26.4`). Support is v1.0, v1.1, then current plus two prior major schemas for at least 24 months (`OQ-5`).
- Investigation supports stream, severity, network outcome/status, and free-text filters; filtering does not change playback position; playback speed stays aligned; detail copy is sanitized; every result/detail is keyboard reachable; empty result explains no match and offers to clear filters (`FR-27`).
- At widths 768 px and above, every core investigation flow is fully usable (`NFR-32`). Below 768 px, do not compress the workspace: show a readable unsupported-layout explanation and keyboard-operable **Download original Report** action (`AC-NFR-32.2`–`AC-NFR-32.4`). If the imported Report is invalid/import failed, expose the action's unavailable state and cause.

Required Viewer states: import idle, validating, incompatible, corrupt, ready, below-minimum-width; below-width sub-states include original Report available and unavailable due to invalid/import failure.

### Settings

Settings must expose:

- capture defaults; privacy exclusions/body policy; duration/storage limits; retention; theme/accessibility; diagnostics; support; product/storage/protocol/Archive schema versions; active privacy-policy version (`FR-32`–`FR-34`).
- current Tracet storage use, configured per-session budget, and largest sessions (`AC-32.1`, `AC-32.7`, `AC-32.8`).
- retention cleanup off by default; explicit opt-in; exact rule preview; currently affected sessions preview; disable-without-delete behavior (`AC-32.2`, `AC-32.3`, `AC-32.5`, `AC-32.9`, `AC-32.13`). Retention cannot select active, processing, or recoverable sessions.
- exact diagnostics contents before local export; **Clear diagnostics** with confirmation; support contact and URL; diagnostics are separate from `.tracet` and contain no captured evidence or user-entered text (`FR-33`). Diagnostics expire after seven days and cap at 10 MiB; UI must not imply indefinite retention.
- first-run, privacy, and update information after one-time notices are dismissed (`AC-34.3`, `AC-34.10`, `AC-34.11`).
- plain-language permission justifications for every requested permission (`AC-30.1`). Denial/revocation explains the affected capability while leaving the rest usable (`AC-30.3`).
- `NFR-35` WCAG 2.2 AA, keyboard, logical visible focus, non-color, 200% zoom, forced-colors, and reduced-motion coverage.

Required Retention states: off/default, enabled, invalid rule, preview, cleanup in progress, cleanup failed, storage pressure.  
Required Diagnostics states: empty/minimal, review ready, preparing, download ready, failed.

### First-run and update communication

- First run briefly explains what Tracet captures, where evidence is stored, how capture starts, and where privacy controls live (`AC-34.1`, `AC-34.6`–`AC-34.8`). It requires no account (`AC-34.2`) and can be dismissed without losing access (`AC-34.9`).
- After an update changes compatibility, permissions, or data practices, explain the change (`AC-34.4`). Show once per applicable version (`AC-34.5`) but keep details reachable from Settings (`AC-34.10`).
- Update communication states preserved user evidence, required user action, and a route to full details (`AC-34.12`–`AC-34.14`).
- Required Update states: no user impact, compatibility impact, permission impact, privacy-practice impact, active-session evidence preserved, active-session evidence partial.
- When an extension update/reload interrupts capture, state is `ready` only if all selected producers finalize without a gap; otherwise `partial` with recorded cause (`AC-29.3`).

## Exact accessible names and semantic roles from the approved delta

These strings/templates are binding until assigned permanent atomic `UX-*` ownership. “Exact” means visible label and accessible name must not drift where stated.

| Element | Role | Exact accessible name/state contract |
| --- | --- | --- |
| Toolbar action | `button` | `Tracet: {Idle|Recording|Paused|Degraded|Recoverable}`; append active elapsed time while recording or paused. |
| Privacy summary row | `button` | `Review data collection, policy {version}`. |
| Consent step heading | semantic heading in a labeled region/form | `Review data collection`. Focus target on entry. |
| Consent data class | list item plus text; `switch` only when independently configurable | Visible data-class name; switch exposes checked/disabled state and disabled reason. |
| Consent confirmation | `button` | `Agree and choose source`; visible label must match. |
| Consent back | `button` | `Back`; returns focus to Start. |
| Retention opt-in | `switch` | `Automatically delete old sessions`; expose checked state. |
| Retention rule | `group` | `Retention rule`; age/count fields are labeled and the preview is associated. |
| Diagnostics review | `button` | `Review diagnostics`. |
| Diagnostics dialog | `dialog` | `Export diagnostics`; focus lands on heading and returns to invoker. |
| Diagnostics download | `button` | `Download diagnostics`. |
| Update notice | `status` or `region` (role choice unresolved) | `Tracet updated`; concise effect plus preserved-data summary. |
| Update details | `button` | `Review update changes`. |
| Unsupported-width Viewer | `region` | `Viewer requires a wider window`; includes button `Download original Report`. |

Other exact/stable user-visible names/codes fixed by PRD:

- Consent heading/actions: **Review data collection**, **Back**, **Agree and choose source**.
- Recovery actions: **Recover**, **Review Partial Session**, **Delete**; delete confirmation names the session.
- Active-session actions: **Focus HUD**, **Stop**.
- Empty Library: **No sessions yet**, **Start Recording**.
- Viewer narrow-width action: **Download original Report**.
- Redaction default replacement: `[REDACTED]`.
- Stable source-picker cancellation code: `CAPTURE_SOURCE_CANCELLED`.
- Stable competing-session code: `SESSION_ALREADY_ACTIVE`.

## Announcement contract

The current baseline already requires recording, pause, resume, degradation, stopping, save, and export transitions to be announced and deduplicated (`NFR-16`, `AC-7.6`). The approved delta additionally requires live regions to announce, once per transition:

- consent saved;
- retention enabled;
- retention disabled;
- diagnostics ready;
- diagnostics failed;
- data-practice re-consent required;
- update impact.

Success must not be announced while a warning or required action remains. The addendum names the announcement events but does **not** provide final exact announcement strings or politeness for these seven transitions; permanent atomic `UX-*` ownership must do so.

## Permissions, disclosure, privacy, retention, and diagnostics UX

### Permission UX

- Approved working baseline (`OQ-7`): only `storage`, `offscreen`, `activeTab`, `scripting`, and `tabCapture`; no broad host permission. The Foundation audit may narrow the list. Broadening requires a new product/privacy decision, disclosure update, and owner approval.
- Optional permissions are requested at point of use, not installation (`AC-30.2`). Every request explains what is requested, why, and the fallback if denied/revoked (`FR-30`, `NFR-23`).
- The signed permission matrix must map each manifest permission to owning FRs, data classes, Chrome APIs, install-time/point-of-use class, user gesture, fallback, denial and revocation tests, store justification, and in-product explanation (`AC-30.5`–`AC-30.14`). UX must keep copy and control naming traceable to that matrix.

### Disclosure and consent UX

- Pre-install Chrome Web Store disclosure/installation consent and in-product data-class-specific consent are two separate gates; neither substitutes for the other (`FR-31`, addendum §8).
- Versioned Data Inventory is the source of truth for class necessity, purpose, default, permission, persistence, transmission, recipients, export, retention, deletion, third parties, human access, disclosure, and verification. In-product disclosure, persisted consent, public policy/store copy, permissions, and observed runtime must agree (`AC-31.14`, `AC-31.19`–`AC-31.24`).
- Data minimization is visible: network bodies and typed values require opt-in; audio defaults off; sensitive credentials/password/file values never persist (`NFR-9`, `NFR-10`).

### Body-capture disclosure (`OQ-3`)

- Off by default.
- When enabled: same-origin textual `text/*`, JSON, XML, and URL-encoded bodies only; maximum 256 KiB each and 10 MiB per Capture Session.
- Excluded: multipart, binary, media, compressed, cross-origin, credential, and authentication-endpoint bodies.
- Where network evidence appears, disclose coverage limits (`AC-13.9`). Policy exclusions are shown as excluded with reason, not as empty (`AC-13.5`, `AC-13.7`).

### Retention/deletion UX

- Automatic deletion is off by default and never occurs without prior explicit opt-in (`AC-19.3`, `AC-32.2`).
- Before activation, preview the exact rule and currently affected sessions. Active, processing, or recoverable sessions are never candidates.
- Manual and retention deletion use transactional completion or a resumable tombstone. Cleanup failure is recoverable; UI must distinguish pending/resumable/failure from completed deletion.

### Diagnostics/support UX

- Diagnostics are privacy-safe operational metadata only: timestamp, product/schema versions, component, stable error/cause code, operation ID, retry count, duration, and bounded sanitized metadata (`AC-33.7`).
- Explicitly excluded: captured content, user-entered text, session title, tab title, host/origin, URL, permission tokens, stable cross-session user/device IDs (`AC-33.8`, `AC-33.16`–`AC-33.18`).
- The user reviews exact contents before a local, network-free download (`AC-33.2`, `AC-33.3`, `AC-33.6`). Diagnostic format is distinct from `.tracet` (`AC-33.5`).
- Settings exposes product, storage, protocol, Archive schema, and privacy-policy versions plus support contact/URL (`AC-33.4`, `AC-33.12`–`AC-33.15`).

## Approved product-policy decisions with UX consequences

| Decision | Binding UX consequence |
| --- | --- |
| `OQ-1` | Viewer distribution and verification are explained without implying installation/account/network. Viewer remains a local static app. |
| `OQ-2` | Default 60-minute/2-GiB session limits; warn at 80% and 90%; first limit auto-stops normally. Settings exposes limits and HUD/Review/Library expose warning/stop reason. |
| `OQ-3` | Body-capture control defaults off and discloses the exact same-origin textual allowlist and 256-KiB/10-MiB bounds plus exclusions. |
| `OQ-4` | No Archive encryption in MVP; privacy/export gate states plaintext risk before download and must not claim Tracet encryption. |
| `OQ-5` | Legacy/current compatibility UI states source schema and unavailable capabilities; support current plus two prior majors for at least 24 months. |
| `OQ-6` | Audio defaults off and requires explicit selection plus point-of-use disclosure. |
| `OQ-7` | No broad host permission; permission explanations and request timing follow the audited five-permission maximum baseline unless narrowed. |
| `OQ-8` | Ananthan owns publisher/privacy/support/listing decisions; final public URLs/content remain release configuration, not UX-authored assumptions. |
| `OQ-9` | Update/release communication supports monthly releases and seven-calendar-day critical privacy/security target; Archive-reading support follows `OQ-5`. |

## Accessibility and required test matrices

### Universal floor

- Popup, HUD, Session Library, Review, Viewer, Toolbar action/badge, and Settings meet applicable WCAG 2.2 AA (`NFR-14`, `NFR-35`).
- All commands keyboard-operable; focus order follows reading order; visible focus is never suppressed (`NFR-15`).
- State never relies on color alone. Recording, pause, degradation, stop, export, and added delta transitions use deduplicated live-region announcements (`NFR-16`).
- HUD is usable at 200% zoom, does not trap focus, and does not unexpectedly block host-page interaction (`NFR-17`).
- Review/Viewer are fully usable at widths 768 px and above; below 768 px use the unsupported-width state (`NFR-32`).
- Failure UX must atomically expose outcome, cause or unknown cause, preserved evidence or none, and one next action (`AC-NFR-33.1`–`AC-NFR-33.4`).

### Binding added-state coverage matrix

Each listed state requires coverage in light, dark, forced-colors, reduced-motion, keyboard-only, 200% zoom, and applicable screen-reader tests. Matrix cells are mandatory; absence is **unverified**, not not-applicable without an approved rationale.

| Surface/feature | Required states |
| --- | --- |
| Consent | first use; policy changed; selected high-risk class; policy unavailable; consent persistence failed; user declined; consent saved; Back; source-picker cancellation after consent |
| Retention | off/default; enabled; invalid rule; preview; cleanup in progress; cleanup failed; storage pressure |
| Diagnostics | empty/minimal; review ready; preparing; download ready; failed |
| Update notice | no user impact; compatibility impact; permission impact; privacy-practice impact; active-session evidence preserved; active-session evidence partial |
| Toolbar action/badge | idle; recording; paused; degraded; recoverable |
| Viewer below 768 px | explanation; original Report available; original Report unavailable because Report is invalid or import failed |

### Release matrix obligations

- `AC-RA-2.5`: keyboard checks across every required surface/state/theme combination.
- `AC-RA-2.26`: screen-reader checks across every required surface/state/theme combination.
- `AC-RA-2.27`: zoom checks across every required surface/state/theme combination.
- `AC-RA-2.28`: contrast checks across every required surface/state/theme combination.
- `AC-RA-2.29`: forced-colors checks across every required surface/state/theme combination.
- `AC-RA-2.30`: reduced-motion checks across every required surface/state/theme combination.
- `AC-RA-2.31`: permission denial/revocation matrix on supported Chrome/OS.
- `AC-RA-2.32`: restricted-page matrix on supported Chrome/OS.
- `AC-RA-2.33`: offline matrix on supported Chrome/OS and Viewer/browser matrices.
- `AC-RA-2.34`: storage-pressure matrix on supported Chrome/OS.
- `AC-RA-2.35`: update/migration matrix on supported Chrome/OS.
- `AC-RA-2.37`: compatibility matrix across supported Chrome/OS and Viewer/browser combinations.
- `NFR-3`/approved bound: 10,000-event Viewer filter, selection, and seek commands complete within 100 ms p95 on the versioned reference profile.
- Accessibility release target: zero critical keyboard, screen-reader, zoom, contrast, forced-colors, or reduced-motion blockers, including added Toolbar and Settings surfaces (`SM-5`, `SM-8`).

## Permanent atomic `UX-*` ownership needed

The following delta areas require new permanent, atomic `UX-*` requirements or explicit extension of a single existing owner. One `UX-*` must not bundle independently passable assertions.

1. Consent surface structure: full-Popup rather than modal; Ready-to-consent transition; fixed heading; intro content classes; selected-class/purpose/default list; persistent heading/actions; scrolling behavior.
2. Consent controls and focus: exact **Back** and **Agree and choose source** labels; button roles; heading focus on entry; Start focus restoration; user-activation handoff to source picker.
3. Consent states: each of the nine required states, including policy unavailable, persistence failure with cause/Retry, decline/Back, and picker cancellation after saved consent.
4. Accessible-name registry additions: Toolbar action template; privacy summary row; consent list controls; retention opt-in/rule; diagnostics review/dialog/download; update notice/details; unsupported-width Viewer region/action.
5. Announcement registry additions: one atomic trigger/string/politeness entry for consent saved, retention enabled, retention disabled, diagnostics ready, diagnostics failed, re-consent required, and update impact; suppression rule when warning/action remains.
6. Toolbar action/badge state, elapsed-name behavior, and full accessibility matrix.
7. Settings IA and state contracts for retention, diagnostics/support/version information, first-run/privacy/update history, permission explanation, and accessibility/theme controls.
8. Retention interactions and states: default-off; explicit switch; labeled rule group; exact rule/affected-session preview; invalid rule; progress; resumable deletion; cleanup failure; disable without deletion.
9. Diagnostics interactions and states: review-before-download dialog; exact content review; preparing/ready/failed; confirmation for clear; focus entry/return; local/no-network language.
10. First-run and update states: non-blocking orientation; one-time behavior; reachability after dismissal; compatibility/permission/privacy/evidence impact; preserved evidence; required action; details route.
11. Viewer below-width state: exact region/action names; keyboard behavior; valid-original available versus invalid/import-failed unavailable sub-state.
12. Theme/input/zoom/AT matrix rows for every added surface and state; test locator contract tied to the accessible-name registry.
13. Plaintext `.tracet` disclosure at export and body/audio point-of-use disclosure, including the fixed policy bounds.
14. Failure-message anatomy and success suppression applied to all added states.

## Contradictions and superseded source text

1. **Open questions versus approved decisions:** `RECREATION-PRD.md` leaves `OQ-1`–`OQ-6`, `OQ-8`, and `OQ-9` open and `OQ-7` partial. Approved PRD §13.1 closes all nine on 2026-07-31. Use the approved decisions; do not carry `[ASSUMPTION]` markers for them.
2. **Viewer distribution non-goal:** original `RECREATION-PRD.md` says distribution outside Chrome Web Store is out of scope. Approved PRD narrows this to recorder-extension distribution and explicitly exempts the standalone Viewer required by `OQ-1`. Recorder stays Chrome Web Store-only; Viewer uses the signed static ZIP route.
3. **Update interruption outcome:** original `AC-29.3` always marks an update-interrupted session `partial`. Approved current `AC-29.3` permits `ready` only if every selected producer finalizes without a gap; otherwise `partial`. Use the approved conditional result.
4. **Consent class labeling tension:** `AC-31.1` names `actions` and `navigation` as distinct selected data classes; addendum §11.1 displays `actions/navigation` as one list item. Permanent UX ownership should either render two entries or explicitly prove the combined label still names both classes and their purposes/defaults.
5. **Update notice role ambiguity:** addendum §11.2 allows `status/region` for **Tracet updated**. A permanent locator contract needs one semantic choice (or two separately conditioned roles) so tests are deterministic.
6. **First-run presentation needs reconciliation:** existing UX language describes a short orientation with “no dismissible interstitial before the product is usable,” while `AC-34.9` explicitly says orientation can be dismissed without losing access. These can coexist as non-blocking inline/surface content, but the permanent state contract must state the presentation and focus model.
7. **Exact announcement strings missing:** the addendum specifies seven new live-region events but not their exact strings or politeness. Those are downstream UX decisions, not permission to invent silently in implementation.

## Open downstream gaps and release blockers

- Assign permanent atomic `UX-*` identifiers for every item in the preceding ownership list and add them to the binding accessible-name, announcement, state, viewport, theme, and verification registries.
- Decide the semantic role for Update notice and the label granularity for actions/navigation consent entries.
- Define exact announcement strings/politeness for all seven added transitions.
- Define focus placement and restoration for non-dialog update/orientation states and for consent error/retry transitions not fully specified by the addendum.
- Final public privacy-policy URL, Limited Use URL, support/Viewer distribution URL, support email, publisher/reviewer contacts, Viewer signing-key ownership/rotation, and recovery custodians remain release configuration blockers; UX must use named configuration slots, not invent production values.
- Numeric `minimum_chrome_version`, supported recorder OS matrix, and Viewer browser/version matrix remain release blockers. Required baseline: current supported Chrome on Windows 11, current and previous macOS, Ubuntu 22.04/24.04 LTS; Viewer current plus two previous stable Chromium, Firefox, and WebKit/Safari-class releases.
- Versioned accessibility severity rubric and manual protocol remain missing. Until supplied, `SM-5`, `SM-8`, `AC-RA-2.5`, and `AC-RA-2.26`–`AC-RA-2.30` cannot produce decision-grade release evidence.
- Final Data Inventory/privacy taxonomy, forbidden-secret corpus, and sensitive-query taxonomy remain missing; disclosure and privacy-copy consistency cannot be finalized against placeholders.
- Versioned usability protocol for `SM-4` remains missing: participant profile, sample size, task script, timing rules, success definition, confidence target.
- Reference profiles/workloads remain missing for synchronization, interception overhead, 10,000-event Viewer performance, 60-minute/2-GiB capture, and memory ceiling. Product bounds are approved, but release evidence is not yet reproducible.

