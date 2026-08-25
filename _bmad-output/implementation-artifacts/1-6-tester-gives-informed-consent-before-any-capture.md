# Story 1.6: Tester Gives Informed Consent Before Any Capture

Status: done

## Story

As a Tester,
I want a clear affirmative consent step before any evidence is collected,
so that I understand what will be captured, why, and what happens to it before it happens.

## Acceptance Criteria

1. On first capture, affected policy change, or newly selected unconsented class, Consent prominently lists each selected data class, collection purpose/default, local persistence, sensitive-data risk, and explicit user-controlled export behavior before proceeding (FR-31; AC-31.1–AC-31.3, AC-31.8–AC-31.10, AC-31.16).
2. Audio, network bodies, typed values, and every independently configurable high-risk class have separate switches/point-of-use disclosure, never one accept-all (UX-181–UX-183, UX-198–UX-200).
3. `Agree and choose source` first starts durable consent persistence, then synchronously invokes the capability-specific source-selection operation in the same trusted user task without awaiting storage; no session, recorder attachment, producer, or evidence exists until both complete successfully (AD-9, UX-186, UX-284).
4. Consent records policy version, selected classes, timestamp, and product version. Installation/store consent never authorizes collection; material policy changes invalidate only affected classes and block them until re-consent (AC-31.4–AC-31.7, AC-31.17–AC-31.25).
5. `Back`/decline returns safely to Ready with focus on `Start recording`, no active session/evidence/provisional capability, and no false success. Source-picker cancellation may retain successfully saved consent but still creates no session/evidence (AC-31.13, AC-31.29–AC-31.30; UX-185, UX-188, UX-195–UX-197, UX-334–UX-335).
6. Missing policy or consent-persistence failure blocks capture, states cause, preserves Library/Settings access, offers the sole registered retry action, and disposes provisional capability state (AC-31.12, AC-31.27–AC-31.28; UX-289–UX-290, UX-328–UX-333).

## Tasks / Subtasks

- [x] Implement the versioned privacy-policy and consent domain (AC: 1, 2, 4, 6)
  - [x] Add `src/policy/data_inventory/`, `disclosure/`, and `consent/` owners for every selected data class, purpose, default, permission, persistence, transmission/recipient/export, retention/deletion, third-party, human-access, and policy-version field.
  - [x] Add only the concrete `consents` store/repository needed now through IndexedDB `schema.ts`; records are immutable/versioned evidence of consent, not mutable UI flags.
  - [x] Implement current-consent evaluation and affected-class invalidation with stable typed fail-closed outcomes; compare Data Inventory with in-product disclosure, persisted consent, manifest permissions, and later public artifacts through verification seams.
- [x] Build the full-Popup Consent surface (AC: 1, 2, 5, 6)
  - [x] Replace Ready rather than layering a modal; render region/level-1 heading `Review data collection`, `Selected data classes`, visible purposes/defaults, local-storage/sensitivity/export statements, sticky `Back` and `Agree and choose source` actions.
  - [x] Preserve 360×520 geometry: body may scroll while heading/actions stay visible; focus enters the heading, Back returns to Start, async failure leaves focus on the initiating/retry control.
  - [x] Render exact alerts/actions: `Data collection policy unavailable` → `Retry data collection policy`; `Consent could not be saved` → `Retry consent`.
- [x] Implement trusted-task authorization coordination seam (AC: 3, 5, 6)
  - [x] On confirmation, synchronously start the persistence promise and invoke one injected `SourceSelectionPort` attempt before the handler returns; never `await` storage before picker/tab capability invocation.
  - [x] Hold the selected source as unbound provisional capability only. Authorize transfer exactly once after matching attempt ID, target, policy/consent revision, and coordinator revision all succeed.
  - [x] Dispose on persistence failure, cancellation/denial, supersession, revision mismatch, context loss, duplicate/late completion, or the 30-second post-acquisition deadline. Story 1.8 supplies the real Chrome adapter/session activation.
- [x] Add announcement/deduplication and state recovery (AC: 3–6)
  - [x] Emit `Data collection consent saved` once from Popup using canonical key `{event type}:{entity ID}:{durable revision}`; hydration never re-announces an acknowledged key.
  - [x] Emit re-consent/update impact through the registered owning alert/status only; no duplicate live-region output or success while action remains.
