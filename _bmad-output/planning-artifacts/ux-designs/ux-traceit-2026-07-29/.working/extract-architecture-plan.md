# Architecture and Plan UX Extraction

## Scope and authority

This extraction contains only UX-facing implementation constraints and downstream ownership/test obligations from:

- `RECREATION-ARCHITECTURE.md`
- `RECREATION-PLAN.md`
- `architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md`
- the architecture and plan PRD reconciliation reports

`RECREATION-UX-DESIGN.md` owns `UX-*`, accessible names, announcements, interaction/state behavior, and test locators. Architecture owns structural/state boundaries; the plan owns story sequencing and evidence. New product requirements must receive new permanent atomic `UX-*` rules rather than changing or overloading an existing identifier. A withdrawn rule keeps its number and is never reused.

The architecture spine binds `FR-1..FR-30`, `NFR-1..NFR-26`, all existing `UX-*`, and all `ARCH-*`. It marks `FR-31..FR-34` and `NFR-27..NFR-40` release-conditional pending explicit product-owner approval. None of the assigned sources records that approval. If approval exists elsewhere, record it as a UX source; otherwise the new consent, Data Inventory, retention, diagnostics, support, and update-communication behavior must be specified but clearly marked conditional and must not be implemented.

## Form factors and platform floor

| Surface | Binding UX constraint |
| --- | --- |
| Popup | Chrome desktop extension surface. Owns Prepare/readiness only. It reads confirmed projections and issues commands; it never owns lifecycle, timer, media, events, or Capture Health. |
| HUD | In-page Chrome desktop surface in one closed Shadow DOM root. Owns Capture controls only; never Start or Export. Must survive hostile page CSS, restrictive CSP, reinjection, navigation, history routing, and back/forward cache without duplicate UI/listeners. It must not trap focus or block the page outside its bounds. |
| Workspace | Full-tab extension page. Owns Library, Finalize, Review, Protect, and Export. Review components must be browser-neutral from their first implementation. |
| Settings | Extension surface for preferences, privacy-policy access, capture defaults, retention configuration, version/support information, and approved diagnostics controls. |
| Toolbar/action badge | Read-only projection of current session/health. It starts no lifecycle or workflow of its own and must never be a distinct state owner. |
| Viewer | Desktop-first, local, standalone web surface with no Chrome API dependency. Owns read-only recipient investigation only. Imported Reports are immutable; Viewer may keep ephemeral playback/filter/selection/protected-copy state but cannot redact, mutate, or re-export. |

- Recorder support is Chrome/MV3 desktop only. Extension E2E is Chromium-only; do not imply Firefox, Safari, Edge-specific, or mobile recorder support.
- Review/Viewer layouts support 1440, 1280, 1100, and 768 px rules. Below 768 is unsupported for MVP and must show a readable explanation plus a safe file path rather than compressing the workspace. The current automated 375 px case applies to the unsupported-width path.
- Viewer browser independence is verified in Chromium, Firefox, and WebKit. A wider OS/browser/version production matrix is conditional on approval of the expanded production requirements and must not be inferred from one CI runner.
- Every surface must work with the network disabled. All fonts, icons, images, styles, scripts, and schemas are bundled; no remote dependency may create a loading/offline state.

## UI system and reuse boundary

- React is an adapter for repository/use-case projections, never lifecycle truth. Zustand/local React state is limited to ephemeral view state; only preferences/view settings may persist through the Settings repository.
- Use only source-owned shadcn/Radix primitives and Lucide icons approved by the UX inventory; native media/file/accessibility controls win where they provide better behavior. No second component system or screen-local replacement is allowed.
- Required repeated regions have exactly one implementation: `WorkspaceShell`, `SessionTable`, `RecorderControlBar`, `ReviewWorkspace`, `TimelineEvent`, `ExportReview`, and `OperationalState`. Architecture/component tests must fail on duplicate implementations or out-of-inventory controls.
- Shared Review/Viewer components receive an explicit capability object. Recorder mutations and Chrome APIs cannot leak into Viewer.
- UX tokens are project-owned and generated from UX frontmatter. The final architecture spine pins newer bootstrap candidates than the legacy architecture baseline (React 19/Tailwind 4/Vite 8 versus React 18/Tailwind 3/Vite 5); UX should name the system and token contract, not silently freeze the older implementation versions.

