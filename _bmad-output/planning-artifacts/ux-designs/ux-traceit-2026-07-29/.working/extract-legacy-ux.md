# Legacy UX contract extraction

Sources read:

- `../../../RECREATION-UX-DESIGN.md` (final, updated 2026-07-28)
- `../../../prds/prd-traceit-2026-07-28/reconcile-recreation-ux-design.md`

Purpose: preserve the current source-owned visual, behavioral, accessibility, locator, announcement, state, viewport, and verification contract before distillation into the peer UX spines. This extraction does not assign new identifiers or invent accessible names for the approved PRD additions.

## 1. Ownership and permanence

`RECREATION-UX-DESIGN.md` owns:

- interaction, visual, state, and accessibility criteria (`UX-*`);
- the accessible name, role, and locator registry (§20);
- assistive-technology announcement strings (§22).

It does not own functional requirements/acceptance criteria (`FR-*`, `AC-*`), structural/quality criteria (`ARCH-*`), or sequencing/stories/traceability.

Binding rules:

1. Every testable UX rule has one atomic `UX-n` identifier and one pass/fail outcome.
2. Identifiers are permanent. A withdrawn rule is marked `withdrawn`; its number is never reused.
3. Every rule must have an automated test or be explicitly reported unverified.
4. §20 is binding on tests. Tests locate controls by its role and accessible name. Code and §20 change in the same story when a name changes.
5. Narrative without an identifier is rationale, not an independently traceable criterion.
6. The source remains authoritative over mocks, screenshots, or implementation until explicitly amended.

The current ledger has stable identifiers `UX-01` through `UX-174`; numbering is intentionally non-sectional near the end: `UX-150`–`UX-154` are verification obligations displayed after `UX-174`. Do not renumber them. The next additions must use previously unused permanent IDs.

## 2. Stable atomic criterion groups

Every existing owner group is listed here. The detailed registries and matrices later in this extraction preserve exact names and strings.

