# Story 1.18: Configurable Safety Limits

Status: ready-for-dev

## Story

As a Tester,
I want configurable duration and storage-growth limits,
so that an unattended recording cannot consume unbounded time or disk space.

## Acceptance Criteria

1. **AC-10.1:** Maximum active duration and session storage growth are local configurable settings with documented, validated defaults.
2. **AC-10.2:** The Tester receives one truthful warning before either limit, including the affected measure and next action.
3. **AC-10.3 / AC-10.4:** Reaching either limit invokes Story 1.17's normal durable Stop/finalization path and persists the exact typed stop reason.
4. **AC-10.5:** Review and the Session Library projection expose the persisted stop reason without implying failure or full completeness incorrectly.
5. **AD-7:** Defaults and 80%/90% warning thresholds are accepted only after Phase 0 validates the provisional 60-minute/2-GiB bounds; configured changes affect the next session, not a session already authorized.

## Tasks / Subtasks

- [ ] Implement settings and policy ownership (AC: 1, 5)
  - [ ] Add typed duration/storage bounds and validation in the appropriate policy/domain module; keep preferences in `chrome.storage.local`, never evidence/session truth.
  - [ ] Snapshot the validated policy into session authorization/start state so mid-session setting changes cannot alter an active contract.
  - [ ] Define the versioned storage-growth accounting inputs (events, chunks, indexes/metadata, and reserved gap capacity as applicable) from durable repository facts; do not compare an approximate UI number to the hard limit.
- [ ] Implement durable enforcement (AC: 2-4)
  - [ ] Evaluate active duration from Story 1.7 and storage growth from durable repository accounting, not wall-clock timers or UI estimates.
  - [ ] Emit deduplicated 80% and 90% warnings and call the existing Stop use case at the hard bound with a stable reason code.
  - [ ] Project the reason into Review and Library contracts for later UI stories.
- [ ] Build Settings controls (AC: 1, 5)
  - [ ] Use source-owned form primitives, preserve invalid input, show unit/range/help text, and apply the change only to future sessions.
- [ ] Verify limit behavior (AC: 1-5)
  - [ ] Cover duration vs storage independently, pause exclusion, restart, exact-bound races, duplicate evaluations, invalid settings, both limits reached together, and warning accessibility.

## Dev Notes

### Developer Context and Guardrails

- Do not hard-code provisional bounds as scientifically proven. Consume the signed Phase 0 decision record and fail configuration/verification if it is absent.
- Limits are distinct from browser storage quota pressure (Story 1.19). Both may call shared durable Stop, but quota can degrade individual streams while a product hard limit ends the session.
- Never use a long-lived MV3 timer as authority. Persist the session policy snapshot and evaluate from durable clock/storage facts on wake and on the policy cadence.
- When both hard limits cross in one evaluation, apply the policy's documented stable precedence and record all observed trigger facts while persisting one canonical stop reason. Never issue two Stop intents.
- **Ownership:** this story owns `AC-10.1`–`AC-10.5`; AD-7 and Story 1.17 are reused constraints. The 80%/90% warnings and 60-minute/2-GiB defaults remain blocked on the signed Phase 0 decision record—absence is Unverified, never permission to hard-code placeholders.

### Project Structure Notes

- Expected areas: `src/policy/`, `src/domain/session/`, `src/use-cases/session/`, persistence/projections, `src/app/settings/`, shared form components, and unit/browser/E2E tests.
- Reuse the Stop reason, operational-copy, and final-state contracts established by Story 1.17.

### Testing Requirements

- Use deterministic clocks and storage fakes plus built-extension assertions. Prove warnings occur once and hard-limit Stop is idempotent across worker restart.
- Bind evidence to `AC-10.*`; all changed executable code remains at 100% coverage.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 1.18 and Phase 0 requirements]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-10, approved bounds]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-4, AD-7, AD-12]

## Story Completion Status

Ultimate context engine analysis completed - comprehensive developer guide created.

## Dev Agent Record

### Agent Model Used

Not yet implemented.

### Debug Log References

None — story creation only.

### Completion Notes List

- Implementation and Phase 0 evidence pending.

### File List

- To be completed by the dev agent.
