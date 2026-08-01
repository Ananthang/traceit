# Story 2.7: Privacy-Safe Operational Diagnostics

Status: ready-for-dev

<!-- Ultimate context engine analysis completed - comprehensive developer guide created. -->

## Story

As a Tester,
I want to inspect and export sanitized operational diagnostics separately from captured evidence,
so that I can report a Tracet bug without exposing my recorded session content.

## Acceptance Criteria

1. Given any component records diagnostics, when the record crosses the diagnostic policy boundary, then only bounded operational fields are accepted: timestamp, product/storage/protocol/Archive/policy versions as applicable, component, stable error/cause code, operation ID, retry count, duration, and bounded sanitized metadata. This owns AC-33.1, AC-33.7, AC-33.11.
2. Given captured content, user-entered text, session/title/tab/source identity, host/origin/URL, permission tokens, raw payloads, credentials, or a stable cross-session user/device identifier appears in candidate metadata, when sanitization runs, then it is excluded before persistence and a rejected field cannot be recovered from stored diagnostics. This owns AC-33.8, AC-33.16–AC-33.18 and final AD-17.
3. Given diagnostics accumulate, when retention/cap reconciliation runs, then records older than seven days expire and oldest records are evicted before retained diagnostics exceed 10 MiB; diagnostics use a distinct canonical IndexedDB store and never a session/evidence store. This owns AC-33.9 and AC-33.19.
4. Given the Tester activates `Review diagnostics`, when `Export diagnostics` opens, then focus moves to its heading and `Diagnostic contents` lists the exact fields/values plus exclusions, seven-day expiry, and 10 MiB cap before preparation. This owns AC-33.2 and UX-225–UX-227/UX-234–UX-235.
5. Given diagnostics are prepared/exported, when the operation runs, then it is entirely local/network-free, produces a bounded non-`.traceit` file distinct from evidence Archives, shows persistent staged progress, and enables `Download diagnostics` only after complete local output is ready. This owns AC-33.3, AC-33.5–AC-33.6.
6. Given Settings renders diagnostics/support information, then `Version information` exposes product, storage, protocol, Archive schema, and active privacy-policy versions, while `Tracet support` exposes only configured support contact/URL without automatically contacting either. This owns AC-33.4 and AC-33.12–AC-33.15.
7. Given the Tester confirms `Clear diagnostics` with initial focus on `Cancel`, when clear runs, then every retained diagnostic record is durably removed; progress remains until completion/failure. Completion closes the dialog, shows the empty/minimal state, returns focus to `Review diagnostics`, and announces `Diagnostics cleared`. This owns AC-33.10 and AC-33.20.
8. Given prepare/export/clear fails, when failure renders, then it names outcome, cause, preserved/remaining diagnostics, and exactly one registered Retry action; focus stays on the initiator/retry, no false success appears, and the canonical success/failure announcement is emitted once by Settings.

## Tasks / Subtasks

- [ ] Implement the sole diagnostic sanitization policy (AC: 1–3)
  - [ ] Define the exact versioned allowlist and bounds under `src/policy/diagnostics/`; reject unknown keys and validate all input as `unknown` before side effects.
  - [ ] Ensure final AD-17 overrides archived ARCH-90: do not persist `sessionId` or any stable identity. Use a bounded operation ID only if it cannot correlate users/devices across sessions.
  - [ ] Add sanitizer tests proving forbidden strings cannot survive nested metadata, errors, URLs, stack-like values, structured objects, or serialization fallbacks.
- [ ] Add bounded durable diagnostics storage (AC: 1–3, 7)
  - [ ] Extend `schema.ts` with only the distinct diagnostics store/indexes needed for expiry/oldest-first eviction and clear; add a forward migration and repository port/adapter.
  - [ ] Enforce per-record metadata bounds, seven-day expiry, and 10-MiB cap transactionally before/with insert; do not wait for UI to open.
  - [ ] Implement idempotent reconcile/clear, restart-safe failure handling, and no coupling to session deletion/retention tombstones unless the canonical schema explicitly shares a generic operation primitive.
- [ ] Implement local diagnostic preparation/delivery (AC: 4, 5, 8)
  - [ ] Define one versioned non-`.traceit` diagnostic format and deterministic field ordering; include only the exact reviewed records and non-sensitive version metadata.
  - [ ] Build a local bounded writer with progress/cancel/cleanup patterns reused from Story 2.4 where appropriate, but a distinct type/extension and no Archive manifest/media/checksum claims.
  - [ ] Assert no network request, external URL navigation, support upload, analytics, crash reporting, or third-party SDK use.
- [ ] Build the registered Settings diagnostics experience (AC: 4–8)
  - [ ] Implement exact roles/names for review dialog, contents list, prepare/progress/download/retry/clear controls, Version information, Support, and failure roots.
  - [ ] Implement safe clear confirmation, persistent progress, close/focus return, empty/minimal state, and announcement ownership/canonical event keys.
  - [ ] Surface missing support configuration honestly; do not ship placeholder public claims or make runtime fetches.
- [ ] Add complete verification evidence (AC: 1–8)
  - [ ] Unit/property-test sanitization allowlist/denylist, metadata bounds, stable codes, expiry boundaries, byte cap/eviction order, and format separation.
  - [ ] Repository-test migrations, insert/evict atomicity, concurrent writes, clear, restart/reconcile, failure, and exact zero records after confirmed clear.
  - [ ] Browser/E2E-test network denied with request assertions, local download, prepare/clear failures/retries, focus/announcements, and no captured fixture content in store/file.
  - [ ] Cover the complete Diagnostics state matrix at 1440/1280/768 px and universal axes; update traceability and retain 100% production-path coverage.

