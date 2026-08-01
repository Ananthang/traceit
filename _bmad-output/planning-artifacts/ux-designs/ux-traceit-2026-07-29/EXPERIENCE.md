---
name: Tracet
status: final
updated: 2026-07-31
sources:
  - ../../RECREATION-UX-DESIGN.md
  - ../../RECREATION-PRD.md
  - ../../RECREATION-ARCHITECTURE.md
  - ../../RECREATION-PLAN.md
  - ../../prds/prd-traceit-2026-07-28/prd.md
  - ../../prds/prd-traceit-2026-07-28/addendum.md
---

# Tracet — Experience Spine

This file owns how Tracet works. `DESIGN.md` owns how it looks. These spines win on conflict with any mockup, wireframe, screenshot, import, or historical implementation.

`UX-01`–`UX-174` remain permanent and binding through `RECREATION-UX-DESIGN.md`; a withdrawn rule retains its number. The explicit supersession tables in this spine narrow only legacy Viewer applicability and invalid ARIA locator semantics—never Review behavior or identifier permanence. This spine adds the approved PRD delta as permanent atomic `UX-175` onward. It does not renumber or silently widen an identifier.

## Foundation

Tracet is a multi-surface desktop product:

- a Chrome Manifest V3 extension Popup for Prepare and active-session summary;
- a closed-Shadow-DOM in-page HUD for Capture controls;
- a browser-toolbar action/badge as a read-only state projection;
- full-tab extension surfaces for Session Library, Review, and Settings;
- a signed, static, desktop-first standalone Viewer that is browser-neutral, local, offline, and has no Chrome API or account dependency.

The UI inherits source-owned shadcn/Radix behavior, project-owned CSS variables generated from `DESIGN.md`, Tailwind, Lucide, and native media/file controls where they provide superior behavior. `DESIGN.md` is the sole visual identity reference.

All lifecycle, evidence, media, Capture Health, and review truth comes from canonical domain/repository projections. Popup, HUD, toolbar, and workspace do not invent independent lifecycle state. Capture preferences and view settings persist through the Settings repository; Viewer investigation state is ephemeral and imported Reports are immutable.

The macro journey is `Prepare → Capture → Finalize → Review → Protect → Export → Investigate`. Popup owns Prepare; HUD owns Capture; Review owns recorder-side investigation, protection, and export; Viewer owns recipient-side read-only investigation.

## Information Architecture

| Surface | Reached from | Purpose and ownership |
| --- | --- | --- |
| Popup — Ready | Browser toolbar action | Target/readiness, session title, selected evidence streams, privacy-policy row, blockers, Start, Library/Settings routes. |
| Full-Popup Consent | Start on first capture, affected policy change, or newly selected unconsented class | Versioned disclosure, selected data classes/purposes/defaults, affirmative consent, source-picker handoff. |
| Popup — Active/Recovery | Toolbar action during or after interruption | Read-only confirmed session summary; `Focus recording controls`, `Stop recording`, `Recover session`, `Review partial session`, and `Delete session` as applicable. |
| Toolbar action/badge | Browser chrome | Read-only idle/recording/paused/degraded/recoverable projection; opens Popup. |
| HUD | Injected into capture tab after source confirmation | Pause/Resume, Add Marker, Stop, Capture Health, Move/Hide/Help/Report problem. |
| Session Library | Popup or workspace navigation | Discover, open, rename, export/re-export, delete/recover sessions; see storage pressure and route to Settings. |
| Review | Stop/finalization or Library | Recorder-side playback, timeline, evidence, Inspector, redaction/protection, privacy confirmation, export. |
| Settings | Popup/Library/workspace navigation | Capture/privacy defaults, limits, retention, storage, theme/accessibility, diagnostics, permissions, support/version, privacy and notice history. |
| First-run orientation | Compact region inside Popup product/state header | Non-blocking explanation of capture, local storage, starting, and privacy controls. |
| Update notice | Compact region inside Popup product/state header; history/details in Settings | Once-per-version compatibility, permission, privacy-practice, and evidence impact. |
| Viewer import | Standalone Viewer open | Local `.traceit` selection/drop, validation, rejection/recovery, signed-distribution information. |
| Viewer workspace | Successful import | Read-only playback, filtering, selection, Inspector, protected copy. No redaction, mutation, export/re-export, Settings, or Chrome actions. |
| Unsupported-width Viewer | Viewer below 768 px | Explanation and original Report download when a valid original exists. |

### Surface closure and ownership invariants

- Ready order remains product/state header, target/source, title, selected streams, blockers when present, and Start; the privacy row sits with selected-stream disclosure immediately before blockers. `Open session library` and `Open settings` remain secondary.
- First-run orientation and update notice are compact regions inside the product/state header. They may be dismissed without blocking Ready, Library, or Settings; Start is blocked only by readiness/permission/consent rules.
- Consent is a full-popup step, never a modal layered over the 360 × 520 Ready layout.
- Toolbar is a projection and introduces no command beyond opening Popup.
- Review and Viewer share browser-neutral investigation components through explicit capabilities. Review capabilities include mutation/protection/export; Viewer capabilities omit them, leaving no disabled or empty command slots.

## Voice and Tone

Microcopy is direct and operational. Brand posture lives in `DESIGN.md`.

| Prefer | Avoid |
| --- | --- |
| `Network bodies are off` | `For your safety, we have proactively disabled...` |
| `Recording paused` | `Your recording has been successfully paused!` |
| `Console capture stopped at 02:14` | `Something went wrong` |
| `Review 3 privacy warnings before export` | `Ready to share` while warnings remain |
| `This report uses a newer format` | `Invalid file` without a specific cause |
| `Keep partial session` | `Continue anyway` |

Every error state exposes outcome, known/unknown cause, preserved evidence or none, and exactly one next action. A success claim or success announcement is forbidden while an applicable warning or required action remains. Copy does not claim complete redaction, managed at-rest encryption, remote backup, or complete network interception.

## Component Patterns

Visual specifications live in `DESIGN.md` Components. The approved shadcn primitives retain Radix behavior; this table names the behavioral delta.

| Component | Behavioral contract |
| --- | --- |
| Button | Accessible name matches the registry; command resolves to success/failure and cannot remain indefinitely pending. |
| Input | Persistent Label; invalid input keeps entered value and exposes cause plus correction. |
| Textarea | Same as Input; user content is never silently discarded. |
| Label | Programmatically labels its control; consequence/help copy is referenced with `aria-describedby`. |
| Checkbox | Exposes checked/disabled state and disabled reason. |
| Switch | Exposes checked/disabled state; dependent option remains visible with reason. |
| RadioGroup | One labeled choice group; arrow keys move selection. |
| Select | Exposes current value and keyboard selection. |
| Slider | Keyboard-operable; exposes value text, minimum, maximum, and step. |
| Tabs | Arrow-key navigation; selected panel relationship exposed. |
| DropdownMenu | Trigger exposes expanded state; focus returns to trigger. |
| Dialog | Focus enters heading/first safe control, is trapped inside, and returns to invoker. |
| AlertDialog | Initial focus is Cancel; destructive confirmation names affected data. |
| Sheet | Used for responsive Inspector/action overflow, not nested modal stacks. |
| Popover | Trigger exposes expanded state; `Esc` closes and restores focus. |
| Command | Keyboard navigation and result count announcements; no action exists only here. |
| Table | Exposes caption/name, headers, row count, selection, sort, and filter state. |
| Badge | Summary only; repeats text/state available elsewhere. |
| Alert | Persistent while action is required; contains outcome/cause/preserved data/next action. |
| Progress | Exposes stage and determinate value where known; cancellation only where safe. |
| Skeleton | Matches final geometry; is not announced as real data. |
| ScrollArea | Preserves reading/focus order; required content is never hover-only. |
| Separator | Presentational unless it carries structural semantics. |
| Tooltip | Supplementary only; all required information has a visible/semantic path. |
| Collapsible | Trigger exposes state; blocking consent/privacy information cannot be collapsed away. |
| ContextMenu | Every command duplicates a visible or menu path. |
| Toast | Non-blocking acknowledgement only; actionable failures remain inline. |
| WorkspaceShell | One full-tab shell shared by Library, Review, and Settings; responsive regions preserve order. |
| SessionTable | Search/filter/sort/selection semantics; corrupt or deleting rows remain visible. |
| RecorderControlBar | Single HUD implementation; timer/Stop stay fixed; only Pause/Resume swaps. |
| ReviewWorkspace | Explicit capability object separates mutable Review from read-only Viewer. |
| TimelineEvent | Keyboard reachable; selection updates Inspector and seeks only when Follow selection is enabled. |
| ExportReview | Exact protected projection, unresolved-warning acknowledgement, plaintext disclosure, staged export. |
| OperationalState | Single implementation of empty/loading/degraded/error/recovery/read-only/unsupported treatments. |
| StateIndicator | Text + icon + semantic state; announces a meaningful transition once. |
| CaptureOptionRow | Label, one-line consequence, Switch; advanced policy routes to Settings/disclosure. |
| CaptureHealthPopover | Per-stream status, last event, cause; healthy streams continue through another stream's failure. |
| PlaybackControlBar | Persistent Play/Pause, Seek, position, Previous/Next event, speed, volume, Full screen. |
| TimelineLane | Fixed time geometry across filtering, selection, playback, and capability mode. |
| EvidenceRow | Timestamp/stream/summary/severity/outcome; logical focus survives virtualization. |
| Inspector | Structured fields before raw payload; Copy uses protected projection. |
| PrivacyWarning | Names stream/field class; Review, Redact, Exclude, or explicit Accept Risk with reason. |
| DestructiveDialog | Names session/data; Cancel receives initial focus. |

