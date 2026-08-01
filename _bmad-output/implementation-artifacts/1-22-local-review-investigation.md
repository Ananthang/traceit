# Story 1.22: Local Review Investigation

Status: ready-for-dev

## Story

As a Tester,
I want to play media, navigate a shared timeline, inspect/filter streams, and edit session details and markers,
so that I can investigate locally before exporting.

## Acceptance Criteria

1. **AC-20.1:** Review plays captured media through native media semantics plus one persistent `PlaybackControlBar`; controls never disappear or duplicate native controls.
2. **AC-20.2:** The shared timeline renders markers, actions, console severity, network outcomes, pause gaps, and degradation intervals on Story 1.7's stable scale/tie order.
3. **AC-20.3 / AC-20.4 / AC-20.5:** Selecting a timeline/list event highlights it, reveals Inspector detail, seeks media to the same offset when follow-selection is enabled, and keeps adjacent events visible.
4. **AC-20.6 / AC-20.7:** Title/context edits and marker add/rename/remove operations persist durably through typed use cases and survive reload.
5. **AC-20.8:** A no-media/partial session remains fully usable for technical investigation and explicitly explains missing media rather than rendering a fake loading frame.
6. Review exposes original local evidence at this stage; Epic 2 Story 2.1 owns reversible protection. This story must not implement destructive mutation, redaction, exclusion, or export.

## Tasks / Subtasks

- [ ] Build Review projections and use cases (AC: 2-5)
  - [ ] Read finalized/partial session, clock, health/gaps, event streams, media metadata, and marker/title/context state from canonical repositories.
  - [ ] Implement synchronized selection/follow-selection and durable metadata/marker commands without mutating immutable evidence.
- [ ] Build the Workspace Review composition (AC: 1-6)
  - [ ] Implement `ReviewWorkspace`, `PlaybackControlBar`, `TimelineLane`, `EvidenceRow`, and `Inspector` from source-owned primitives/tokens.
  - [ ] Use native `<video>` named `Session recording` without its `controls` attribute plus the sole `Playback controls` group containing Play/Pause, Seek, non-live Playback position, Previous/Next event, speed, volume, and Full screen; disclose absent captions/transcripts and handle missing/unavailable media explicitly.
  - [ ] Preserve the exact surface/capability contract so the later Viewer can reuse investigation components without recorder-only mutation controls.
- [ ] Implement responsive/accessibility behavior (AC: 1-5)
  - [ ] Support Review at 1440, 1280, 1100, and 768 widths, keyboard operation, one-tab-stop Evidence grid semantics where applicable, visible focus, 200% zoom, forced colors, and reduced motion.
  - [ ] Keep timeline geometry stable through filtering, playback, selection, and Inspector mode changes.
  - [ ] Implement the one-Tab-stop `Evidence` grid with `aria-activedescendant`, row count/index/selection, Arrow/Home/End/Page navigation, stable row IDs through virtualization, deterministic empty-result focus, and contained named horizontal scrolling where required.
- [ ] Add investigation verification (AC: 1-6)
  - [ ] Cover ready/partial/missing-video states, every stream/filter, selection/seek synchronization, metadata/marker reload, accessible names/announcements, and prohibited protection/export controls.

## Dev Notes

### Developer Context and Guardrails

- Workspace owns Review. Shared components receive the validated recorder/Viewer capability union from `src/ui/capabilities/contract.ts`; they never inspect Chrome availability directly.
- IndexedDB evidence is append-only. Title/context and markers use their authorized repository records/projections; never rewrite captured event/media payloads.
- This story intentionally shows unprotected local evidence. Do not pre-empt Story 2.1 with irreversible deletion or ad hoc redaction.
- Partial Review keeps a persistent Capture Health banner and renders exact pause/degradation/gap intervals. Filtering never changes the time scale; selecting a filtered event retains adjacent context and seeks only when `Follow selection` is enabled.
- **Ownership:** this story owns `AC-20.1`–`AC-20.8`. `AC-11.5`, accessibility criteria, and applicable `UX-48`–`UX-54`, `UX-76`–`UX-79`, `UX-89`–`UX-92`, `UX-96`, `UX-114`–`UX-118`, `UX-125`–`UX-126`, and `UX-307`–`UX-319` are explicit regression/UX evidence; Story 3.3 owns `AC-NFR-3.1` and Developer-specific investigation additions.
- At implementation time, inspect actual earlier-story file names/contracts before edits; this batch-created story cannot include future review feedback or implementation learnings.

### Project Structure Notes

- Expected areas: `src/app/workspace/`, `src/use-cases/review/`, `src/use-cases/projections/`, `src/domain/review/`, repositories, `src/ui/capabilities/`, `src/ui/components/`, `src/ui/icons/`, and component/E2E/accessibility tests.
- UI never becomes product-state authority; keep domain/use-case behavior testable without React.

### Testing Requirements

- Use accessible roles/names from the UX registry, not CSS structure or arbitrary waits. Cover light/dark/forced-colors/reduced-motion, keyboard/screen reader, 200% zoom, and the Review viewport matrix.
- Verify workspace focus survives Inspector layout changes at 1440, 1280, 1100, and 768 CSS px; below-width Viewer behavior is outside this recorder Review story.
- Bind evidence to `AC-20.*`, `AC-NFR-14.1`, `AC-NFR-15.1`, and relevant UX matrix identifiers; maintain 100% changed-code coverage.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 1.22, UX-DR3, UX-DR10, UX-DR15]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-20, NFR-14, NFR-15]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-3, AD-6, AD-13, AD-18]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md` — ReviewWorkspace and component specifications]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — Review states, capability/locator matrix, responsive and accessibility contracts]

## Story Completion Status

Ultimate context engine analysis completed - comprehensive developer guide created.

## Dev Agent Record

### Agent Model Used

Not yet implemented.

### Debug Log References

None — story creation only.

### Completion Notes List

- Implementation and verification pending.

### File List

- To be completed by the dev agent.
