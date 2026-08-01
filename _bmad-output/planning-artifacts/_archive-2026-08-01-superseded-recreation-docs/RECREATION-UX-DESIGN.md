---
title: Tracet Recreation UX and Visual Design
status: final
created: 2026-07-17
updated: 2026-07-28
product: Tracet
build_mode: greenfield
document_role: Interaction, visual, and accessibility contract for a clean-room build
owns:
  - Interaction, visual, state, and accessibility criteria (UX-*)
  - The accessible name, role, and locator registry (§20)
  - Announcement strings (§22)
does_not_own:
  - Functional requirements and functional acceptance criteria (RECREATION-PRD.md, FR-*/AC-*)
  - Structural and quality criteria (RECREATION-ARCHITECTURE.md, ARCH-*)
  - Sequencing, stories, and traceability (RECREATION-PLAN.md)
sources:
  - RECREATION-PRD.md
  - Historical Tracet surfaces (diagnosis only; not carried into the new repository)
colors:
  light:
    canvas: '#F7F8FA'
    surface: '#FFFFFF'
    surface_subtle: '#F0F2F5'
    text: '#17191D'
    text_muted: '#626872'
    border: '#D9DDE3'
    focus: '#0969DA'
    recording: '#C62828'
    warning: '#9A6700'
    success: '#1A7F37'
    danger: '#B42318'
  dark:
    canvas: '#15171A'
    surface: '#1E2125'
    surface_subtle: '#282C31'
    text: '#F3F4F6'
    text_muted: '#AEB4BD'
    border: '#3A3F46'
    focus: '#58A6FF'
    recording: '#FF6B6B'
    warning: '#F2CC60'
    success: '#56D364'
    danger: '#FF7B72'
typography:
  ui: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
  data: 'JetBrains Mono, SFMono-Regular, Consolas, monospace'
  scale_px: [12, 14, 16, 20, 24, 32]
  letter_spacing: 0
rounded:
  control: 6
  panel: 8
  dialog: 8
  pill: 999
spacing:
  unit_px: 4
  scale_px: [4, 8, 12, 16, 24, 32, 48]
components:
  control_height_px: 36
  primary_control_height_px: 40
  icon_control_size_px: 36
  top_toolbar_height_px: 56
  table_row_height_px: 44
  hud_height_px: 48
  popup_width_px: 360
  sidebar_width_px: 240
  sidebar_collapsed_width_px: 56
  detail_panel_width_px: 400
---

# Tracet Recreation UX and Visual Design

This document owns how Tracet looks and works. If a mockup, screenshot, or implementation conflicts with this contract, this document wins until the decision is explicitly changed here.

## 0. Document Contract Rules

1. Every testable rule in this document carries a `UX-n` identifier. Identifiers are atomic: one assertion, one pass/fail outcome.
2. Identifiers are permanent. A withdrawn rule is marked `withdrawn` and its number is never reused.
3. Every `UX-n` rule is verified by at least one automated test or is listed as unverified in the verification report. See RECREATION-PLAN.md §14.
4. **§20 is binding on tests.** Playwright and component tests locate controls by the role and accessible name recorded in §20. Tests may not invent an accessible name, and a name may not be changed in code without changing §20 in the same story.
5. Narrative sections without identifiers are design rationale. They inform review; they are not independently traced.

## 1. Design Diagnosis (inherited failure modes)

The prior product had three unrelated visual identities:

- The popup used a near-black card, gradient brand text, glowing circular controls, status pills, and large radii.
- The page HUD used a white toolbar with five labeled actions and permanently visible disabled states.
- The viewer used a generic blue upload page and ended at an animated import-success card.

The inconsistency was not only cosmetic. Popup and HUD duplicated recording commands, Export appeared before a real review flow existed, and the viewer's success state celebrated parsing instead of supporting investigation. This build replaces that with one quiet diagnostic language and one continuous workflow.

## 2. Experience Foundation

### Form factors

- **Recorder:** Chrome desktop extension popup plus an in-page HUD.
- **Workspace:** full-tab extension page for Session Library and Review.
- **Recipient Viewer:** desktop-first local web surface using the same Review model.
- **Small screens:** not a mobile product; layouts remain functional down to 768 px for narrow desktop windows.

### UI system

