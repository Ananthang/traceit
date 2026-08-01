# Product Evidence Extraction — Tracet

## Extraction scope

This file extracts product and delivery evidence from two authoritative inputs without modifying or reinterpreting either source:

- `RECREATION-PRD.md` — owns functional requirements (`FR-*`), non-functional requirements (`NFR-*`), functional acceptance criteria (`AC-*`), and success metrics (`SM-*`). It is the authority for **what the product must do**. [PRD frontmatter and §0, lines 1–54]
- `RECREATION-PLAN.md` — owns implementation stories (`S-*`), sequencing, phase gates, execution protocol, traceability, and verification reporting. It is the authority for **how completion is sequenced and proven**. [PLAN frontmatter and §0, lines 1–38]

The sources describe a production-intent, greenfield recreation. They explicitly forbid carrying code, tests, fixtures, configuration, state topology, or implementation choices from the historical implementation into the new repository. Historical behavior is evidence about the problem domain only. [PRD §0 and §2, lines 26–89; PLAN §0 and §3, lines 27–76]

## 1. Product identity, vision, and outcome

**Product:** Tracet.

**Form factor:** a Chrome desktop Manifest V3 recording extension plus a browser-neutral, standalone local Viewer. The extension has five user-facing surfaces: popup, page HUD, Session Library, Review workspace, and Viewer. [PRD §8.1, lines 564–578; PRD NFR-14, lines 623–631]

**Core thesis:** Tracet turns a difficult-to-explain browser bug into a portable, privacy-reviewed diagnostic evidence package that a developer can investigate without reproducing the original session or installing the recorder. [PRD §1, lines 56–60; §4 UJ-2, lines 118–123]

**Canonical workflow:**

`Prepare → Record → Persist → Stop → Review → Protect → Export → Open in Viewer`

The plan requires proving this end-to-end job as a vertical slice before broadening evidence capture. [PLAN §1, lines 40–48]

**Definition of product success:** capture is trustworthy; evidence streams share one clock; sensitive information is controllable before sharing; degraded or partial capture is explicit; and the recipient can understand the report locally without installing Tracet. [PRD §1 and §6, lines 56–60 and 143–150]

**Canonical artifact:** a versioned, self-describing `.tracet` Archive. Plain video is secondary at most and is not a substitute for the technical Report. [PRD §12, lines 674–689; PLAN §15, lines 799–812]

## 2. Users, stakeholders, and jobs

### Primary users

- **Tester / QA engineer:** captures a browser failure, checks capture completeness, removes information that must not be shared, and exports a safe report.
- **Developer:** opens the report, navigates synchronized media and technical evidence, and locates the likely failure point without reproducing the session.

### Secondary stakeholder

- **Engineering or QA lead:** needs confidence that reports are actionable, complete enough for investigation, and do not leak sensitive information.

[PRD §3, lines 91–108]

### Jobs to be done

1. Capture the visible outcome and technical context when a browser bug occurs without disrupting the test flow.
2. Review what was captured and remove or exclude data that must not be shared.
3. Navigate video and technical evidence on a single session-relative timeline.
4. Preserve useful evidence when part of capture fails, with exact disclosure of what is missing.
5. Read supported older Archives through an explicit compatibility policy.

[PRD §3.3, lines 102–108]

### Required journeys

- **UJ-1 — Capture and protect:** Maya, a QA engineer, configures capture, starts a session, reproduces a checkout failure, adds a Marker, stops, sees a degraded network-body stream alongside healthy streams, removes a token-like value, confirms export contents, and downloads a report. The decisive moment is confidence in both the playable sequence and the privacy summary. [PRD §4 UJ-1, lines 110–117]
- **UJ-2 — Investigate locally:** Dev opens a `.tracet` Archive in a standalone Viewer, lands at Maya's Marker, selects a failed request, sees the synchronized console exception, and copies a sanitized request summary. No recorder installation is required. [PRD §4 UJ-2, lines 118–123]
- **UJ-3 — Recover honestly:** after popup closure, service-worker suspension, and a telemetry interruption caused by reload, Maya reopens the popup, sees durable session state, stops, and reviews a recovered but explicitly partial report. [PRD §4 UJ-3, lines 124–129]

