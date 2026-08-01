# Design and Architecture Evidence Extraction

## Extraction scope and authority

This report extracts decision-ready product evidence from:

- `RECREATION-ARCHITECTURE.md` — authoritative for structural and quality criteria (`ARCH-*`), module boundaries, protocol/storage/archive contracts, test architecture, and release gates.
- `RECREATION-UX-DESIGN.md` — authoritative for interaction, visual, state, accessibility, accessible-name, and announcement criteria (`UX-*`).

The sources explicitly say they do **not** own the functional requirements and functional acceptance criteria, which belong to `RECREATION-PRD.md`, or sequencing and stories, which belong to `RECREATION-PLAN.md`. Therefore, this extraction treats the documents as binding constraints on the product PRD, not as replacements for the functional source.

The intended build is greenfield. Historical implementation details are failure evidence only; no prior file, module, test, visual identity, or behavior is inherited. Every enforceable `ARCH-*` and `UX-*` rule must be covered by an automated check or explicitly reported as unverified. (Architecture frontmatter and §§0–2; UX frontmatter and §§0–1.)

## Product definition implied by the sources

Tracet is a local-first, production-grade desktop Chrome extension for recording a browser bug reproduction as a durable **Capture Session**, reviewing synchronized evidence, protecting sensitive content through an explicit privacy-review workflow, exporting a versioned `.tracet` **Report**, and allowing a recipient to investigate that Report in a standalone local Viewer without installing the recorder.

The user-facing experience is one continuous diagnostic workflow:

`Prepare → Capture → Finalize → Review → Protect → Export → Investigate`

The product must remain trustworthy when browser extension contexts disappear, a page navigates, a capture stream fails, storage approaches its limit, finalization is interrupted, or an imported file is malformed. Missing evidence is represented honestly as a gap or partial result; the product must not manufacture a false complete/safe/success state. (Architecture §§1–3, 6, 21; UX §§2–3, 10, 12, 16.)

## Product-level capabilities and requirements

The following belong in the PRD as capabilities, functional requirements, constraints, or cross-cutting NFRs. They describe externally meaningful behavior rather than the implementation mechanism.

### 1. Prepare and readiness

- The recorder operates as a Chrome desktop extension with a 360 px popup for preparation and current-session status. The popup is not a full configuration dashboard. (UX §§2, 6, 9.1, 17.)
- Before Start, the product shows the target/source, session title, selected evidence streams, and any readiness blocker. Start is the single dominant action and is disabled with a specific reason when the session cannot begin. (UX-17–20, UX-37–40, UX-64–69, UX-119–121.)
- Readiness must distinguish at least: checking, ready, permission required, unsupported/restricted page, another active recording, and an interrupted session available for recovery. (UX §12; UX §21.)
- On restricted origins where the extension cannot run, the popup explains the platform limitation and still provides access to the Session Library. Such origins are readiness blockers, not capture failures. (UX-67, UX-169; Architecture ARCH-158.)
- Permission requests say what is requested, why it is required, and what will not work after refusal. Optional permission requests occur only when the user invokes the related capability, and denial leaves an explicit working path. (UX-167–168; Architecture ARCH-144–149.)
- The initial defaults reflected by the primary journey are video, console, network metadata, and user actions on; network bodies and typed values off. This is evidence of the intended safe default posture and should be reconciled with the functional PRD. (UX §16, Flow 1.)
- First run provides a short, non-blocking orientation explaining what is captured, where it is stored, and how to start. It requires no account and no mandatory tour/interstitial. (UX-171.)

### 2. Capture lifecycle and recording controls

- Only one durable session lifecycle is authoritative. Popup, HUD, or framework state may project it but must not invent or optimistically confirm lifecycle changes. (Architecture §§2–6, especially ARCH-01–02, ARCH-09–16, ARCH-20–26.)
- The lifecycle must support, at product level: idle, preparing, recording, paused, stopping, processing, ready, partial, recoverable, failed, and deleted, with stream degradation represented honestly while unaffected streams continue. (Architecture §6; UX §§12 and 16.)
- Start, Pause, Resume, Stop, Recovery, and limit-triggered stopping must be idempotent and resilient to duplicate requests or extension-context restarts. A repeated user action must not repeat the underlying operation. (Architecture ARCH-21–29.)
- The popup owns preparation; the HUD owns active capture; the full-tab workspace owns post-Stop work. The HUD contains Pause/Resume, Marker, Stop, Capture Health, Move, and More, but never Start or Export. (UX-06, UX-41–43.)
- The active-session popup shows session title, elapsed active time, Capture Health, Focus HUD, Stop, and secondary access to the Library. (UX-39–40.)
- Capture continues or degrades honestly when the popup closes or the MV3 service worker suspends. Reopening the popup rehydrates the actual durable state. (Architecture §§1–6, ARCH-124, ARCH-127, ARCH-150–156; UX §16, Flow 3.)
- The HUD must survive arbitrary host-page styles and strict CSP, stay within the viewport, remain movable by keyboard and pointer, and be hideable/restorable without losing access to its actions. It must not permanently cover host-page controls. (UX-21–26, UX-98, UX-111–112, UX-163–166.)
- HUD layout is stable under state changes: 48 px high, 220–360 px wide, timer and Stop fixed in place, only Pause/Resume swapping, and secondary health detail in a popover. (UX-21–26, UX-70–75, UX-122–124.)
- Users can add a Marker during recording. Marker persistence is confirmed without moving controls, and marker count is visible. (UX-41, UX-72, UX-91, UX-141.)
- When a selected stream degrades or stops, unaffected streams continue. The product shows the affected stream, time, preserved evidence, and next action. It must never silently discard events or present a degraded session as complete. (Architecture ARCH-05, ARCH-24–25, ARCH-31–35; UX-57–58, UX-73, UX-78, UX-142–143.)
- Duration and storage limits can stop a capture. Users receive a warning/status and a specific announcement, and the resulting evidence remains reviewable according to its actual health. (Architecture error model; UX-146, UX-149.)

