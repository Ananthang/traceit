# Story 2.5: Local Session Library Management

Status: ready-for-dev

<!-- Ultimate context engine analysis completed - comprehensive developer guide created. -->

## Story

As a Tester,
I want to list, reopen, rename, export, and delete my local Capture Sessions,
so that I can manage my recordings without hunting through files manually.

## Acceptance Criteria

1. Given local sessions exist, when `Session library` opens, then a table named `Capture sessions` lists each session's title, sanitized source, date, duration, size, status/Capture Health and gaps, and export state, with search and status filters. This owns AC-28.1.
2. Given a session row, when the Tester selects `Open session`, `Rename session`, `Export report`, or `Delete session`, then the command is bound to that stable `sessionId` and current revision and operates durably on that session only. Open enters Review; Export routes through Story 2.2; rename applies the canonical title rules. This owns AC-28.2–AC-28.5.
3. Given deletion is confirmed in an alert dialog named `Delete session` with initial focus on `Cancel`, when deletion runs, then it uses the shared resumable-tombstone workflow to remove session, events, chunks, health, review changes, and dependent records transactionally or preserve an actionable tombstone. It never performs an immediate untracked hard delete. This owns AC-28.6.
4. Given no sessions exist, when Library renders, then it shows `No sessions yet` and a `Start recording` action. Given a corrupt/unreadable session exists, it remains visible with Recover and Delete rather than being hidden. This owns AC-28.7–AC-28.8.
5. Given a session changes through capture finalization, recovery, rename, export, deletion progress, or another extension surface, when its durable projection revision changes, then Library updates without manual refresh while preserving valid search/filter/selection/focus state.
6. Given a deletion tombstone remains or fails, when Library renders, then the row remains visible with exact preserved-data/cause language and one registered Retry path; the row is removed and deletion announced only after durable completion.
7. Given a deleted row is durably removed, when focus is restored, then focus moves to the next `Session actions for {title}`, then previous, then `Session library` heading in that deterministic order, and storage use refreshes without hiding other rows.

## Tasks / Subtasks

- [ ] Extend the canonical session-list projection/query (AC: 1, 4, 5)
  - [ ] Extend `SessionListItem` in `src/use-cases/projections/contract.ts` with only required discriminated states/summary fields; derive values from canonical repositories.
  - [ ] Implement query, search, status filter, stable deterministic sort/pagination or virtualization, and durable change subscription/reconciliation.
  - [ ] Preserve corrupt/unreadable/tombstone rows as typed projections instead of dropping records that fail normal hydration.
- [ ] Implement session-scoped commands (AC: 2)
  - [ ] Reuse existing Review open and session metadata update use cases; validate title at 120 Unicode grapheme clusters, trim surrounding whitespace, and reject control characters.
  - [ ] Route Library export to Story 2.2's mandatory gate; no direct Archive writer call.
  - [ ] Carry idempotency key and expected revision; return stable conflict/not-found/invalid-state outcomes.
- [ ] Consolidate deletion as one resumable workflow (AC: 3, 6, 7)
  - [ ] Reuse and extend Story 1.21's recovery Delete mechanism; one deletion use case must serve recovery, manual Library deletion, and later retention deletion.
  - [ ] Model tombstone target stores, progress/checkpoint, attempt/revision, last typed failure, and completion. Resume at startup/reconciliation safely.
  - [ ] Reject tombstone creation while a session is active, processing, or recoverable as required by final AD-4. If Story 1.21 exposes recovery-flow Delete, reuse its explicit abandon/discard transition so the session first leaves recoverable state under durable revision control, then enter the shared tombstone workflow.
  - [ ] Remove every session-owned store or leave a visible retryable tombstone; never declare success while dependent rows/blobs remain.
- [ ] Build the source-owned Library experience (AC: 1–7)
  - [ ] Reuse `WorkspaceShell`, `SessionTable`, `OperationalState`, menu, input/select, and `DestructiveDialog` components and exact accessible names.
  - [ ] Cover empty, loading, populated, storage-pressure, corrupt/unreadable, and resumable-deletion states at 1440/1280/768 px.
  - [ ] Preserve filters and deterministic focus across open/return, rename, live updates, and delete completion.
- [ ] Add complete verification evidence (AC: 1–7)
  - [ ] Unit/repository-test projections, rename bounds/conflicts, search/filter/sort, corrupt hydration, multi-store deletion, interruption/restart/resume, idempotency, and rollback.
  - [ ] Browser/E2E-test finalization/live updates, Review round trip, mandatory export routing, manual delete, recovery delete reuse, and no manual refresh.
  - [ ] Accessibility-test table/menu/dialog roles/names, initial Cancel focus, keyboard/context-menu-equivalent paths, contained horizontal scroll, and post-delete focus.
  - [ ] Update traceability/verification ownership and retain 100% production-path coverage.