## 3. Problems the product contract is designed to prevent

The PRD treats the following prior failure modes as explicit anti-requirements:

- Imported data that cannot be played, synchronized, searched, inspected, or redacted.
- Export UI or type contracts with no complete runtime export path.
- Header filtering paired with ineffective body redaction, allowing secrets to persist.
- Duplicated authoritative recording state across UI, scripts, and non-durable service-worker memory.
- Whole-session media accumulated in memory or moved across extension contexts as a large value.
- Three unrelated visual/control systems across popup, HUD, and Viewer.
- Unmodeled degradation, permission loss, storage pressure, interruption, and partial recovery.
- Type contracts claiming behavior the runtime does not implement.

[PRD §2.2–§2.3, lines 76–89]

## 4. Product principles and qualitative intent

The sources require the experience and implementation to embody:

1. **Evidence before decoration:** health, sequence, and inspectable evidence outrank visual flourish.
2. **Durability by default:** popup closure and service-worker suspension cannot silently destroy active work.
3. **Privacy before export:** capture output is assumed potentially unsafe until reviewed.
4. **Honest degradation:** partial evidence remains useful only when missing streams are explicit.
5. **One coherent journey across surfaces:** prepare in popup, control in HUD, investigate in Review/Viewer.
6. **Local first:** no account, cloud service, external analytics, or evidence egress in MVP.
7. **No optimistic lifecycle:** user-visible state follows confirmed durable results.
8. **Completion by evidence:** a green suite is necessary but cannot substitute for full requirement traceability, manual evidence, and an explicit known-limitations record.

[PRD §6, lines 143–150; FR-6 AC-6.7, lines 223–235; PLAN §2 and §16, lines 50–61 and 814–822]

## 5. MVP scope

### Included

- Chrome desktop Manifest V3 extension.
- Popup readiness/start, compact page HUD, Session Library, Review workspace, standalone local Viewer.
- Video; optional audio; console; fetch/XHR metadata; limited opt-in network bodies; user actions; navigation; Markers.
- Durable chunk and event storage; recovery; capture-health reporting; required privacy review; reversible redaction; `.tracet` export/import; isolated read-only v1.0/v1.1 adapters.
- System-default theme plus light/dark presentation where contrast is verifiable.

[PRD §8.1, lines 564–573]

### Explicitly excluded from MVP

- Accounts, cloud storage, remote links, synchronization, and team workspaces.
- AI summary, diagnosis, reproduction-step generation, or automatic issue writing.
- Jira, Linear, GitHub, Slack, Teams, email, or other integrations.
- Collaboration and annotations.
- Non-Chrome recorder support, mobile browsers, Chrome for Android, ChromeOS-specific capture paths, and Chromium-fork-specific support.
- MP4 metadata as the canonical report.
- Default capture of all bodies or typed values.
- Unsupported compliance claims including HIPAA, PCI-DSS, SOC 2, and GDPR.
- Monetization/licensing.
- Migration of local databases from the historical implementation.
- Localization in MVP, although strings must remain externalizable for `_locales`.
- Enterprise managed policies, forced install, or administrator-controlled defaults.
- Supported distribution outside the Chrome Web Store.

[PRD §8.2, lines 574–590]

## 6. Functional capability groups

The source defines 30 stable functional requirements. The following preserves their ownership and grouping while extracting their decision-ready behavior.

### A. Prepare and start (`FR-1`–`FR-4`)

- **FR-1 Readiness:** show target tab/host, required permissions, storage headroom/budget, and selected streams; block Start for named issues; provide one corrective action per blocker; derive readiness from durable state and runtime probes; represent unsupported pages/APIs with typed stable errors.
- **FR-2 Capture options:** independently control video, audio, console, network metadata, network bodies, and actions; network bodies and typed values default off; freeze chosen configuration into the session; do not install disabled adapters.
- **FR-3 Session identity:** accept title before capture and context in Review; assign deterministic timestamp-based fallback name; permit rename; sanitize and limit text without losing the session.
- **FR-4 Source selection:** request media only from explicit user activation; browser picker cancel returns to Ready and creates no active session; denial is a readiness problem rather than a failed recording.