### 3. Evidence capture and fidelity

- A Capture Session can include video, optional audio, console evidence, network metadata, optional network bodies, user actions, navigation, markers, timing, and Capture Health. (Architecture §§4, 9–13; UX §§9, 16, 20.)
- Evidence streams are independently selectable and independently healthy/degraded/unavailable. The Report and review experience expose the selected stream inventory and the health/gaps for each stream. (Architecture ARCH-05, ARCH-24–25; UX-52, UX-55, UX-73, UX-78.)
- Capture coverage must be described honestly. Browser-page fetch/XHR instrumentation is not complete browser network capture: WebSocket frames, page service-worker requests, cache behavior, and some cross-origin bodies may be unavailable. Unavailable and truncated values are explicit classifications, not empty values. (Architecture §§4.5, 11; ARCH-50–52.)
- Evidence ordering is stable and synchronized with media. Source timestamps remain intact; equal-time ordering is deterministic. (Architecture §8.)
- Media capture and storage must have memory use bounded independently of session duration. A long recording must not accumulate a whole-session media object in memory or move a complete media file across extension messages. (Architecture §10, ARCH-44–46, ARCH-125.)
- Partial sessions are valid user assets. A page reload, service-worker suspension, stream end, storage error, or interrupted finalization must preserve available evidence and record gaps/failure reasons. Users can recover, review the partial evidence, or delete it. (Architecture §§2, 6, 21; ADR-007; UX-69, UX-75, UX-78–79, UX-88.)
- The product prevents capture of its own bridge traffic and diagnostics, and instrumented web APIs must continue behaving as they did without Tracet. (Architecture §11, ARCH-47–49.)

### 4. Session Library and local data management

- A full-tab Session Library provides search and status filtering and shows title, source host, date, duration, size, Capture Health, and export status. Row actions include open, rename, export/re-export, and delete. (UX-44–47.)
- The Library includes storage usage and a route to retention settings. Under storage pressure it shows a persistent warning, identifies the largest sessions, and gives a next action. (UX-47, UX-87, UX-149.)
- Corrupt or unreadable sessions remain visible with version/context and a recovery or deletion path; they are never silently hidden. (UX-88, UX-174.)
- Delete removes the entire session and its evidence atomically or leaves a resumable deletion state, preventing an apparently deleted session from leaving inaccessible data behind. (Architecture ARCH-42.)
- Settings cover capture defaults, privacy exclusions/body policy, duration and storage limits, retention behavior, theme/accessibility preferences, diagnostics, and version information. (UX-56.)
- All capture, review, settings, and Viewer behavior operates without a network connection. MVP has no account, upload, sync, remote-delivery, remote telemetry, or runtime external dependency. (Architecture ARCH-91, ARCH-115, ARCH-139, ARCH-169; UX-170–171.)

### 5. Review and investigation

- Stop transitions to finalization and then opens the full-tab Review workspace. Export stays visible but disabled with a specific reason until finalization is complete. (UX §16, Flow 1; UX-76, UX-125–128.)
- Review and imported Viewer reuse the same investigation model and components: media, stable timeline, filterable/virtualized Evidence list, structured Inspector, and privacy controls. (Architecture §§4.6–4.7; UX-48–55, UX-59–63.)
- The first Review viewport visibly relates media, timeline, and enough Evidence rows to establish their synchronization. Playback controls are always present without hover: Play/Pause, seek, elapsed/total time, previous/next event, speed, volume, and full screen. (UX-49–51, UX-125–126.)
- The timeline represents markers, actions, console severity, network outcomes, pause gaps, and degraded intervals. Filtering does not alter time geometry. The Evidence list is synchronized with playback; selecting evidence seeks only when Follow Selection is enabled. (UX-52–54, UX-96–97.)
- The Inspector shows structured fields before raw payload, and copy uses the current redacted projection. (UX-54; UX component table; UX §20.4.)
- Missing video does not block technical investigation. The product shows an explicit missing-media state while the timeline and evidence remain usable. (UX-49, UX-79.)
- Review supports partial, processing, ready, redaction, exporting, export-failed, incompatible, and corrupt states. Each exceptional state must state what happened, what remains, and the next action rather than switching to a visually unrelated shell. (UX-57–63, UX-76–84.)