| IDs | Owner group | Stable contract |
| --- | --- | --- |
| `UX-01`–`UX-05` | UI system | Source-owned shadcn/Radix primitives; fixed primitive inventory; Lucide only; no second system; native controls when superior for media/file/accessibility. |
| `UX-06`–`UX-07` | Journey/surface ownership | Popup owns Prepare; HUD owns Capture; full-tab workspace owns post-Stop. Imported Report enters Investigate directly. |
| `UX-08`–`UX-09` | Brand/style | No gradients, glow, decorative blobs, hero typography, or illustrations. Capture state precedes branding. |
| `UX-10`–`UX-12` | Color semantics | Non-color state cue; WCAG 2.2 AA in light/dark; semantic tokens only for declared purposes. |
| `UX-13`–`UX-16` | Typography | UI/data family split; fixed scale only; zero letter spacing; uppercase only for short protocol tokens. |
| `UX-17`–`UX-20` | Popup layout | Fixed 360 px; one bottom primary action; divider/unframed shell; compact consequence-bearing switch rows. |
| `UX-21`–`UX-26` | HUD layout | Stable 48 px height; 220–360 px width; fixed timer/Stop; bottom-center/16 px safe margin; remembered/clamped position; keyboard Move; secondary detail in health popover; no disabled controls. |
| `UX-27`–`UX-29` | Review/Viewer layout | Media/timeline main column plus 400 px Inspector; stable timeline geometry; bands/dividers/single detail panel, no decorative containers. |
| `UX-30`–`UX-32` | Elevation | Borders before shadows; exactly one restrained HUD shadow; popover/dialog one level above anchor. |
| `UX-33`–`UX-36` | Shape | 6–8 px radii; pills only for compact states/filters; recording indicator only circle; no oversized circular Record. |
| `UX-37`–`UX-40` | Popup IA | Fixed Ready order; issue list conditional; exact active-session summary inventory; Library remains secondary. |
| `UX-41`–`UX-43` | HUD IA | Exact allowed command inventory; no Start/Export; More owns hide, keyboard controls, and capture-problem route. |
| `UX-44`–`UX-47` | Library IA | Search/status filter, row fields/actions, storage summary, retention Settings route. |
| `UX-48`–`UX-55` | Review/Viewer IA | Top bar, explicit media state, complete persistent playback controls, shared timeline/evidence/Inspector, privacy summary. |
| `UX-56` | Settings IA | Capture defaults; privacy exclusions/body policy; duration/storage limits; retention; theme/accessibility; diagnostics/version. |
| `UX-57`–`UX-58` | Voice/error integrity | Error = outcome/cause/preserved data/next action; never claim success over unresolved warning/gap. |
| `UX-59`–`UX-63` | Component/reuse | Same action stays identical; fixed composite ownership; `OperationalState` sole exceptional-state implementation; no default Card; exceptional states do not create shells. |
| `UX-64`–`UX-69` | Popup states | Checking, Ready, Permission required, Unsupported page, Recording elsewhere, Recovery available. |
| `UX-70`–`UX-75` | HUD states | Recording, Paused, Marker added, Degraded, Stopping, Failed. |
| `UX-76`–`UX-84` | Review/Viewer states | Processing, Ready, Partial, Missing video, Redaction mode, Exporting, Export failed, Incompatible, Corrupt. |
| `UX-85`–`UX-88` | Library states | Empty, Loading, Storage pressure, Corrupt session. |
| `UX-89`–`UX-95` | Keyboard | Playback/seek/marker/search/Esc shortcuts; duplicate reachable controls; user-configurable, non-reserved extension shortcut. |
| `UX-96`–`UX-98` | Pointer | Conditional seek on row selection; timeline-local horizontal scroll; HUD drag only from handle. |
| `UX-99`–`UX-102` | Focus | Dialog entry/return; live updates do not move focus; virtual focus/position/count. |
| `UX-103`–`UX-113` | Accessibility floor | WCAG 2.2 AA, target sizes, visible focus, exact announcements, deduplicated live regions, reduced motion, captions absence disclosure, semantic tables/lists, accessible HUD, forced colors. |
| `UX-114`–`UX-118` | Responsive/platform | Four Review/Viewer width bands including unsupported-below-768 download path; stable long-title behavior. |
| `UX-119`–`UX-121` | Ready screen | 360 × 520 no-scroll essentials; Start alone dominant; advanced configuration routes to Settings. |
| `UX-122`–`UX-124` | Recording HUD screen | Fixed timer/Stop; only Pause/Resume swaps; health popover anchored to its trigger. |
| `UX-125`–`UX-128` | Review screen | First-view relationship; directly visible Play/Pause and Seek; reasoned disabled Export during finalization; two privacy-warning entry points. |
| `UX-129`–`UX-131` | Viewer import | Utilitarian file intake; adjacent format/local/limit note; immediate workspace transition. |
| `UX-132`–`UX-135` | Accessible-name/locator governance | Exact role/name; same-story updates; test IDs only when declared; no icon-only naming. |
| `UX-136`–`UX-137` | Matrix behavior | All listed states/viewports without layout shift; 375 px Viewer explanation plus download path. |
| `UX-138`–`UX-149` | Announcements | Exact trigger/string/politeness registry. |
| `UX-150`–`UX-154` | Verification obligations | All `[UI]` ACs use §20; automated accessibility per §21 cell; keyboard traversal; auditable manual visual checks; applicable `OperationalState` variants required. |
| `UX-155`–`UX-159` | Extension assets/typography | All local assets; bundled licensed fonts; fallback geometry; icon sizes; one product/store visual language. |
| `UX-160`–`UX-162` | Toolbar action/badge | Text+color state distinctions; tooltip state/time; badge only summarizes popup/HUD state. |
| `UX-163`–`UX-166` | Hostile-page HUD | CSS/CSP/font/layout isolation; movable/hideable when host controls conflict. |
| `UX-167`–`UX-170` | Permissions/restricted/offline | Request explains what/why/consequence; optional permission at point of use; restricted-page Library access; no runtime network dependency. |
| `UX-171`–`UX-174` | Install/update | Non-blocking first-run orientation; OS theme plus override; once-only preservation disclosure after disruptive update/migration; incompatible version shown with action. |

## 3. Visual identity contract

### Product character and anti-patterns

Tracet is a professional diagnostic instrument: restrained, exact, trustworthy under pressure; calm rather than playful; technical but not cryptic; dense where comparison matters and spacious around decisions; honest about missing data; protective without alarmism. Evidence precedes decoration.

Forbidden: gradients, glow, decorative blobs/cards, hero typography, illustrations, bouncing success icons, oversized circles, a different visual language for each surface, red as ordinary emphasis, and hover/drag/color/shortcuts as the only path.

### Tokens