[PRD §7.1, lines 152–208]

### B. Recording control and health (`FR-5`–`FR-10`)

- **FR-5 Single active session:** one active Capture Session per profile; popup shows the active session, Focus HUD, and Stop instead of Start; concurrent starts are idempotent or explicitly rejected.
- **FR-6 HUD controls:** show active elapsed time; contextually show Pause or Resume, never both; support Marker and Stop; omit invalid actions; every command resolves success/failure and acts against durable session state.
- **FR-7 Capture Health:** always expose overall health and reachable per-stream status, last event, and failure cause; persist transition/cause within five seconds; never let a failed stream stop a healthy stream; communicate through text/icon and accessible announcements.
- **FR-8 Pause:** pause every enabled stream and media on one timeline; exclude paused duration; persist boundaries; prohibit non-lifecycle events within paused intervals; resume the same session; freeze timer.
- **FR-9 Stop/finalize:** enter explicit finalization; make repeated Stop idempotent; drain pending events/chunks; record gaps and mark `partial` if drain fails; make failures recoverable; automatically open Review after success.
- **FR-10 Limits:** configure duration and storage-growth limits; warn before limits; auto-stop through normal finalization; persist and display the stop reason.

[PRD §7.2, lines 209–288]

### C. Evidence capture (`FR-11`–`FR-15`)

- **FR-11 Synchronization:** normalize every record to a calibrated `sessionOffsetMs`; deterministically order ties; correct future drift without rewriting source timestamps; keep p95 action-to-timeline alignment within 100 ms in the reference workload; event selection seeks media.
- **FR-12 Console:** capture level, safe serialized arguments, timestamp, and source context where available; safely handle circular/hostile types and throwing getters; bound depth/count/string/bytes; mark truncation; exclude Tracet's own diagnostics; preserve native console semantics.
- **FR-13 Network:** capture fetch/XHR method, sanitized URL, start/end timing, outcome/status, and policy-allowed headers/bodies; never persist denylisted credentials; sanitize sensitive queries; distinguish unavailable from empty; body capture requires opt-in and origin/type/size policy; disclose coverage limits; preserve native fetch/XHR behavior including aborts, streams, thrown errors, and timing.
- **FR-14 Actions:** record privacy-safe descriptors for meaningful clicks, submits, bounded scroll milestones, navigation/reload, and Markers; typed values require opt-in; password and file values are never captured; target descriptors exclude uncontrolled personal text.
- **FR-15 Media:** record selected visual source and optional audio in durable bounded chunks during capture; persist offsets, byte length, and checksum per chunk; external stream termination uses normal finalization with visible cause; never message whole-session media as one value.

[PRD §7.3, lines 289–358]

### D. Reliability and recovery (`FR-16`–`FR-19`)

- **FR-16 Durable source of truth:** reconstruct identity, binding, status, health, and elapsed active time from persistence after popup closure or forced worker restart.
- **FR-17 Delivery:** stable event identity `(sessionId, producerId, sequence)`; retry without duplication; transactionally commit batch and acknowledgement; capture overflow as sequence-bounded gaps; correctly store out-of-order delivery.
- **FR-18 Interrupted sessions:** reconcile non-terminal sessions at startup; offer Recover, Review Partial Session, or confirmed Delete; never call an unfinalized session ready; retain explicit gaps.
- **FR-19 Storage pressure:** evaluate storage before and during capture; persist a warning with largest sessions and Settings route; never auto-delete without prior opt-in; record failed writes as gaps; degrade only affected streams.

[PRD §7.4, lines 359–408]

### E. Review, privacy, and export (`FR-20`–`FR-24`)

- **FR-20 Review:** playable media, persistent controls, shared timeline, event inspection, filters, selection-linked seeking, surrounding context, editable identity/context/Markers, and a usable technical-only mode when media is absent.
- **FR-21 Mandatory privacy review:** every export uses one gate that lists included streams, warnings, redactions, and gaps; explicit confirmation is required; accepted unresolved warnings are acknowledged into the manifest.
- **FR-22 Redaction:** exclude events or streams and redact/replace fields; preserve reversible change records; produce a derived export projection without mutating raw capture unless permanent deletion is chosen; preview, copy, and final Archive must use the same redacted projection.
- **FR-23 Versioned Archive:** manifest declares schema and minimum Viewer versions; per-entry checksums and integrity algorithm; health/gap and privacy summaries; normalized events plus referenced media; deterministic normalized JSON output.
- **FR-24 Safe export:** staged progress and pre-download cancellation; preserve source session after cancel/failure; never present a partial file as a Report; expose cause and Retry.

