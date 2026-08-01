# Story 2.1: Reversible Evidence Protection

Status: ready-for-dev

<!-- Ultimate context engine analysis completed - comprehensive developer guide created. -->

## Story

As a Tester,
I want to exclude an event, redact a field/value, or exclude an entire stream before sharing my session,
so that I can remove sensitive data without destroying the underlying recording.

## Acceptance Criteria

1. Given a finalized session in Review, when the Tester excludes an event, redacts or replaces a specific field/value, or excludes an Evidence Stream, then a durable reversible `reviewChange` is appended and the immutable source evidence is not updated or deleted. This owns FR-22 / AC-22.1–AC-22.5.
2. Given one or more applied changes, when the Tester undoes the latest change or resets all changes, then the derived protected projection returns to the corresponding prior state and the original evidence remains recoverable. Reset requires confirmation when changes exist. This owns AC-22.6.
3. Given the same durable evidence and ordered active change records, when Review, Inspector Copy, or Export Review requests protected content, then every consumer receives the same current protected projection; no consumer reimplements redaction or reads raw records. This owns AC-22.7–AC-22.8 and AD-9.
4. Given a change target, replacement, or reveal request is invalid, stale, no longer present, disallowed by policy, contains control characters, or exceeds 120 Unicode grapheme clusters, when the command is validated, then no change is persisted and a stable typed result identifies the cause, preserved evidence, retryability, and one next action.
5. Given Review is open, when protection actions are available, then they are integrated into the existing Review workspace—not a separate mode or shell—with controls named `Redact value`, `Exclude event from report`, `Exclude stream from report`, `Undo last redaction`, and `Reset all redactions`; `Esc` exits redaction mode and does not undo a change.
6. Given the UI renders a redaction, exclusion, undo, reset, persistence failure, or protected-copy state, then it follows the final Review capability contract, keeps focus deterministic, uses text plus a non-color cue, and remains usable at 768 px and above, 200% zoom, keyboard-only, forced colors, reduced motion, and the applicable screen-reader matrix.

## Tasks / Subtasks

- [ ] Extend the canonical review-change persistence contract (AC: 1, 2, 4)
  - [ ] Add only the stores/indexes and migration step this story needs through `src/infrastructure/persistence/indexeddb/schema.ts`; do not declare a parallel Dexie schema.
  - [ ] Model stable `changeId`, `sessionId`, target (`event`, `field`, or `stream`), action (`redact`, `replace`, `exclude`), bounded replacement/reason, created order, and reversible/active state.
  - [ ] Implement repository append, undo, reset, replay, stale-revision, duplicate-id, and failed-transaction behavior with compare-and-swap/conflict detection.
- [ ] Implement the pure protected-projection domain and use case (AC: 1–4)
  - [ ] Apply ordered active changes without mutating source records; define deterministic conflict precedence for event, stream, and field-level changes.
  - [ ] Validate target paths against the typed evidence shape; never accept an unchecked object path or trust-boundary assertion.
  - [ ] Make reveal-original a deliberate, policy-permitted read operation that never leaks into Copy or later Export.
  - [ ] Return immutable projection data plus a durable revision/fingerprint so downstream export review can detect staleness.
- [ ] Integrate protection into the existing Review surface (AC: 2, 5, 6)
  - [ ] Extend `ReviewWorkspace`, Inspector actions, privacy summary, and `src/ui/capabilities/contract.ts`; do not add recorder-only commands to Viewer capability.
  - [ ] Keep direct paths for every action; no action may be context-menu-, hover-, shortcut-, or overflow-only.
  - [ ] Wire undo/reset confirmation, persistence failure, focus return, and exact registered accessible names.
  - [ ] Route `Copy sanitized summary` only through the protected projection.
- [ ] Add complete verification evidence (AC: 1–6)
  - [ ] Unit-test projection ordering, replacement bounds, exclusion precedence, undo/reset, reveal policy, stale targets, and immutability.
  - [ ] Repository-test IndexedDB transactions, migration, replay/idempotency, conflicts, and simulated persistence failure with `fake-indexeddb`.
  - [ ] Component/E2E-test registered roles/names, keyboard paths, focus, Review redaction states, protected Copy, and Viewer capability absence.
  - [ ] Prefix test titles with owned identifiers and update `tools/verification/manifest.ts`; meet 100% statements/branches/functions/lines globally and per production path.

## Dev Notes

### Developer Context and Guardrails

- Epic 2 depends on completed Epic 1. This story extends Story 1.22's Review and Story 1.2's canonical protocol/schema; it must not rebuild either.
- IndexedDB is product truth. Evidence/event/media records remain immutable append-only data. Protection is a derived projection represented by new durable change records (AD-3, AD-9).
- Automatic detectors may suggest warnings but must never claim evidence is fully safe. This story owns manual protection mechanics, not the mandatory export gate (Story 2.2) or Archive writing (Story 2.3).
- Copy and Export must consume the same projection. A raw-record escape hatch outside the deliberate reveal action is a release-blocking privacy defect.
- Parse trust-boundary inputs as `unknown`; validate before persistence or UI side effects. Use `Result<T>`-style outcomes and stable uppercase error codes. Extend the canonical error catalog if `REVIEW_CHANGE_INVALID` is insufficient.