| ID | Rule |
| --- | --- |
| UX-01 | Every interactive control is one of the approved source-owned `shadcn/ui` primitives built on Radix behavior, styled through Tracet tokens. |
| UX-02 | The approved primitive inventory is: Button, Input, Textarea, Label, Checkbox, Switch, RadioGroup, Select, Slider, Tabs, DropdownMenu, Dialog, AlertDialog, Sheet, Popover, Command, Table, Badge, Alert, Progress, Skeleton, ScrollArea, Separator, Tooltip, Collapsible, ContextMenu, and Toast. |
| UX-03 | Familiar control icons come from Lucide; no second icon set is introduced. |
| UX-04 | No second component system, and no screen-specific replacement for an approved primitive, may be introduced. |
| UX-05 | Native browser controls are used where they provide better media, file, or accessibility behavior than a custom control. |

### Core journey

```text
Prepare -> Capture -> Finalize -> Review -> Protect -> Export -> Investigate
```

| ID | Rule |
| --- | --- |
| UX-06 | The popup owns Prepare. The HUD owns Capture. The full-tab workspace owns everything after Stop. |
| UX-07 | An imported Report enters directly at Investigate with no intermediate confirmation screen. |

## 3. Brand and Style

Tracet should feel like a professional diagnostic instrument: restrained, exact, and trustworthy under pressure. Calm, not playful. Technical, not cryptic. Dense where comparison matters, spacious around decisions. Honest about missing data. Protective of sensitive evidence without alarmist language.

| ID | Rule |
| --- | --- |
| UX-08 | No gradients, glow effects, decorative blobs, hero typography, or illustrations appear in any surface. |
| UX-09 | The first visual signal in any recorder surface is current capture state, not branding. |

## 4. Colors

The neutral canvas carries most of the interface. Semantic colors are limited to states.

| Token                  | Use                                                 | Never use for                                            |
| ---------------------- | --------------------------------------------------- | -------------------------------------------------------- |
| `{colors.*.recording}` | Active recording indicator and Stop affordance      | Decorative backgrounds or brand gradients                |
| `{colors.*.warning}`   | Degraded capture, storage pressure, privacy warning | General emphasis                                         |
| `{colors.*.success}`   | Completed persistence/export, healthy stream status | Primary buttons                                          |
| `{colors.*.danger}`    | Destructive actions and failed operations           | Normal Stop state unless failure/destruction is involved |
| `{colors.*.focus}`     | Links, selected timeline items, keyboard focus      | Recording status                                         |

| ID | Rule |
| --- | --- |
| UX-10 | Every semantic state pairs color with an icon, a text label, or a pattern. |
| UX-11 | All text and controls pass WCAG 2.2 AA contrast in both light and dark themes. |
| UX-12 | Semantic tokens are used only for their tabled purpose; no surface repurposes a state color for emphasis. |

## 5. Typography

| ID | Rule |
| --- | --- |
| UX-13 | The UI family is used for navigation, labels, descriptions, and commands. |
| UX-14 | The data family is used for elapsed time, timestamps, methods, status codes, URLs, identifiers, and payloads. |
| UX-15 | Type sizes come only from `typography.scale_px`; no viewport-width font scaling is used anywhere. |
| UX-16 | Letter spacing is `0`; uppercase is limited to short protocol tokens such as `GET` or `REC`. |

Popup title is 16 px semibold, compact panel headings 14 px semibold, workspace H1 24 px semibold, body 14 px, supporting text 12 px at AA contrast.

## 6. Layout and Spacing

### Popup

| ID | Rule |
| --- | --- |
| UX-17 | Popup width is fixed at 360 px and content height never exceeds the available browser window. |
| UX-18 | The Ready state has exactly one full-width primary action at the bottom. |
| UX-19 | The popup shell uses dividers and unframed groups; it contains no nested cards. |
| UX-20 | Each capture option is a compact switch row with a one-line consequence, not a feature card. |

### HUD

| ID | Rule |
| --- | --- |
| UX-21 | HUD height is a stable 48 px in every state. |
| UX-22 | HUD width varies only between 220 px and 360 px, and the timer and Stop control never change position between states. |
| UX-23 | Default placement is bottom center with a 16 px safe margin; user placement is remembered per site. |
| UX-24 | The HUD is clamped within the viewport at all times. |
| UX-25 | The HUD can be repositioned by a keyboard-accessible Move command; dragging is never the only method. |
| UX-26 | Secondary detail collapses into the capture-health popover; disabled controls are never displayed. |