### 6. Privacy and protection before export

- Privacy is capture-first, not “capture everything then redact.” Authentication/cookie headers, passwords, browser credentials, file inputs, and full DOM text are never captured. Typed values and network bodies default off. Network metadata defaults on. (Architecture ARCH-06, ARCH-53–57; ADR-004; UX §16, Flow 1.)
- Query parameters are sanitized before persistence using built-in and user-defined rules. Network-body capture is explicit opt-in and constrained by content type, byte limit, and same-origin policy. Every captured field is classified as safe, sensitive, excluded, truncated, or unavailable. (Architecture ARCH-55–57.)
- Automatic detection may warn and suggest but must never claim a session or Report is safe. Product language must not say “Ready to share” while warnings remain. (Architecture ARCH-58; UX-55, UX-57–58; UX §18.)
- Users can review, redact/replace, exclude an event, exclude a stream, undo changes, reset changes, and deliberately reveal an original when policy permits. These edits are reversible until export. (Architecture ARCH-59–61; UX §§11, 12, 20.4.)
- The privacy summary exposes included streams, unresolved warnings, excluded values, and redaction count. It is reachable from both the top bar and affected fields. (UX-55, UX-128.)
- Export requires an explicit confirmation that the privacy summary has been reviewed. The export preview/summary shows the exact streams, known gaps, redactions, and unresolved warnings. (UX §16, Flow 1; UX §20.4.)
- Copy and export use the protected projection, never raw records. Export cannot mutate the saved source session. (Architecture ARCH-59–66.)
- At-rest posture for MVP is local browser/OS profile protection plus data minimization; Tracet-provided application-level encryption is explicitly not claimed. Product, manifest, and store copy must not describe local storage as encrypted by Tracet. (Architecture §12, ARCH-62.)
- Diagnostic records contain only sanitized operational metadata and can be exported separately from evidence. Captured evidence must never enter Tracet diagnostic logs. (Architecture ARCH-84, ARCH-90–92.)

### 7. Report export contract

- `.tracet` is the canonical versioned Report format and an external compatibility contract. Plain video, if offered, is secondary. (Architecture §13; ADR-003.)
- A Report contains a manifest, normalized session and event evidence, Capture Health, checksums, and media, with optional constrained attachments. Its manifest records format/schema/viewer compatibility, product version, stream inventory, Capture Health, privacy-policy snapshot, redaction and warning counts, sizes/compression, and integrity metadata. (Architecture §13.)
- Export is created from the redacted projection, reports staged progress, supports safe cancellation where possible, and only offers a finalized file after all archive output is complete. A failed export preserves the source session and provides Retry. (Architecture ARCH-63–67; UX-81–82, UX-147–148.)
- For the same normalized session and protection choices, output is deterministic/byte-identical. (Architecture ARCH-67, ARCH-129.)
- Export delivery stays local, and temporary object URLs or equivalent delivery handles are cleaned up. No upload or sync path exists, including disabled/hidden code. (Architecture ARCH-168–169.)

### 8. Standalone Viewer and import safety

- A recipient can open a `.tracet` Report in a standalone local Viewer without installing the Chrome extension. The Viewer is desktop-first and reuses the Review investigation model. (Architecture §§4.7, 21; UX §§2, 9.4, 16.)
- The import screen is a utilitarian local file drop/select surface—not marketing—and states the supported extension, size limit, and local-only processing beside the picker. Successful validation opens the investigation workspace directly with no celebratory intermediate state. (UX-07, UX-129–131.)
- Import treats every Report as untrusted. It validates declared/actual size limits, entry count, nesting, path shape, filenames, duplicate critical entries, executable content, JSON, checksums, and supported versions before use. Distinct rejection reasons and next actions are required. (Architecture ARCH-68–72; UX-57, UX-83–84; UX §20.5.)
- Imported content must never be executed, inserted as HTML, or turned into a navigated URL. (Architecture ARCH-72.)
- The Viewer must have no dependency on Chrome extension APIs and is expected to function in current Chromium, Firefox, and WebKit-class browsers at the supported desktop widths. (Architecture ARCH-19, ARCH-78, ARCH-117, §18 project matrix.)
- Compatibility is version-aware. A newer/incompatible Report reports the detected version and current support range. Older supported formats are normalized through isolated adapters, and unsupported data is not silently rewritten. (Architecture ARCH-28–30, ARCH-68–71, ARCH-130; UX-83, UX-174.)

