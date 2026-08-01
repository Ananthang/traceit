---
name: Tracet
description: A restrained, exact visual system for capturing and investigating trustworthy diagnostic evidence under pressure.
status: final
updated: 2026-07-31
sources:
  - ../../RECREATION-UX-DESIGN.md
  - ../../RECREATION-PRD.md
  - ../../RECREATION-ARCHITECTURE.md
  - ../../RECREATION-PLAN.md
  - ../../prds/prd-traceit-2026-07-28/prd.md
  - ../../prds/prd-traceit-2026-07-28/addendum.md
colors:
  canvas-light: '#F7F8FA'
  surface-light: '#FFFFFF'
  surface-subtle-light: '#F0F2F5'
  text-light: '#17191D'
  text-muted-light: '#626872'
  border-light: '#D9DDE3'
  focus-light: '#0969DA'
  recording-light: '#C62828'
  warning-light: '#9A6700'
  success-light: '#1A7F37'
  danger-light: '#B42318'
  canvas-dark: '#15171A'
  surface-dark: '#1E2125'
  surface-subtle-dark: '#282C31'
  text-dark: '#F3F4F6'
  text-muted-dark: '#AEB4BD'
  border-dark: '#3A3F46'
  focus-dark: '#58A6FF'
  recording-dark: '#FF6B6B'
  warning-dark: '#F2CC60'
  success-dark: '#56D364'
  danger-dark: '#FF7B72'
typography:
  workspace-heading:
    fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: 0
  popup-heading:
    fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
    fontSize: 16px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: 0
  panel-heading:
    fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: 0
  body:
    fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: 0
  label:
    fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1.4'
    letterSpacing: 0
  supporting:
    fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
    fontSize: 12px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: 0
  data:
    fontFamily: 'JetBrains Mono, SFMono-Regular, Consolas, monospace'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: 0
  data-small:
    fontFamily: 'JetBrains Mono, SFMono-Regular, Consolas, monospace'
    fontSize: 12px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: 0
rounded:
  sm: 6px
  DEFAULT: 6px
  md: 8px
  lg: 8px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 24px
  '6': 32px
  '7': 48px
components:
  control:
    height: 36px
    radius: '{rounded.sm}'
  control-primary:
    height: 40px
    radius: '{rounded.sm}'
  control-icon:
    width: 36px
    height: 36px
    radius: '{rounded.sm}'
  toolbar:
    height: 56px
    background-light: '{colors.surface-light}'
    background-dark: '{colors.surface-dark}'
  table-row:
    height: 44px
  popup:
    width: 360px
    background-light: '{colors.surface-light}'
    background-dark: '{colors.surface-dark}'
  hud:
    height: 48px
    width-min: 220px
    width-max: 360px
    radius: '{rounded.md}'
  inspector:
    width: 400px
  sidebar:
    width: 240px
    width-collapsed: 56px
  focus-treatment:
    color-light: '{colors.focus-light}'
    color-dark: '{colors.focus-dark}'
    width: 2px
  divider:
    color-light: '{colors.border-light}'
    color-dark: '{colors.border-dark}'
    width: 1px
  state-recording:
    color-light: '{colors.recording-light}'
    color-dark: '{colors.recording-dark}'
  state-warning:
    color-light: '{colors.warning-light}'
    color-dark: '{colors.warning-dark}'
  state-success:
    color-light: '{colors.success-light}'
    color-dark: '{colors.success-dark}'
  state-danger:
    color-light: '{colors.danger-light}'
    color-dark: '{colors.danger-dark}'
---

# Tracet — Design Spine

This file owns how Tracet looks. `EXPERIENCE.md` owns how it works. These spines win on conflict with any mockup, wireframe, screenshot, imported artifact, or historical implementation.

## Brand & Style

Tracet looks like a professional diagnostic instrument: restrained, exact, and trustworthy under pressure. It is calm rather than playful, technical without becoming cryptic, dense where comparison matters, and spacious around decisions. The interface tells the truth about missing evidence and protects sensitive evidence without alarmist or congratulatory decoration.

The first visual signal on any recorder surface is capture state, not branding. Evidence, status, and next actions carry the composition. The popup, hostile-page HUD, full-tab workspace, Settings, and standalone Viewer are one product, not separate visual identities.

Tracet inherits source-owned `shadcn/ui` primitives built on Radix behavior and styled through project-owned CSS variables generated from this file. Familiar icons are Lucide. Native media, file, and accessibility controls take precedence when they provide better behavior. No second component system or screen-specific primitive replacement is permitted.

## Colors

The neutral canvas carries almost the whole interface. Light mode uses `{colors.canvas-light}`, `{colors.surface-light}`, and `{colors.surface-subtle-light}`; dark mode uses `{colors.canvas-dark}`, `{colors.surface-dark}`, and `{colors.surface-subtle-dark}`. Borders, not chromatic fills, organize normal structure.