### Review and Viewer

| ID | Rule |
| --- | --- |
| UX-27 | The desktop layout places media and timeline in the main column with a 400 px inspector on the right. |
| UX-28 | Timeline height and time geometry are stable across filtering, selection, and playback states. |
| UX-29 | Workspace regions use full-width bands, dividers, and a single selected-detail panel; no decorative containers. |

## 7. Elevation and Depth

| ID | Rule |
| --- | --- |
| UX-30 | Base surfaces use borders before shadows. |
| UX-31 | The HUD uses exactly one restrained shadow, sufficient to separate it from arbitrary page content. |
| UX-32 | Popovers and dialogs sit exactly one elevation level above their anchor; no nested shadows or glowing controls exist. |

## 8. Shapes

| ID | Rule |
| --- | --- |
| UX-33 | Controls and panels use 6–8 px radii from the `rounded` tokens. |
| UX-34 | Pills are used only for compact state labels and filter tokens. |
| UX-35 | The recording indicator is the only circular element; action controls are rectangles or icon buttons. |
| UX-36 | No oversized circular Record control is used on any surface. |

## 9. Information Architecture

### 9.1 Popup

Order: product/state header, target source summary, session title, capture options, readiness issues (only when present), primary Start command, secondary link to Session Library.

| ID | Rule |
| --- | --- |
| UX-37 | Ready-state content appears in the order above. |
| UX-38 | Readiness issues render only when at least one issue exists. |
| UX-39 | During an active session the popup shows session title, elapsed active time, capture-health summary, Focus HUD, and Stop. |
| UX-40 | During an active session, Open Session Library remains available but visually secondary. |

### 9.2 HUD

| ID | Rule |
| --- | --- |
| UX-41 | The HUD contains only: move handle, state icon with elapsed time, Pause or Resume, Add Marker, Stop, Capture Health, and More. |
| UX-42 | The HUD never contains Start or Export. |
| UX-43 | The More menu contains hide HUD, keyboard controls, and report a capture problem. |

### 9.3 Session Library

| ID | Rule |
| --- | --- |
| UX-44 | The Library provides search and status filters above the session table. |
| UX-45 | Each row shows title, source host, date, duration, size, capture health, and export status. |
| UX-46 | Row actions are open, rename, export or re-export, and delete. |
| UX-47 | A storage summary and a link to retention settings are present on the Library surface. |

### 9.4 Review/Viewer workspace

| ID | Rule |
| --- | --- |
| UX-48 | The top bar shows title, capture health, privacy state, save status, and Export. |
| UX-49 | The media region provides playback and an explicit missing-media state; it never shows an empty frame that appears to be loading. |
| UX-50 | Playback controls are persistent and visible without hover: Play/Pause, seek slider, elapsed and total time, previous event, next event, playback speed, volume, and full screen. |
| UX-51 | Play/Pause is never hidden behind hover, a menu, the video surface, or an overlay. |
| UX-52 | The shared timeline displays markers, actions, console severity, network outcomes, pause gaps, and degradation intervals. |
| UX-53 | The evidence list is filterable, virtualized, and synchronized with playback position. |
| UX-54 | The Inspector shows structured fields first and raw payload second. |
| UX-55 | A privacy summary showing included streams, warnings, excluded values, and redaction count is reachable from the top bar. |

### 9.5 Settings

| ID | Rule |
| --- | --- |
| UX-56 | Settings covers capture defaults, privacy exclusions and body policy, duration and storage limits, retention behavior, theme and accessibility preferences, and diagnostics and version information. |

## 10. Voice and Tone

Use direct operational language. State what happened and what the user can do next.

| Prefer                                    | Avoid                                              |
| ----------------------------------------- | -------------------------------------------------- |
| `Network bodies are off`                  | `For your safety, we have proactively disabled...` |
| `Recording paused`                        | `Your recording has been successfully paused!`     |
| `Console capture stopped at 02:14`        | `Something went wrong`                             |
| `Review 3 privacy warnings before export` | `Ready to share` when warnings remain              |
| `This report uses a newer format`         | `Invalid file`                                     |
| `Keep partial session`                    | `Continue anyway`                                  |