[PRD §7.5, lines 409–478]

### F. Import, Viewer, and local library (`FR-25`–`FR-28`)

- **FR-25 Safe import:** validate file/ZIP structure, schema, required entries, checksums, entry/size/depth/name limits, duplicate critical entries, traversal, and absolute paths before extraction/rendering; never execute, evaluate, or inject Archive content; give stage progress and precise corrective errors.
- **FR-26 Compatibility:** normalize supported v1.0/v1.1 Archives through isolated adapters; never mutate source; report absent fields as unavailable; disclose source version/capability gaps; keep legacy shapes outside Review/Viewer domain code.
- **FR-27 Investigation:** filter by stream, severity, method/status/outcome, and text; preserve playback position across filter changes; support playback speed, sanitized copy, full keyboard access, and actionable empty results.
- **FR-28 Library:** list local sessions with status/date/duration/size/gaps/export state; reopen, rename, export/re-export, and confirm deletion; delete transactionally or leave a resumable tombstone; retain corrupt sessions with Recover/Delete rather than hiding them.

[PRD §7.6, lines 479–537]

### G. Extension lifecycle and distribution (`FR-29`–`FR-30`)

- **FR-29 Update continuity:** forward-migrate released schemas without silent loss; preserve data on migration failure; update/reload during capture finalizes to explicit `partial`; disclose what survived; downgrade refuses writes to a newer schema; maintain separate extension, storage, protocol, and Archive version values.
- **FR-30 Permission transparency:** plain-language reason for every permission; request non-core permissions only at point of use; denial/revocation degrades only affected capability; never request unused permissions.

[PRD §7.7, lines 538–563]

## 7. Cross-cutting production requirements

### Performance (`NFR-1`–`NFR-4`)

- UI-boundary command acknowledgement within 250 ms, excluding the browser picker.
- No more than 10 ms p95 overhead added to intercepted fetch/XHR in the reference workload.
- Viewer remains interactive with 10,000 events.
- Media memory is bounded by chunk size and in-flight acknowledgements, not duration.

[PRD §9 Performance, lines 591–603]

### Reliability (`NFR-5`–`NFR-8`)

- No acknowledged event/chunk loss in tested popup-close and worker-suspension cases.
- Commands and writes are idempotent or conflict-aware.
- Session state reconstructs from durable records after restart.
- Partial sessions are retained and labeled per stream whenever any useful evidence remains.

[PRD §9 Reliability, lines 604–612]

### Privacy and security (`NFR-9`–`NFR-13`)

- Never persist authorization/cookie/proxy credentials, common API keys, passwords, or browser authentication material.
- Bodies and typed values are explicit opt-in and bounded by content policy.
- Parse Archives as hostile input; reject traversal/decompression attacks and never execute embedded markup/scripts.
- No analytics or captured evidence leaves the device in MVP.
- Minimize and justify extension permissions.

[PRD §9 Privacy and security, lines 613–622]

### Accessibility (`NFR-14`–`NFR-17`)

- Popup, HUD, Library, Review, and Viewer meet WCAG 2.2 AA for applicable content.
- All commands work by keyboard, focus follows reading order, and visible focus remains.
- State is announced and never color-only.
- HUD remains usable at 200% zoom and does not unexpectedly trap focus or block host-page interaction.

[PRD §9 Accessibility, lines 623–631]

### Compatibility and maintainability (`NFR-18`–`NFR-20`)

- Version message and Archive schemas independently.
- Detect unsupported APIs before capture.
- Test core domain/protocol/repository/redaction/archive behavior without React.

[PRD §9 Compatibility, lines 632–639]

### Chrome Web Store and platform (`NFR-21`–`NFR-26`)