- **Text:** `{colors.text-light}` / `{colors.text-dark}` for primary content; `{colors.text-muted-light}` / `{colors.text-muted-dark}` only for supporting content that still passes WCAG 2.2 AA.
- **Focus:** `{colors.focus-light}` / `{colors.focus-dark}` for links, selected timeline items, and the required two-pixel keyboard focus treatment. Never recording status.
- **Recording:** `{colors.recording-light}` / `{colors.recording-dark}` only for active recording and the ordinary Stop affordance. Never a brand accent or decorative background.
- **Warning:** `{colors.warning-light}` / `{colors.warning-dark}` for degraded capture, storage pressure, privacy warnings, consent-required readiness, and update impact requiring review. Never general emphasis.
- **Success:** `{colors.success-light}` / `{colors.success-dark}` for completed persistence/download and healthy stream status. Never primary controls or false all-clear states.
- **Danger:** `{colors.danger-light}` / `{colors.danger-dark}` for destructive actions and failed operations. Never ordinary recording emphasis.
- **Borders:** `{colors.border-light}` / `{colors.border-dark}` for dividers, control boundaries, table structure, and low-level separation.

Every semantic color is paired with icon, text, or pattern. All load-bearing foreground/background combinations pass WCAG 2.2 AA in light, dark, and forced-colors adaptations. Semantic colors retain their declared meaning across every surface.

### Forced-colors adaptation

`forced-color-adjust: auto` is the default. Native controls keep their platform mapping. Custom regions use the following system-color contract; semantic meaning continues through text, icon, border style, or pattern rather than a preserved brand color.

| Element/state | System-color mapping | Required non-color treatment |
| --- | --- | --- |
| Canvas and normal text | `Canvas` / `CanvasText` | Region hierarchy remains visible through spacing and headings. |
| Buttons and inputs | `ButtonFace`, `ButtonText`, `ButtonBorder` | Disabled state uses native disabled semantics and visible text. |
| Links | `LinkText` | Underline remains visible. |
| Keyboard focus | Two-pixel `Highlight` outline with `Canvas` separation | Focus and selection never share the same outline shape. |
| Selected row/event | `Highlight` / `HighlightText` | Selection icon and `aria-selected` remain present. |
| Recording | `CanvasText` | `REC` text plus recording icon; never color alone. |
| Warning/degraded | `CanvasText` with two-pixel dashed border | Warning icon and exact state label. |
| Failure/destructive | `CanvasText` with two-pixel double border | Failure/destructive icon and explicit verb. |
| Disabled control | `GrayText` / `ButtonBorder` | Described reason remains visible. |
| Timeline gap/degradation | `GrayText` dashed/hatch pattern | Gap label and start/end time remain exposed. |
| Selected-time cursor | `Highlight` solid two-pixel line | Named current-time output remains available. |

`forced-color-adjust: none` is prohibited except for a narrowly reviewed timeline/media mark that cannot be expressed with a system color; any exception must still implement the table's pattern and text requirements.

## Typography

The UI family is Inter with the declared system fallback stack. It serves navigation, labels, descriptions, and commands through `{typography.workspace-heading}`, `{typography.popup-heading}`, `{typography.panel-heading}`, `{typography.body}`, `{typography.label}`, and `{typography.supporting}`.

The data family is JetBrains Mono with its declared monospace fallback stack. `{typography.data}` and `{typography.data-small}` serve elapsed time, timestamps, methods, status codes, URLs, identifiers, payloads, storage quantities, policy versions, and application versions. Timers and numeric columns use tabular numerals. A failed bundled-font load must not change control sizes, row heights, timer width, or line boxes.

Type sizes are limited to 12, 14, 16, 20, 24, and 32 px. Letter spacing is zero. Uppercase is limited to short protocol tokens such as `GET` or `REC`; no viewport-width scaling or hero typography.

All fonts are bundled locally, subset where practical, and recorded with licenses. No surface requests a remote font at runtime.

## Layout & Spacing

The four-pixel rhythm in `{spacing.1}`–`{spacing.7}` governs all surfaces. Compact related controls use `{spacing.1}`–`{spacing.3}`; group boundaries use `{spacing.4}`–`{spacing.5}`; major workspace regions use `{spacing.6}`–`{spacing.7}`.

The popup is fixed at `{components.popup.width}`. Its Ready essentials fit without scrolling at 360 × 520; the dedicated consent step may scroll its information while its heading and actions remain visible. The HUD is `{components.hud.height}` high in every state, varies only between `{components.hud.width-min}` and `{components.hud.width-max}`, and keeps timer and Stop geometry fixed.

At desktop widths, Review uses media/timeline in the main column and a `{components.inspector.width}` Inspector. Timeline geometry never changes due to filtering, playback, selection, or capability mode. Workspaces use full-width bands, dividers, and one selected-detail panel rather than nested cards.

## Elevation & Depth

Base surfaces use `{components.divider}` before shadow. The HUD has exactly one restrained shadow to separate it from arbitrary host content. Popovers and dialogs sit one elevation level above their anchor. Nested shadows, glowing controls, and shadow-based hierarchy are prohibited.

## Shapes

Controls use `{rounded.sm}`; panels, dialogs, and the HUD use `{rounded.md}`. `{rounded.full}` is reserved for compact state labels and filter tokens. The recording indicator is the only circular element. Action controls are rectangular buttons or icon buttons; there is no oversized circular Record control.