## State Patterns

Legacy state IDs and treatments remain exactly as owned: Popup `UX-64`–`UX-69`; HUD `UX-70`–`UX-75`; Review/Viewer baseline `UX-76`–`UX-84`; Library `UX-85`–`UX-88`. The current product splits the old combined Review/Viewer application of those states through the capability rules below.

### Approved-delta permanent atomic ownership

#### Consent and disclosure

| ID | Atomic rule |
| --- | --- |
| UX-175 | Ready shows a button named `Review data collection, policy {version}` immediately after selected streams and before blockers. |
| UX-176 | Activating `Start recording` on first capture or after an affected data-practice version change replaces Ready with the full-popup Consent surface. |
| UX-177 | Consent is a labeled region containing a level-1 heading named `Review data collection`. |
| UX-178 | Consent states that selected evidence is stored locally. |
| UX-179 | Consent states that selected evidence may contain personal or sensitive data. |
| UX-180 | Consent states that evidence leaves the device only through explicit user-controlled export. |
| UX-181 | Consent lists `Screen/video`, `Audio`, `Console`, `Network metadata`, `Network bodies`, `Actions`, `Navigation`, and `Typed values` as separate data classes when selected. |
| UX-182 | Every listed consent data class exposes its collection purpose and default state. |
| UX-183 | A consent data-class Switch renders only when that class is independently configurable. |
| UX-184 | Consent content may scroll, while the heading and `Back` / `Agree and choose source` action region remain visible. |
| UX-185 | `Back` returns to Ready without creating a session or collecting evidence. |
| UX-186 | `Agree and choose source` supplies the trusted activation for capability-specific source selection: the already-invoked active tab on the `tabCapture` path, or the browser picker on the `getDisplayMedia` path. |
| UX-187 | Entering Consent moves focus to `Review data collection`. |
| UX-188 | Activating `Back` returns focus to `Start recording`. |
| UX-189 | A consent requirement alone never disables `Start recording`; activating it opens Consent instead of creating a session. |
| UX-190 | Pre-install or store-installation consent never satisfies in-product collection consent. |
| UX-191 | A selected class without current consent remains disabled until point-of-use consent succeeds. |
| UX-192 | A material privacy-practice change invalidates only affected consent and blocks affected collection until re-consent. |
| UX-193 | Policy-unavailable Consent states the cause. |
| UX-194 | Consent-persistence failure blocks capture. |
| UX-195 | `Back` is the sole decline action and returns to Ready. |
| UX-196 | Consent-saved state is exposed separately from session creation and source selection. |
| UX-197 | Source-picker cancellation after saved consent returns to Ready. |
| UX-198 | `Audio` is off by default and requires explicit selection plus point-of-use disclosure. |
| UX-199 | `Network bodies` is off by default and requires explicit selection plus point-of-use disclosure. |
| UX-200 | `Typed values` is off by default and requires explicit selection plus point-of-use disclosure. |

#### Toolbar action/badge

| ID | Atomic rule |
| --- | --- |
| UX-201 | Toolbar action/badge supports exactly idle, recording, paused, degraded, and recoverable states. |
| UX-202 | Toolbar state is conveyed by text in addition to color. |
| UX-203 | Toolbar action accessible name is `Tracet: {Idle|Recording|Paused|Degraded|Recoverable}`. |
| UX-204 | While recording or paused, toolbar action appends elapsed active time as `, {mm:ss|hh:mm:ss}` to its accessible name. |
| UX-205 | Toolbar action only opens Popup and never changes lifecycle state directly. |
| UX-206 | Toolbar badge exposes no state unavailable in Popup or HUD. |

#### Retention, deletion, and storage

| ID | Atomic rule |
| --- | --- |
| UX-207 | Automatic retention deletion is off by default. |
| UX-208 | Retention opt-in is a Switch named `Automatically delete old sessions`. |
| UX-209 | Retention controls are contained in a group named `Retention rule`. |
| UX-210 | The retention-age field is named `Delete sessions older than (days)`. |
| UX-211 | Before activation, retention previews the exact configured rule. |
| UX-212 | Before activation, retention previews every currently affected session. |
| UX-213 | Active sessions are excluded from the retention candidate preview. |
| UX-214 | Processing sessions are excluded from the retention candidate preview. |
| UX-215 | Recoverable sessions are excluded from the retention candidate preview. |
| UX-216 | An invalid retention rule preserves entered values. |
| UX-217 | Cleanup-in-progress exposes persistent stage progress until transactional deletion or resumable tombstone completion. |
| UX-218 | Retention-cleanup failure states the cause. |
| UX-219 | A session is not announced or displayed as deleted before transactional deletion or tombstone cleanup completes. |
| UX-220 | Disabling retention does not delete any session. |
| UX-221 | Settings exposes current Tracet storage use. |
| UX-222 | Settings exposes the configured per-session storage budget. |
| UX-223 | Settings lists the largest sessions with routes to Review or Delete. |
| UX-224 | Library storage pressure remains persistent and routes directly to the Settings storage/retention section. |

#### Diagnostics, support, and versions

| ID | Atomic rule |
| --- | --- |
| UX-225 | `Review diagnostics` opens the dialog named `Export diagnostics`. |
| UX-226 | Opening `Export diagnostics` moves focus to its heading. |
| UX-227 | `Export diagnostics` lists the exact diagnostic fields and values before download. |
| UX-228 | `Download diagnostics` creates a local network-free diagnostic file distinct from `.traceit`. |
| UX-229 | Preparing diagnostics exposes persistent stage progress. |
| UX-230 | Diagnostics-ready state enables `Download diagnostics`. |
| UX-231 | Diagnostics-preparation failure states the cause. |
| UX-232 | `Clear diagnostics` requires a confirmation dialog named `Clear diagnostics`. |
| UX-233 | Clearing diagnostics is not displayed as complete until all diagnostic records are removed or a resumable failure is exposed. |
| UX-234 | Diagnostics disclosure states that captured evidence and user-entered text are excluded. |
| UX-235 | Diagnostics storage copy states the seven-day expiry and 10 MiB cap. |
| UX-236 | Settings exposes product, storage, protocol, Archive schema, and active privacy-policy versions in `Version information`. |
| UX-237 | Settings exposes configured support contact and support URL in `Tracet support`. |
| UX-238 | Closing the diagnostics dialog returns focus to `Review diagnostics`. |

