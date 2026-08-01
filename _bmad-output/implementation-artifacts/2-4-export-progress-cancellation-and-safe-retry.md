# Story 2.4: Export Progress, Cancellation, and Safe Retry

Status: ready-for-dev

<!-- Ultimate context engine analysis completed - comprehensive developer guide created. -->

## Story

As a Tester,
I want to see export progress, cancel before download, and retry safely,
so that a large export never feels stuck or causes loss of my source session.

## Acceptance Criteria

1. Given an export is running, when the Tester observes Export Review, then a `progressbar` named `Export progress` reports stable named stages and determinate value where knowable; reduced motion removes decorative animation but preserves stage/value. This owns AC-24.1.
2. Given final download has not been offered, when the Tester selects `Cancel export`, then cancellation is idempotently requested, no partial file is delivered, writer/temporary output cleanup completes, and the source Capture Session remains unchanged and exportable. This owns AC-24.2–AC-24.4.
3. Given export fails at any stage, when failure is rendered, then it states the failed outcome, known/unknown cause, that the source session is preserved, and exactly one `Retry` action; no success or downloadable Report is shown. This owns AC-24.5 and NFR-33.
4. Given export succeeds, is cancelled, fails, or the workspace closes during export, when cleanup runs, then every writer is closed/aborted, incomplete temporary output is removed, and each temporary delivery object URL is revoked exactly once without touching source evidence. This owns AC-24.6.
5. Given export succeeds, when delivery becomes available, then the browser is offered one complete `.traceit` download with a deterministic sanitized filename derived from session title and session date; the download is not exposed until Story 2.3 self-validation completes.
6. Given the Tester retries after failure/cancellation with the same still-current reviewed snapshot, when export completes, then output satisfies Story 2.3 determinism. If the protected projection/review inputs changed, retry routes through Story 2.2 again instead of reusing stale authorization.
7. Given duplicate Cancel/Retry/progress messages, worker restart, workspace navigation, stale export IDs, or forged protocol payloads, when handled, then commands are validated, bound to one export attempt/revision, idempotent or conflict-detected, and cannot deliver another attempt's output.

## Tasks / Subtasks

- [ ] Define the export-attempt application state machine (AC: 1–7)
  - [ ] Model stable `exportId`, reviewed snapshot fingerprint, stages, bytes/entries processed and total where known, cancellation state, terminal result, delivery readiness, and cleanup result as typed discriminated unions.
  - [ ] Keep source session/review truth in repositories; attempt progress may be transient but must not falsely survive worker/context loss. On context loss, abort and clean safely, then offer retry.
  - [ ] Specify legal transitions and idempotency for start, progress, cancel, fail, finalize, offer-download, retry, and cleanup.
- [ ] Extend the validated worker/runtime protocol (AC: 1, 2, 4, 7)
  - [ ] Add commands/events only in `src/protocol/contract.ts`; validate protocol version, source/destination, export/session binding, attempt ID, revision/fingerprint, and payload before effects.
  - [ ] Ignore identical replay safely and treat conflicting/stale attempt messages as typed integrity/conflict results.
  - [ ] Ensure progress is monotonic by stage and value; out-of-order updates cannot regress visible progress or create success.
- [ ] Implement delivery and cleanup adapter behavior (AC: 2–6)
  - [ ] Build on Story 2.3's cancellation/close/temporary-output hooks; centralize cleanup in an idempotent finalizer used by every terminal path.
  - [ ] Create a local object URL only after final self-validation; invoke the user-controlled download; revoke it on completion/error/cancel/navigation and never persist it as product truth.
  - [ ] Sanitize filename characters/control characters, normalize whitespace, preserve `.traceit`, and define deterministic fallback for empty/reserved/overlong titles.
  - [ ] Do not add the `downloads` permission unless the signed Phase 0 permission matrix already selected and justifies it; prefer the approved local object-URL delivery adapter.
- [ ] Integrate accessible export operation states (AC: 1–6)
  - [ ] Reuse `ExportReview`/`OperationalState`; retain stable layout and exact registered control names.
  - [ ] Keep cancellation available only before final download offer; after a terminal transition, expose the single appropriate action without contradictory controls.
  - [ ] Preserve/restore focus across progress, cancellation, failure/retry, and completion; announce meaningful transition once per durable/canonical event key.
- [ ] Add complete verification evidence (AC: 1–7)
  - [ ] Unit-test every state-machine branch, deterministic filename edge, progress ordering, stale IDs, duplicate commands, and cleanup idempotency.
  - [ ] Adapter/browser-test writer errors, quota/disk-like failures, worker/context closure, object URL create/revoke balance, and no partial download.
  - [ ] E2E/accessibility-test success, cancel at every stage, retry, projection-change invalidation, failure copy, keyboard/focus, themes/viewports/reduced motion.
  - [ ] Update traceability/verification manifest and retain 100% production-path coverage.