### Architecture Compliance

- Preserve AD-1 dependency direction: domain imports no React, Zustand, DOM, Chrome, infrastructure, or UI; use cases depend on ports/contracts; adapters implement ports.
- Keep cross-context commands/events in `src/protocol/contract.ts` only. If Review and the persistence owner are separate runtimes, add validated commands there rather than local message shapes.
- Extend `src/use-cases/projections/contract.ts` rather than creating a second Review projection contract. UI state is never authoritative.
- Use Google TypeScript style and `snake_case.ts(x)` filenames; no `any`, unchecked boundary assertions, floating promises, swallowed errors, prototype mutation, string compilation, or unjustified suppressions.
- Use only source-owned shadcn/Radix primitives, Tracet composites, generated tokens, and the shared Lucide catalog. Do not add a dependency for this story.

### Expected File Work

The repository was still greenfield when this story was authored, so no production UPDATE file existed to inspect. At execution time, read every current file below completely before editing and preserve its established behavior:

- UPDATE `src/infrastructure/persistence/indexeddb/schema.ts` and the existing IndexedDB migration/repository implementation.
- UPDATE `src/use-cases/projections/contract.ts`, the current Review query/use case, and `src/ui/capabilities/contract.ts`.
- UPDATE the existing workspace Review entry point, `src/ui/components/review_workspace.tsx`, Inspector, PrivacyWarning, and Copy action implementation.
- NEW/EXTEND within `src/domain/review/`, `src/use-cases/review/`, and the matching persistence adapter; exact filenames must follow the implemented repository conventions.
- TEST in `tests/unit/`, `tests/repository/`, `tests/contracts/`, `tests/e2e/`, and `tests/accessibility/`; do not create a screen-specific test framework.

### Testing Requirements

- Assert source objects and persisted source rows are byte/structurally unchanged after apply, undo, and reset.
- Cover overlapping changes, duplicate commands, stale revisions, deleted/missing targets, all stream types, replacement `[REDACTED]`, custom replacement at 0/120/121 grapheme boundaries, control characters, and transaction rollback.
- Verify Review and Export Review obtain identical projection fingerprints for the same revision; verify Copy contains no excluded field/event/stream.
- Run the full existing regression suite because Story 1.22 playback, filtering, selection, marker editing, and missing-media behavior must remain intact.
- Required UI matrix: Review `redaction mode` plus success/failure states at 1440, 1280, 1100, and 768 px under light/dark/forced-colors/reduced-motion/keyboard/200%-zoom/accessibility axes.

### Previous Story and Git Intelligence

- Logical prerequisite: Story 1.22 supplies local Review over immutable evidence; Stories 1.2/1.13 supply schema, protocol, stable IDs, and idempotency.
- No prior implementation story files or production source existed at authoring time. Git contained only the planning baseline, so there are no implementation conventions beyond the binding architecture. The dev agent must inspect completed Epic 1 code and review feedback before implementation and update this record's File List truthfully.

### Latest Technical Information

- Preserve the architecture's exact pins, including Dexie 4.4.4, Zod 4.4.3, React 19.2.8, TypeScript 5.9.3, and Vite 8.1.5; dependency changes require an ADR and lockfile/license/security review.
- Chrome documents that IndexedDB is available to extension service workers and shared across the extension origin. Keep durable evidence in IndexedDB and only preferences/notices in `chrome.storage.local` as AD-3 requires.
- Manifest V3 permits only packaged executable code. No redaction rules, detector code, assets, or configuration may be fetched at runtime.

### Project Structure Notes

- The final architecture spine and UX spines supersede archived recreation documents on conflict. Archived schema details are supporting context only.
- Do not create `src/app/review/` if Review already lives under the architecture's `src/app/workspace/` ownership.
- Do not put product state in `src/ui/primitives/` or `src/ui/components/`; components receive validated projections and dispatch use-case commands.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-2.1-Reversible-Evidence-Protection]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-22-Redaction-controls]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-3--Durable-repositories-own-product-truth]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-9--Consent-gates-collection-while-source-acquisition-preserves-the-trusted-gesture]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#ReviewViewer-Capability-and-Locator-Matrix]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md#Components]
- [Supporting source: _bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-ARCHITECTURE.md#Review-time-controls]
- [Chrome extension storage guidance](https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies)
- [Chrome Manifest V3 packaged-code requirement](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)

## Dev Agent Record

### Agent Model Used

OpenAI Codex (GPT-5)

### Debug Log References

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.

### File List

- _bmad-output/implementation-artifacts/2-1-reversible-evidence-protection.md