#### First-run and update communication

| ID | Atomic rule |
| --- | --- |
| UX-239 | First run shows a non-blocking region named `Getting started with Tracet` inside the Popup product/state header. |
| UX-240 | First-run orientation states what Tracet captures. |
| UX-241 | First-run orientation requires no account and does not block Ready, Library, or Settings. |
| UX-242 | `Dismiss orientation` removes the first-run region without changing access or consent state. |
| UX-243 | Dismissed first-run and privacy information remains reachable from Settings in `Product notices`. |
| UX-244 | Update communication is a region named `Tracet updated`. |
| UX-245 | Update notice appears once per applicable product/data-practice version. |
| UX-246 | Update notice states the specific compatibility, permission, privacy-practice, or active-session evidence impact. |
| UX-247 | Update notice states what evidence was preserved or that none was affected. |
| UX-248 | Update notice states the required action or explicitly states that no action is required. |
| UX-249 | Update notice exposes a button named `Review update changes`. |
| UX-250 | Update details remain reachable from `Product notices` after the inline notice is dismissed. |
| UX-251 | A privacy-practice impact routes affected users to Consent and blocks only affected collection until re-consent. |
| UX-252 | An update-ended capture is `ready` only when every selected producer finalizes without a committed gap. |
| UX-253 | An update-ended capture is `partial` when any selected producer has a committed gap or failure. |
| UX-254 | Rendering a first-run or update region never moves focus. |

#### Review/Viewer capability split and below-width Viewer

| ID | Atomic rule |
| --- | --- |
| UX-255 | Review exposes exactly the capability rows marked Present for Review in the Review/Viewer Capability and Locator Matrix. |
| UX-256 | Viewer omits Marker editing, redaction, exclusion, reset/undo, privacy acknowledgement, Export/re-export, Settings, and Chrome-only actions. |
| UX-257 | Viewer supports playback, filtering, selection, Inspector detail, and `Copy sanitized summary` through read-only capabilities. |
| UX-258 | Viewer capability omission does not alter timeline geometry. |
| UX-259 | Below 768 px, Viewer replaces the investigation workspace with a region named `Viewer requires a wider window`. |
| UX-260 | A valid imported Report in the below-width state exposes a button named `Download original Report`. |
| UX-261 | `Download original Report` is keyboard-operable and downloads the unchanged original file. |
| UX-262 | If import is invalid or failed, `Download original Report` is omitted and its cause remains visible in the unsupported-width region. |
| UX-263 | At a top-level Viewer layout viewport below 768 CSS px, the default wide investigation workspace is not compressed; the accessible single-column investigation view owns the same read-only capability set. |

#### Point-of-use privacy and export honesty

| ID | Atomic rule |
| --- | --- |
| UX-264 | Before Report download, Export states that `.traceit` is plaintext and protection depends on the chosen destination/storage. |
| UX-265 | Enabling network bodies discloses the same-origin textual allowlist and the 256 KiB-per-body and 10 MiB-per-session bounds. |
| UX-266 | Network-body disclosure lists multipart, binary, media, compressed, cross-origin, credential, and authentication-endpoint bodies as excluded. |
| UX-267 | Network evidence surfaces include the exact coverage-limit disclosure set owned by `UX-374`–`UX-377`. |

#### Matrix and verification ownership

| ID | Atomic rule |
| --- | --- |
| UX-268 | Every added surface/state in the State, Viewport, Theme, and Test Matrix is tested in light, dark, and forced-colors. |
| UX-269 | Every added surface/state in the State, Viewport, Theme, and Test Matrix is tested with reduced motion. |
| UX-270 | Every added surface/state in the State, Viewport, Theme, and Test Matrix is tested by keyboard-only reach, operation, and focus return. |
| UX-271 | Every added surface/state in the State, Viewport, Theme, and Test Matrix is tested at 200% zoom. |
| UX-272 | Every applicable added surface/state in the State, Viewport, Theme, and Test Matrix is tested with the supported screen-reader protocol. |
| UX-273 | Review and Viewer capability tests assert both the presence of allowed commands and absence of prohibited commands. |
| UX-274 | A missing required matrix cell is reported unverified and blocks release. |

#### New assistive-technology announcements

| ID | Trigger | Exact announced text | Politeness |
| --- | --- | --- | --- |
| UX-275 | Consent persistence completes | `Data collection consent saved` | polite |
| UX-276 | Retention is enabled | `Automatic session deletion enabled` | polite |
| UX-277 | Retention is disabled | `Automatic session deletion disabled` | polite |
| UX-278 | Diagnostics become downloadable | `Diagnostics ready to download` | polite |
| UX-279 | Diagnostics preparation fails | `Diagnostics could not be prepared` | assertive |
| UX-280 | A data-practice change invalidates affected consent | `Review data collection changes before recording` | assertive |
| UX-281 | An applicable update notice appears | `Tracet updated. Review what changed` | polite |
| UX-282 | Each added live-region event is emitted once for its canonical event key. | — | — |
| UX-283 | No success announcement is emitted while an applicable warning or required action remains. | — | — |

#### Review corrections and deterministic accessibility ownership

| ID | Atomic rule |
| --- | --- |
| UX-284 | No active session or evidence collection begins until current consent is persisted and browser source selection succeeds. |
| UX-285 | Legacy combined Review/Viewer criteria and registry rows apply only to the scopes in the Legacy Review/Viewer Supersession table. |
| UX-286 | Runtime responsive decisions use the current layout viewport in CSS pixels and never attempt to infer browser zoom from device-pixel ratio, screen size, or prior viewport state. |
| UX-287 | At any layout viewport below 768 CSS px, `Viewer requires a wider window` exposes `Open accessible investigation view`. |
| UX-288 | When resize or zoom changes Viewer layout mode, focus stays on the active control when it remains present and otherwise moves to the Viewer workspace heading. |
| UX-289 | Policy-unavailable Consent renders an `alert` named `Data collection policy unavailable`. |
| UX-290 | Consent-persistence failure renders an `alert` named `Consent could not be saved`. |
| UX-291 | An invalid retention rule renders an `alert` named `Retention rule is invalid`. |
| UX-292 | Retention-cleanup failure renders an `alert` named `Retention cleanup failed`. |
| UX-293 | Diagnostics-preparation failure renders an `alert` named `Diagnostics could not be prepared`. |
| UX-294 | Settings persistence failure renders an `alert` named `Settings could not be saved`. |
| UX-295 | Permission denial or revocation renders an `alert` named `{Capability} permission unavailable`. |
| UX-296 | An asynchronous failure leaves focus on the initiating control or its replacement retry control. |
| UX-297 | Every invalid form control exposes `aria-invalid="true"` and references its registered alert through `aria-errormessage`. |
| UX-298 | Activating `Dismiss orientation` moves focus to the programmatically focusable heading `Prepare recording`. |
| UX-299 | Activating `Dismiss update notice` moves focus to the programmatically focusable heading `Prepare recording`. |
| UX-300 | Closing update details returns focus to `Review update changes` when present, otherwise to the `Product notices` heading. |
| UX-301 | Popup owns live announcements for consent saved, re-consent required, and update impact. |
| UX-302 | Settings owns live announcements for retention and diagnostics transitions. |
| UX-303 | Every announced transition has the canonical key `{event type}:{entity ID}:{durable revision}`. |
| UX-304 | Initial hydration never announces a transition whose canonical key was already acknowledged. |
| UX-305 | A later transition with a new durable revision may announce once even when its event type repeats. |
| UX-306 | Elapsed-time changes in the toolbar accessible name are never live-region announcements. |
| UX-307 | Session media is a native `<video>` element without the native `controls` attribute, named `Session recording`; the single registered PlaybackControlBar owns playback commands. |
| UX-308 | Playback position is a non-live `<output>` named `Playback position`. |
| UX-309 | Elapsed recording time is a non-live `<output>` named `Elapsed recording time`. |
| UX-310 | The Evidence grid is one Tab stop and keeps DOM focus on the grid while `aria-activedescendant` identifies the active row. |
| UX-311 | `ArrowUp` and `ArrowDown` move the active Evidence row by one result. |
| UX-312 | `Home` and `End` move the active Evidence row to the first and last result. |
| UX-313 | `PageUp` and `PageDown` move the active Evidence row by one rendered viewport. |
| UX-314 | Evidence exposes `aria-rowcount`; every rendered row exposes stable ID, `aria-rowindex`, and `aria-selected`. |
| UX-315 | Filtering preserves the active row when it remains present and otherwise activates the first result without moving DOM focus. |
| UX-316 | An empty Evidence result removes `aria-activedescendant`, keeps focus on the grid, announces zero results, and leaves `Clear filters` next in Tab order. |
| UX-317 | The Evidence grid keyboard and screen-reader model is verified with the 10,000-event reference fixture. |
| UX-318 | At narrow or zoomed widths, each essential data table scrolls horizontally only inside a named, keyboard-scrollable table viewport; the page itself does not scroll in two dimensions. |
| UX-319 | Moving a table into or out of its contained-scroll mode preserves focus on the same control or row. |
| UX-320 | Toolbar accessibility evidence covers the recorded Windows 11, current/previous macOS, and Ubuntu 22.04/24.04 Chrome/AT release matrix; a missing version/tool slot is Unverified. |
| UX-321 | Every manual toolbar record stores OS, Chrome, AT/inspector, state, expected name, observed name, operator, date, and outcome. |
| UX-322 | Toolbar names are checked at idle, recording start, `01:00`, pause, degraded, and recoverable boundaries without per-second speech churn. |
| UX-323 | HUD isolation evidence covers every Host-Context Matrix fixture. |