### 9. Accessibility and inclusive interaction

- All Tracet-owned surfaces meet WCAG 2.2 AA in light, dark, and applicable forced-colors contexts. Text and controls meet contrast requirements; state always pairs color with text, icon, or pattern. (UX-10–12, UX-103, UX-113.)
- Every action is keyboard reachable and operable. Hover, drag, color, and shortcuts are never the only access path. Dialog/popover focus is placed safely and returned to the invoker; live updates never steal focus. (UX §§13–14, §18.)
- Primary pointer targets are 44 × 44 px where space permits; compact desktop icon targets are at least 36 × 36 px with adequate separation. Focus has a visible minimum two-pixel treatment. (UX-104–105.)
- Reduced-motion disables decorative/pulsing/bouncing motion and smooth-seek transitions. Forced-colors mode remains usable. (UX-108, UX-113.)
- The product announces recording, pause/resume, marker, stream degradation/failure, stopping, save, automatic limit stop, export completion/failure, and storage pressure using stable concise strings with appropriate politeness. Announcements are deduplicated. (UX-106–107, UX §22.)
- The absence of captions or transcripts is disclosed rather than hidden. This is a transparency requirement, not a promise to generate captions/transcripts in MVP. (UX-109.)
- Data tables, virtualized lists, filtering, selection, position/count, sort, and headers expose meaningful semantics. (UX-102, UX-110.)
- The accessible roles, names, and state exposure in UX §20 are product contracts. They cover the popup, HUD, Library, Review/Viewer workspace, export dialog, and Viewer import and are also the stable automation interface. (UX-132–135.)

### 10. Responsive, theme, and platform behavior

- Recorder surfaces are Chrome desktop only. Review/Viewer are desktop-first, fully supported from 768 px upward. Below 768 px, the workspace is explicitly unsupported and must show a readable explanation plus a file-download path rather than compressing the investigation UI. (UX §§2 and 15, UX-117, UX-137.)
- At 1440 px and above, the Inspector remains persistent; at 1100–1439 px it narrows; at 768–1099 px it becomes a resizable bottom panel and top actions collapse into a menu. (UX-114–116.)
- Long titles truncate with a tooltip or use a designated two-line region; they never resize controls. (UX-118.)
- Default theme follows the operating-system preference and can be overridden. Light and dark themes share one quiet diagnostic language. (UX-11, UX-172.)
- Every surface and required operational state must render at its state/viewport/theme combinations without incoherent layout shift. The binding coverage matrix is UX §21. (UX-136–137.)

### 11. Voice, tone, and qualitative experience

- The product should feel like a professional diagnostic instrument: restrained, exact, calm, trustworthy under pressure, technical without being cryptic, dense where comparison matters, spacious around decisions, honest about missing data, and protective without alarmism. (UX §3.)
- Operational copy leads with the actual outcome and next action. Errors state outcome, known cause, preserved data, and next action. Success is never shown when the operation still has an applicable warning or gap. (UX §10, UX-57–58.)
- Diagnostic information is aligned and scannable. Technical detail uses progressive disclosure without hiding failures. Export projection is visible before download. (UX §§9, 11, 18.)
- Visual language is deliberately non-marketing: no gradients, glow, decorative blobs/cards, hero typography, illustrations, bouncing success treatments, or oversized circular record control. Branding never outranks current capture state. (UX-08–09, UX-19, UX-30–36, UX §18.)
- Popup, HUD, Library, Review, and Viewer must look and behave as one product; identical actions keep the same label, icon, component, size, variant, and relative placement. (UX-59–63.)

## Cross-cutting non-functional requirements

### Reliability and data integrity

- Durable lifecycle, selected streams, tab/source binding, evidence, media, health, and review changes survive popup closure, worker suspension, reload, and update within the documented recovery behavior. No authoritative capture fact exists only in ephemeral process/UI state. (Architecture ARCH-01–03, ARCH-09–26, ARCH-124, ARCH-150–167.)
- Events and media are immutable, append-only records with stable IDs. Duplicate and out-of-order delivery is handled without duplicate facts. Overflow becomes a durable, visible gap. (Architecture ARCH-03–05, ARCH-31–38.)
- Start/Stop/finalization/delete behave transactionally. A transition cannot report complete until selected producers have finalized or been explicitly declared unavailable/gapped. (Architecture ARCH-21–26, ARCH-39–43.)
- Storage migrations preserve prior data on failure and refuse unsafe writes when an older build encounters a newer schema. Updates during active capture finalize through the normal Stop path and explain what was preserved. (Architecture ARCH-162–167; UX-173–174.)

### Performance and scale