## Atomic workflow and state ownership

| State/data | Permanent owner | UX implication |
| --- | --- | --- |
| Lifecycle, tab/source binding, evidence, chunks, health/gaps, review changes | Domain + IndexedDB repositories | Every UI renders confirmed canonical projections; no optimistic Start/Pause/Resume/Stop state becomes truth. |
| Capture preferences and view/settings data | Settings repository in `chrome.storage.local` | Never store captured evidence here. Settings UI writes preferences, not sessions. |
| Popup/HUD openness, selected tabs/filters | Local UI state / memory or session storage | May disappear without changing product truth. |
| Current session/list/review/health view | `CurrentSession`, `SessionListItem`, `ReviewSession`, `CaptureHealthSummary` projections | These are the cross-surface read contracts. Do not invent per-surface lifecycle models. |
| Viewer investigation state | Ephemeral Viewer state | Imported Archive remains immutable; unavailable mutations are omitted through capability configuration. |

State semantics that UX must preserve:

- `degraded` is Capture Health over an active lifecycle, not a replacement lifecycle status.
- `ready` requires every selected stream to have finalized or to have been declared unavailable before Start.
- `partial` requires a committed gap or stream failure; interruption reason alone is insufficient.
- Update/reload follows the normal Stop/finalization path, records the reason, and derives `ready`, `partial`, or `recoverable` from committed producer/gap state. UX must not announce or label every update-ended session as partial.
- Partial/recoverable sessions remain visible, useful, recoverable, and honestly labeled; failures do not erase preserved evidence.
- A cross-origin navigation may leave video active while page evidence becomes degraded; UX must expose the durable range gap and require a new user gesture to restore scoped access.
- Restricted browser pages are readiness blockers, not capture failures, and still provide access to the Session Library.

## Browser, privacy, security, and offline implications

- HUD data is never persisted in the visited page's origin. The page bridge treats page input as hostile and validates origin, `window` source, nonce, protocol version/type, sender/session binding, and payload before any side effect.
- Permissions are least-privilege and requested at the point of the user gesture. Each prompt explains what is requested, why, and what is unavailable after refusal. Denial/revocation degrades only the affected capability.
- Capture excludes authentication/cookie headers, passwords, browser credentials, file values, unrestricted DOM text, and unapproved typed values before persistence. Network capture defaults to metadata; bodies are explicit opt-in, same-origin, type-limited, and size-bounded.
- Network evidence must disclose that fetch/XHR instrumentation is incomplete, including WebSocket frames, page-service-worker requests, cache behavior, and some cross-origin bodies.
- Privacy detectors provide warnings/suggestions only. Copy, preview, and Export use the same protected projection. Product copy must not claim complete safety or Tracet-managed at-rest encryption.
- Archive import is hostile input. Viewer states must distinguish incompatible version, corrupt/invalid structure, unsafe entry, checksum failure, and size/limit failure without executing content, inserting Archive HTML, or navigating to an Archive-derived URL.
- Export runs outside the interactive UI path with staged progress/cancellation, bounded memory, a temporary target, download only after finalization, and object-URL cleanup. Failure preserves the session and never presents a partial file as a Report.

## Accessible names, announcements, and new UX ownership

- The UX accessible-name registry is the only locator contract. Component/Playwright tests use roles plus exact registered names; `data-testid` is legal only on explicitly registered non-user-facing seams. A code name change and registry change are one story.
- No icon supplies its own implicit name. State, row count/position, selection, sort/filter state, disabled reasons, and expanded/collapsed state must be exposed semantically.
- Live messages are concise and deduplicated. Existing exact strings remain binding for recording started/paused/resumed, Marker persisted, stream degraded/failed, stopping, saved, limit stop, export complete/failed, and storage pressure.
- Approved additions require new exact registry entries for each new control/region and new exact announcement entries for each meaningful asynchronous state transition. Do not reuse a legacy `UX-*` for several assertions or infer strings in tests.
- At minimum, approved consent/data-inventory, retention, diagnostics/support, and update/re-consent additions need separate atomic ownership for: initial disclosure; consent action and consent-blocked readiness; point-of-use consent; policy-version mismatch/re-consent; Settings disclosure replay; retention status/configuration/deletion result; storage-use status; diagnostics preview/clear/export; support/privacy/version metadata; update notice and once-per-version acknowledgement. Exact names and announcement text must be authored in the UX spine, not here.
- Operational copy must always identify outcome, known cause, preserved evidence, and next action, and must never announce success while an applicable gap/warning remains.

