# Story 1.14: HUD Recording Controls and Elapsed Time

Status: ready-for-dev

## Story

As a Tester,
I want a HUD with pause, resume, marker, stop, and elapsed-time controls,
so that I can control an active session without leaving the page under test.

## Acceptance Criteria

1. **AC-6.1 / AC-6.2 / AC-6.4:** During capture the HUD updates elapsed active time at least once per second, shows exactly one of Pause or Resume in a stable position, and always shows Stop.
2. **AC-6.3:** Add Marker is available while recording and paused and persists a marker at the current Story 1.7 session offset.
3. **AC-6.5 / AC-6.6 / AC-6.7:** Invalid actions are omitted, not disabled; every command resolves to confirmed success or a recoverable failure and never remains pending; commands target the durable session.
4. **AD-8 / AC-NFR-17.1:** The content-script HUD lives in one closed shadow root, remains usable at 200% zoom, neither traps focus nor unexpectedly blocks the host page, and survives hostile host CSS/context fixtures.
5. **AC-NFR-15.1 / AC-NFR-16.1:** Every control is keyboard operable with visible focus; recording/control outcomes are announced exactly once and use text/icon/pattern rather than color alone.

## Tasks / Subtasks

- [ ] Build the HUD adapter and closed-shadow host (AC: 1-5)
  - [ ] Inject reversibly and idempotently through the content-script adapter; never expose the closed root or place product state in the component.
  - [ ] Use source-owned tokens/primitives, `RecorderControlBar`, the shared Lucide catalog, stable geometry, and the UX accessible-name registry.
  - [ ] Include the binding HUD shell controls: `Move recording controls`, `Hide recording controls`, `Keyboard shortcuts`, and `Report a capture problem`; clamp the HUD to a 16 px safe margin and provide arrow-key movement plus a keyboard-reachable restore path.
- [ ] Connect durable control projections/use cases (AC: 1-3)
  - [ ] Render only confirmed lifecycle state from the session use cases; no HUD-local lifecycle state machine.
  - [ ] Dispatch versioned validated Pause/Resume/Marker/Stop commands and handle typed results without parsing display copy.
  - [ ] Derive elapsed active time from durable clock boundaries; freeze on pause and recover after reinjection/restart.
  - [ ] Expose elapsed time as the non-live `<output>` named `Elapsed recording time`; use the exact `Pause recording`, `Resume recording`, `Add marker`, `Stop recording`, `Capture health`, and `More options` names.
- [ ] Implement focus, announcements, and host isolation (AC: 4, 5)
  - [ ] Preserve logical focus through state changes and restore focus after failure/reinjection where specified.
  - [ ] Deduplicate announcements by canonical event/revision; keep the timer `aria-live="off"`.
- [ ] Add component and built-extension verification (AC: 1-5)
  - [ ] Cover recording, paused, marker-added, stopping, failed, and reinjected states over the complete host-context/accessibility matrix.

## Dev Notes

### Developer Context and Guardrails

- HUD owns Capture controls only. Popup owns Prepare/Consent; Workspace owns Review; the toolbar badge is read-only.
- Do not use host-page DOM, CSS selectors, fonts, or globals as trusted inputs. Validate messages before privileged effects and exclude Tracet's own interactions from evidence capture.
- Control positions, HUD height, timer width, and Stop geometry must not move across states. Invalid commands disappear rather than remain as misleading disabled controls.
- Preserve the legacy binding geometry: 48 px height, 220–360 px width, fixed timer/Stop positions, and only Pause/Resume swapping. Host-page CSS, script, writing mode, transforms, CSP, and extreme z-index are hostile input.
- **Ownership:** Story 1.14 owns HUD rendering, intent dispatch, pending resolution, and failure presentation for `AC-6.1`–`AC-6.7`; Stories 1.16 and 1.17 own Pause/Resume and Stop lifecycle semantics. Never fake a successful command while those use cases return failure, and never create a second lifecycle implementation in the HUD.
- Announcements use the canonical `{event type}:{entity ID}:{durable revision}` key. Initial hydration does not re-announce; elapsed-time updates are never live-region output.
- Before coding, inspect implemented Stories 1.7, 1.8, 1.11, and 1.13; reuse their clock, marker, protocol, and delivery contracts.

### Project Structure Notes

- Expected areas: `src/app/hud/`, `src/infrastructure/chrome/content-bridge/`, `src/use-cases/session/`, `src/ui/components/`, `src/ui/icons/`, and `tests/browser/`, `tests/e2e/`, `tests/accessibility/`.
- UI components receive validated capabilities/projections and dispatch intents; they do not import Chrome, repositories, or sibling app surfaces.

### Testing Requirements

- Use accessible roles/names, not CSS-structure selectors; cover keyboard-only, 200% zoom, forced colors, reduced motion, light/dark hosts, reset/important CSS, transforms, extreme z-index, CSP, navigation/BFCache, and reinjection.
- Record evidence for `AC-6.*`, `AC-NFR-15.1`, `AC-NFR-16.1`, `AC-NFR-17.1`, and applicable `UX-21`–`UX-25`, `UX-41`–`UX-43`, `UX-70`–`UX-72`, `UX-98`, `UX-111`–`UX-112`, `UX-122`–`UX-123`, `UX-138`–`UX-141`, and `UX-163`–`UX-166` with 100% changed-code coverage.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 1.14, UX-DR3, UX-DR15]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-6, NFR-15 through NFR-17]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-2, AD-8, AD-13, AD-18]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md` — Layout, Components]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — HUD states, locator registry, host-context matrix]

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