## Dev Notes

### Developer Context and Guardrails

- Story 2.3 owns Archive bytes; this story owns operation lifecycle and delivery. Do not fork the writer or serialize Archive content in React.
- A source session must remain byte/structurally unchanged for success, cancel, and failure. Temporary cleanup must be scoped to `exportId`; never issue generic storage clearing or session deletion.
- Object URLs are ephemeral adapter resources, not durable records. Track ownership so every created URL is revoked once, including navigation/unmount and late worker messages.
- Export is available only for a current Story 2.2 reviewed snapshot. Retry cannot convert stale privacy authorization into a new export.
- Do not fake disk pressure with a production fallback. Use injectable writer/temporary-target ports and deterministic fault injection in tests.

### Architecture Compliance

- Use one application state machine with typed transitions; UI receives projections and dispatches commands only.
- All cross-context attempt traffic goes through the canonical protocol. Validate before creating URLs, writers, or downloads.
- Preserve MV3 ephemerality assumptions: a worker can stop; global variables are not authoritative; context loss has an honest abort/cleanup/retry result.
- Keep local-only, least-privilege packaging and the final permission matrix. No backend/upload, telemetry, remote config, or remote asset.
- Stable uppercase errors should cover `EXPORT_CANCELLED`, `EXPORT_FAILED`, stale review, writer close, cleanup, and delivery failures without parsing display strings.

### Expected File Work

No implementation files existed when authored. Inspect Story 2.3 and current Workspace/protocol code in full before editing. Expected scope:

- UPDATE `src/protocol/contract.ts`, Story 2.3's Archive writer port/adapter, Workspace export use case, and `src/ui/components/export_review.tsx` / `operational_state.tsx`.
- NEW/EXTEND `src/use-cases/archive/` attempt coordinator/state reducer, Chrome/local delivery adapter under `src/infrastructure/chrome/` or `src/infrastructure/archive/current/`, and deterministic filename utility in the appropriate domain/use-case layer.
- TEST unit, contract, browser, E2E, accessibility, and fault fixtures; update `tools/verification/manifest.ts`.

### Testing Requirements

- Assert no download before self-validation and no partial artifact after cancel/failure at each writer stage.
- Track exact resource accounting: writer open/close/abort, temporary target create/remove, object URL create/revoke, message listener attach/detach.
- Exercise Cancel twice, Retry twice, late progress after cancel, late completion after a newer attempt, projection revision change, unmount, worker restart, and delivery failure.
- Filenames: Unicode title, trimmed whitespace, control characters, slashes/colons, reserved names, empty title, long title, same session/date, and extension duplication.
- Preserve all existing Review/Library behavior and universal UI axes; no arbitrary sleeps or CSS selectors.

### Previous Story Intelligence

- Story 2.3 must expose bounded progress/cancellation and idempotent cleanup seams. Reuse them; do not reach into ZIP-library internals from UI.
- Story 2.2 currentness/fingerprint rules govern retry. At implementation time inspect prior story code/review notes; no production history existed at authoring.

### Latest Technical Information

- Chrome's MV3 guidance emphasizes ephemeral service workers and persisted application state; do not depend on a long-lived background global for export correctness.
- Manifest V3 still requires all executable code to be packaged locally. Worker and download-delivery code cannot be remote.
- Preserve architecture versions and permission baseline. A new download permission is not implied by this story.

### Project Structure Notes

- Workspace owns export. Popup, HUD, Settings, toolbar, and Viewer must not implement another export-attempt state machine.
- Use the existing shared `Progress`, `Alert`, and `OperationalState` primitives/composites; no indefinite spinner when staged progress is available.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-2.4-Export-Progress-Cancellation-and-Safe-Retry]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-24-Safe-export-completion]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-10--The-Archive-is-a-hostile-versioned-external-API]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-12--MV3-packaging-is-local-only-least-privilege-and-reviewable]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#State-Viewport-Theme-and-Test-Matrix]
- [Supporting source: _bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-ARCHITECTURE.md#Export-rules]
- [Chrome MV3 service-worker guidance](https://developer.chrome.com/docs/extensions/develop/migrate/to-service-workers)
- [Chrome Manifest V3 overview](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)

## Dev Agent Record

### Agent Model Used

OpenAI Codex (GPT-5)

### Debug Log References

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.

### File List

- _bmad-output/implementation-artifacts/2-4-export-progress-cancellation-and-safe-retry.md