- Media memory is bounded independently of duration. Evidence queues, export fallback, and archive import also need explicit bounded-memory behavior. (Architecture ARCH-33, ARCH-46, ARCH-64, ARCH-70, ARCH-125.)
- The evidence workspace is designed for virtualized lists and the performance test fixture uses 10,000 events. Exact user-facing latency, duration, storage, archive-size, and memory budgets must be sourced from the functional PRD or decided; these two source files do not state their numeric values. (UX-53; Architecture §18 project matrix.)

### Security, privacy, and supply chain

- All runtime input crossing context boundaries or entering through a Report is validated before any side effect. Unknown versions/types and malformed payloads fail safely with stable, non-string-parsed error codes. (Architecture ARCH-27–30, ARCH-68–72, ARCH-81, ARCH-89.)
- Page-to-extension bridge messages are validated for origin, source, nonce, and shape. Main-world instrumentation is injected only at point of use and must not broaden page permissions or create persistent global hooks. (Architecture ARCH-15, ARCH-47–52, ARCH-157–161.)
- The extension uses Manifest V3, minimum necessary required permissions, point-of-use optional permissions, restrictive CSP, no remote executable assets, no unsafe evaluation, narrow web-accessible resources, and no unused permission. (Architecture §§19, 23.1–23.5.)
- Builds contain no non-local endpoint or seeded secret, the Viewer contains no Chrome API dependency, dependencies come from an immutable lockfile, moderate-or-higher known vulnerabilities require a recorded time-boxed exception, and licenses must be allowlisted. (Architecture ARCH-111–120.)
- The Chrome Web Store release package contains only approved runtime assets, stays inspectable, supplies required icons, and includes permission/privacy/single-purpose/data-use disclosures. (Architecture ARCH-136–149, ARCH-170–174; UX-155–159.)

### Testability and production verification

- Every implemented functional AC, `UX-*`, and `ARCH-*` identifier must have a passing test or an explicit unverified/deferred record. Test names carry requirement IDs and traceability is generated from machine-readable test output. (Architecture ARCH-95–101, ARCH-132–135; UX §0.)
- Production evidence spans unit, repository integration, protocol/archive contracts, components, real unpacked-extension browser integration, E2E, accessibility, security, performance, migration/update, packaging, and clean-environment reproduction. Mocks cannot be the only evidence for media or MV3 lifecycle. (Architecture §§17–20, 22.)
- The architecture specifies blocking coverage floors by module, including 95% branch coverage in domain and 100% statement/function coverage for domain privacy. Lowering a threshold requires an owned, expiring ADR and cannot be done merely to pass a story. (Architecture §17.3.)
- Browser tests explicitly cover worker suspension, reload/navigation, tab close, stream end, permission revocation, strict-CSP host pages, hostile host styles, Report attacks/corruption, and update/migration behavior. (Architecture §§17–18, 23; UX §§21, 23–24.)
- A build alone is not releasable. The release gate includes all quality commands, requirement traceability, security/supply-chain checks, manifest/package/update verification, outstanding manual-check reporting, and the Chrome Web Store submission checklist. (Architecture §§20, 22–23.)

### Compatibility and offline operation

- The Chrome extension has a minimum supported Chrome version established by a capability spike and declared in the manifest. Exact version remains unresolved in these sources. (Architecture technology baseline; ARCH-136.)
- Standalone Viewer compatibility spans Chromium, Firefox, and WebKit test projects; the extension itself is Chrome-only. (Architecture §18.)
- Extension version, storage-schema version, internal protocol version, and Archive-schema version are independent and recorded with sessions. (Architecture ADR-012; ARCH-162.)
- Every runtime asset is packaged locally. All surfaces function offline, and MVP has no remote telemetry, upload, sync, or remote delivery. (Architecture ADR-010, ARCH-91, ARCH-139, ARCH-169; UX-170.)

## User journeys and state coverage

### Journey A — Maya records and protects a checkout failure

Maya prepares capture in the popup, sees safe stream defaults, names the session, starts through a browser source picker, reproduces the issue under the HUD, places a Marker, observes console degradation without losing other streams, stops, reviews the evidence at the Marker, sees the gap, redacts a token-like query value, previews the exact Report projection, and exports with confidence. (UX §16, Flow 1.)

**States touched:** popup ready; permission/source selection; HUD recording/marker-added/degraded/stopping; Review processing/partial/redaction/exporting/ready or export-failed.

**PRD implications:** confidence comes from transparent stream inclusion, gap disclosure, reversible protection, and preview—not from claiming the result is safe.

### Journey B — Dev investigates an imported Report

Dev opens the standalone local Viewer, drops a `.tracet` file, passes validation of limits/manifest/checksums/version, lands at the primary Marker, filters errors and failed network requests, synchronizes a selected request with video and nearby console evidence, and copies a sanitized summary without installing the recorder. (UX §16, Flow 2.)

**States touched:** Viewer import idle/validating/incompatible/corrupt/ready/below-minimum-width; shared Review ready/missing-video/partial.