## Components

Visual behavior shared by every primitive: `{components.control}` sizing, `{components.focus-treatment}` focus treatment, semantic colors only for declared state, visible control boundaries in forced colors, and no icon-only naming. Behavioral rules live in `EXPERIENCE.md`.

| Component | Visual specification |
| --- | --- |
| Button | Rectangular `{rounded.sm}` control; normal height `{components.control.height}`, primary height `{components.control-primary.height}`; one dominant primary per decision surface. |
| Input | `{components.control.height}`, `{rounded.sm}`, visible border, UI text; invalid state combines warning/error text and icon. |
| Textarea | Input treatment with content-driven vertical size; no ornamental container. |
| Label | `{typography.label}`; consequence/help copy uses `{typography.supporting}`. |
| Checkbox | Native/Radix geometry with visible checked, unchecked, disabled, focus, and forced-colors states. |
| Switch | Compact control inside an unframed option row; state has non-color semantics. |
| RadioGroup | Stacked unframed choices with persistent label and consequence. |
| Select | Input geometry; current value visible without opening. |
| Slider | Persistent track/thumb with `{components.focus-treatment}`; never hover-only. |
| Tabs | Divider-based selection; selected state uses focus color plus shape/text. |
| DropdownMenu | One elevated surface, `{rounded.md}`, no nested shadow. |
| Dialog | `{rounded.md}` surface one elevation above canvas; stable heading/action regions. |
| AlertDialog | Dialog treatment; destructive semantic appears only on destructive confirmation; Cancel remains visually safe. |
| Sheet | Full-height responsive panel using borders, not card nesting. |
| Popover | One elevation above anchor; compact grouped detail. |
| Command | Input and result rows use standard control/table geometry. |
| Table | `{components.table-row.height}` rows, aligned columns, divider structure, no decorative row cards. |
| Badge | `{rounded.full}` only for compact state labels; always includes text. |
| Alert | Unframed inline operational state with icon, outcome, preserved data, and action. |
| Progress | Stable geometry with adjacent stage text; reduced motion removes decoration. |
| Skeleton | Matches final row/control geometry exactly to prevent shift. |
| ScrollArea | Used only where content can legitimately scroll; visible focus and native-feeling overflow. |
| Separator | `{components.divider}`. |
| Tooltip | Clarifies truncated text or familiar icon; never contains required-only information. |
| Collapsible | Keeps trigger and state visible; does not hide blocking information. |
| ContextMenu | Same visual vocabulary as DropdownMenu; every action also has a non-context-menu path. |
| Toast | Compact acknowledgement; actionable failures remain inline. |
| WorkspaceShell | Neutral canvas, `{components.toolbar}` top bar, divider-separated regions, optional responsive Inspector. |
| SessionTable | Table geometry with stable rows/skeletons and non-color health/export states. |
| RecorderControlBar | HUD geometry; state icon/time, fixed command positions, one restrained shadow. |
| ReviewWorkspace | Shared media/timeline/evidence/Inspector composition; Viewer capability removal does not leave gaps. |
| TimelineEvent | Data typography, stream icon, semantic outcome, fixed time geometry. |
| ExportReview | Divider-separated privacy projection and action footer; no celebratory success treatment. |
| OperationalState | One visual grammar for empty, loading, degraded, error, recovery, read-only, and unsupported states. |
| StateIndicator | Icon + text + semantic color; no green/red dot alone. |
| CaptureOptionRow | Compact label, one-line consequence, Switch; no feature card. |
| CaptureHealthPopover | Per-stream text rows with status, last event time, and failure explanation. |
| PlaybackControlBar | Sole playback command surface, immediately below a native `<video>` without its `controls` attribute; persistent rectangular/icon controls, no hover reveal or duplicate native controls. |
| TimelineLane | Fixed scale and height, event clusters, gap pattern, selected-time cursor. |
| EvidenceRow | Stable table/grid row with timestamp, stream icon, summary, severity/outcome. |
| Inspector | Structured fields first, raw data second, divider-separated actions. |
| PrivacyWarning | Warning token plus stream/field-class text and explicit resolution actions. |
| DestructiveDialog | Names affected data; danger reserved for confirm, neutral Cancel visually precedes it. |

## Do's and Don'ts

| Do | Don't |
| --- | --- |
| Keep diagnostic information aligned and scannable. | Use gradients, glow, blobs, illustrations, or hero type. |
| Use status color sparingly with text/icon/pattern. | Use red for ordinary emphasis or blue for every action. |
| Preserve dimensions while state and capability change. | Move controls when labels/status change. |
| Show missing evidence and what remains useful. | Show empty media frames that appear to be loading. |
| Preview the protected export projection before download. | Call a file safe because automatic detection ran. |
| Keep popup, HUD, workspace, Settings, toolbar, and Viewer visually continuous. | Create surface-specific visual systems or decorative cards. |
| Keep success quiet and truthful. | Use bouncing checks, confetti, or celebrate while warnings remain. |
| Use locally bundled assets only. | Load remote fonts, icons, images, scripts, or styles. |
