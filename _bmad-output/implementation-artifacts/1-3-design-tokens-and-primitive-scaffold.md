# Story 1.3: Design Tokens and Primitive Scaffold

Status: ready-for-dev

## Story

As a Tester,
I want the product's visual foundation—tokens, typography, source-owned primitives, and icons—established before screens are built,
so that every later UI story is visually and behaviorally consistent from the first pixel.

## Acceptance Criteria

1. Generated light/dark semantic tokens, forced-colors adaptations, and the approved 4px spacing scale are the only source of color and spacing values (UX-DR1).
2. Inter and JetBrains Mono are bundled locally with approved role sizes and tabular numerics; no remote font request occurs and fallback fonts preserve geometry.
3. shadcn CLI `4.8.2` generates the approved Button, Input, Textarea, Label, Checkbox, Switch, RadioGroup, Select, Slider, Tabs, DropdownMenu, Dialog, AlertDialog, Sheet, Popover, Command, Table, Badge, Alert, Progress, Skeleton, ScrollArea, Separator, Tooltip, Collapsible, ContextMenu, and Toast set into `src/ui/primitives/` with Radix behavior.
4. The CLI is bootstrap-only; generated primitives become reviewed source-owned code and own no product state.
5. Later Tracet composites live in `src/ui/components/` and build on the approved primitives/native controls, not ad hoc Raw Radix or screen-specific replacements.
6. Lucide React `1.27.0` is the sole in-app icon library through `src/ui/icons/`; named tree-shaken imports, decorative hiding, inherited accessible names, and separation from Chrome brand icons are enforced.

## Tasks / Subtasks

- [ ] Generate the token and typography system from final DESIGN.md (AC: 1, 2)
  - [ ] Generate project-owned CSS variables for every declared light/dark canvas, surface, text, border, focus, recording, warning, success, and danger token; prevent raw color/spacing literals in UI source.
  - [ ] Implement the 4/8/12/16/24/32/48px spacing scale, 6/8px radii, fixed control/toolbar/table/Popup/HUD/Inspector geometry, two-pixel focus treatment, and forced-colors system mappings/patterns.
  - [ ] Bundle licensed Inter and JetBrains Mono assets locally; configure only the approved 12/14/16/20/24/32px type scale, zero letter spacing, tabular timers/numeric columns, and geometry-stable fallback stacks.
- [ ] Bootstrap and take ownership of primitives (AC: 3, 4, 5)
  - [ ] Run only pinned shadcn CLI `4.8.2`, generate the complete inventory under `src/ui/primitives/`, then remove the CLI from runtime/build dependencies.
  - [ ] Normalize every primitive to final DESIGN/EXPERIENCE behavior: exact sizes, focus/disabled/error states, keyboard semantics, focus return, initial safe focus, non-color state, reduced motion, and forced colors.
  - [ ] Add an import rule so Radix is consumed only by source-owned primitives and product surfaces use primitives/composites or stronger native controls.
  - [ ] Provide state-free composite seams in `src/ui/components/` plus the browser-neutral capability contract seam; do not implement product screens or lifecycle state.
- [ ] Create the icon catalog (AC: 6)
  - [ ] Add named Lucide re-exports/wrappers in `src/ui/icons/`; decorative icons are hidden, meaningful icon controls receive their name from the control, and state always includes text/pattern.
  - [ ] Keep extension package/store brand icons outside the React icon catalog.
- [ ] Verify the UI foundation (AC: 1–6)
  - [ ] Add token snapshot/schema tests, raw-value/remote-asset/second-library scans, keyboard/focus component tests, axe checks, light/dark/forced-colors/reduced-motion renders, and fallback-font geometry checks.
  - [ ] Cover all primitive states including invalid values retained with cause/correction, disabled reason exposure, dialog/popover focus return, AlertDialog initial focus on Cancel, table semantics, and tooltip supplementary-only behavior.

## Dev Notes

### Developer Context and Guardrails

- Prerequisites: Story 1.1 toolchain and Story 1.2 contract/verification skeletons. Extend their actual import aliases, test projects, and verification manifest.
- `DESIGN.md` owns visuals; `EXPERIENCE.md` owns behavior. Both override mockups, screenshots, library defaults, and historical implementation.
- This is a foundation story, not permission to build Popup/HUD/Review. Primitives and composites own presentation/behavior only; product state remains in use cases/projections.
- Do not add Card to the default inventory, gradients, glow, decorative blobs, hero typography, nested shadows, oversized circular record controls, or a second icon/component system.

### Architecture Compliance

- UI imports browser-neutral capability/projection contracts. Components never inspect Chrome availability, IndexedDB, or lifecycle globals directly.
- Native media, file, form, and accessibility controls take precedence where semantics are stronger.
- Semantic colors have fixed meanings and always pair with text/icon/pattern. Success cannot render while an applicable warning/gap remains.

### File Structure Requirements

- NEW: `src/ui/tokens/generated/**`, local font/style assets, `src/ui/primitives/**`, `src/ui/components/**` seams, `src/ui/icons/**`, UI lint rules, and component/accessibility/visual test fixtures.
- UPDATE: package/lockfile, Tailwind/Vite integration, verification manifest, license inventory/notices. Never write tokens into individual surface folders.

### Testing Requirements

- Test every primitive by accessible role/name and behavior, not CSS structure. `data-testid` is prohibited unless the binding registry explicitly authorizes it.
- Verify WCAG 2.2 AA applicable contrast, visible logical focus, keyboard reach/operation/return, 200% zoom, forced colors, and reduced motion.
- Verify no runtime external request and that failed font load does not change control dimensions, timer width, row height, or line boxes.

### Previous Story Intelligence

- Story documents were produced before implementation. Read implemented Stories 1.1–1.2 and their reviews before changing configs or aliases; do not regenerate over user-owned or reviewed source.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-1.3-Design-Tokens-and-Primitive-Scaffold]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md#Colors]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md#Components]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Component-Patterns]
- [Source: _bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-UX-DESIGN.md#2-Experience-Foundation] (UX-01–UX-07)
- [Source: _bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-UX-DESIGN.md#14-Accessibility-Floor] (UX-103–UX-113)
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-18--One-source-owned-UI-system-serves-every-surface-ADOPTED]

## Story Completion Status

- Status set to `ready-for-dev`.
- Ultimate context engine analysis completed - comprehensive developer guide created.
- Sprint status intentionally unchanged.

## Dev Agent Record

### Agent Model Used

OpenAI GPT-5.6

### Debug Log References

### Completion Notes List

- Final visual, behavior, accessibility, ownership, and anti-drift contracts are included.

### File List

- To be populated by the implementing dev agent.
