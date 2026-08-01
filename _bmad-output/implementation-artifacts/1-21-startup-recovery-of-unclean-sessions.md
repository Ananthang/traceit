# Story 1.21: Startup Recovery of Unclean Sessions

Status: ready-for-dev

## Story

As a Tester,
I want startup to detect an unclean session and offer Recover, Review Partial Session, or Delete,
so that a crash cannot silently destroy or falsely complete my evidence.

## Acceptance Criteria

1. **AC-18.1:** Startup reconciliation identifies every session in a non-terminal or incomplete-finalization state from durable records.
2. **AC-18.2:** A recovery-available projection presents Recover, Review Partial Session, and Delete as distinct keyboard-operable actions.
3. **AC-18.3:** Recover resumes the Story 1.20 reconstruction/finalization path and never sets `ready` until every expected stream is durably finalized.
4. **AC-18.4 / AC-NFR-8.1:** A session that cannot fully finalize becomes `partial`, with per-stream completeness and explicit gaps while preserving all useful evidence.
5. **AC-18.5:** Delete requires a destructive confirmation naming the session and executes through a resumable durable tombstone, never an immediate best-effort purge.
6. Recovery choices are idempotent and revision-bound; duplicate/stale actions cannot race into contradictory outcomes.

## Tasks / Subtasks

- [ ] Implement startup reconciliation and recovery use cases (AC: 1, 3, 4, 6)
  - [ ] Classify non-terminal sessions and unfinished Stop/finalize/delete intents using the canonical lifecycle/schema contracts.
  - [ ] Route Recover through reconstruction and pending finalization; derive `ready`/`partial` from selected streams and durable gaps.
  - [ ] Never silently reacquire a source or permission during Recover. If the original capability/producer cannot be safely resumed without a new user gesture, finalize preserved evidence as `partial` with an exact gap and next action.
  - [ ] Reject stale/competing choices with stable typed outcomes and no destructive side effects.
- [ ] Implement resumable deletion seed (AC: 5, 6)
  - [ ] Add tombstone state/progress/continuation to the canonical schema only when this story needs it.
  - [ ] Reconcile FR-18 with AD-4 explicitly: recovery-flow Delete is an affirmative named command, not automatic selection. After confirmation, CAS the recoverable session to a deletion/tombstone state before removal; retention/background selection must still exclude recoverable sessions.
  - [ ] Make deletion restartable and prevent a deleted session from reappearing as recoverable; retain failure/progress truth durably.
- [ ] Build recovery UI states (AC: 2, 4, 5)
  - [ ] Use Popup/Workspace `OperationalState` and `DestructiveDialog` contracts with exact affected-data naming, safe Cancel precedence, focus restoration, and exactly-once announcements.
- [ ] Verify every interruption and choice (AC: 1-6)
  - [ ] Seed sessions interrupted during recording, pause, Stop persistence, producer drain, terminal commit, and deletion; restart repeatedly and assert deterministic outcomes.

## Dev Notes

### Developer Context and Guardrails

- Reuse Story 1.20 reconstruction and Story 1.17 finalization. Recovery is orchestration over existing durable contracts, not an alternate lifecycle.
- `Review Partial Session` must preserve and label gaps; it may not invent empty evidence, suppress warnings, or promote to `ready`.
- Before opening Review Partial Session, durably stop/finalize or terminate every still-live producer so the reviewed snapshot cannot continue changing behind the user.
- The tombstone mechanism is intentionally established here for reuse by Stories 2.5 and 2.6. Keep it generic and repository-owned, but avoid implementing their Library/retention UI scope now.
- Deletion is material and must require an explicit named confirmation. No background cleanup may infer consent from recovery availability.
- **Ownership:** this story owns `AC-18.1`–`AC-18.5`. Idempotent revision binding and tombstones are architecture constraints; Stories 2.5–2.6 reuse and extend them without re-owning recovery choices.

### Project Structure Notes

- Expected areas: `src/use-cases/session/`, deletion domain/ports, canonical IndexedDB schema/repositories, Popup/Workspace recovery projection, shared destructive UI, and repository/browser/E2E tests.
- Keep all cross-context commands in `src/protocol/contract.ts`; validate revisions and session bindings before effects.

### Testing Requirements

- Cover multiple interrupted sessions, duplicate/stale choice commands, deletion interruption at every store, corrupt/unreadable records, partial useful evidence, focus/announcement behavior, and repeated startup reconciliation.
- Bind evidence to `AC-18.*` and `AC-NFR-8.1` with 100% changed-code coverage.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 1.21]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-18, NFR-8]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-3, AD-4, AD-5, AD-13]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — recovery available, partial, destructive-dialog, focus contracts]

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