| ID | Rule |
| --- | --- |
| UX-57 | Every error message states outcome, cause when known, preserved data, and next action. |
| UX-58 | No surface reports success while an unresolved warning or known gap applies to that operation. |

## 11. Component Patterns

| Component              | Use                 | Behavior                                                                                                          |
| ---------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| State indicator        | Popup, HUD, Library | Icon + text + semantic color. Announces meaningful changes once.                                                  |
| Capture option row     | Popup, Settings     | Label, one-line consequence, switch. Dependent options remain visible with reason when disabled.                  |
| Capture Health popover | HUD, Review         | Per-stream status, last event time, and failure explanation. Never uses only a green/red dot.                     |
| Playback control bar   | Review/Viewer       | Persistent Play/Pause, seek, time, previous/next event, speed, volume, and full screen.                           |
| Timeline lane          | Review/Viewer       | Fixed scale, keyboard seek, zoom, clustered events, selected-time cursor. Filtering does not alter time geometry. |
| Evidence row           | Review/Viewer       | Timestamp, type icon, concise summary, severity/outcome. Selection updates Inspector and optionally seeks.        |
| Inspector              | Review/Viewer       | Structured fields first, raw payload second. Copy always uses the current redacted projection.                    |
| Privacy warning        | Review/Export       | Names stream and field class, supports Review, Redact, Exclude, or Accept Risk with reason.                       |
| Destructive dialog     | Delete/discard      | Names the affected session and data. Primary focus stays on cancel.                                               |
| Toast                  | Non-blocking result | Short-lived acknowledgement only; failures that need action remain inline.                                        |

### 11.1 Implementation and reuse contract

| ID | Rule |
| --- | --- |
| UX-59 | The same action uses the same component, label, icon, size, variant, and relative placement on every surface. |
| UX-60 | The required reusable composites exist and are the only implementation of their region: `WorkspaceShell`, `SessionTable`, `RecorderControlBar`, `ReviewWorkspace`, `TimelineEvent`, `ExportReview`, and `OperationalState`. |
| UX-61 | `OperationalState` is the single implementation of empty, loading, degraded, error, recovery, and read-only treatments across surfaces. |
| UX-62 | `Card` is excluded from the default inventory; page sections, settings groups, timeline lanes, and workspace regions are unframed and separated by dividers. |
| UX-63 | An exceptional state modifies an approved screen; it never introduces a new shell or visual direction. |

## 12. State Patterns

### Popup states

| ID | State | Required treatment |
| --- | ------------------- | ----------------------------------------------------------------- |
| UX-64 | Checking            | Skeleton matching final rows; Start disabled. |
| UX-65 | Ready               | Target, options, title, Start. |
| UX-66 | Permission required | Inline blocker with one Grant/Choose action. |
| UX-67 | Unsupported page    | Explains why and still allows Session Library access. |
| UX-68 | Recording elsewhere | Active session summary, Focus HUD, Stop. |
| UX-69 | Recovery available  | Interrupted session summary with Recover, Review Partial, Delete. |

### HUD states

| ID | State | Required treatment |
| --- | ------------ | ------------------------------------------------------------ |
| UX-70 | Recording    | Recording state icon, live timer, Pause, Marker, Stop. |
| UX-71 | Paused       | Paused state icon, frozen active timer, Resume, Stop. |
| UX-72 | Marker added | Acknowledgement that changes neither HUD width nor control positions, plus marker count. |
| UX-73 | Degraded     | Warning state plus health detail while healthy capture continues. |
| UX-74 | Stopping     | Controls disabled, progress text, timer frozen. |
| UX-75 | Failed       | Preserved-data summary and Open Recovery action. |

### Review/Viewer states

| ID | State | Required treatment |
| --- | -------------- | --------------------------------------------------------------------------- |
| UX-76 | Processing     | Step label: validating, indexing, or finalizing media. |
| UX-77 | Ready          | Media, timeline, list, and inspector available. |
| UX-78 | Partial        | Persistent capture-health banner and gaps drawn on the timeline. |
| UX-79 | Missing video  | Technical timeline remains usable; no empty media frame pretending to load. |
| UX-80 | Redaction mode | Changes previewed against the export projection with undo supported. |
| UX-81 | Exporting      | Progress by stage; cancel available where safe. |
| UX-82 | Export failed  | Cause, preserved session, Retry. |
| UX-83 | Incompatible   | Detected version, current support range, non-destructive exit. |
| UX-84 | Corrupt        | Failed validation and the entries that remain recoverable. |