- Maintain one narrow single-purpose description: capture and package browser diagnostic evidence.
- Bundle all assets and code; no remotely hosted scripts, styles, fonts, analytics, or runtime resources.
- Every permission must support a shipped feature and have store plus in-product justification.
- Publish accurate privacy/data-use disclosures covering screen, audio, console, network, and interactions.
- Ship readable, non-obfuscated, reviewer-accessible code and source maps where required.
- Declare a minimum Chrome version and fail readiness cleanly below it.

[PRD §9 Chrome extension platform, lines 640–650]

## 8. Success measures and release bar

### Product success metrics

- **SM-1 Actionable report rate:** at least 90% of reference scenarios yield playable media, or a declared media gap, plus synchronized technical evidence.
- **SM-2 Recovery:** 100% of automated popup-close and worker-suspension scenarios either resume or yield an explicitly partial recoverable session.
- **SM-3 Privacy gate:** 100% of exports use the common privacy operation and contain none of the forbidden secret classes in fixtures.
- **SM-4 Investigation time:** a developer locates a seeded failed request and adjacent console error within two minutes in usability testing.
- **SM-5 Accessibility:** zero critical keyboard or screen-reader blockers across all five surfaces before release.
- **Counter-metrics:** do not optimize data volume or recording duration; both increase privacy, noise, and resource risk.

[PRD §10, lines 651–660]

### Mandatory end-to-end release scenario

One real unpacked-extension run must configure and start capture, reproduce a failure, add a Marker, survive popup closure and forced service-worker suspension, stop, review and redact a seeded sensitive event, export, and open the Archive in a standalone Viewer with no extension APIs. It must identify intentionally failed streams, contain no seeded secret, and open at the Marker. This scenario is required both as one Playwright flow and as a recorded manual run. [PRD §11, lines 661–673]

### Meaning of “production ready” in the source

The plan operationalizes production readiness as:

- every criterion implemented and traced to a passing test, manually verified, or explicitly deferred with owner;
- zero unverified identifiers at completion;
- no critical/high privacy, security, accessibility, or data-loss findings;
- complete lifecycle, performance, privacy/security, and accessibility stress matrices;
- clean-machine reproducibility;
- manifest/package/permission/egress/secret/viewer-isolation/archive/update/dependency gates;
- Chrome Web Store submission artifacts and accurate disclosure;
- reproducible build and retained rollback artifact;
- a generated final verification report with explicit empty sections and known limitations.

[PLAN §7 Phase 6, lines 264–281; §13–§16, lines 703–822]

## 9. Delivery sequence and implementation constraints

### Phase sequence

1. **Phase 0 — repository, quality harness, and contract lock:** establish module boundaries, all commands, Playwright extension harness, fixtures, traceability, permission/manifest baseline, platform spike, and recorded open-question outcomes.
2. **Phase 1 — durable core:** domain state machine, protocol, persistence, time model, projections, error model, and settings repository with no UI or browser adapter dependency.
3. **Phase 2 — first vertical slice:** real popup → video/Marker → durable capture → HUD → pause/stop → minimal Review → recovery/limits.
4. **Phase 3 — evidence streams:** capture-time privacy policy first, then console, actions/navigation, fetch, XHR, health/gaps, storage pressure, and finally opt-in bodies.
5. **Phase 4 — Review/privacy/library:** synchronized investigation, filters, health visualization, privacy detection, reversible redaction, export-readiness gate, and Settings surface.
6. **Phase 5 — Archive/Viewer:** deterministic writer, hostile-input reader, browser-neutral Viewer, legacy adapters, optional secondary video output.
7. **Phase 6 — hardening/release:** lifecycle, performance, privacy/security, accessibility, release acceptance, update compatibility, store submission, and clean-environment verification.

[PLAN §7–§8, lines 192–629]

### Non-drifting implementation/product invariants

- Service worker is never the sole owner of active-session state.
- Whole-session media is never one in-memory or cross-context value.
- Popup and HUD never own authoritative lifecycle state.
- HUD contains neither Start nor Export.
- Bodies and typed values remain off by default.
- Privacy review remains mandatory.
- `.tracet` remains canonical.
- Viewer remains free of Chrome extension APIs.
- Partial sessions remain visible, recoverable, and explicit.
- Accessible-name contracts are changed centrally with code.
- Coverage and dependency constraints cannot be weakened to make a story pass.
- New MVP features cannot bypass vertical-slice and hardening gates.