| Token | Light | Dark | Purpose |
| --- | --- | --- | --- |
| `canvas` | `#F7F8FA` | `#15171A` | Base canvas. |
| `surface` | `#FFFFFF` | `#1E2125` | Surface. |
| `surface_subtle` | `#F0F2F5` | `#282C31` | Subtle surface. |
| `text` | `#17191D` | `#F3F4F6` | Primary text. |
| `text_muted` | `#626872` | `#AEB4BD` | Supporting text. |
| `border` | `#D9DDE3` | `#3A3F46` | Dividers/borders. |
| `focus` | `#0969DA` | `#58A6FF` | Links, selected timeline items, keyboard focus; never recording. |
| `recording` | `#C62828` | `#FF6B6B` | Active recording/Stop; never decoration/brand. |
| `warning` | `#9A6700` | `#F2CC60` | Degradation, storage pressure, privacy warning. |
| `success` | `#1A7F37` | `#56D364` | Persistence/export/healthy stream; never primary button. |
| `danger` | `#B42318` | `#FF7B72` | Destructive actions/failures; not ordinary Stop. |

- UI type: `Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif`.
- Data type: `JetBrains Mono, SFMono-Regular, Consolas, monospace`.
- Type sizes: `12, 14, 16, 20, 24, 32` px; `letter-spacing: 0`.
- Radii: control `6`, panel/dialog `8`, pill `999` px.
- Spacing unit `4` px; scale `4, 8, 12, 16, 24, 32, 48` px.
- Component sizes: control `36`, primary control `40`, icon control `36`, toolbar `56`, table row `44`, HUD `48` px; popup `360`, sidebar `240`/collapsed `56`, Inspector `400` px.
- Popup title 16 px semibold; compact headings 14 px semibold; workspace H1 24 px semibold; body 14 px; supporting text 12 px at AA contrast.

### Approved component contract

Approved inventory: Button, Input, Textarea, Label, Checkbox, Switch, RadioGroup, Select, Slider, Tabs, DropdownMenu, Dialog, AlertDialog, Sheet, Popover, Command, Table, Badge, Alert, Progress, Skeleton, ScrollArea, Separator, Tooltip, Collapsible, ContextMenu, Toast.

Required composites: `WorkspaceShell`, `SessionTable`, `RecorderControlBar`, `ReviewWorkspace`, `TimelineEvent`, `ExportReview`, `OperationalState`.

Behavioral patterns:

| Pattern | Contract |
| --- | --- |
| State indicator | Icon + text + semantic color; announces meaningful change once. |
| Capture option row | Label, one-line consequence, switch; dependent option remains visible with disabled reason. |
| Capture Health popover | Per-stream status, last event time, failure explanation; never only green/red dot. |
| Playback control bar | Persistent Play/Pause, seek, time, previous/next, speed, volume, full screen. |
| Timeline lane | Fixed scale, keyboard seek, zoom, clustering, selected-time cursor; filtering preserves geometry. |
| Evidence row | Timestamp, type icon, concise summary, severity/outcome; selection updates Inspector and conditionally seeks. |
| Inspector | Structured fields before raw payload; Copy uses current redacted projection. |
| Privacy warning | Names stream and field class; offers Review, Redact, Exclude, or Accept Risk with reason. |
| Destructive dialog | Names session/data; initial primary focus remains on cancel. |
| Toast | Short non-blocking acknowledgement only; actionable failures stay inline. |

## 4. Surfaces and information architecture

Core sequence: `Prepare -> Capture -> Finalize -> Review -> Protect -> Export -> Investigate`.

| Surface | Role and required contents |
| --- | --- |
| Popup | Chrome desktop extension popup. Ready order: product/state header; target source summary; session title; capture options; readiness issues only when present; one full-width primary Start; secondary Library link. Active session: title, active elapsed time, health summary, Focus HUD, Stop, secondary Library. |
| HUD | In-page Capture owner. Only move handle, state icon/time, Pause or Resume, Add Marker, Stop, Capture Health, More. More owns hide HUD, keyboard controls, capture-problem route. Never Start or Export. |
| Session Library | Full-tab workspace with search/status filter; title/source/date/duration/size/health/export columns; open/rename/export-or-re-export/delete row actions; storage summary and retention Settings route. |
| Review | Full-tab workspace after Stop. Top bar: title, capture health, privacy state, save status, Export. Media/timeline main area and Inspector. Persistent complete playback bar, filterable synchronized virtualized evidence, privacy review, export. |
| Viewer import | Desktop-first local/browser-neutral file intake; directly transitions to the shared investigation workspace after successful validation. |
| Viewer workspace | Shared Review investigation model with no Chrome API and no runtime egress. Below 768 px uses explanation and original-file download rather than compression. |
| Settings | Capture defaults; privacy exclusions/body policy; duration/storage limits; retention; theme/accessibility preferences; diagnostics/version information. Existing source provides no detailed subsection, registry, or coverage cells. |
| Toolbar action/badge | Existing source has behavior in `UX-160`–`UX-162`, but no §20 locator registry or §21 coverage row. |
| First-run/update communication | Existing source has high-level `UX-171`, `UX-173`, `UX-174`, but no §20 registry or §21 coverage row. |