### Session Library states

| ID | State | Required treatment |
| --- | --- | --- |
| UX-85 | Empty | `No sessions yet` plus Start Recording. |
| UX-86 | Loading | Stable row skeletons matching final row height. |
| UX-87 | Storage pressure | Persistent warning listing the largest sessions with a route to Settings. |
| UX-88 | Corrupt session | Row remains visible with Recover and Delete; it is never silently hidden. |

## 13. Interaction Primitives

### Keyboard

| ID | Rule |
| --- | --- |
| UX-89 | `Space` toggles playback when focus is in the Review workspace and not inside a text input. |
| UX-90 | `Left`/`Right` seek by the configured step; `Shift` applies the larger step. |
| UX-91 | `M` adds a Marker during recording and at the current playback time in Review. |
| UX-92 | `/` moves focus to Evidence search in Review. |
| UX-93 | `Esc` closes the topmost popover or dialog, or exits redaction mode. |
| UX-94 | Every shortcut is listed in the keyboard dialog and duplicates a reachable control; no shortcut is the only path to an action. |
| UX-95 | The extension action shortcut is user-configurable and never overrides a browser-reserved binding. |

### Pointer

| ID | Rule |
| --- | --- |
| UX-96 | Selecting an Evidence row highlights it and seeks only when `Follow selection` is enabled. |
| UX-97 | Wheel and trackpad scroll the timeline horizontally only while the pointer is over the timeline. |
| UX-98 | HUD drag starts only from the explicit handle and never from a control. |

### Focus

| ID | Rule |
| --- | --- |
| UX-99 | Opening a dialog moves focus to its heading or first safe control. |
| UX-100 | Closing a dialog or popover returns focus to the invoking control. |
| UX-101 | Live updates never move focus. |
| UX-102 | Virtualized rows preserve logical focus and expose position and total count. |

## 14. Accessibility Floor

| ID | Rule |
| --- | --- |
| UX-103 | All Tracet-owned surfaces meet WCAG 2.2 AA. |
| UX-104 | Primary pointer targets are 44 × 44 px where space permits; compact desktop icon controls are at least 36 × 36 px with adequate separation. |
| UX-105 | Focus is visible using `{colors.*.focus}` with a minimum two-pixel treatment and is never suppressed. |
| UX-106 | Recording started, paused, resumed, degraded, stopping, saved, and export completed/failed are announced using the strings in §22. |
| UX-107 | `aria-live` messages are concise and deduplicated; the same state is not announced twice. |
| UX-108 | Reduced-motion disables pulsing, bouncing, animated progress decoration, and smooth-seek transitions. |
| UX-109 | Absence of captions or transcript tracks is disclosed rather than silently omitted. |
| UX-110 | Data tables and lists expose headers, row counts, selection, sort state, and filter results semantically. |
| UX-111 | The HUD is usable at 200% zoom, movable without drag, and hideable and restorable without losing access to any control. |
| UX-112 | The HUD never traps keyboard focus and never blocks interaction with the host page outside its own bounds. |
| UX-113 | All surfaces remain usable in forced-colors mode; state is never conveyed by color alone. |

## 15. Responsive and Platform Rules

| ID | Width             | Review/Viewer behavior                                                                                                     |
| --- | ----------------- | -------------------------------------------------------------------------------------------------------------------------- |
| UX-114 | 1440 px and above | Media/timeline main area plus persistent Inspector. |
| UX-115 | 1100–1439 px      | Inspector narrows; Evidence list retains its minimum readable width. |
| UX-116 | 768–1099 px       | Inspector becomes a resizable bottom panel; top actions collapse into a menu. |
| UX-117 | Below 768 px      | Unsupported for MVP; a readable explanation and a file-download path are shown instead of a compressed workspace. |
| UX-118 | All widths        | Long titles truncate with a tooltip or wrap in a designated two-line region; they never resize controls. |

## 16. Key Flows

### Flow 1: Maya records and protects a checkout failure