#### Added completion announcements

| ID | Trigger | Exact announced text | Politeness |
| --- | --- | --- | --- |
| UX-324 | Retention cleanup completes transactionally | `Retention cleanup complete` | polite |
| UX-325 | Retention cleanup leaves a resumable tombstone | `Retention cleanup interrupted. Retry required` | assertive |
| UX-326 | Diagnostics are cleared | `Diagnostics cleared` | polite |
| UX-327 | Diagnostics clearing fails | `Diagnostics could not be cleared` | assertive |

#### Atomic leaves split from retained parent criteria

| ID | Atomic rule |
| --- | --- |
| UX-328 | Policy-unavailable Consent preserves access to Session Library. |
| UX-329 | Policy-unavailable Consent preserves access to Settings. |
| UX-330 | Policy-unavailable Consent blocks capture. |
| UX-331 | Policy-unavailable Consent exposes a button named `Retry data collection policy`. |
| UX-332 | Consent-persistence failure exposes its cause. |
| UX-333 | Consent-persistence failure exposes a button named `Retry consent`. |
| UX-334 | Source-picker cancellation creates no active session. |
| UX-335 | Source-picker cancellation preserves successfully persisted consent. |
| UX-336 | The retention-count field is named `Keep at least this many sessions`. |
| UX-337 | `Retention preview` is programmatically associated with `Retention rule`. |
| UX-338 | Retention-cleanup failure lists every preserved or pending session. |
| UX-339 | Retention-cleanup failure exposes `Retry retention cleanup`. |
| UX-340 | Diagnostics-preparation failure states whether diagnostic data was preserved. |
| UX-341 | Diagnostics-preparation failure exposes `Retry diagnostics`. |

#### Hostile Viewer import state ownership

| ID | Atomic rule |
| --- | --- |
| UX-342 | Unsupported Archive schema renders an OperationalState heading named `Report version is not supported`. |
| UX-343 | Corrupt or structurally invalid input renders an OperationalState heading named `Report is corrupt`. |
| UX-344 | A forbidden or unsafe Archive entry renders an OperationalState heading named `Report contains an unsafe entry`. |
| UX-345 | Checksum mismatch renders an OperationalState heading named `Report checksum failed`. |
| UX-346 | Archive or entry size-limit failure renders an OperationalState heading named `Report exceeds the supported size limit`. |
| UX-347 | Every Viewer import rejection state exposes its cause. |
| UX-348 | Settings-persistence failure exposes a button named `Retry settings save`. |
| UX-349 | Transactionally completed retention cleanup removes only the completed session rows. |
| UX-350 | A resumable retention tombstone keeps its session row visible and exposes `Retry retention cleanup`. |
| UX-351 | Diagnostics clearing exposes a persistent progress state until durable completion or failure. |
| UX-352 | Completed diagnostics clearing closes `Export diagnostics`. |
| UX-353 | Failed diagnostics clearing preserves remaining records and exposes `Retry clearing diagnostics`. |
| UX-354 | After a deleted session row is removed, focus moves to the next `Session actions for {title}` control, the previous one, or the `Session library` heading in that order. |
| UX-355 | After diagnostics are cleared, focus moves to `Review diagnostics`. |
| UX-356 | A diagnostics-clear failure leaves focus on `Retry clearing diagnostics`. |
| UX-357 | An already acknowledged canonical event key is suppressed across all non-owning surfaces. |
| UX-358 | `Open accessible investigation view` exposes the complete read-only Viewer capability set in a single-column layout at any current viewport width or zoom level. |
| UX-359 | Closing update details falls back only to a registered, programmatically focusable `Product notices` heading. |
| UX-360 | After completed diagnostics clearing, the Settings diagnostics section renders its empty/minimal state. |
| UX-361 | Evidence exposes column headers named `Timestamp`, `Stream`, `Summary`, `Severity`, and `Outcome` in that order. |
| UX-362 | Every Evidence row owns one `gridcell` for each registered column header. |
| UX-363 | Every Evidence timestamp cell is named `Time {time}`. |
| UX-364 | Every Evidence stream, summary, severity, and outcome cell exposes its visible text as its accessible name. |
| UX-365 | Evidence accessibility-tree tests assert every rendered `gridcell` is owned by its row and associated with the registered column order. |
| UX-366 | The toolbar accessible name updates elapsed time on state transitions and minute boundaries, never every second. |
| UX-367 | An invalid retention rule states its cause through `Retention rule is invalid`. |
| UX-368 | An invalid retention rule blocks enabling automatic deletion. |
| UX-369 | First-run orientation states that evidence is stored locally. |
| UX-370 | First-run orientation states how capture starts. |
| UX-371 | First-run orientation states where privacy controls live. |
| UX-372 | Viewer capability omission leaves no disabled prohibited control. |
| UX-373 | Viewer capability omission leaves no empty prohibited menu group. |
| UX-374 | Network coverage disclosure states that WebSocket frames are not captured. |
| UX-375 | Network coverage disclosure states that page-service-worker requests may be unavailable. |
| UX-376 | Network coverage disclosure states that cache behavior may prevent observation. |
| UX-377 | Network coverage disclosure states that some cross-origin bodies are unavailable. |
| UX-378 | Every Viewer import rejection state states whether the unchanged original file remains available. |
| UX-379 | Every Viewer import rejection state exposes exactly one next action from the rejection-state registry. |
| UX-380 | A denied or revoked optional permission exposes one button named `Retry {capability} permission`. |

### Legacy Review/Viewer Supersession

`UX-285` is the permanent scope owner for this table. Legacy rule text remains binding within the assigned scope; `UX-256` owns the negative Viewer capability assertion.