## 5. State treatments

### Popup

| ID | State | Required treatment |
| --- | --- | --- |
| `UX-64` | Checking | Skeleton matching final rows; Start disabled. |
| `UX-65` | Ready | Target, options, title, Start. |
| `UX-66` | Permission required | Inline blocker with one Grant/Choose action. |
| `UX-67` | Unsupported page | Explains why and still allows Session Library access. |
| `UX-68` | Recording elsewhere | Active session summary, Focus HUD, Stop. |
| `UX-69` | Recovery available | Interrupted session summary with Recover, Review Partial, Delete. |

### HUD

| ID | State | Required treatment |
| --- | --- | --- |
| `UX-70` | Recording | Recording state icon, live timer, Pause, Marker, Stop. |
| `UX-71` | Paused | Paused state icon, frozen active timer, Resume, Stop. |
| `UX-72` | Marker added | Acknowledgement that changes neither HUD width nor control positions, plus marker count. |
| `UX-73` | Degraded | Warning state plus health detail while healthy capture continues. |
| `UX-74` | Stopping | Controls disabled, progress text, timer frozen. |
| `UX-75` | Failed | Preserved-data summary and Open Recovery action. |

### Review/Viewer

| ID | State | Required treatment |
| --- | --- | --- |
| `UX-76` | Processing | Step label: validating, indexing, or finalizing media. |
| `UX-77` | Ready | Media, timeline, list, and inspector available. |
| `UX-78` | Partial | Persistent capture-health banner and gaps drawn on the timeline. |
| `UX-79` | Missing video | Technical timeline remains usable; no empty media frame pretending to load. |
| `UX-80` | Redaction mode | Changes previewed against the export projection with undo supported. |
| `UX-81` | Exporting | Progress by stage; cancel available where safe. |
| `UX-82` | Export failed | Cause, preserved session, Retry. |
| `UX-83` | Incompatible | Detected version, current support range, non-destructive exit. |
| `UX-84` | Corrupt | Failed validation and the entries that remain recoverable. |

### Session Library

| ID | State | Required treatment |
| --- | --- | --- |
| `UX-85` | Empty | `No sessions yet` plus Start Recording. |
| `UX-86` | Loading | Stable row skeletons matching final row height. |
| `UX-87` | Storage pressure | Persistent warning listing the largest sessions with a route to Settings. |
| `UX-88` | Corrupt session | Row remains visible with Recover and Delete; it is never silently hidden. |

## 6. Binding role, accessible-name, and locator registry

Names and capitalization below are literal. Placeholder syntax is preserved.

### Popup

| Region/control | Role | Accessible name | State exposure |
| --- | --- | --- | --- |
| Popup root | `region` | `Tracet` | — |
| Ready section | `region` | `Prepare recording` | — |
| Target summary | `group` | `Capture target` | — |
| Session title field | `textbox` | `Session title` | — |
| Video option | `switch` | `Record video` | `aria-checked` |
| Audio option | `switch` | `Record audio` | `aria-checked` |
| Console option | `switch` | `Capture console` | `aria-checked` |
| Network metadata option | `switch` | `Capture network metadata` | `aria-checked` |
| Network bodies option | `switch` | `Capture network bodies` | `aria-checked`, `aria-describedby` reason when disabled |
| User actions option | `switch` | `Capture user actions` | `aria-checked` |
| Readiness issue list | `list` | `Readiness issues` | — |
| Readiness corrective action | `button` | Issue-specific, e.g. `Grant screen capture permission` | — |
| Start | `button` | `Start recording` | `disabled` with `aria-describedby` reason |
| Open library | `link` | `Open session library` | — |
| Active session section | `region` | `Active session` | — |
| Focus HUD | `button` | `Focus recording controls` | — |
| Stop from popup | `button` | `Stop recording` | — |
| Recovery section | `region` | `Interrupted session` | — |
| Recover | `button` | `Recover session` | — |
| Review partial | `button` | `Review partial session` | — |
| Delete interrupted | `button` | `Delete session` | — |

### HUD