1. Maya opens the popup on the checkout tab.
2. Readiness shows video, console, network metadata, and actions on; bodies and typed values off.
3. She names the session and selects Start recording.
4. The browser source picker completes and the HUD appears in Recording state.
5. Maya reproduces the bug and adds a Marker at the failed confirmation.
6. Console capture degrades; the HUD warns without interrupting video or network capture.
7. She selects Stop; the HUD enters Stopping and Review opens after finalization.
8. Review lands at the Marker and shows the console gap on the timeline.
9. Privacy review identifies a token-like string in a network query. Maya redacts it and previews the Report.
10. **Climax:** the export summary shows the exact included streams, one known gap, and one redaction. Maya exports confidently.

### Flow 2: Dev investigates an imported Report

1. Dev opens the local Viewer and drops a `.tracet` file.
2. Validation checks size, manifest, checksums, and version.
3. The workspace opens at the primary Marker.
4. Dev filters to errors and failed requests.
5. Selecting the failed request aligns the video and nearby console evidence.
6. Dev opens the Inspector and copies the sanitized request summary.
7. **Climax:** Dev understands the sequence and attaches the summary to the issue without installing the recorder.

### Flow 3: Maya recovers after suspension

1. The popup closes and the service worker suspends during capture.
2. The durable capture runtime continues writing bounded chunks and events.
3. Maya reopens the popup; it derives the active session from durable state.
4. A page reload creates a navigation boundary and briefly degrades action capture.
5. Maya stops and sees `Partial` rather than a false all-clear.
6. **Climax:** Review preserves the playable session and clearly draws the missing interval.

## 17. Screen-Level Contracts

### Popup: Ready

| ID | Rule |
| --- | --- |
| UX-119 | Target, title, options summary, and Start are all visible without scrolling in a 360 × 520 px popup. |
| UX-120 | Start is the only visually dominant control in the Ready state. |
| UX-121 | Advanced configuration links to Settings; the popup is not a configuration dashboard. |

### HUD: Recording

| ID | Rule |
| --- | --- |
| UX-122 | Timer and Stop keep identical positions between healthy and degraded states. |
| UX-123 | Only Pause/Resume swaps in place; no other control moves on state change. |
| UX-124 | Capture health opens in a popover anchored to its own control. |

### Review

| ID | Rule |
| --- | --- |
| UX-125 | The first viewport shows media, timeline, and enough Evidence rows to establish their relationship. |
| UX-126 | Play/Pause and the seek slider are visible directly below the media without hover or opening a menu. |
| UX-127 | Export is visible but disabled with a stated reason until finalization completes. |
| UX-128 | Privacy warnings are reachable from both the top-bar summary and the affected Inspector fields. |

### Viewer import

| ID | Rule |
| --- | --- |
| UX-129 | The initial screen is a utilitarian file drop/select surface, not a marketing landing page. |
| UX-130 | Supported format, local-processing statement, and size limit appear next to the picker. |
| UX-131 | A successful import opens the workspace immediately with no celebratory intermediate screen. |

## 18. Do's and Don'ts

### Do

- Keep diagnostic information scannable and aligned.
- Use status color sparingly and semantically.
- Put technical detail behind progressive disclosure without hiding failures.
- Preserve layout dimensions during state changes.
- Show what evidence is missing and what remains useful.
- Make the export projection visible before download.

### Don't

- Do not use gradients, glow, bouncing success icons, oversized circles, or decorative cards.
- Do not show Start, Stop, Pause, Resume, and Export simultaneously.
- Do not make the popup, HUD, and Viewer look like separate products.
- Do not use red for ordinary emphasis or blue for every interactive surface.
- Do not rely on hover, drag, color, or keyboard shortcuts as the only interaction path.
- Do not call a file safe merely because automatic redaction ran.

## 19. Design Validation Checklist

- Every PRD requirement has a surface and a state.
- Every surface participates in at least one key flow.
- Popup and HUD controls do not duplicate ownership.
- Review and imported Viewer use the same timeline/evidence model.
- All partial and failure states identify preserved data and a next action.
- Privacy review is required and previews exported content.
- The HUD is usable over arbitrary light and dark pages and at 200% zoom.
- All semantic colors pass contrast and include non-color cues.
- No dynamic label, status, or icon causes incoherent layout shift.

## 20. Accessible Name, Role, and Locator Registry

This registry is the binding contract between design and automated tests. Playwright and component tests locate controls by role and accessible name from these tables. `data-testid` values are permitted **only** in the rows that list one, and only because those seams have no stable user-facing handle.