| Legacy owner | Current scope | Deterministic interpretation |
| --- | --- | --- |
| `UX-48` | Review; Viewer read-only subset | Title and capture health are shared. Privacy is read-only in Viewer. Save status and Export are Review-only. |
| `UX-49`–`UX-54` | Shared Review/Viewer | Media, playback, timeline, Evidence, and structured Inspector behavior remain shared. |
| `UX-55` | Review; Viewer read-only subset | Viewer may inspect included streams/warnings but exposes no redaction, acknowledgement, or export mutation. |
| `UX-76`–`UX-79`, `UX-83`–`UX-84` | Shared where applicable | Processing, Ready, Partial, Missing video, Incompatible, and Corrupt remain shared state treatments. |
| `UX-80`–`UX-82` | Review only | Redaction mode, Exporting, and Export failed never apply to Viewer. |
| Legacy workspace registry media row | Superseded semantic locator | `UX-307` replaces the invalid ARIA `video` role while retaining the native element, name, and declared test seam. |
| Legacy `Playback position` status row | Superseded live behavior | `UX-308` retains the name but removes implicit live announcements. |
| Legacy `Elapsed recording time` timer row | Superseded semantic locator | `UX-309` retains the name and value format as a non-live output. |
| Legacy redaction/export registry rows | Review only | Viewer capability tests assert these registered controls are absent. |
| Legacy Popup `Start recording` row | Clarified state exposure | Readiness blockers with another corrective action may disable Start. Consent-required state leaves Start enabled and routes to Consent under `UX-176`/`UX-189`. |

### Review/Viewer Capability and Locator Matrix

| Capability key | Role | Exact accessible name | Review | Viewer | Shortcut/overflow rule |
| --- | --- | --- | --- | --- | --- |
| `marker.add` | `button` | `Add marker` | Present | Absent | `M` only where capability exists |
| `marker.rename` | `menuitem` | `Rename marker` | Present | Absent | Also reachable from selected Marker details |
| `marker.remove` | `menuitem` | `Remove marker` | Present | Absent | Also reachable from selected Marker details |
| `redaction.value` | `button` | `Redact value` | Present | Absent | Never overflow-only |
| `redaction.excludeEvent` | `button` | `Exclude event from report` | Present | Absent | Never overflow-only |
| `redaction.excludeStream` | `button` | `Exclude stream from report` | Present | Absent | Never overflow-only |
| `redaction.undo` | `button` | `Undo last redaction` | Present | Absent | `Esc` exits mode; it does not undo |
| `redaction.reset` | `button` | `Reset all redactions` | Present | Absent | Confirmation required when changes exist |
| `privacy.reviewed` | `checkbox` | `I have reviewed the privacy summary` | Present | Absent | Export gate only |
| `privacy.acceptWarning` | `checkbox` | `I accept the unresolved warning for {field class}` | Present when needed | Absent | One checkbox per warning class |
| `archive.export` | `button` | `Export report` | Present | Absent | Top action may move to one named overflow menu below 1100 px |
| `settings.open` | `link` | `Open settings` | Present | Absent | Workspace navigation only |
| `evidence.copy` | `button` | `Copy sanitized summary` | Present | Present | Never overflow-only |
| `playback.controls` | `group` | `Playback controls` | Present | Present | Direct controls remain visible |

### Host-Context Matrix

| Fixture | Required evidence |
| --- | --- |
| Reset and `!important` page | HUD font, color, size, and controls remain token-owned. |
| Transformed root/containing blocks | Fixed placement and viewport clamping remain correct. |
| Extreme host `z-index` | HUD remains reachable without permanently covering host fixed controls. |
| Host font and writing-style inheritance | Closed Shadow DOM prevents inherited geometry or typography. |
| Restrictive CSP | HUD renders without page permission for inline style or remote assets. |
| Duplicate injection, SPA navigation, reload, bfcache | Exactly one HUD and one listener set remain. |
| Keyboard/focus interference fixture | Tab order enters/exits HUD once; host interaction outside HUD remains available. |
| Hide, restore, move, and 200% zoom | All controls remain reachable and position remains safely clamped. |

### Toolbar Release Evidence Matrix

Every release record replaces each `{recorded version}` slot with the tested concrete value; an unfilled slot is Unverified.

| OS | Chrome | AT/inspection pairing | Focused-name observation |
| --- | --- | --- | --- |
| Windows 11 `{recorded version}` | Stable `{recorded version}` | NVDA `{recorded version}` + Chrome accessibility tree | Full minute in every toolbar state |
| Current supported macOS `{recorded version}` | Stable `{recorded version}` | Bundled VoiceOver + macOS Accessibility Inspector | Full minute in every toolbar state |
| Previous supported macOS `{recorded version}` | Stable `{recorded version}` | Bundled VoiceOver + macOS Accessibility Inspector | Full minute in every toolbar state |
| Ubuntu 22.04 LTS `{recorded patch}` | Stable `{recorded version}` | Orca `{recorded version}` + Chrome accessibility tree | Full minute in every toolbar state |
| Ubuntu 24.04 LTS `{recorded patch}` | Stable `{recorded version}` | Orca `{recorded version}` + Chrome accessibility tree | Full minute in every toolbar state |

The visible active timer updates once per second. The toolbar accessible name updates only on state transition and minute boundary under `UX-366`; any additional focused-name speech is a failed record.

## Interaction Primitives

### Keyboard

- Legacy shortcuts remain binding: `Space` toggles Review/Viewer playback outside text input; `Left`/`Right` seek; `Shift` increases the seek step; `M` adds a Marker where the active capability permits; `/` focuses `Search evidence`; `Esc` closes the topmost transient surface or exits redaction mode.
- Every shortcut duplicates a reachable control and appears in `Keyboard shortcuts`. The extension action shortcut is user-configurable and never overrides a browser-reserved binding.
- Toolbar action, Popup, Consent, HUD, Library, Review, Settings, and Viewer are operable without pointer input. Viewer omits recorder-only commands from both tab order and shortcut handling.

### Pointer and focus

- HUD drag starts only from `Move recording controls`; arrow keys provide an equivalent move path. Live updates never move focus.
- Dialogs focus their heading or first safe control and return focus to their invoker. `AlertDialog` places initial focus on Cancel.
- Consent focuses `Review data collection`; `Back` and source-picker cancellation restore `Start recording` in Ready.
- `Agree and choose source` starts consent persistence and invokes the capability-specific source-selection operation synchronously in the same trusted activation task; it does not await storage first. The active-tab path requests its one-use capability immediately and the display-picker path opens the browser picker immediately. Session creation, recorder attachment, and collection wait for both successful persistence and source confirmation. Persistence failure disposes any provisional stream/capability; picker cancellation may retain successfully persisted consent and returns focus to `Start recording`.
- Evidence selection seeks only while `Follow selection` is on. Virtualized rows retain logical focus and expose position and total count.
- Evidence uses the single-focus `aria-activedescendant` grid model in `UX-310`–`UX-317`; filtering and virtualization never unmount DOM focus.
- Hover, drag, color, a context menu, or a shortcut is never the sole route to information or action.

## Accessibility Floor

- All Tracet-owned surfaces meet WCAG 2.2 AA. Contrast and visual treatment use `DESIGN.md` tokens including `{colors.text-light}`, `{colors.text-dark}`, `{colors.focus-light}`, and `{colors.focus-dark}`.
- Focus is never suppressed and uses the two-pixel `{components.focus-treatment}`. Primary targets are 44 × 44 px where space permits; compact desktop icon controls are at least `{components.control-icon.width}` × `{components.control-icon.height}` with adequate separation.
- State uses text plus icon/pattern as well as semantic color. Forced-colors preserves boundaries, selection, focus, capture state, warnings, and destructive affordances.
- At 200% zoom, content reflows without lost controls. The time-based timeline and essential data tables may scroll in two dimensions only inside their named, keyboard-operable contained regions; the page itself never requires two-dimensional scrolling. Viewer zoom follows `UX-286`–`UX-288` and never replaces an available investigation workspace with the unsupported-width state. The HUD remains movable, hideable/restorable, and does not trap focus or block the host page outside its bounds.
- Reduced motion removes pulsing, bouncing, decorative progress animation, smooth seek, and non-essential transitions. Progress remains available as text and value.
- Tables, grids, and virtualized lists expose names, headers, counts, position, selection, sort, filters, and empty results. Missing captions or transcript tracks are stated rather than silently omitted.
- All user-facing strings are externalizable even though MVP ships English only. Runtime surfaces load no external asset and never expose an external-resource loading state.
- Existing exact announcements `UX-138`–`UX-149` remain binding; new exact strings are `UX-275`–`UX-281`. Announcement and visible-status regions are distinct where interactive content is present.