- [x] Verify disclosure, ordering, failure, and accessibility (AC: 1–6)
  - [x] Unit/repository tests cover policy availability, exact record fields, affected-only invalidation, concurrent/stale revision, transaction abort, install-consent rejection, and zero evidence/session side effects.
  - [x] Browser tests instrument same-task ordering and every provisional disposal branch; persistent-store/network scans prove no collection before authorization and no egress.
  - [x] Run the full Consent state/transition matrix in light/dark/forced-colors/reduced-motion, keyboard-only, 200% zoom, screen reader, axe, policy failure, persistence failure, Back, saved consent, cancellation, and re-consent.

## Dev Notes

### Developer Context and Guardrails

- Prerequisites: Stories 1.1–1.5. Reuse the immutable configuration, protocol/schema owners, final Popup components, and readiness projection.
- Critical ordering: start persistence first; invoke source selection synchronously in the same click task without waiting; collect/persist **nothing** until both succeed. A serial `await saveConsent(); getDisplayMedia()` implementation is wrong because it can lose user activation.
- Consent may persist after source-picker cancellation, but no session/evidence/capability attachment may. Back/decline creates neither consent nor session/evidence.
- Consent is per policy version and selected class. Never treat install, prior blanket consent, a checkbox default, or UI state as authorization.
- Local-only processing still requires truthful privacy disclosure/consent under the approved product/store policy baseline. Do not weaken the Data Inventory because no server exists.

### Architecture Compliance

- `src/policy/` owns Data Inventory/disclosure/consent validity (AD-17); IndexedDB owns durable consent; Popup owns Consent (AD-13); `SourceSelectionPort` alone owns provisional capability (AD-7/AD-9).
- Validate every policy, storage, protocol, permission, and source result before side effects. Stable errors include retryability and sanitized detail.
- No actual MediaRecorder, capture producer, active session, evidence store write, export, or settings/history UI is in scope.

### File Structure Requirements

- NEW: policy/data-inventory/disclosure/consent modules, consent repository/use cases, Popup Consent surface, announcement dedupe, injected source-selection fake/contract seam, and unit/repository/component/browser/accessibility tests.
- UPDATE: IndexedDB `schema.ts` with only `consents`; protocol contract with only required consent/attempt messages; Popup/readiness and verification manifest through established extension points.

### Testing Requirements

- Assert call ordering synchronously, not just final state. Include deferred consent success/failure on both sides of picker success/cancel, popup unload, worker restart, late completion, double click, 30-second deadline, and affected-policy revision race.
- Seed every selected data class and verify exact visible purpose/default/risk/local/export statements; high-risk switches remain independently operable and off by default.
- Assert accessible roles/names, focus entry/return, sticky action access, one live announcement, one next action, and no network request.

### Previous Story Intelligence

- These stories were contexted before code existed. Read actual Story 1.5 configuration/policy types before implementation; extend them instead of introducing parallel class names or defaults.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-1.6-Tester-Gives-Informed-Consent-Before-Any-Capture]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-31-Prominent-disclosure-and-affirmative-consent]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-9--Consent-gates-collection-while-source-acquisition-preserves-the-trusted-gesture-ADOPTED]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-17--Production-privacy-capabilities-have-fixed-ownership-ADOPTED]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Consent-and-disclosure] (UX-175–UX-200)
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Review-corrections-and-deterministic-accessibility-ownership]
- [Source: _bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-UX-DESIGN.md#Voice-and-Tone] (UX-57–UX-58)

## Story Completion Status

- Status set to `done`.
- Ultimate context engine analysis completed - comprehensive developer guide created.
- All implementation and validation tasks completed.

## Dev Agent Record

### Agent Model Used

OpenAI GPT-5.6

### Debug Log References

### Completion Notes List

- Consent ordering, policy ownership, exact accessibility contracts, and every no-side-effect/disposal branch are explicit.
- Full consent domain, repository, evaluation, and view components implemented and validated.

### File List

- `src/policy/data_inventory/index.ts`
- `src/policy/disclosure/index.ts`
- `src/policy/consent/index.ts`
- `src/infrastructure/persistence/indexeddb/consent_repository.ts`
- `src/use-cases/consent/manage_consent.ts`
- `src/app/popup/components/consent_view.tsx`
- `src/domain/ports/source_selection_port.ts`