## Required state and test matrices

### Existing UX matrix (blocking)

| Surface | States | Viewports/themes |
| --- | --- | --- |
| Popup | checking, ready, permission required, unsupported page, recording elsewhere, recovery available | 360×520; light, dark, forced-colors |
| HUD | recording, paused, marker added, degraded, stopping, failed | host page 1280×800 and 200% zoom; light host, dark host, forced-colors |
| Library | empty, loading, populated, storage pressure, corrupt session | 1440, 1280, 768; light/dark |
| Review | processing, ready, partial, missing video, redaction mode, exporting, export failed | 1440, 1280, 1100, 768; light/dark |
| Viewer | import idle, validating, incompatible, corrupt, ready, unsupported width | 1440, 1280, 768, 375; light/dark |

Every cell needs component coverage plus axe where applicable; every surface needs keyboard reach/operate/focus-return coverage. Also verify visible focus, 200% zoom, forced colors, reduced motion, semantic virtualized-row position, no focus movement on live updates, and announcement ordering/deduplication. Serious/critical axe violations block. Manual release checks record screen-reader tool/version/operator, HUD legibility/non-interference on at least five real light/dark third-party pages, real source-picker/cancel behavior, and perceived Review scrubbing on the slowest supported profile.

### Matrix additions required if production additions are approved

- Add Settings as a first-class matrix surface rather than hiding it inside Workspace: loading, ready, save success/failure, disclosure/data-inventory view, retention configuration/storage-use, diagnostics empty/populated/exporting/exported/failed/cleared, support/version information, and any policy-invalid/re-consent state.
- Add first-run/consent Popup states: disclosure required, consent declined, consent recorded, selected data class needs point-of-use consent, and policy version changed. Test capture is impossible until valid consent exists, while Library/Settings remain reachable.
- Add update states: migration in progress, migration succeeded with preserved-data summary, migration failed/recoverable, update-ended capture with truthfully derived status, re-consent required, and once-per-version acknowledgement.
- Add retention/deletion states: policy disabled/configured, deletion pending, transactional success, tombstone/resumable failure, and storage-pressure route to Settings. Never silently delete or hide a session.
- Add a capability matrix separating Review and Viewer. Viewer must cover read-only playback/filter/inspect/protected-copy states and prove absence of redact, mutate, Export/re-export, Settings, and Chrome-only actions.
- If the expanded platform matrix is approved, record exact OS/browser/version ownership before release: recorder on supported Chrome across Windows 11, current/previous macOS, and Ubuntu 22.04/24.04; Viewer on the adopted current/prior browser window. Until recorded, support remains unverified rather than implied.

### Test architecture obligations

- Component-test every reusable composite across applicable UX states. UI component thresholds remain 85% statements / 75% branches / 85% functions; app thresholds 80% / 70% / 80%.
- Every `[UI]` acceptance criterion has a real Playwright assertion. Extension scenarios load the unpacked MV3 build in a persistent Chromium profile; page-only tests and mocks are insufficient for lifecycle/media behavior.
- Use deterministic fake media/source selection, deterministic worker suspension, state-based waits, isolated profiles, local reference pages, no real credentials or third-party network, and no retry-only passing result.
- Playwright projects remain `extension-chromium`, Viewer Chromium/Firefox/WebKit, viewport projects 1440/1280/1100/768/375, `a11y`, and `performance`. Accessibility runs axe across the full UX surface/state matrix.
- Test titles begin with all identifiers verified. `verify:trace` must enumerate permanent `UX-*` and fail on unknown, uncovered, or provisionally covered identifiers at a dependent gate. New production identifiers also require the trace parser/report schema to include their full owner classes after approval.
- No feature is complete without applicable loading, empty, degraded, failure, recovery, accessibility, and cleanup behavior. A criterion whose UI or browser precondition does not exist is `Provisional` with a named re-verifying story, never Covered.

## Downstream story ownership