## Dev Notes

### Developer Context and Guardrails

- Diagnostics are operational metadata, not a second evidence export. Never reuse Archive writers/contracts or label the file `.traceit`.
- Sanitization happens before persistence. Redacting at display/export time is too late and violates AD-17/ARCH-84.
- The final architecture explicitly forbids captured evidence, origins/URLs, typed text, permission tokens, and stable cross-session identity. This supersedes the archived architecture's older example that included `session ID` in diagnostics.
- Error objects/stacks can contain URLs, titles, user text, filesystem paths, or payload fragments. Do not persist raw `Error.message`, stack, arbitrary exception objects, or serializer fallback output; map to stable code/cause plus bounded allowlisted metadata.
- Seven days and 10 MiB are fixed product bounds, not defaults a developer may adjust. Evict oldest before exceeding the cap.
- Support contact/URL are display-only configuration. Diagnostics export never automatically emails/uploads/navigates to them.

### Architecture Compliance

- `src/policy/diagnostics/` is the sole sanitization/retention policy owner; `src/infrastructure/diagnostics/` implements ports; `schema.ts` solely declares storage.
- Settings owns inspect/export/clear/version/support. HUD's `Report a capture problem` may route to Settings but cannot collect or export separately.
- Validate boundary inputs before writes/download effects; use stable typed errors and exact operational language.
- Preserve strict Google TypeScript style, no `any`, local-only/offline packaging, restrictive CSP, and no new dependency/permission/network endpoint.
- Diagnostics code itself must not recursively log its own failures with unsafe payloads or create an unbounded logging loop.

### Expected File Work

No application source existed when this story was authored. Inspect the completed stable error model, schema, Settings shell, and Story 2.4 delivery patterns before editing. Expected scope:

- UPDATE `src/infrastructure/persistence/indexeddb/schema.ts`, stable error/result catalog, Settings entry point, `src/use-cases/projections/contract.ts` if diagnostics projections are shared, and protocol only when crossing contexts.
- NEW/EXTEND `src/policy/diagnostics/`, `src/domain/ports/` diagnostic repository/writer contracts, `src/infrastructure/diagnostics/`, and Settings diagnostics use cases/components.
- UPDATE shared `operational_state.tsx`, dialog/progress/alert primitives, announcements, and support/version region.
- TEST unit, repository, contract, browser/E2E, accessibility, security/no-egress, fixtures, and verification manifest.

### Testing Requirements

- Use a hostile diagnostic fixture containing credentials, token headers, session/title/tab/source text, full URLs/origins/query strings, typed values, DOM text, permission tokens, stable device IDs, nested errors, cyclic inputs, huge strings/objects, and seeded secrets. Assert zero occurrence in IndexedDB and exported bytes.
- Bounds: exactly seven days, just older/newer; exactly 10 MiB and one byte over; same-timestamp deterministic eviction; single record larger than cap; failed transaction; concurrent inserts.
- Clear: duplicate confirmation, failure mid-transaction, restart, late write, focus/announcement once, and exact empty/minimal state. Define whether writes after the clear transaction are new records; never falsely claim they were part of the cleared set.
- Network-denied E2E plus request interception must prove zero requests for inspect, prepare, download, clear, support/version rendering.
- Test file type/name/content cannot be accepted as `.traceit` by Archive code and contains no evidence schema/media/checksum claims.

### Previous Story Intelligence

- Reuse Story 2.4's generic bounded local-delivery resource cleanup only through an abstraction proven to have three uses; do not couple diagnostics to the Archive state machine.
- Story 1.2 supplies schema/protocol/verification skeletons and the stable error model should exist from Epic 1. Inspect actual implementations and review notes before work because none existed during story authoring.

### Latest Technical Information

- Chrome's storage guidance confirms IndexedDB is accessible from extension service workers; use it for the distinct durable diagnostic store. `chrome.storage.local` has a documented 10 MiB quota, but the product's 10-MiB diagnostic cap is a policy bound and does not authorize moving diagnostics into preferences storage.
- Chrome Web Store disclosure/consent rules still apply to local-only handling; keep diagnostics behavior aligned to the versioned Data Inventory and Limited Use single purpose.
- Manifest V3 forbids remotely hosted executable code and the project further forbids runtime egress/resources. Preserve exact architecture pins and local packaging.

### Project Structure Notes

- Keep policy in `src/policy/diagnostics/`, adapters in `src/infrastructure/diagnostics/`, orchestration in use cases, and rendering in `src/app/settings/`/shared UI.
- Do not share captured-event serializers or Archive types with diagnostics; their separation is a privacy boundary.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-2.7-Privacy-Safe-Operational-Diagnostics]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-33-Privacy-safe-diagnostics-and-support]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-17--Production-privacy-capabilities-have-fixed-ownership]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#Consistency-Conventions]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Diagnostics-support-and-versions]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Flow-6--Maya-reviews-diagnostics-before-local-support-handoff-FR-33]
- [Supporting source: _bmad-output/planning-artifacts/RECREATION-PLAN.md#Story-4.11-Bounded-Privacy-Safe-Diagnostics-Domain-S-413]
- [Supporting source: _bmad-output/planning-artifacts/RECREATION-PLAN.md#Story-4.12-Diagnostics-Version-and-Support-Experience-S-414]
- [Chrome extension storage guidance](https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies)
- [Chrome Web Store user-data policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)
- [Chrome Manifest V3 overview](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)

## Dev Agent Record

### Agent Model Used

OpenAI Codex (GPT-5)

### Debug Log References

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.

### File List

- _bmad-output/implementation-artifacts/2-7-privacy-safe-operational-diagnostics.md