| ID | Rule |
| --- | --- |
| UX-132 | Every control in §20 exposes exactly the listed role and accessible name. |
| UX-133 | A change to any accessible name in §20 is made in this document in the same story as the code change. |
| UX-134 | Tests use `data-testid` only for the rows in §20 that declare one. |
| UX-135 | No control relies on an icon alone for its accessible name. |

### 20.1 Popup

| Region / control | Role | Accessible name | State exposure |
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

### 20.2 HUD

| Region / control | Role | Accessible name | State exposure |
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

### 20.3 Session Library

| Region / control | Role | Accessible name | State exposure |
| --- | --- | --- | --- |
| Page heading | `heading` level 1 | `Session library` | — |
| Search | `searchbox` | `Search sessions` | — |
| Status filter | `combobox` | `Filter by status` | — |
| Session table | `table` | `Capture sessions` | column headers: `Title`, `Source`, `Date`, `Duration`, `Size`, `Capture health`, `Export status`, `Actions` |
| Row actions trigger | `button` | `Session actions for {title}` | `aria-expanded` |
| Open action | `menuitem` | `Open session` | — |
| Rename action | `menuitem` | `Rename session` | — |
| Export action | `menuitem` | `Export report` | — |
| Delete action | `menuitem` | `Delete session` | — |
| Delete confirmation | `alertdialog` | `Delete session` | initial focus on `Cancel` |
| Storage summary | `region` | `Storage usage` | — |
| Empty state | `heading` level 2 | `No sessions yet` | with `button` `Start recording` |

### 20.4 Review and Viewer workspace

| Region / control | Role | Accessible name | State exposure |
| --- | --- | --- | --- |
| Workspace heading | `heading` level 1 | Session title | — |
| Top toolbar | `toolbar` | `Review actions` | — |
| Capture health summary | `button` | `Capture health` | `aria-expanded` |
| Privacy summary | `button` | `Privacy summary` | includes unresolved warning count in text |
| Export | `button` | `Export report` | `disabled` with `aria-describedby` reason |
| Media element | `video` | `Session recording` | `data-testid="review-media"` |
| Missing media state | `status` | `No video was captured` | — |
| Playback controls | `group` | `Playback controls` | — |
| Play / Pause | `button` | `Play` / `Pause` | name reflects the action the control performs |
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

### 20.5 Viewer import

| Region / control | Role | Accessible name | State exposure |
| --- | --- | --- | --- |
| Page heading | `heading` level 1 | `Open a Tracet report` | — |
| Drop area | `region` | `Drop a Tracet report here` | `data-testid="viewer-dropzone"` |
| File picker | `button` | `Choose report file` | — |
| Format and limits note | `note` or static text | includes supported extension, size limit, and local-processing statement | — |
| Validation progress | `status` | `Validating report` | stage text updates |
| Rejection message | `alert` | Specific cause text | includes a next action control |

## 21. State and Viewport Coverage Matrix

Every cell is a required test state. A cell with no test is reported as unverified.

| Surface | Required states | Required viewports | Required themes |
| --- | --- | --- | --- |
| Popup | checking, ready, permission required, unsupported page, recording elsewhere, recovery available | 360 × 520 | light, dark, forced-colors |
| HUD | recording, paused, marker added, degraded, stopping, failed | host page at 1280 × 800 and at 200% zoom | light host, dark host, forced-colors |
| Session Library | empty, loading, populated, storage pressure, corrupt session | 1440, 1280, 768 | light, dark |
| Review | processing, ready, partial, missing video, redaction mode, exporting, export failed | 1440, 1280, 1100, 768 | light, dark |
| Viewer | import idle, validating, incompatible, corrupt, ready, below-minimum width | 1440, 1280, 768, 375 | light, dark |

| ID | Rule |
| --- | --- |
| UX-136 | Each surface renders every listed state without layout shift in the listed viewports. |
| UX-137 | The 375 px Viewer case shows the unsupported-width explanation and a download path, not a compressed workspace. |

## 22. Announcement Registry

These strings are the contract for assistive-technology announcements and for the assertions that verify them.