| Obligation | Story ownership from the plan / required amendment |
| --- | --- |
| Primitive inventory, tokens, `OperationalState`, error composition, forced colors, tone foundation | S-003. If production tone is approved, add its identifier provisionally here, require feature stories to register exceptional copy, and run a blocking complete-state audit in hardening. |
| Playwright projects, extension harness, axe, name-registry conformance, environment matrix | S-004; amend for the approved OS/browser/version matrix. |
| Full identifier universe and generated traceability | S-005; amend when production additions bind. |
| Preferences/defaults/retention model | S-108; Settings surface and end-to-end preference behavior remain S-408. |
| Popup readiness/first run/disclosure UI | S-201. Add consent/disclosure UX only after approval and make it depend on the policy/consent model. |
| Start authorization | S-202. It must reject Start without current consent for selected data classes if the conditional contract binds. |
| Each capture adapter's data classes and purpose | Its adapter story, registered before capture; point-of-use consent coverage where applicable. |
| Safe diagnostic schema | S-107. Diagnostics inspect/clear/local export and support/privacy metadata belong in S-408 or a dedicated bounded story. |
| Library/session deletion and retention | S-401 + repository deletion path; S-408 owns configuration and storage-use UX. |
| Update migration, update-ended capture, disclosure/re-consent, once-per-version state, compatibility ledger | S-607, amended to derive status from committed gaps rather than force `partial`. |
| Accessibility matrix and manual screen-reader evidence | S-604, extended to every added surface/state. |
| Store/policy/public support ownership and release artifacts | S-608; requires named accountable owners and manual records. |
| Approved RA-2 production release scenario | Add a dedicated story before S-606; final release requires zero in-scope deferred/unverified identifiers and zero unresolved critical/high privacy, security, accessibility, data-loss, or store-policy findings. |

## Conflicts and reconciliation requirements

1. **Viewer mutation conflict:** legacy UX combines “Review and Viewer” and lists Export/redaction controls and redaction/export states. AD-13 forbids Viewer redact, mutate, and re-export. Split Review and Viewer component capabilities, accessible-name rows, state matrices, and tests; Viewer retains playback/filter/inspect/protected-copy only.
2. **Update status conflict:** plan S-607 says reload produces `partial`; architecture requires normal finalization and derives `ready`, `partial`, or `recoverable`. Update the story/UX state/announcement contract; do not encode false degradation.
3. **Settings persistence conflict:** the reconciled addendum says Settings are in IndexedDB. Binding ownership is `chrome.storage.local` for preferences/view settings, IndexedDB for sessions/evidence/health/media/review/deletion (and conditional consent/diagnostics stores only if approved).
4. **Unapproved-production conflict:** reconciliation treats FR-31..FR-34/NFR-27.. as the current production contract, while the final architecture spine blocks them pending explicit approval. UX must cite the approval record or mark those additions conditional.
5. **Release-semantics conflict:** the legacy plan permits published Deferred/Unverified items at completion; the expanded production gate requires zero of both for in-scope release items. UX additions cannot be called final/implemented while their names, states, announcements, or matrix cells remain unverified.
6. **Consent/first-run tension:** legacy UX says first run has no blocking tour/interstitial, while approved consent requires disclosure and affirmative consent before capture. Resolve as a usable inline readiness gate: no account/tour, Library and Settings remain reachable, but Start is blocked until valid consent exists.
7. **Accessible-registry coverage gap:** legacy §20 has no Settings, consent, retention, diagnostics/support, or update/re-consent registry. Tests cannot legally invent those roles/names; new permanent atomic UX rows are required first.
8. **State-matrix coverage gap:** legacy §21 omits Settings and all approved production states. Add explicit matrix rows and all applicable failure/recovery/cleanup states.
9. **Announcement coverage gap:** legacy §22 covers recorder/export/storage events only. Approved asynchronous policy, consent, retention, diagnostics, and update transitions need exact, deduplicated announcement contracts before tests.
10. **Network honesty gap:** generic “coverage limits disclosed” is insufficient; enumerate or generate disclosure from a versioned inventory containing at least WebSocket, page-service-worker, cache, and cross-origin-body gaps.
11. **Bootstrap/version drift:** the old architecture baseline and final architecture spine name different React/Vite/Tailwind generations. Treat the final spine/lockfile as implementation authority and keep UX tokens/components version-agnostic.
12. **Sequencing conflict:** plan OQ-2 asks Phase-0 S-007 to use a Phase-6 S-602 measurement. Record a provisional capability-informed limit before Phase 2, validate it in S-602, and route any change through a product/UX amendment.