| Region/control | Role | Accessible name | State exposure |
| --- | --- | --- | --- |
| HUD root (shadow host) | `complementary` | `Tracet recording controls` | `data-testid="tracet-hud-host"` |
| Elapsed time | `timer` | `Elapsed recording time` | text in `mm:ss` or `hh:mm:ss` |
| Recording state indicator | `status` | `Capture state` | text label, never color alone |
| Pause | `button` | `Pause recording` | rendered only in recording state |
| Resume | `button` | `Resume recording` | rendered only in paused state |
| Add marker | `button` | `Add marker` | — |
| Stop | `button` | `Stop recording` | — |
| Capture health trigger | `button` | `Capture health` | `aria-expanded` |
| Capture health popover | `dialog` | `Capture health` | per-stream rows with status text |
| More menu trigger | `button` | `More options` | `aria-expanded` |
| Move HUD | `button` | `Move recording controls` | arrow keys reposition |
| Hide HUD | `menuitem` | `Hide recording controls` | — |
| Keyboard help | `menuitem` | `Keyboard shortcuts` | — |
| Report capture problem | `menuitem` | `Report a capture problem` | — |
| Announcement region | `status` | — | `aria-live="polite"`, strings from §22 |

### Session Library

| Region/control | Role | Accessible name | State exposure |
| --- | --- | --- | --- |
| Page heading | `heading` level 1 | `Session library` | — |
| Search | `searchbox` | `Search sessions` | — |
| Status filter | `combobox` | `Filter by status` | — |
| Session table | `table` | `Capture sessions` | headers `Title`, `Source`, `Date`, `Duration`, `Size`, `Capture health`, `Export status`, `Actions` |
| Row actions trigger | `button` | `Session actions for {title}` | `aria-expanded` |
| Open action | `menuitem` | `Open session` | — |
| Rename action | `menuitem` | `Rename session` | — |
| Export action | `menuitem` | `Export report` | — |
| Delete action | `menuitem` | `Delete session` | — |
| Delete confirmation | `alertdialog` | `Delete session` | initial focus on `Cancel` |
| Storage summary | `region` | `Storage usage` | — |
| Empty state | `heading` level 2 | `No sessions yet` | with `button` `Start recording` |

### Review and Viewer workspace

| Region/control | Role | Accessible name | State exposure |
| --- | --- | --- | --- |
| Workspace heading | `heading` level 1 | Session title | — |
| Top toolbar | `toolbar` | `Review actions` | — |
| Capture health summary | `button` | `Capture health` | `aria-expanded` |
| Privacy summary | `button` | `Privacy summary` | includes unresolved warning count in text |
| Export | `button` | `Export report` | `disabled` with `aria-describedby` reason |
| Media element | `video` | `Session recording` | `data-testid="review-media"` |
| Missing media state | `status` | `No video was captured` | — |
| Playback controls | `group` | `Playback controls` | — |
| Play/Pause | `button` | `Play` / `Pause` | name reflects action performed |
| Seek | `slider` | `Seek` | `aria-valuetext` as `mm:ss of mm:ss` |
| Elapsed and total time | `status` | `Playback position` | — |
| Previous event | `button` | `Previous event` | — |
| Next event | `button` | `Next event` | — |
| Playback speed | `combobox` | `Playback speed` | — |
| Volume | `slider` | `Volume` | — |
| Full screen | `button` | `Full screen` | — |
| Timeline | `region` | `Session timeline` | `data-testid="review-timeline"` |
| Timeline lane | `group` | `{stream} lane`, e.g. `Console lane` | — |
| Evidence search | `searchbox` | `Search evidence` | — |
| Stream filter | `combobox` | `Filter by stream` | — |
| Severity filter | `combobox` | `Filter by severity` | — |
| Outcome filter | `combobox` | `Filter by network outcome` | — |
| Follow selection | `switch` | `Follow selection` | `aria-checked` |
| Evidence list | `grid` | `Evidence` | exposes row count and position |
| Evidence row | `row` | `{time} {stream} {summary}` | `aria-selected`, `data-testid="evidence-row"` |
| Empty results | `status` | `No evidence matched your filters` | with `button` `Clear filters` |
| Inspector | `region` | `Event details` | — |
| Copy summary | `button` | `Copy sanitized summary` | — |
| Redact value | `button` | `Redact value` | — |
| Exclude event | `button` | `Exclude event from report` | — |
| Exclude stream | `button` | `Exclude stream from report` | — |
| Undo change | `button` | `Undo last redaction` | — |
| Reset changes | `button` | `Reset all redactions` | — |
| Reveal original | `button` | `Reveal original value` | requires deliberate activation |
| Export dialog | `dialog` | `Export report` | — |
| Export confirmation | `checkbox` | `I have reviewed the privacy summary` | required before confirm |
| Confirm export | `button` | `Confirm and export` | `disabled` until confirmation checked |
| Cancel export | `button` | `Cancel export` | — |
| Export progress | `progressbar` | `Export progress` | stage text adjacent |

### Viewer import