| ID | Trigger | Announced text | Politeness |
| --- | --- | --- | --- |
| UX-138 | Capture starts | `Recording started` | polite |
| UX-139 | Pause confirmed | `Recording paused` | polite |
| UX-140 | Resume confirmed | `Recording resumed` | polite |
| UX-141 | Marker persisted | `Marker added` | polite |
| UX-142 | Stream degrades | `{Stream} capture degraded` | assertive |
| UX-143 | Stream fails | `{Stream} capture stopped at {mm:ss}` | assertive |
| UX-144 | Stop begins | `Recording stopping` | polite |
| UX-145 | Finalization completes | `Session saved` | polite |
| UX-146 | Auto-stop on limit | `Recording stopped at the {duration|storage} limit` | assertive |
| UX-147 | Export completes | `Export complete` | polite |
| UX-148 | Export fails | `Export failed` | assertive |
| UX-149 | Storage pressure detected | `Storage is nearly full` | assertive |

## 23. Chrome Extension Surface Rules

The recorder does not run on a page it controls. These rules exist because the HUD renders inside arbitrary third-party documents, and because the package is reviewed and distributed by the Chrome Web Store.

### 23.1 Assets and typography

| ID | Rule |
| --- | --- |
| UX-155 | Every font, icon, image, and style is bundled in the extension package. No surface loads a remote font, stylesheet, script, or image at runtime. |
| UX-156 | The declared UI and data font families are shipped as local asset files, subset where practical, with their licences recorded in the repository. |
| UX-157 | If a bundled font fails to load, the declared system fallback stack renders without changing control sizes or line boxes. |
| UX-158 | Extension icons are provided at 16, 32, 48, and 128 px and remain legible on light and dark browser toolbars. |
| UX-159 | Store listing imagery is generated from the same tokens and components as the product; no separate marketing visual language is created. |

### 23.2 Toolbar action and badge

| ID | Rule |
| --- | --- |
| UX-160 | The toolbar action badge distinguishes idle, recording, paused, degraded, and recoverable-session states by text as well as color. |
| UX-161 | The action tooltip states the current capture state and elapsed active time when a session is active. |
| UX-162 | The badge never encodes information that appears nowhere else; it is a summary of state already available in the popup and HUD. |

### 23.3 HUD inside a hostile document

| ID | Rule |
| --- | --- |
| UX-163 | The HUD renders identically regardless of host page styles, fonts, `!important` rules, stacking contexts, or CSS resets. |
| UX-164 | The HUD renders correctly on host pages with a restrictive Content Security Policy, without requiring the page to permit inline styles. |
| UX-165 | The HUD never inherits or depends on any host-page font, color, or layout value. |
| UX-166 | The HUD is positioned so it does not permanently obscure a host page's own fixed controls, and it can be moved or hidden if it does. |

### 23.4 Permissions, restricted pages, and offline

| ID | Rule |
| --- | --- |
| UX-167 | Each permission request states what is being requested, why, and what stops working if it is refused. |
| UX-168 | An optional permission is requested at the moment the user asks for the capability, never on install or first launch. |
| UX-169 | On a page where extensions cannot run — browser internal pages, the Web Store, and other restricted origins — the popup explains the limitation and still offers the Session Library. |
| UX-170 | Every surface functions with no network connection; nothing shows a loading or offline state caused by an external dependency. |

### 23.5 Install and update

| ID | Rule |
| --- | --- |
| UX-171 | First run shows a short orientation covering what Tracet captures, where it is stored, and how to start — no account, no tour, no dismissible interstitial before the product is usable. |
| UX-172 | The default theme follows the operating system preference, and the user can override it. |
| UX-173 | After an update that ended an active session or migrated stored data, the user is told what happened and what was preserved, once. |
| UX-174 | A session that cannot be read by the current version is shown with its version and a stated next action, never hidden. |

## 24. UX Verification Obligations

| ID | Rule |
| --- | --- |
| UX-150 | Every `[UI]` acceptance criterion in RECREATION-PRD.md is exercised through the roles and names in §20. |
| UX-151 | Automated accessibility scanning runs on every surface in every state listed in §21. |
| UX-152 | Keyboard-only traversal is verified for every surface: reach, operate, and return focus for every control. |
| UX-153 | Visual-state rules that automation cannot assert reliably are recorded as manual checks with scope, date, operator, and outcome. |
| UX-154 | A component may not ship without its `OperationalState` variants for the states listed in §12 that apply to it. |