**PRD implications:** the Viewer is a real investigation product surface, not an import-success placeholder; import safety and cross-browser independence are part of the user value.

### Journey C — Maya recovers after browser lifecycle interruption

Popup closure and worker suspension occur during capture; the durable recorder continues bounded writes. On reopen the popup derives the active session. A reload creates a navigation boundary and a brief action gap. Stop produces `Partial`, and Review preserves playable evidence while displaying the missing interval. (UX §16, Flow 3; Architecture §§1–6.)

**States touched:** popup recording-elsewhere/recovery; HUD degraded/stopping/failed; Review partial; Library corrupt/recoverable where appropriate.

**PRD implications:** lifecycle interruption is normal expected operation; partial but honest evidence is a successful recovery outcome.

### Surface/state inventory that must be represented in the PRD

- **Popup:** checking, ready, permission required, unsupported page, recording elsewhere, recovery available.
- **Toolbar badge/action:** idle, recording, paused, degraded, recoverable; tooltip includes current state and active elapsed time.
- **HUD:** recording, paused, marker added, degraded, stopping, failed.
- **Session Library:** empty, loading, populated, storage pressure, corrupt session.
- **Review:** processing, ready, partial, missing video, redaction mode, exporting, export failed.
- **Viewer:** import idle, validating, incompatible, corrupt, ready, below-minimum width.
- **Settings:** defaults, exclusions/body policy, limits, retention, theme/accessibility, diagnostics/version.
- **First-run/update communication:** orientation; one-time explanation of update/migration effects and preserved data.

(UX §§9, 12, 17, 20–23.)

## Failure modes and required product responses

| Failure or boundary | Required product response | Evidence |
| --- | --- | --- |
| Popup closes / worker suspends | Capture truth remains durable; reopening reconstructs the actual state. | Architecture §§1–6, 23.3; UX Flow 3 |
| Page reload/navigation/bfcache/repeated injection | No duplicate HUD/listeners; record navigation boundary and explicit capture gap if applicable. | ARCH-127, ARCH-161; UX Flow 3 |
| Selected evidence stream degrades/fails | Continue healthy streams; name affected stream/time; record gap; show preserved evidence and next action. | ARCH-05, ARCH-25, ARCH-35; UX-57, UX-73, UX-78 |
| Media/source ends or permission is revoked | Degrade/stop only affected capability where possible; preserve partial evidence and record reason. | Architecture error model, ARCH-148; UX-75 |
| Event queue overflows | Never silently drop; persist dropped sequence range and expose Capture Health gap. | ARCH-31–35 |
| Storage pressure/quota/write failure | Warn persistently, expose affected sessions/largest sessions, preserve or mark recoverable/partial state. | Architecture error model; UX-87, UX-149 |
| Finalization is interrupted | Show recoverable state; Retry finalization, Review Partial, or Delete. | Architecture §6; UX-69 |
| Video missing | Keep timeline/evidence usable; show explicit no-video state. | UX-49, UX-79 |
| Export fails/cancels | Preserve source session; state cause and allow Retry; do not offer partial target as complete. | ARCH-65–66; UX-81–82 |
| Report too large, malformed, corrupt, path-traversing, checksum-failed, executable, or unsupported | Reject before unsafe use, state exact class/reason and next action; do not execute/render untrusted payload. | ARCH-68–72; UX-83–84, UX §20.5 |
| Storage migration fails | Preserve prior data and report recoverable error; never partially rewrite/delete. | ARCH-163–165 |
| Extension updates during capture | Finalize through normal path, record update reason, and explain once what happened/preserved. | ARCH-166; UX-173 |
| Session unreadable by current version | Keep visible, state version, provide next action, refuse unsafe writes. | UX-174; ARCH-165 |
| Restricted origin | Explain readiness limitation and retain Library access; do not label as a recording failure. | UX-169; ARCH-158 |
| Optional permission refused/revoked | Explain impact; preserve unrelated functionality; only affected capability degrades. | UX-167–168; ARCH-147–149 |
| Offline | No product surface should block or show external-dependency loading/offline state. | UX-170; ARCH-91, ARCH-169 |

## Implementation mechanisms to preserve in `addendum.md`, not the PRD narrative

These are binding architecture/solution decisions. The PRD should reflect their user-observable guarantees, but the mechanism belongs in `addendum.md` or the architecture document:

- Chrome MV3 context decomposition: popup, service worker coordinator, offscreen Recorder Host, content script/Shadow-DOM HUD, main-world capture adapters, workspace, and standalone Viewer. (Architecture §4.)
- IndexedDB `tracet-v2` store names, keys, indexes, record fields, revision compare-and-swap, multi-store transactions, tombstones, and migration layout. (Architecture §§5, 9.)
- The exact session state-machine representation and the choice to model degraded health as an overlay while persisted lifecycle may remain recording. (Architecture §6.)
- Protocol envelope TypeScript shape, `protocolVersion: 1`, command/event names, idempotency/correlation fields, producer watermarks, acknowledgements, bounded retry queue, and jitter. (Architecture §7.)
- Clock handshake using `performance.timeOrigin`, `performance.now()`, calibration IDs, deterministic equal-offset ordering, and media-clock reconciliation. (Architecture §8.)
- MediaRecorder, offscreen-document capture path, 1–2 second initial chunk target, per-chunk checksum/storage, MSE-versus-Blob playback port, and prohibition on binary Base64/number-array messaging. (Architecture §§4.3, 10.)
- Capture-adapter interface and source folders; native API snapshot/restore requirements; main-world bridge mechanics and nonce authentication. (Architecture §§11, 23.5.)
- Exact privacy field classifications and repository representation of reversible `reviewChanges`. (Architecture §§9, 12.)
- ZIP-compatible `.tracet` internal directory layout, deterministic serialization mechanics, JSON Schema generation, streaming/bounded fallback, legacy adapter folder, and checksum-file layout. (Architecture §13.)
- Source tree/module boundaries, dependency-direction lint rules, prohibition on generic `utils`, and app-surface import isolation. (Architecture §14.)
- Technology selections: TypeScript, React 18, Zustand/local state, Tailwind 3, Vite 5, source-owned shadcn/Radix, Lucide, schema validator, ZIP library, test runner choice, Playwright, axe, ESLint, Prettier, Husky, Yarn/Corepack. (Architecture §15; UX §§2, 11.1.)
- Exact compiler/lint/coding rules such as no `any`, strict TS flags, no floating promises, suppression format, and when abstractions may be introduced. (Architecture §15.1.)
- Stable internal error-code catalog and diagnostic record field schema. The PRD needs outcome classes and user treatment; code constants belong downstream. (Architecture §16.)
- Exact module-specific code-coverage percentages, Playwright flags/project names, test locator rules, package scripts, trace-generation mechanics, and CI command ordering. The PRD can carry the release assurance outcome; these enforcement details belong in the addendum/architecture. (Architecture §§17–20.)
- Dependency lockfile/audit/license tools, static scan implementation, CSP manifest string, packaged-file allowlist, build inspectability settings, and release scripting. (Architecture §§19, 20, 23.)
- UX design tokens: exact hex colors, font stacks/files, type scale, radii, spacing scale, component pixel dimensions, component inventory, and named reusable composite components. These should be preserved in the UX design source/addendum, while the PRD retains qualitative and accessibility requirements. (UX frontmatter; §§2–8, 11.)
- Exact accessible-name/role/test-locator registry and announcement strings. These are binding UX/test contracts best referenced rather than duplicated wholesale in the PRD. (UX §§20 and 22.)

## Unresolved decisions and gaps

These two sources are unusually complete and do not contain a material direct contradiction in their owned domains. They do leave production-impacting decisions for the functional PRD, Phase 0, or an explicit owner:

1. **“Google standard application” is not defined as a measurable quality bar.** The sources cover Chrome Web Store/MV3 standards, minimum permissions, offline packaging, privacy disclosures, release reproducibility, and accessibility. They do not define whether “Google standard” additionally means Material Design, Google TypeScript Style, SLSA provenance, specific Privacy Sandbox guidance, an enterprise policy posture, localization requirements, or another named standard. Treating it as a blanket requirement would be untestable.
2. **Minimum supported Chrome version remains open.** Architecture requires a Phase 0 capability spike and then a declared `minimum_chrome_version`; no numeric version is selected. (Architecture §15; ARCH-136.)
3. **Capture capability fallback remains conditional.** Offscreen tab/source capture is preferred, with an extension-page `getDisplayMedia` fallback if Chrome APIs cannot support it. Phase 0 must establish which path ships and how permission UX differs. (Architecture §4.3.)
4. **Numeric product limits are missing here.** Maximum duration, storage quota policy, warning thresholds, Report compressed/uncompressed size, entry count/depth, attachment constraints, body limits, event serialization limits, export fallback limit, retention defaults, and timeline seek steps are referenced but not numerically specified.
5. **Performance budgets are referenced but absent.** Architecture §18 points to `NFR-1`–`NFR-4` and a 10,000-event fixture, but those NFRs must come from `RECREATION-PRD.md`. No startup, Start-confirmation, UI response, finalize/export, import, memory, or package-size budget is defined in these two files.
6. **Retention behavior is a Settings responsibility but has no policy.** The sources do not say whether sessions expire, whether cleanup is automatic, what default is used, how storage pressure interacts with retention, or whether enterprise/browser policy controls it.
7. **At-rest encryption is explicitly excluded for MVP, creating a production posture decision.** The product may truthfully rely on browser/OS profile protection, but a launch-grade PRD must decide whether that is acceptable for the intended customer/data classifications and state it in privacy/security acceptance criteria.
8. **No remote telemetry is deliberate, but operational support needs definition.** Diagnostics can be exported separately, yet format, user flow, retention, support handoff, privacy review, and whether the user can inspect the diagnostics are not specified.
9. **Viewer delivery/distribution is not defined.** It must be standalone, local, offline, cross-browser, and free of Chrome APIs/remote dependencies, but the sources do not say whether it ships as static files inside each Report, a separately downloaded local app/site bundle, a packaged desktop artifact, or another mechanism.
10. **The below-768 “file-download path” is ambiguous.** The Viewer is already opening a local file; the source does not identify which file is being downloaded or what meaningful action remains on the unsupported-width screen. (UX-117, UX-137.)
11. **Audio semantics are incomplete.** Audio is optional in the Archive and exposed as a capture switch, but source/microphone/system-audio support, default, permission path, failure isolation, privacy warning, playback behavior, and browser limitations are not specified here.
12. **Captions/transcripts are disclosed as absent but roadmap status is unknown.** UX-109 requires disclosure only. The product PRD should avoid accidentally promising generation unless intended.
13. **Network capture boundaries need user-facing wording.** Architecture explicitly excludes complete-browser coverage, but the exact readiness/help/capture-health copy and which unavailable classes produce a warning versus a hard blocker remain unspecified.
14. **Localization readiness exists, localization scope does not.** User-facing strings route through one message layer, but MVP ships English only. No supported locale, international date/time/number behavior, or later locale milestone is defined. (ARCH-173.)
15. **Browser support for the Viewer needs named version floors.** Chromium, Firefox, and WebKit are test targets, but release/channel/version ranges are absent.
16. **Manual-release exception governance is underdefined.** ARCH-174 permits an explicitly deferred unverified identifier with an owner, while the user stated “no skip, all need to cover.” For this production target, the PRD should resolve the apparent policy tension by making zero unverified identifiers a release condition, not merely publishing/defering them.
17. **Archive compatibility policy lacks duration.** Older readers are isolated, but the number of prior schema versions supported, deprecation window, forward-compatibility behavior, and guarantees for long-lived Reports are not specified.
18. **First-run and update messaging lacks dismissal/revisit rules.** Orientation must not block use; update-impact notification shows once. The sources do not define where users can reopen this information.
19. **User journey coverage is centered on one recorder and one recipient persona.** There is no explicit journey for session cleanup/retention, failed permission grant, storage exhaustion, audio capture, privacy-warning acceptance-with-reason, destructive deletion, legacy Report import, or release/support operations. The state rules cover many of these, but a launch PRD may need additional journey narratives or acceptance criteria.
20. **Success and counter-metrics are absent from these sources.** They define quality and behavior, not adoption, successful capture/export/investigation rates, privacy-warning resolution, failure recovery, false assurance, storage abandonment, or support burden.

## Potential tensions to reconcile without weakening either source

- **Desktop minimum vs small-screen wording:** UX §2 says layouts remain functional “down to 768 px”; UX-117 explicitly makes below 768 unsupported. These are compatible if 768 px is inclusive, but acceptance criteria should say so.
- **Production-ready vs deferred verification:** Architecture permits explicit deferral of an unverified identifier for release (ARCH-174), but the stated project direction is “no skip, all need to cover.” The stricter product gate should win for this PRD: zero unverified owned identifiers at release.
- **Local-only privacy vs no application encryption:** The sources are not contradictory, but “local” must not be marketed as equivalent to “encrypted” or “safe.” The PRD and store disclosures must explain the actual protection boundary.
- **Optional capture streams vs `ready`:** Architecture requires every selected stream to finalize for `ready`; a stream known unavailable before Start may be declared unavailable. The readiness UI must make that distinction visible so users cannot unknowingly select an unavailable stream and receive a misleading complete result.
- **Viewer “local web surface” vs strict offline/no-egress:** The Viewer may use browser technology but must not depend on a hosted origin at runtime. Its distribution choice must preserve this invariant.

## PRD drafting guidance from these sources

- Preserve the full essential spine: vision/outcomes, users and journeys, grouped capabilities with stable globally numbered FRs, success and counter-metrics, cross-cutting NFRs, scope/boundaries, risks, release criteria, assumptions, and open questions.
- Use product-level statements above as requirements, while referencing `ARCH-*` and `UX-*` rather than copying their implementation/test mechanics into the PRD.
- Carry the implementation-mechanism section into `addendum.md` so architecture and UX decisions are not lost during PRD distillation.
- Make “honest partial evidence” and “privacy before export” first-class product principles.
- Treat Chrome Web Store readiness, permission minimization, offline/no-egress behavior, WCAG 2.2 AA, migration continuity, malicious Report handling, reproducibility, and zero unverified requirements as launch gates—not aspirational notes.
- Reconcile every exact metric and capability boundary against `RECREATION-PRD.md`; these two sources intentionally defer functional requirement ownership to it.