| Region/control | Role | Accessible name | State exposure |
| --- | --- | --- | --- |
| Page heading | `heading` level 1 | `Open a Tracet report` | — |
| Drop area | `region` | `Drop a Tracet report here` | `data-testid="viewer-dropzone"` |
| File picker | `button` | `Choose report file` | — |
| Format and limits note | `note` or static text | includes supported extension, size limit, and local-processing statement | — |
| Validation progress | `status` | `Validating report` | stage text updates |
| Rejection message | `alert` | Specific cause text | includes a next action control |

No existing registry entries cover Settings, toolbar action/badge, first-run/update communication, consent/re-consent, retention preview, or diagnostics preview/export.

## 7. Interaction contract

### Keyboard

- `UX-89`: `Space` toggles playback in Review unless focus is inside a text input.
- `UX-90`: `Left`/`Right` seek by the configured step; `Shift` uses the larger step.
- `UX-91`: `M` adds a Marker during recording and at current playback time in Review.
- `UX-92`: `/` focuses `Search evidence`.
- `UX-93`: `Esc` closes the topmost popover/dialog or exits redaction mode.
- `UX-94`: every shortcut appears in `Keyboard shortcuts` and duplicates a reachable control.
- `UX-95`: extension action shortcut is configurable and never overrides browser-reserved binding.

### Pointer and focus

- `UX-96`: Evidence selection seeks only when `Follow selection` is enabled.
- `UX-97`: wheel/trackpad scrolls timeline horizontally only while pointer is over timeline.
- `UX-98`: HUD drag begins only on explicit handle, never a control.
- `UX-99`: dialog entry focus goes to heading or first safe control.
- `UX-100`: closing dialog/popover returns focus to invoker.
- `UX-101`: live updates do not move focus.
- `UX-102`: virtualized rows preserve logical focus and expose position/total.

## 8. Accessibility floor

- All Tracet-owned surfaces meet WCAG 2.2 AA (`UX-103`).
- Primary pointer targets are 44 × 44 px where space permits; compact desktop icon controls are at least 36 × 36 px with adequate separation (`UX-104`).
- Focus uses `{colors.*.focus}`, at least two pixels, never suppressed (`UX-105`).
- Required state transitions use the exact §22 announcements (`UX-106`); live messages are concise and deduplicated (`UX-107`).
- Reduced motion disables pulsing, bouncing, decorative progress animation, and smooth-seek transitions (`UX-108`).
- Missing captions/transcript tracks are explicitly disclosed (`UX-109`).
- Tables/lists expose headers, counts, selection, sort, and filter results (`UX-110`).
- HUD remains usable at 200% zoom, movable without drag, hideable/restorable without lost actions (`UX-111`), never traps focus or blocks the host page outside itself (`UX-112`).
- Forced-colors remains usable and state is never color-only (`UX-113`).
- Toolbar and Settings were added to PRD `NFR-14`/`SM-5` scope, but the old stable evidence covers only the old matrix; previous coverage must be invalidated/re-run or the expanded scope must receive new IDs.

## 9. Responsive and theme contract

| ID | Width | Review/Viewer behavior |
| --- | --- | --- |
| `UX-114` | 1440 px and above | Media/timeline main area plus persistent Inspector. |
| `UX-115` | 1100–1439 px | Inspector narrows; Evidence list retains minimum readable width. |
| `UX-116` | 768–1099 px | Inspector becomes resizable bottom panel; top actions collapse into menu. |
| `UX-117` | Below 768 px | Unsupported for MVP; readable explanation and file-download path replace compressed workspace. |
| `UX-118` | All widths | Long titles truncate with tooltip or wrap in designated two-line region; never resize controls. |

Default theme follows OS; user can override (`UX-172`). Existing required themes include light, dark, forced-colors where matrixed, plus HUD over light/dark host pages. Reduced motion and 200% zoom are behavioral axes, not substitutes for theme coverage.

## 10. Binding state/viewports/themes test matrix

Every cross-product cell is required; an absent test is reported unverified.

| Surface | Required states | Required viewports | Required themes |
| --- | --- | --- | --- |
| Popup | checking, ready, permission required, unsupported page, recording elsewhere, recovery available | 360 × 520 | light, dark, forced-colors |
| HUD | recording, paused, marker added, degraded, stopping, failed | host page at 1280 × 800 and at 200% zoom | light host, dark host, forced-colors |
| Session Library | empty, loading, populated, storage pressure, corrupt session | 1440, 1280, 768 | light, dark |
| Review | processing, ready, partial, missing video, redaction mode, exporting, export failed | 1440, 1280, 1100, 768 | light, dark |
| Viewer | import idle, validating, incompatible, corrupt, ready, below-minimum width | 1440, 1280, 768, 375 | light, dark |