## Responsive & Platform

| Width/context | Required behavior |
| --- | --- |
| Popup 360 × 520 | Ready essentials fit without scrolling. Consent may scroll its body while heading/actions remain visible. First-run/update regions remain compact and do not remove Ready access. |
| Workspace ≥ 1440 px | Main media/timeline column plus persistent 400 px Inspector. |
| Workspace 1100–1439 px | Inspector narrows; Evidence retains its minimum readable width. |
| Workspace 768–1099 px | Inspector becomes a resizable bottom panel; secondary top actions move to one menu. |
| Viewer < 768 layout CSS px | `Viewer requires a wider window` offers the original-file action when valid and `Open accessible investigation view`, which provides the complete read-only capability set in one column. No zoom detection is used. |
| Viewer at 200% zoom | `Open accessible investigation view` remains available whenever the default responsive layout would otherwise replace investigation. |
| HUD host page | Tested at 1280 × 800 and 200% zoom over light, dark, restrictive-CSP, and hostile-style pages; position remains clamped with a 16 px safe margin. |
| Toolbar action | Manually verified through the versioned release matrix and evidence schema in `UX-320`–`UX-322`; no unbounded applicability waiver is permitted. |

Recorder surfaces support Chrome desktop Manifest V3 only. Viewer is a signed static local bundle and is verified without Chrome APIs in the approved Chromium, Firefox, and WebKit/Safari-class matrix. The numeric minimum Chrome version and exact versioned OS/browser matrix remain release configuration; absent entries are unverified, never inferred.

## Accessible Name, Role, and Locator Registry

The legacy registry in `RECREATION-UX-DESIGN.md` remains binding subject to the explicit semantic and Viewer-scope supersessions above. The additions below are permanent extensions. Tests use role plus exact accessible name; `data-testid` is forbidden unless a row explicitly declares one. A name change and its registry update are one story.

### Popup, Consent, and toolbar additions

| Region/control | Role | Exact accessible name | State exposure |
| --- | --- | --- | --- |
| Privacy summary row | `button` | `Review data collection, policy {version}` | Current policy version in name |
| Popup state heading | `heading` level 1 | `Prepare recording` | `tabindex="-1"`; dismissal focus target |
| Consent root | `region` | `Review data collection` | Labeled by level-1 heading |
| Consent heading | `heading` level 1 | `Review data collection` | Focus target on entry |
| Consent class list | `list` | `Selected data classes` | Selected classes only |
| Consent class | `listitem` | Visible class name | Purpose and default state in text |
| Independently configurable consent class | `switch` | Visible class name | `aria-checked`; disabled reason via `aria-describedby` |
| Consent Back | `button` | `Back` | Returns to Ready/Start |
| Consent confirmation | `button` | `Agree and choose source` | Disabled until disclosure is valid |
| Consent retry | `button` | `Retry consent` | Present only after persistence failure |
| Policy retry | `button` | `Retry data collection policy` | Present only when policy is unavailable |
| Consent status | Non-live `<output>` | `Data collection consent` | Visible current state; `aria-live="off"` |
| Popup announcements | `status` | `Tracet announcements` | `aria-live="polite"`; owns only `UX-275` and `UX-281` |
| Toolbar action | `button` | `Tracet: {Idle|Recording|Paused|Degraded|Recoverable}` | Append `, {mm:ss|hh:mm:ss}` while recording/paused |
| First-run orientation | `region` | `Getting started with Tracet` | Non-modal |
| Dismiss orientation | `button` | `Dismiss orientation` | — |
| Privacy-controls route | `link` | `Review privacy controls` | Opens Settings privacy section |
| Update notice | `region` | `Tracet updated` | Effect, preserved evidence, required action |
| Update details | `button` | `Review update changes` | — |
| Dismiss update | `button` | `Dismiss update notice` | Settings history remains available |

### Settings, retention, diagnostics, and support

| Region/control | Role | Exact accessible name | State exposure |
| --- | --- | --- | --- |
| Settings heading | `heading` level 1 | `Settings` | — |
| Retry settings save | `button` | `Retry settings save` | Settings persistence failure only |
| Storage summary | `region` | `Storage usage` | Current use and per-session budget |
| Current storage | `status` | `Current Tracet storage` | Human-readable used/available value |
| Capture-sessions table viewport | `region` | `Capture sessions table viewport` | Focusable only while horizontal overflow exists |
| Largest sessions | `table` | `Largest sessions` | Title, status, size, actions |
| Largest-sessions table viewport | `region` | `Largest sessions table viewport` | Focusable only while horizontal overflow exists |
| Retention opt-in | `switch` | `Automatically delete old sessions` | `aria-checked` |
| Retention rule | `group` | `Retention rule` | Preview associated with group |
| Retention age | `spinbutton` | `Delete sessions older than (days)` | Minimum and current value |
| Retention count | `spinbutton` | `Keep at least this many sessions` | Minimum and current value |
| Retention preview | `region` | `Retention preview` | Exact rule and affected-session count/list |
| Retention progress | `progressbar` | `Retention cleanup progress` | Stage and value when known |
| Retention retry | `button` | `Retry retention cleanup` | Failure only |
| Diagnostics review | `button` | `Review diagnostics` | — |
| Diagnostics dialog | `dialog` | `Export diagnostics` | Focus heading; return to invoker |
| Diagnostic contents | `list` | `Diagnostic contents` | Exact fields and values |
| Prepare diagnostics | `button` | `Prepare diagnostics` | Starts local preparation |
| Diagnostics progress | `progressbar` | `Diagnostics preparation progress` | Stage and value when known |
| Diagnostics download | `button` | `Download diagnostics` | Ready only |
| Diagnostics retry | `button` | `Retry diagnostics` | Failure only |
| Clear diagnostics | `button` | `Clear diagnostics` | — |
| Clear confirmation | `alertdialog` | `Clear diagnostics` | Initial focus on `Cancel` |
| Retry clearing diagnostics | `button` | `Retry clearing diagnostics` | Clear failure only |
| Version information | `region` | `Version information` | Product/storage/protocol/Archive/policy versions |
| Support information | `region` | `Tracet support` | Configured contact and URL |
| Permission explanations | `region` | `Permission explanations` | What, why, and denial consequence |
| Notice history | `region` | `Product notices` | First-run, privacy, update details |
| Notice-history heading | `heading` level 2 | `Product notices` | `tabindex="-1"`; update-detail fallback focus target |
| Theme control | `combobox` | `Theme` | `System`, `Light`, `Dark` |
| Reduced-motion preference | `switch` | `Reduce motion` | `aria-checked` |
| Settings announcements | `status` | `Settings announcements` | `aria-live="polite"`; owns only `UX-276`–`UX-278`, `UX-324`, and `UX-326` |

### Registered failure roots

