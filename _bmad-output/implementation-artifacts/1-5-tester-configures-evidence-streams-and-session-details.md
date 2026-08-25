---
baseline_commit: 12697a79b0ad3e650627affbb978b9d2b3868b38
---

# Story 1.5: Tester Configures Evidence Streams and Session Details

Status: done

## Story

As a Tester,
I want to enable or disable each Evidence Stream and set a session title and optional context before capture,
so that I collect only what I need and can identify the session later.

## Acceptance Criteria

1. Video, audio, console, network metadata, network bodies, and user actions are independently settable in Ready; the selected-stream summary updates from the persisted preference projection (FR-2; AC-2.1).
2. Network bodies and typed-value capture default off and require explicit point-of-use opt-in/disclosure beyond their parent stream; disabled dependencies remain visible with the exact reason (AC-2.2, AC-2.5, NFR-10, UX-198–UX-200).
3. Session title and optional short context can be supplied before capture and later edited in Review; title is trimmed, limited to 120 Unicode grapheme clusters, rejects control characters without losing the session, and absent title derives deterministically from start time (FR-3; AC-3.1–AC-3.5).
4. The selected configuration is copied into the session atomically at authorized Start and is immutable for that session; a disabled stream installs no adapter (AC-2.3, AC-2.4, AC-2.6).
5. Defaults still permit Start when Story 1.4 readiness, Story 1.6 consent, and Story 1.8 source selection succeed; changing options creates no session/evidence by itself.

## Tasks / Subtasks

- [x] Define preferences and immutable session-configuration contracts (AC: 1–5)
  - [x] Add typed capture preference/configuration value objects covering video, audio, console, network metadata, network bodies, user actions, and nested typed-value permission; enforce dependency rules in domain/use-case code.
  - [x] Persist non-evidence defaults/preferences in `chrome.storage.local`; define the session configuration snapshot through the IndexedDB schema owner only when Story 1.8 creates the session.
  - [x] Keep audio, network bodies, and typed values off on a profile with no stored preference; do not silently migrate missing values to on.
- [x] Implement title/context validation and durable edit seams (AC: 3)
  - [x] Add Unicode-grapheme-aware title validation (trim, 120-cluster maximum, control-character rejection) and deterministic start-time title generation.
  - [x] Add optional short-context validation with one explicit project limit from the canonical policy/fixture record before implementation; do not invent UI-local truncation.
  - [x] Expose pre-capture draft values via preferences/application state and session edits through repository commands; Story 1.22 completes Review editing UI.
- [x] Build Ready configuration controls (AC: 1, 2, 5)
  - [x] Use `CaptureOptionRow`/source-owned Switch, Label, Input, and Textarea behavior with exact names: `Session title`, `Record video`, `Record audio`, `Capture console`, `Capture network metadata`, `Capture network bodies`, and `Capture user actions`.
  - [x] Keep dependent choices visible, expose checked/disabled state and reason, and route high-risk enablement to its point-of-use disclosure rather than bundling accept-all.
  - [x] Update the canonical readiness projection on durable preference save; stale save/probe results cannot overwrite newer selections.
- [x] Ensure Start snapshots configuration and installs only selected streams (AC: 4)
  - [x] Define one pure `CaptureConfiguration` snapshot builder consumed by Story 1.8; adapters receive only enabled capability descriptors.
  - [x] Reject mutation after session creation and prove later preference changes affect only the next session.
- [x] Test configuration, validation, persistence, and cleanup (AC: 1–5)
  - [x] Cover defaults, every toggle/dependency combination, high-risk opt-in/re-consent, preference failure/retry, concurrent edits, popup close/reopen, immutable session snapshot, and disabled-adapter non-installation.
  - [x] Cover Unicode grapheme boundaries, whitespace-only/control characters, deterministic title/timezone behavior, invalid input retention, and subsequent Review projection updates.

## Dev Notes

### Developer Context and Guardrails

- Prerequisites: Stories 1.1–1.4. Use their source-owned controls and readiness use case; do not create a second Popup store or readiness state machine.
- `chrome.storage.local` contains preferences/notices only. The chosen configuration becomes evidence-adjacent durable session truth only at authorized Start in Story 1.8.
- Disabling a stream means no injection/recorder/producer installation. Post-capture filtering is not an implementation of minimization.
- Network bodies follow the exact same-origin textual allowlist and 256 KiB/item + 10 MiB/session limits; typed values never include passwords or file inputs and remain opt-in.
- Do not build Review, redaction, export, Settings screens, or producers here. Provide their durable contracts/commands only where needed to make FR-3 complete later.

### Architecture Compliance

- `src/policy/` owns data-class/default/disclosure policy; UI consumes policy projections and does not hard-code privacy meaning.
- Session configuration is immutable; preference changes are separate, revisioned commands with typed failures.
- User-facing strings remain externalizable; failures state outcome, known cause, preserved input, and one next action.

### File Structure Requirements

- NEW: domain capture configuration/title value objects, preferences port/use cases, Chrome local-preferences adapter, Popup configuration component, and unit/component/browser tests.
- UPDATE: readiness projection/Popup from Story 1.4; protocol/schema owners only for concrete messages/records this story truly needs.
- Future UPDATE seam: Story 1.22 Review edit commands/components. Do not prebuild the workspace.

### Testing Requirements

- Verify exact accessible names, label/described-by associations, keyboard control, error focus, light/dark/forced-colors/reduced-motion/200% zoom, and 360×520 Ready layout.
- Include raw persistent-store scans proving high-risk defaults stay off and no password/file/unrestricted typed value is stored.
- Verify no adapter setup call occurs for disabled streams and immutable snapshot rejection has a stable error code.

### Previous Story Intelligence

- Implementation did not exist when this story was authored. Reuse actual preference/error/projection patterns established by Stories 1.1–1.4 and incorporate their review corrections.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-1.5-Tester-Configures-Evidence-Streams-and-Session-Details]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-2-Capture-options]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-3-Session-identity]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#132-Fixed-product-policy-bounds]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Consent-and-disclosure]
- [Source: _bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-UX-DESIGN.md#201-Popup]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-9--Consent-gates-collection-while-source-acquisition-preserves-the-trusted-gesture-ADOPTED]

## Story Completion Status

- Status set to `review`.
- Ultimate context engine analysis completed - comprehensive developer guide created.
- Sprint status intentionally unchanged.

## Dev Agent Record

### Agent Model Used

OpenAI GPT-5.6

### Debug Log References

### Completion Notes List

- Data minimization, immutable snapshot, high-risk defaults, title semantics, and future Review seam are specified.

### File List

- src/domain/configuration/model.ts
- src/domain/ports/configuration_port.ts
- src/infrastructure/preferences/chrome_storage_configuration_adapter.ts
- src/use-cases/configuration/manage_configuration.ts
- src/app/popup/components/readiness_view.tsx
- src/app/popup/popup_root.tsx