`UX-136` requires each listed state at each listed viewport without layout shift. `UX-137` requires the 375 px Viewer to show the unsupported-width explanation and a download path, not a compressed workspace.

Missing production-gating matrix rows/cells introduced by the approved PRD: toolbar action/badge; Settings; first-run orientation; initial disclosure and affirmative consent; data-class point-of-use disclosure; re-consent after a data-practice change; permission/data-practice/compatibility update messages; diagnostics preview/export; retention enabled/disabled/preview.

## 11. Binding announcement registry

| ID | Trigger | Exact announced text | Politeness |
| --- | --- | --- | --- |
| `UX-138` | Capture starts | `Recording started` | polite |
| `UX-139` | Pause confirmed | `Recording paused` | polite |
| `UX-140` | Resume confirmed | `Recording resumed` | polite |
| `UX-141` | Marker persisted | `Marker added` | polite |
| `UX-142` | Stream degrades | `{Stream} capture degraded` | assertive |
| `UX-143` | Stream fails | `{Stream} capture stopped at {mm:ss}` | assertive |
| `UX-144` | Stop begins | `Recording stopping` | polite |
| `UX-145` | Finalization completes | `Session saved` | polite |
| `UX-146` | Auto-stop on limit | `Recording stopped at the {duration|storage} limit` | assertive |
| `UX-147` | Export completes | `Export complete` | polite |
| `UX-148` | Export fails | `Export failed` | assertive |
| `UX-149` | Storage pressure detected | `Storage is nearly full` | assertive |

Approved PRD additions do not yet have owner-defined announcement triggers/strings/politeness for consent, re-consent, retention changes/deletion, diagnostics export, or first-run/update communication. Do not infer them from visible labels.

## 12. Exact user-facing strings retained outside the registries

Preferred operational copy:

- `Network bodies are off`
- `Recording paused`
- `Console capture stopped at 02:14`
- `Review 3 privacy warnings before export`
- `This report uses a newer format`
- `Keep partial session`

Avoided copy:

- `For your safety, we have proactively disabled...`
- `Your recording has been successfully paused!`
- `Something went wrong`
- `Ready to share` when warnings remain
- `Invalid file`
- `Continue anyway`

Other literal state/action strings:

- `Partial`
- `No sessions yet`
- `Start Recording` (narrative/state-table capitalization; registry control is `Start recording`)
- `Open Recovery`
- `Retry`
- `Cancel`
- `Review`, `Redact`, `Exclude`, `Accept Risk`

The `Start Recording`/`Start recording` case difference is a source-level tension: automated tests must use the §20 registry form `Start recording`.

## 13. Named-protagonist journeys

### Maya records and protects a checkout failure

Maya opens the popup on checkout; readiness shows video, console, network metadata, and actions on, with bodies and typed values off. She names and starts the session, completes the browser source picker, reproduces the bug, and adds a Marker. Console degrades without interrupting video/network. Stop enters Stopping; Review opens after finalization at the Marker with the console gap drawn. Privacy review finds a token-like query value; Maya redacts and previews. **Climax:** export summary shows exact included streams, one known gap, and one redaction, enabling confident export.

### Dev investigates an imported Report

Dev drops a `.tracet` file into the local Viewer. Validation checks size, manifest, checksums, and version, then opens at the primary Marker. Dev filters errors/failed requests, aligns video with nearby console evidence, opens Inspector, and copies the sanitized request summary. **Climax:** Dev understands the sequence and attaches the summary without installing the recorder.

### Maya recovers after suspension

The popup closes and service worker suspends while durable capture continues. Maya reopens; popup derives active session from durable state. Reload creates a navigation boundary and brief action-capture degradation. Maya stops and sees `Partial`, not false success. **Climax:** Review preserves playable evidence and clearly draws the missing interval.

Journey gaps: none of the approved additions yet has a named-protagonist journey covering consent refusal/re-entry/re-consent, retention preview/deletion, diagnostics preview/export, first-run, or update disclosure. Surface closure is therefore incomplete for those additions.

## 14. Approved-PRD reconciliation gaps requiring new permanent UX ownership

### Critical: accessible-name/role/locator ownership (`UX-G1`)

New `[UI]` requirements have no legal §20 test contract:

- `FR-31`: disclosure, affirmative consent, data-class consent, re-consent;
- `FR-32`: storage/retention controls;
- `FR-33`: diagnostics preview/export and support/version information;
- `FR-34`: first-run and update communication;
- RA-2: disclosure, deletion, re-consent, store-release, expanded accessibility journey.