[PLAN §15, lines 799–812]

### Quality discipline

- One story at a time; small vertical integrations; no speculative subsystem build-out.
- Tests before or alongside behavior; domain/protocol before browser wiring.
- Every cross-context change includes schema, handler, error path, contract test, and lifecycle test.
- Every stream includes capture policy, normalization, health, gaps, and fixtures.
- User-facing features include loading, empty, degraded, failure, recovery, accessibility, and cleanup states as applicable.
- UI criteria require Playwright evidence; browser lifecycle criteria require browser integration; logic criteria require lower-layer deterministic tests; truly manual criteria require dated/operator-scoped records.
- Full gates prohibit skipped tests, `.only`, lowered thresholds, unjustified suppressions, committed debug output, and silent test retries.
- Provisional tests whose preconditions do not yet exist count as uncovered until named re-verification.

[PRD §0.2, lines 45–54; PLAN §2, §4, §5, lines 50–148]

## 10. Open questions and required decisions

The PRD states that a dependent requirement remains unverified until its blocking question is answered in the PRD itself.

| ID | Decision required | Blocked requirement/work |
| --- | --- | --- |
| OQ-1 | Viewer distribution: static local web app, packaged extension page, or both | FR-25/FR-27 packaging; S-503 |
| OQ-2 | Final default max duration and per-session storage budget | FR-10, NFR-4; S-210 |
| OQ-3 | Allowed request/response content types for opt-in body capture | FR-13, NFR-10; S-306 |
| OQ-4 | Whether MVP export encryption is required, and a local key exchange model if so | FR-23; S-501 |
| OQ-5 | Contractually supported legacy fixtures and support duration | FR-26; S-008/S-504 |
| OQ-6 | Audio default: on, opt-in, or removed | FR-2, FR-15; S-201/S-203 |
| OQ-7 | Concrete manifest permissions and install-time versus point-of-use split | FR-30, NFR-23; intended S-009 after S-007 spike |
| OQ-8 | Owner of Chrome Web Store account, privacy-policy URL, and listing copy | NFR-21, NFR-24; release/store work |
| OQ-9 | Release cadence and supported Archive-reading window | FR-26, FR-29; release/update policy |

OQ-7 is partially decided: supported capture prefers a user-initiated tab/source flow consumed by an offscreen document, with a feature-detected extension-page `getDisplayMedia` fallback. Both paths retain the user-gesture and durable-chunk requirements. The actual permission values remain open. [PRD §13, lines 690–726]

## 11. Contradictions, tensions, and gaps requiring reconciliation

These are extracted conflicts or under-specified points, not proposed resolutions.