| Failure | Role | Exact accessible name | Required relationship and sole next action |
| --- | --- | --- | --- |
| Policy unavailable | `alert` | `Data collection policy unavailable` | Cause text; `Retry data collection policy` |
| Consent persistence | `alert` | `Consent could not be saved` | Cause text; `Retry consent` |
| Re-consent required | `alert` | `Review data collection changes before recording` | Owns assertive announcement `UX-280`; `Review data collection, policy {version}` |
| Invalid retention rule | `alert` | `Retention rule is invalid` | Named by each invalid field through `aria-errormessage`; correct the invalid field |
| Retention cleanup | `alert` | `Retention cleanup failed` | Cause and preserved-session list; `Retry retention cleanup` |
| Retention interrupted | `alert` | `Retention cleanup interrupted. Retry required` | Owns assertive announcement `UX-325`; `Retry retention cleanup` |
| Diagnostics preparation | `alert` | `Diagnostics could not be prepared` | Cause and preservation statement; `Retry diagnostics` |
| Diagnostics clearing | `alert` | `Diagnostics could not be cleared` | Cause and remaining-record statement; `Retry clearing diagnostics` |
| Settings persistence | `alert` | `Settings could not be saved` | Cause and retained input; `Retry settings save` |
| Permission unavailable | `alert` | `{Capability} permission unavailable` | What/why/fallback; the sole corrective action is the registered Permission retry button |
| Permission retry | `button` | `Retry {capability} permission` | `{capability}` is exactly `screen capture`, `audio capture`, or `page evidence capture`; sole corrective action |
| Viewer import rejection | `alert` | The exact OperationalState heading for `UX-342`–`UX-346` | Cause, unchanged-original availability, and the one registered next action |

### Announcement ownership

| Announcement IDs | Sole emitter | Live behavior |
| --- | --- | --- |
| `UX-275`, `UX-281` | `Tracet announcements` | Polite `status` in Popup |
| `UX-276`–`UX-278`, `UX-324`, `UX-326` | `Settings announcements` | Polite `status` in Settings |
| `UX-279` | `Diagnostics could not be prepared` | Assertive `alert`; Settings status does not repeat it |
| `UX-280` | `Review data collection changes before recording` | Assertive `alert`; Popup status does not repeat it |
| `UX-325` | `Retention cleanup interrupted. Retry required` | Assertive `alert`; Settings status does not repeat it |
| `UX-327` | `Diagnostics could not be cleared` | Assertive `alert`; Settings status does not repeat it |

### Superseded native and grid semantics

| Element | Native/ARIA contract | Exact accessible name | State exposure / locator |
| --- | --- | --- | --- |
| Session media | Native `<video>` without `controls` | `Session recording` | `data-testid="review-media"`; no ARIA `video` role; PlaybackControlBar is the sole command surface |
| Playback position | Non-live `<output>` | `Playback position` | `aria-live="off"` |
| Elapsed recording time | Non-live `<output>` | `Elapsed recording time` | `mm:ss` or `hh:mm:ss`; `aria-live="off"` |
| Evidence grid | `grid`, one Tab stop | `Evidence` | `aria-rowcount`, `aria-activedescendant`; row contract `UX-310`–`UX-317` |
| Evidence headers | `columnheader` | `Timestamp`, `Stream`, `Summary`, `Severity`, `Outcome` | Fixed order; each owns its column |
| Evidence row | `row` | `{time} {stream} {summary}` | Stable DOM ID, `aria-rowindex`, `aria-selected`; owns five gridcells |
| Timestamp cell | `gridcell` | `Time {time}` | Column 1 |
| Stream cell | `gridcell` | Visible stream text | Column 2 |
| Summary cell | `gridcell` | Visible summary text | Column 3 |
| Severity cell | `gridcell` | Visible severity text | Column 4 |
| Outcome cell | `gridcell` | Visible outcome text | Column 5 |

### Viewer below-minimum width

| Region/control | Role | Exact accessible name | State exposure |
| --- | --- | --- | --- |
| Unsupported-width root | `region` | `Viewer requires a wider window` | Cause and minimum width |
| Accessible investigation action | `button` | `Open accessible investigation view` | Opens complete read-only single-column investigation |
| Original Report action | `button` | `Download original Report` | Rendered only when an unchanged valid original is available |
| Original unavailable reason | Static text in unsupported-width region | `Original Report is unavailable: {cause}` | Persistent and keyboard-readable; no disabled action |

### Viewer import rejection states

| Rejection | Role | Exact heading/name | One next action |
| --- | --- | --- | --- |
| Unsupported schema | `alert` | `Report version is not supported` | `Choose another report` |
| Corrupt/invalid structure | `alert` | `Report is corrupt` | `Choose another report` |
| Unsafe entry | `alert` | `Report contains an unsafe entry` | `Choose another report` |
| Checksum mismatch | `alert` | `Report checksum failed` | `Choose another report` |
| Size/limit failure | `alert` | `Report exceeds the supported size limit` | `Choose another report` |

## State, Viewport, Theme, and Test Matrix

Every rendered-state row is a required cross-product. A missing cell is unverified. “Universal axes” means light, dark, forced-colors, reduced-motion, keyboard-only, 200% zoom, and the applicable supported screen-reader protocol; automated axe runs accompany every applicable rendered state. Transition rows use event, focus, announcement, and no-side-effect assertions rather than visual axe/theme cells. Runtime behavior uses only the current layout viewport under `UX-286`; no test depends on detecting zoom.

| Surface/feature | Required states | Viewports/context | Required axes |
| --- | --- | --- | --- |
| Popup | checking, ready, permission required, unsupported/restricted page, recording elsewhere, recovery available | 360 × 520 | Universal axes |
| Consent rendered states | first use, policy changed, selected high-risk class, policy unavailable, persistence failed | 360 × 520 | Universal axes |
| Consent transitions | Back/decline, consent saved, source-picker cancellation after consent | 360 × 520 | Event key, focus destination, announcement, no session/evidence side effects |
| Toolbar action/badge | idle, recording, paused, degraded, recoverable | Versioned matrix/evidence schema in `UX-320`–`UX-322` | Every recorded state/OS/Chrome/AT slot; missing slots Unverified |
| HUD | recording, paused, marker added, degraded, stopping, failed | 1280 × 800 host; 200% zoom; every Host-Context Matrix fixture | Light host, dark host, forced-colors plus remaining universal axes |
| Session Library | empty, loading, populated, storage pressure, corrupt/unreadable, resumable deletion | 1440, 1280, 768 | Universal axes |
| Review | processing, ready, partial, missing video, redaction mode, exporting, export failed | 1440, 1280, 1100, 768 | Universal axes |
| Settings | loading, ready, save failed, permission denied/revoked, disclosure/history available | 1440, 1280, 768 | Universal axes |
| Retention | off/default, enabled, invalid rule, preview, cleanup in progress, transactional complete, resumable tombstone, cleanup failed, storage pressure | 1440, 1280, 768 | Universal axes |
| Diagnostics | empty/minimal, review ready, preparing, download ready, failed, clear confirmation, clearing, cleared, clear failed/resumable | 1440, 1280, 768 | Universal axes |
| First-run orientation | visible, dismissed, reopened from Settings | 360 × 520 and Settings at 768 | Universal axes |
| Update notice | no user impact, compatibility impact, permission impact, privacy-practice impact, active-session evidence ready, active-session evidence partial | 360 × 520 and Settings at 768 | Universal axes |
| Viewer import/workspace | import idle, validating, unsupported schema, corrupt/invalid structure, unsafe entry, checksum failure, size/limit failure, ready, legacy/unavailable capability, empty filter results | 1440, 1280, 1100, 768 | Universal axes; Chromium/Firefox/WebKit matrix |
| Viewer accessible single-column investigation | ready, filtering, selection, Inspector, protected copy | 767 and 375 at 100% and 200%; open already zoomed and zoom after open | Universal axes; Chromium/Firefox/WebKit matrix; complete Viewer capability set remains available |
| Viewer below 768 explanation | explanation, original Report available, original Report unavailable after invalid/failed import, accessible-investigation action | 767 and 375 | Universal axes; Chromium/Firefox/WebKit matrix |
| Review/Viewer capabilities | Every row in the Capability and Locator Matrix | 1440, 1280, 1100, 768 | Keyboard, screen reader, locator, capability-contract tests |

Release evidence also covers permission denial/revocation, restricted pages, offline/network-denied operation, storage pressure, update/migration, hostile Archive inputs, and the supported recorder OS/Viewer browser matrices. Tests use registry names, never CSS structure selectors or arbitrary waits.

## Key Flows

