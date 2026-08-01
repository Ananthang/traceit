# Story 4.2: First-Run and Update Communication

Status: ready-for-dev

## Story

As a Tester,
I want clear, nonblocking communication about what Tracet does on first run and what changed on update,
so that I understand the product and any impact to my evidence without being blocked from working.

## Acceptance Criteria

1. **Given** first run, **when** Popup Ready opens, **then** a nonblocking region named `Getting started with Tracet` appears inside the product/state header without moving focus; it states what Tracet captures, that evidence is stored locally, how capture starts, where privacy controls live, and that no account is required, while Ready, Library, and Settings remain accessible. (FR-34, UX-239..UX-241, UX-254, UX-369..UX-371)
2. **Given** the Tester activates `Dismiss orientation`, **when** dismissal persists, **then** it changes no readiness/consent/product state, moves focus to heading `Prepare recording`, and the content remains reachable in Settings region `Product notices`. (UX-242..UX-243, UX-298)
3. **Given** an applicable update impact record from Story 4.1, **when** Popup opens, **then** one nonblocking region named `Tracet updated` appears once per applicable product/data-practice version without moving focus; it names the exact compatibility, permission, privacy-practice, or active-session evidence impact, what was preserved, and the required action or explicitly none. (FR-34, UX-244..UX-248, UX-254)
4. **Given** an update notice, **when** the Tester reviews/dismisses it, **then** `Review update changes` opens exact details; history remains durable in `Product notices`; dismiss moves focus to `Prepare recording`; closing details returns to `Review update changes` or the programmatically focusable `Product notices` heading. (UX-249..UX-250, UX-299..UX-300, UX-359)
5. **Given** a material privacy-practice change, **when** policy applicability is evaluated, **then** only affected consent is invalidated, affected collection remains blocked, the notice routes to Story 1.6's existing Consent flow, and announcement `Review data collection changes before recording` occurs once; unaffected access/capabilities remain usable. (FR-34, UX-251, UX-280, AD-17)
6. **Given** first-run/update transitions are hydrated or repeated, **when** announcements render, **then** Popup alone emits `Tracet updated. Review what changed` once for canonical key `{event type}:{entity ID}:{durable revision}`; acknowledged keys are suppressed and no success is announced while warning/action remains. (UX-281..UX-283, UX-301, UX-303..UX-305)

## Tasks / Subtasks

- [ ] Add notice policy and durable records (AC: 1-6)
  - [ ] Extend `src/policy/notices/` as sole applicability/content classification owner; consume Story 4.1 typed update-impact records instead of inferring from app version in UI.
  - [ ] Define version-keyed first-run/update notice records, dismissal/acknowledgement revisions, impact category, preserved evidence, required action, and policy/consent binding.
  - [ ] Persist only install-scoped notice acknowledgements/preferences in `chrome.storage.local`; durable evidence/update impact/consent remains IndexedDB authority.
  - [ ] Make policy decisions pure/testable without React and expose one projection to Popup/Settings.
- [ ] Build nonblocking Popup regions (AC: 1-4, 6)
  - [ ] Reuse the product/state header, `OperationalState`/Alert patterns, tokens, message layer, and exact registry names; do not add modal startup/onboarding.
  - [ ] Implement exact orientation content and update outcome/cause/preserved-evidence/action grammar with no placeholder claims.
  - [ ] Wire dismissal/review focus rules and ensure initial render never steals focus.
  - [ ] Ensure regions do not disable Start except through existing readiness/permission/consent blockers.
- [ ] Build durable Settings history/details (AC: 2, 4)
  - [ ] Extend Settings `Product notices` with versioned orientation/privacy/update entries and a focusable heading fallback.
  - [ ] Preserve notices after inline dismissal; display exact historical impact and action state without replaying stale announcements.
- [ ] Route material policy change through existing Consent (AC: 5)
  - [ ] Use `src/policy/consent/` validity/invalidation and Story 1.6 navigation; never create a notice-specific consent or silently accept changed practice.
  - [ ] Invalidate only affected data classes/revisions and block only their collection until durable re-consent.