Required before implementation: new atomic permanent `UX-*` rules plus registry rows for each control, region, and state-bearing output; precise role/name/state exposure; permitted test IDs only where unavoidable; corresponding plan/story and locator-conformance updates. The supplied sources contain no approved exact labels for these new controls, so none may be fabricated here.

### Critical: production state/test matrix ownership (`UX-G2`)

Add rows/cells, viewports, themes, and required tests for toolbar action/badge, Settings, orientation, disclosure/consent/re-consent, point-of-use data-class disclosure, update messaging, diagnostics preview/export, and retention enabled/disabled/preview. Until then, `AC-NFR-14.1`, `AC-RA-2.1`, and `AC-RA-2.5` cannot be fully verified.

### High: Viewer below-768 action (`UX-G3`)

The assembled PRD/addendum weakened `UX-117`/`UX-137` from an actionable file-download path to preservation plus explanation. Restore an explicit download/save-original action while retaining the UX source as owner of its exact role/name.

### High: expanded stable accessibility semantics (`UX-G4`)

PRD expanded `NFR-14` and `SM-5` to toolbar action/badge and Settings. Existing green evidence may cover only popup, HUD, Library, Review, Viewer. Invalidate/re-run coverage over the expanded matrix, or keep the prior stable semantics and issue new identifiers for the new surfaces.

### High: consent versus Ready contract (`UX-G5`)

Consent placement is unresolved: additional Ready region, first-capture dialog, Start-triggered modal, preflight screen, or option-row content. Any choice must preserve or explicitly amend `UX-18`, `UX-37`, `UX-119`, `UX-120`, `UX-121`, and `UX-171`. The owning UX contract must define appearance timing, focus, role/names, Start relationship, 360 × 520 fit, cancellation, re-entry, and data-class re-consent. General orientation stays non-blocking; consent may block collection but not basic product access.

### Medium: product-level behavior at risk through summary (`UX-G6`–`UX-G9`)

- Preserve Library search/status filters and Library-local storage summary/retention Settings route (`UX-44`, `UX-47`).
- Preserve the complete playback inventory (`UX-50`), structured Inspector ordering (`UX-54`), and both privacy-warning entry points (`UX-128`).
- Preserve direct import-to-workspace transition (`UX-07`, `UX-131`) and explicit missing captions/transcript disclosure (`UX-109`).
- Connect `Report a capture problem` (`UX-43`) to the diagnostics/support capability and preserve shortcut policy (`UX-95`).

## 15. Contradictions and tensions to surface during distillation

1. **No direct visual/behavioral contradiction:** approved additions are compatible with the calm, local-first, privacy-first, no-account, offline, single-journey direction.
2. **Testability contradiction:** PRD requires zero-unverified UI/accessibility release coverage, but new UI lacks §20 names/roles and §21 cells. `UX-150` and `UX-151` make those additions currently untestable under the binding contract.
3. **Ready-state collision:** consent can violate fixed order, one dominant action, 360 × 520 no-scroll fit, and non-blocking orientation unless explicitly designed.
4. **Stable-ID evidence collision:** expanding `NFR-14`/`SM-5` without resetting evidence can make old green results falsely complete.
5. **Below-minimum-width weakening:** PRD/addendum preserve the original file but omit the required user-operable download path.
6. **Source casing tension:** state narrative says Start Recording while registry says `Start recording`; §20 wins for automated locators.
7. **Settings incompleteness already existed:** `UX-56` names Settings content, but the legacy source never supplied Settings controls, states, or registry/matrix coverage; approved FR-32/FR-33 makes this production-blocking.
8. **Toolbar incompleteness already existed:** `UX-160`–`UX-162` define badge/tooltip behavior but not exact names/roles or state/theme matrix cells.
9. **First-run tension:** `UX-171` prohibits an interstitial before the product is usable; new mandatory consent may block capture but cannot be conflated with general orientation or block basic product access.

## 16. Verification obligations carried forward

- Every `[UI]` AC uses only registry roles/names (`UX-150`).
- Automated accessibility scanning runs for every surface/state cell (`UX-151`).
- Keyboard reach, operation, and focus return are verified for every control/surface (`UX-152`).
- Non-reliably automatable visual checks record scope, date, operator, outcome (`UX-153`).
- Applicable empty/loading/degraded/error/recovery/read-only `OperationalState` variants block component shipment until present (`UX-154`).
- All new approved surfaces and interactions must enter this same atomic ownership, registry, announcement, and matrix system; prose-only PRD coverage is insufficient.
