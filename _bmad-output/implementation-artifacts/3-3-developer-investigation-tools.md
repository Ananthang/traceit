# Story 3.3: Developer Investigation Tools

Status: ready-for-dev

## Story

As a Developer,
I want to filter, inspect, copy, and control playback speed while investigating a Report,
so that I can efficiently find the specific evidence relevant to my bug.

## Acceptance Criteria

1. **Given** a Report fully validated and normalized by Stories 3.1–3.2, **when** the Developer investigates, **then** Evidence can be combined-filtered by stream, severity, request method, outcome/status, and free text; clearing/applying a filter preserves playback position, and zero results keeps the grid focused, announces zero, and places `Clear filters` next in Tab order. (FR-27, AC-27.1..AC-27.4, AC-27.8, UX-315..UX-316)
2. **Given** a result is selected, **when** the Developer inspects it, **then** structured fields and then raw inert data appear in Inspector; `Copy sanitized summary` copies only the current protected projection and cannot reveal excluded/redacted data or legacy-unavailable values. (AC-27.6, AD-9, UX-257)
3. **Given** video is present, **when** the Developer changes speed or seeks/selects evidence, **then** the native `Session recording` video and sole `Playback controls` remain synchronized to the shared session clock; filter changes never move playback. (AC-27.4..AC-27.5, AD-6, UX-307..UX-309)
4. **Given** keyboard or assistive-technology use, **when** Evidence is navigated, **then** it is one Tab stop named `Evidence`, keeps DOM focus on the grid, uses `aria-activedescendant`, stable row IDs/index/selection and the exact Up/Down/Home/End/PageUp/PageDown model; each row owns the fixed Timestamp/Stream/Summary/Severity/Outcome gridcells and all detail/actions are keyboard reachable. (AC-27.7, UX-310..UX-317, UX-361..UX-365)
5. **Given** the 10,000-event golden Archive, **when** render/filter/selection/seek operations run on the versioned reference profile, **then** the Viewer remains interactive and each filter, selection, and seek command meets 100 ms p95, without sacrificing the accessibility model. (NFR-3, AC-NFR-3.1, §13.2 fixed policy)
6. **Given** the Viewer capability contract, **when** the workspace renders, **then** playback/filtering/selection/Inspector/`Copy sanitized summary` are present, while Marker editing, protection/redaction/exclusion/undo/reset, privacy acknowledgements, Export/re-export, Settings, and Chrome actions are completely absent with no disabled control, empty menu group, or changed timeline geometry. (AD-13, UX-255..UX-258, UX-372..UX-373)

## Tasks / Subtasks

- [ ] Build pure investigation projections/use cases (AC: 1-3, 5)
  - [ ] Reuse Story 1.7's calibrated session time normalization and Story 1.22's browser-neutral Review model/components; do not create a second timeline algorithm.
  - [ ] Implement indexed combined predicates for stream/severity/method/outcome/status/text over normalized current-domain events.
  - [ ] Model filter, selected row, Inspector, playback position/rate, and follow-selection as ephemeral Viewer state only; never write the Archive or IndexedDB.
  - [ ] Preserve playback and selection deterministically across filters; when selection disappears choose the first result without moving DOM focus.
  - [ ] Route copy through Epic 2's protected projection/summary formatter and explicitly handle unavailable legacy fields.
- [ ] Complete shared workspace components under Viewer capabilities (AC: 2-4, 6)
  - [ ] Extend `ReviewWorkspace`, `PlaybackControlBar`, `TimelineLane`, `EvidenceRow`, and `Inspector`; inject a validated `viewer` capability discriminant with deny-by-default behavior.
  - [ ] Use native `<video>` without native `controls`, accessible name `Session recording`; the one `Playback controls` group owns play/pause/seek/previous/next/speed/volume/full-screen.
  - [ ] Keep `Playback position` a non-live `<output>` and prevent selection/filter updates from generating speech churn.
  - [ ] Make all prohibited Viewer capabilities structurally unrenderable, not merely hidden or disabled.
- [ ] Implement the virtualized accessible Evidence grid (AC: 1, 4, 5)
  - [ ] One grid Tab stop; stable DOM IDs and logical active row independent of virtualization; exact column names/order and five gridcells per row.
  - [ ] Implement exact keyboard behavior and contained named scrolling; no CSS structure selectors or two-dimensional page scroll.
  - [ ] Preserve active row and row count through filtering and empty results; announce result-count changes once through the owned mechanism.
  - [ ] Meet the p95 budget with measured rendering/indexing, not by truncating results or omitting accessible rows/counts.
- [ ] Add complete evidence (AC: 1-6)
  - [ ] Unit tests for every filter alone/in combination, special text, missing legacy fields, protection leakage, selection preservation/fallback, speed/clock mapping, and Viewer immutability.
  - [ ] Component/Playwright tests for exact roles/names, prohibited-control absence, grid keyboard/focus/ownership, empty result, native media semantics, copy, and stable geometry.
  - [ ] Performance test the canonical 10,000-event signed fixture on the recorded profile and retain p50/p95/results; a missing profile remains Unverified.
  - [ ] Run Viewer Chromium/Firefox/WebKit targets, universal accessibility axes, offline/egress and Viewer-isolation checks; register evidence in the verification manifest.