- [ ] Add complete verification (AC: 1-6)
  - [ ] Unit tests cover applicability, once-per-version, dismissal/history, idempotent hydration, impact copy fields, and selective consent invalidation.
  - [ ] Component/Playwright tests cover exact names, content, nonblocking access, no focus move on render, exact dismissal/detail focus, consent routing, canonical announcements, and no false success.
  - [ ] Execute update notice matrix: no impact, compatibility, permission, privacy practice, active-session ready, active-session partial; first-run visible/dismissed/reopened.
  - [ ] Run universal accessibility axes at Popup 360×520 and Settings 768+, offline/egress checks, and register trace evidence.

## Dev Notes

### Developer Context and Scope

- Reuse Story 1.6's Consent and Story 4.1's durable update impact/preservation result. Do not reimplement consent, update classification, finalization, or evidence migration in the UI.
- First-run orientation explains capture/local behavior but never satisfies in-product consent. Store/preinstall disclosure never substitutes for Story 1.6 affirmative consent.
- This story owns nonblocking product communication/history only. Store listing/public policy content is Story 4.4; final gate is 4.5.
- The repository is greenfield at context-creation time. Inspect prior Popup/Settings/policy/message-layer files fully before updating and preserve established state/focus/announcement contracts.

### Architecture and Privacy Guardrails

- `src/policy/notices/` solely owns applicability; `src/policy/consent/` owns consent validity. UI renders confirmed projections and sends commands; it does not decide whether an update applies or a consent is current.
- Popup owns first-run/update live announcements; Settings never repeats them. Canonical key and durable revision dedupe survive reload/hydration.
- Notice acknowledgement is not evidence and may live in `chrome.storage.local`; session/update impact and consent evidence remain IndexedDB. Never store captured evidence or identity-bearing data in notice preferences/history.
- All user-facing strings route through the common message layer even though MVP is English. Copy is calm/exact, states impact/preserved evidence/action, and never claims all-clear while gaps/warnings remain.
- No account, backend, remote config, analytics, support-site fetch, or update-time network call.

### Planned File Ownership

- UPDATE after inspection: `src/policy/notices/**`, consent validity policy, Popup header/projection, Settings Product notices, message catalog, notice preference adapter, capability/projection contracts, and verification manifest.
- NEW only if absent: notice applicability/use cases, typed update notice projection, and focused unit/component/e2e/accessibility tests under the established test folders.
- Do not store notice state in React/Zustand as authority. Local component state may own only transient disclosure UI.

### UX and Accessibility Guardrails

- Exact names/focus are acceptance contracts. First-run/update regions live inside the header, never modal/overlay, and rendering never moves focus.
- `Dismiss orientation` and `Dismiss update notice` return focus to `Prepare recording`; update details return to the invoker or registered `Product notices` heading.
- At 360×520 Ready essentials must still fit as specified; notice regions are compact and nonblocking. Do not make the entire Ready body scroll to accommodate onboarding.
- Use warning semantics only when review/action is needed and pair color with text/icon/pattern; meet forced colors, reduced motion, 200% zoom, keyboard and screen-reader requirements.

### Testing and Completion Guardrails

- Test first install, already-dismissed install, normal update, repeated hydration, version changes, changed durable revision, stale impact, no-impact update, and privacy-change selective re-consent.
- Verify no session/evidence side effect from viewing/dismissing notices and no consent change except through the canonical consent policy/use case.
- Official Chrome Web Store guidance requires prominent in-product disclosure/affirmative consent before data handling and accurate changed-practice disclosure. The binding PRD/UX contract is stricter and must be followed exactly.
- Run shared Definition of Done, Popup/Settings matrices, complete consent/update regression, 100% production-path coverage, offline/egress, traceability, and `yarn verify:release`.
- Git intelligence at context creation contains only the initial repository commit; use completed Popup/Settings/consent/update stories as the implementation pattern rather than introducing a notice-specific architecture.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 4.2, UX-DR9]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-34 and production disclosure/update requirements]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-3, AD-9, AD-13, AD-17, AD-18]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — UX-239..UX-254, UX-280..UX-305, UX-359, Flow 7]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md` — header/notice visual grammar and voice]
- [Chrome Web Store user-data disclosure FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq/)
- [Chrome Web Store Program Policies](https://developer.chrome.com/docs/webstore/program-policies/policies)

## Dev Agent Record

### Agent Model Used

GPT-5.6 Codex

### Debug Log References

- Context creation only; implementation has not started.

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.
- Story file validated against the create-story quality checklist; status is `ready-for-dev`.

### File List

- `_bmad-output/implementation-artifacts/4-2-first-run-and-update-communication.md`