1. **OQ-2 has a sequencing cycle.** The plan says Phase 0/S-007 must resolve duration/storage defaults, but its open-question table says S-007 resolves them “after S-602 pilot measurement”; S-602 belongs to Phase 6. Phase 2 S-210 cannot safely implement fixed defaults if their stated evidence arrives in Phase 6. [PLAN S-007, lines 340–347; PLAN §10, lines 644–655; PLAN S-602, lines 589–593]
2. **The plan's blocking-question table is incomplete.** It says each PRD question is answered before dependent work, but PLAN §10 lists only OQ-1 through OQ-6. OQ-7 through OQ-9 appear only in the PRD; likely story homes can be inferred (S-009, S-010/S-607/S-608), but the plan does not explicitly map all three. [PRD §13, lines 690–715; PLAN §10, lines 644–656]
3. **Standalone Viewer packaging remains unresolved while “no recorder installation” is already part of the central journey and release gate.** If OQ-1 selects only a packaged extension page, it conflicts with UJ-2 and the acceptance scenario requiring no Chrome APIs/recorder installation. The valid packaging choices need to be constrained by that existing outcome. [PRD UJ-2, lines 118–123; PRD OQ-1, lines 700–713; AC-RA-1.4, lines 669–673]
4. **Optional plain video export lacks a clear PRD requirement.** PLAN S-505 says it covers “PRD §8.1 secondary output,” but PRD §8.1 does not list plain-video export; PRD §8.2 only says MP4 metadata is not canonical, and the non-drift list says plain video is secondary. The feature needs an owning `FR/AC` or removal from the implementation catalog. [PRD §8, lines 564–590; PLAN S-505, lines 581–586; PLAN §15, lines 799–812]
5. **“Google standard application” is not a defined source requirement.** The sources strongly cover Chrome Web Store policy, MV3, disclosure, permissions, remote-code prohibition, packaging, accessibility, and update/rollback readiness. They do not require Material Design, a Google visual standard, Google identity, specific Chrome Web Store branding rules beyond listing assets, or Google’s engineering practices by name. This phrase must be translated into explicit acceptance criteria before it can be verified.
6. **Performance reference conditions are not fully fixed.** The requirements mention a “reference workload,” “declared ceiling,” “reference hardware profile,” “slowest supported device,” and maximum-duration workload, but the exact machine/browser/OS/workload definitions are deferred to stories and reports. Threshold results are not comparable or production-gating until those profiles are versioned. [PRD NFR-2/NFR-4, lines 595–603; PLAN §7 Phase 6, lines 264–281; PLAN S-602, lines 589–593]
7. **Desktop platform support matrix is absent.** The recorder is “Chrome desktop,” but supported operating systems and minimum OS versions are not stated. Store and real-device release confidence needs a declared matrix, especially for media/audio/source-picker behavior.
8. **Privacy taxonomy needs a sharper boundary.** Some secret classes must never reach persistence (NFR-9); other risky values are detected and reversibly redacted in Review (FR-21/22). UJ-1 describes removing a token-like console value after capture, while the hardening matrix includes tokens in console objects. The contract needs an explicit classification of “never persist,” “persist only with opt-in,” and “persist with warning/redaction” so tests cannot disagree. [PRD UJ-1, lines 112–117; FR-21/FR-22, lines 409–453; NFR-9, lines 613–622; PLAN S-603, lines 594–598]
9. **Metrics lack operational ownership.** SM-1 does not define the full reference scenario denominator; SM-4 does not define sample size, participant profile, or measurement protocol; SM-5 says zero critical blockers but does not define the severity rubric in the PRD. The plan provides test/report mechanisms but not product owners for these metric definitions. [PRD §10, lines 651–660]
10. **Legacy support duration remains contradictory with “all need to cover” unless OQ-5/OQ-9 are resolved.** Current sources require v1.0/v1.1 “where technically possible” but also make fixture set and support window open. Production-ready completion cannot simultaneously claim full compatibility and leave the contractual corpus/window undefined. [FR-26, lines 496–507; PRD OQ-5/OQ-9, lines 700–713]
11. **Encryption is intentionally undecided, so security claims must remain bounded.** The product can be production-ready for a local plaintext Archive only if that decision is explicit and disclosure/storage/export handling reflect it. The current source neither requires nor rejects encryption. [PRD OQ-4, lines 700–713]
12. **Compliance positioning is negative only.** The PRD correctly prohibits unsupported HIPAA/PCI/SOC 2/GDPR claims, but provides no retention/legal-basis/data-subject/regional policy. This is consistent with local-only MVP, yet any production positioning to regulated teams would require a separate assessment. [PRD §8.2, lines 574–590]

## 12. Decision-ready product contract summary

The authoritative sources support a production-intent MVP with a narrow, coherent purpose: a QA tester records a browser failure locally; Tracet persists synchronized evidence through extension lifecycle disruptions; makes loss and degradation explicit; requires a privacy decision before sharing; exports a versioned, validated local Archive; and lets a developer investigate it in a browser-neutral Viewer without installing the recorder.

The contract is unusually strong on reliability, privacy, accessibility, store policy, traceability, and clean-build verification. It is not yet decision-complete because nine owner questions remain open, one has only a partial answer, the OQ-2 implementation sequence is circular, the standalone Viewer packaging choice is under-constrained, and “Google standard” has no testable meaning beyond the already specified Chrome Web Store/MV3 requirements.