## Dev Notes

### Developer Context and Guardrails

- Library is a projection of IndexedDB product truth, not a separate persisted UI list. Do not copy full sessions into Zustand or `chrome.storage.local`.
- Reuse Story 1.21's tombstone concept and build one deletion application service. Three superficially similar delete implementations would violate AD-4 and make interruption behavior inconsistent. The final AD-4 prohibition on selecting a recoverable session wins; recovery-flow Delete must perform the canonical explicit state transition before tombstone creation.
- Every action binds opaque stable `sessionId` plus revision. Never use title, visible row index, filtered position, or source host as identity.
- Source display is privacy-sanitized. NFR-36 forbids full origins when a host/domain classification suffices.
- Library export is only an entry point into the Story 2.2 privacy gate. Re-export cannot bypass review because an old export exists.

### Architecture Compliance

- IndexedDB schema/repositories own sessions, tombstones, and all dependent evidence. Extend `schema.ts`; no parallel store declaration.
- `SessionListItem` and other surface projections are solely owned by `src/use-cases/projections/contract.ts` and runtime validated.
- Workspace owns Library. Popup can link to it but must not duplicate Library state/actions; Settings owns retention/storage controls.
- UI components own no product state and use source-owned primitives/tokens/Lucide icons only.
- All deletion/rename commands are idempotent or compare-and-swap conflict detected; stable errors name outcome/cause/preserved data/one action.

### Expected File Work

At authoring time the product tree did not yet exist. Read completed Epic 1 code in full, especially recovery deletion, schema, repository, projection, Workspace and Review modules. Expected scope:

- UPDATE `src/infrastructure/persistence/indexeddb/schema.ts`, existing session repositories/migrations, `src/use-cases/projections/contract.ts`, Story 1.21 deletion/recovery use case, and Story 1.22 Review navigation.
- UPDATE/CREATE Library under `src/app/workspace/` and shared `src/ui/components/session_table.tsx`, `workspace_shell.tsx`, `operational_state.tsx`, and `destructive_dialog.tsx`.
- EXTEND `src/use-cases/session/` for list/rename/delete/reconcile and matching domain ports; exact filenames follow existing snake_case conventions.
- TEST unit, repository, browser, E2E, accessibility, and synthetic session builders.

### Testing Requirements

- Seed ready, partial, active, processing, recoverable, corrupt, exported, never-exported, tombstoned, and failed-tombstone sessions; assert truthful columns/actions.
- Deletion fault injection after each store/checkpoint must either rollback transactionally or leave a resumable tombstone; restarting reconciliation must finish exactly once.
- Verify delete cannot target another row after filters/sort/live updates change. Duplicate delete/retry and stale revisions must be safe.
- Verify no full raw origin appears in list/store projection when sanitized host suffices.
- Full UI matrix and all existing Epic 1 recovery/Review regressions must pass; no CSS selectors, arbitrary waits, skipped cells, or retry-only evidence.

### Previous Story Intelligence

- Epic 1 Story 1.21 is the deletion predecessor; Story 1.22 is the Review/open predecessor. Story 2.2/2.4 own export review/operation.
- Because all implementation was pending during story creation, inspect actual prerequisite files, commits, and code-review corrections before starting and update the File List with real changes.

### Latest Technical Information

- Chrome documents that extension-origin IndexedDB is shared across extension pages, service workers, and offscreen documents; central repositories can therefore serve Library and runtime contexts without a UI mirror.
- Extension IndexedDB remains subject to quota and possible eviction unless separately addressed by the approved permission/persistence policy. Do not add `unlimitedStorage`—it is outside the current maximum permission baseline.
- Keep all code/assets packaged under Manifest V3 and preserve exact stack pins.

### Project Structure Notes

- Use `src/app/workspace/` for the Library surface, not a sibling app importing Review internals.
- Library and Review share use cases/components through explicit contracts; they do not import each other's entry points.
- Search/filter view state may be ephemeral or a preference per the existing Settings contract, but it is not session product truth.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-2.5-Local-Session-Library-Management]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-28-Session-Library]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-4--Lifecycle-mutations-are-transactional-and-idempotent]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-13--Product-surfaces-have-exclusive-workflow-ownership]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Flow-8--Maya-manages-local-sessions-without-hidden-loss-FR-28-RA-2]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md#Components]
- [Supporting source: _bmad-output/planning-artifacts/RECREATION-PLAN.md#Story-4.1-Session-Library-and-Durable-Deletion-S-401]
- [Chrome extension storage and IndexedDB guidance](https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies)

## Dev Agent Record

### Agent Model Used

OpenAI Codex (GPT-5)

### Debug Log References

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.

### File List

- _bmad-output/implementation-artifacts/2-5-local-session-library-management.md