| Source journey / requirement | Owning flow |
| --- | --- |
| `UJ-1`, `FR-1`–`FR-24`, `RA-1` capture/export segment | Flow 1 — Maya captures an intermittent checkout failure |
| `UJ-2`, `FR-25`–`FR-27`, `RA-1` Viewer segment | Flow 2 — Dev investigates without installing Tracet |
| `UJ-3`, `FR-29` lifecycle continuity | Flow 3 — Maya recovers an interrupted session |
| `FR-31`, `RA-2` consent/re-consent segment | Flow 4 — Maya consents, declines, and later re-consents |
| `FR-19`, `FR-32` retention/storage | Flow 5 — Maya previews retention before opting in |
| `FR-33` diagnostics/support | Flow 6 — Maya reviews diagnostics before local support handoff |
| `FR-34`, `FR-29` update communication | Flow 7 — Maya understands an update without losing access |
| `FR-28`, `RA-2` deletion segment | Flow 8 — Maya manages local sessions without hidden loss |
| `FR-30`, `RA-2` permission segment | Flow 9 — Maya handles a denied optional permission |

### Flow 1 — Maya captures an intermittent checkout failure (`UJ-1`, `RA-1`)

1. Maya opens Ready on the checkout tab and reviews target, selected streams, policy version, and blockers.
2. She selects `Start recording`; if consent is current, the source picker opens, otherwise Consent opens first.
3. She records, adds a Marker, and sees console degradation without losing healthy streams.
4. Stop finalizes and opens Review at the Marker with the committed gap drawn.
5. Maya redacts a token-like value and reviews the same protected projection that Export will use.
6. **Climax:** the export summary names included streams, one gap, one redaction, and plaintext destination risk before she downloads.

Failure path: source-picker cancellation returns to Ready with no session; finalization failure preserves evidence and offers the registered Retry path.

### Flow 2 — Dev investigates without installing Tracet (`UJ-2`)

1. Dev opens the verified local Viewer and chooses a `.traceit` file.
2. Validation completes before any Archive content renders and opens at Maya's primary Marker.
3. Dev filters failed requests, keeps playback position, selects one result, and inspects adjacent console evidence.
4. He copies `Copy sanitized summary`; no redaction, Export, Settings, or Chrome command is present.
5. **Climax:** Dev understands the failure without installing Tracet or mutating Maya's Report.

Failure path: incompatible/corrupt input states the specific cause and one next action; below 768 px the unchanged valid original remains downloadable.

### Flow 3 — Maya recovers an interrupted session (`UJ-3`)

1. Maya closes Popup and the service worker suspends while durable capture continues.
2. A reload creates a committed action-capture gap; HUD announces degradation once.
3. Reopened Popup reconstructs the active session from repository projections.
4. Maya stops; finalization derives actual stream outcomes rather than assuming success or failure.
5. **Climax:** Review preserves playable evidence, labels `partial`, and draws the exact missing interval.

Failure path: if no committed gap exists after an update/reload, state is `ready`; a recoverable finalization failure exposes preserved evidence and next action.

### Flow 4 — Maya consents, declines, and later re-consents (`FR-31`, `RA-2`)

1. On first Start, Maya enters `Review data collection` with focus on its heading.
2. She reads each selected class, purpose, default, local-storage statement, sensitive-data risk, and explicit-export statement.
3. She selects `Back`; Ready regains focus and no session/evidence exists.
4. She returns, chooses `Agree and choose source`, and completes source selection.
5. A later privacy-practice version change invalidates only affected classes and announces re-consent required.
6. **Climax:** Maya sees precisely what changed and records only after fresh affected-class consent is persisted.

Failure path: policy or persistence failure blocks capture, preserves Library/Settings access, states cause, and offers `Retry consent` where applicable.

### Flow 5 — Maya previews retention before opting in (`FR-32`)

1. Storage pressure routes Maya from Library to Settings `Storage usage`.
2. She sees current use, budget, largest sessions, and `Automatically delete old sessions` off.
3. She enters age/count values; `Retention preview` lists the exact rule and candidates while excluding active, processing, and recoverable sessions.
4. She enables cleanup and follows persistent progress.
5. **Climax:** only completed deletions disappear; every remaining or resumable item stays visible and truthful.

Failure path: an invalid rule preserves input and blocks enabling; cleanup failure preserves sessions and offers `Retry retention cleanup`.

### Flow 6 — Maya reviews diagnostics before local support handoff (`FR-33`)

1. From HUD `Report a capture problem`, Maya reaches Settings and selects `Review diagnostics`.
2. `Export diagnostics` lists every bounded operational field and states the exclusions, seven-day expiry, and 10 MiB cap.
3. She prepares the bundle; no network request occurs.
4. **Climax:** `Download diagnostics` becomes available only after the exact local bundle is ready, distinct from `.traceit`.

Failure path: preparation states cause/preserved diagnostic data and offers `Retry diagnostics`; Clear requires a safe confirmation.

### Flow 7 — Maya understands an update without losing access (`FR-34`)

1. After an applicable update, `Tracet updated` appears once without moving focus or blocking Ready.
2. It names the compatibility, permission, privacy, or evidence impact, what was preserved, and required action.
3. Maya opens `Review update changes`; details remain later in `Product notices`.
4. If an active session ended, the product derives `ready` or `partial` from committed producer/gap state.
5. **Climax:** Maya knows exactly where preserved evidence is and whether she must re-consent before affected capture resumes.

Failure path: a migration/recovery failure remains actionable and does not hide or overwrite prior evidence.

### Flow 8 — Maya manages local sessions without hidden loss (`FR-28`, `RA-2`)

1. Maya opens `Session library`, searches for the checkout session, and filters to partial sessions.
2. She renames the session, opens it in Review, then returns to the same filtered Library state.
3. She opens `Session actions for {title}` and chooses `Delete session`.
4. `Delete session` names the affected session and places initial focus on `Cancel`.
5. Maya confirms deletion and follows the persistent deletion state until the transaction completes.
6. **Climax:** the row disappears only after durable completion, and storage usage updates without hiding any other corrupt, recoverable, or pending session.

Failure path: a resumable tombstone keeps the row visible, states preserved data, and exposes the one registered Retry path.

### Flow 9 — Maya handles a denied optional permission (`FR-30`, `RA-2`)

1. Maya enables an optional capture class from Ready.
2. The point-of-use explanation states what permission is requested, why, and what remains usable if denied.
3. She denies the browser prompt.
4. `{Capability} permission unavailable` appears without changing unrelated selected streams or moving focus.
5. Maya follows the registered corrective action or returns to Ready with the affected class unavailable.
6. **Climax:** she can still record the supported streams and can reopen `Permission explanations` later from Settings.

Failure path: revocation during a later session creates a durable affected-stream gap and degradation notice while healthy streams continue.

## Handoff and Verification Contract

- `DESIGN.md` and this file win over visual references. The prior [color/type directions](.working/color-type-directions-1.html) are exploratory and are not promoted; the approved legacy token direction governs this draft.
- Internal source evidence is retained in the [approved PRD extraction](.working/extract-prd-approved.md), [legacy UX extraction](.working/extract-legacy-ux.md), and [architecture/plan extraction](.working/extract-architecture-plan.md). These are reconciliation evidence, not visual references.
- `imports/` is empty; no mockup or wireframe is promoted. Popup, Consent, toolbar, HUD, Library, Review, Settings, first-run/update, Viewer import/workspace, and unsupported-width Viewer are intentionally **spine-only** in this draft.
- Existing `UX-01`–`UX-174` and new `UX-175`–`UX-380` form one permanent identifier universe. No identifier is reused or silently widened.
- Verification ownership is canonical in the permanent atomic criteria and the State, Viewport, Theme, and Test Matrix. Every `[UI]` acceptance criterion uses the superseded legacy registry plus the extensions above; absent evidence is Unverified.
- Final public privacy/support/Viewer URLs, exact platform/version matrix, accessibility severity/manual protocol, final Data Inventory/taxonomies, and reference performance profiles remain release configuration/evidence inputs. Their absence does not authorize placeholder claims in product copy.