## Dev Notes

### Developer Context and Scope

- Requires successful Story 3.1 quarantine and Story 3.2 normalization. The UI must never see hostile or legacy wire shapes.
- Reuse Story 1.22's local Review investigation components and Story 2.1's protected projection. This story adds the Viewer read-only capability subset and Developer-oriented controls; it does not fork the product into a second UI.
- The repository is greenfield at context-creation time. Inspect actual prior story implementations before editing; reuse established filter/timeline/summary/capability contracts and file names.
- In scope: investigation behavior at supported desktop widths and its accessibility/performance. Story 3.4 owns standalone packaging and complete responsive distribution behavior.

### Architecture Compliance and Reuse

- Viewer state is ephemeral; imported Reports are immutable. No repository mutation, redaction, export, settings, or Chrome commands are permitted.
- `src/ui/capabilities/contract.ts` is the sole runtime-validated capability union. Shared components default to no capability and cannot inspect Chrome availability or infer the surface from globals.
- Shared timeline ordering and media reconciliation come from AD-6. Equal offsets order lifecycle, marker/action, console, then network completion; do not sort by displayed strings or raw source epoch alone.
- Copy reads the same protected projection as Review/Export and formats inert text. Never copy raw hidden/redacted values, internal parser objects, or full origins when the privacy policy permits only sanitized host/classification.
- Keep domain/use cases React/browser-neutral; UI owns interaction only. Introduce no new state library or virtualization dependency unless Phase 0/earlier stories already selected it or an ADR proves boundary, bundle, license, vulnerability, offline, and performance fit.

### Planned File Ownership

- UPDATE after inspection: `src/app/viewer/**`, `src/use-cases/review/**`, `src/domain/review/**`, `src/ui/capabilities/contract.ts`, shared components in `src/ui/components/**`, and verification manifest.
- NEW focused logic only if absent: `src/use-cases/review/filter_evidence.ts`, `src/use-cases/review/select_evidence.ts`, Viewer ephemeral store under `src/app/viewer/`, and matching unit/component/e2e/accessibility/performance tests.
- Do not import from `src/app/workspace/`; both surfaces consume shared use cases/components. No generic `utils` or Viewer-only duplicate composite.

### UX and Accessibility Guardrails

- Exact present Viewer capability names: `Copy sanitized summary` and group `Playback controls`. All Review-only registry rows must be absent, including keyboard shortcuts and overflow entries.
- Evidence is `grid` named `Evidence`, one Tab stop, with `aria-rowcount`, `aria-activedescendant`, stable row IDs, `aria-rowindex`, and `aria-selected`. Headers are `Timestamp`, `Stream`, `Summary`, `Severity`, `Outcome` in order.
- Narrow/zoomed tables use named, keyboard-scrollable contained viewports; preserve focus when modes change. Filter/result announcements deduplicate by canonical event/revision where applicable.
- Apply DESIGN's quiet diagnostic grammar: fixed timeline geometry, tabular data typography, text/icon/pattern state cues, 2px visible focus, no gradients/glow/decorative cards, local assets only.

### Testing and Completion Guardrails

- NFR-3 is a measured acceptance condition: 10,000 real normalized events, p95 under 100 ms for filter/selection/seek, reference hardware/browser/workload recorded. A local anecdotal pass is not evidence.
- Test every allowed and prohibited capability. Absence tests must search all direct, shortcut, menu, and overflow paths.
- Verify keyboard plus screen-reader ownership under virtualization and both empty/present result sets. Automated axe does not replace manual supported AT evidence.
- Run the shared Definition of Done and all relevant Story 3.1/3.2 regression suites; zero provisional/deferred/unverified owned identifiers is required before release.

### Latest Technical Information

- WCAG 2.2 remains the binding accessibility Recommendation. Follow the project's more specific grid/focus registry where it is stricter.
- Preserve exact pinned React/Vite/Test stack and lockfile; do not upgrade or add a grid package just because a newer option exists.
- Git intelligence at context creation contains only the initial repository commit; there is no existing implementation pattern that can override the architecture or completed prerequisite-story contracts.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 3.3, UX-DR10]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-27, NFR-3, NFR-14..NFR-15, §13.2]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-1, AD-6, AD-9, AD-10, AD-13..AD-16, AD-18]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — capability matrix, UX-255..UX-258, UX-307..UX-319, UX-361..UX-365, Flow 2]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md` — ReviewWorkspace, PlaybackControlBar, EvidenceRow, Inspector]
- [WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/)

## Dev Agent Record

### Agent Model Used

GPT-5.6 Codex

### Debug Log References

- Context creation only; implementation has not started.

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.
- Story file validated against the create-story quality checklist; status is `ready-for-dev`.

### File List

- `_bmad-output/implementation-artifacts/3-3-developer-investigation-tools.md`
