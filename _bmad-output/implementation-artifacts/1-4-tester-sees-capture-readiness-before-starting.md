# Story 1.4: Tester Sees Capture Readiness Before Starting

Status: ready-for-dev

## Story

As a Tester,
I want to see the target tab, required permissions, storage readiness, and selected Evidence Streams before recording,
so that I know capture will work before I commit to it.

## Acceptance Criteria

1. Given Popup open, when readiness is checked, then sanitized target tab/source, every required permission state, current storage headroom/configured budget, and all selected Evidence Streams are shown (FR-1; AC-1.1–AC-1.4).
2. Given a permission is not granted, when readiness renders, then its purpose/use and exactly one named corrective action are shown before and independently of Start (FR-30; AC-1.6, AC-30.1–AC-30.3).
3. Given insufficient headroom for a safe minimum session, when readiness is checked, then Start is disabled with a stable, specific named reason; no capture attempt is made (AC-1.5, AC-1.9, NFR-19).
4. Readiness re-evaluates while Popup remains open when permission, tab/source, storage, preference, or capability state changes; stale results cannot replace a newer projection.
5. While probes run, geometry-matching skeleton rows render and Start remains disabled; unsupported/restricted pages fail before injection and retain Library/Settings access (AC-1.7–AC-1.9; UX-64, UX-67, UX-169).

## Tasks / Subtasks

- [ ] Define the browser-neutral readiness model (AC: 1–5)
  - [ ] Add `ReadinessPort`/capability and `StoragePressurePort` query contracts in domain ports plus a use case that combines durable preferences/current-session state with fresh probes into one discriminated readiness projection.
  - [ ] Model `checking`, `ready`, `permission_required`, `unsupported_or_restricted`, `recording_elsewhere`, `recovery_available`, and typed blocker/corrective-action variants; components must not infer state.
  - [ ] Sanitize the target to tab title plus policy-permitted host/domain classification; never persist a full origin when a sanitized host is sufficient (NFR-36).
- [ ] Implement read-only Chrome/runtime probes (AC: 1–4)
  - [ ] Probe current eligible tab/source, capability-tested minimum Chrome APIs, selected-stream permission requirements, storage usage/quota/confidence, and current active/recoverable session without side effects.
  - [ ] Treat restricted origins, unavailable APIs, denied/revoked permissions, inability to estimate storage, and unsafe minimum headroom as stable typed blockers.
  - [ ] Subscribe to relevant Chrome/storage changes and cancel/ignore older async revisions when Popup closes or a newer probe begins.
- [ ] Build Popup readiness UI from the canonical projection (AC: 1–5)
  - [ ] Preserve Ready order: product/state header; target/source; title; selected streams; `Review data collection, policy {version}`; current blockers; full-width `Start recording`; secondary Library/Settings routes.
  - [ ] Use source-owned primitives/composites and the exact registry names: `Prepare recording`, `Capture target`, `Readiness issues`, `Start recording`, `Open session library`.
  - [ ] Render each blocker once with one corrective control; show reason through visible text/`aria-describedby`, keep live changes from moving focus, and never use color alone.
- [ ] Verify readiness and cleanup (AC: 1–5)
  - [ ] Add unit tests for projection precedence/stale-result suppression, sanitized source, storage thresholds, unsupported API/version, and selected-stream permission derivation.
  - [ ] Add component/E2E coverage for every Popup readiness state at 360×520 in light/dark/forced-colors/reduced-motion, keyboard-only, 200% zoom, axe, offline, denial/revocation, restricted-page, and storage-change scenarios.

## Dev Notes

### Developer Context and Guardrails

- Prerequisites: Stories 1.1–1.3. Reuse their protocol ingress, schema registry, verification manifest, tokens, primitives, icons, and OperationalState behavior.
- Readiness is a projection, never component-local authority. Popup closure must not alter session truth; probe cleanup must not revoke unrelated permissions or delete data.
- This story does not request source capture, create a session, persist consent, inject adapters/HUD, or start any producer. Story 1.8 owns source selection/start.
- Start remains enabled for consent-required state alone and routes to Consent in Story 1.6/1.8; current capability, permission, storage, restricted-page, or active-session blockers may disable it.

### Architecture Compliance

- Popup owns Prepare only (AD-13). Chrome capability adapters implement domain ports; UI reads use-case projections.
- Validate all tab, storage, permission, and protocol values before projection or privileged action (AD-2, NFR-37).
- Use only capability-audited permissions and point-of-use requests; no broad host permission or speculative prompt.
- The preflight storage decision uses the single storage-pressure policy owner. Story 1.19 adds full journal/runtime handling; this story consumes its readiness seam without duplicating policy.

### File Structure Requirements

- NEW: readiness domain/port/projection/use-case modules, Chrome capability/storage adapters, Popup readiness surface/composites, and unit/component/browser/accessibility tests.
- UPDATE: `src/protocol/contract.ts` only for required readiness query/reply messages; `schema.ts` only if a concrete non-speculative preference definition is required. Do not add evidence stores.
- Use Architecture Spine directories and `snake_case.ts(x)` filenames; no `src/app/popup` import from any sibling surface.

### Testing Requirements

- Test command/UI acknowledgement separately from browser picker time. Every boundary payload begins as `unknown` and invalid data causes no side effect.
- Verify `Start recording` has exactly one disabled reason for the current blocker and skeleton geometry matches final rows with no layout shift.
- Include permission grant/deny/revoke, tab close/navigation, restricted Web Store/internal page, missing API, storage estimate unavailable/low/recovered, active-session and recoverable-session fixtures.

### Previous Story Intelligence

- Story files were authored before implementation. Read actual Stories 1.1–1.3 code/reviews before extending contracts. Preserve established error codes and projection conventions.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-1.4-Tester-Sees-Capture-Readiness-Before-Starting]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-1-Readiness-check]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-30-Permission-transparency]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Information-Architecture]
- [Source: _bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-UX-DESIGN.md#Popup-states] (UX-64–UX-69)
- [Source: _bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-UX-DESIGN.md#Popup-Ready] (UX-119–UX-121)
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#Prepare-readiness-source-selection]

## Story Completion Status

- Status set to `ready-for-dev`.
- Ultimate context engine analysis completed - comprehensive developer guide created.
- Sprint status intentionally unchanged.

## Dev Agent Record

### Agent Model Used

OpenAI GPT-5.6

### Debug Log References

### Completion Notes List

- Readiness ownership, live invalidation, UX state matrix, privacy sanitization, and strict non-capture scope are explicit.

### File List

- To be populated by the implementing dev agent.
