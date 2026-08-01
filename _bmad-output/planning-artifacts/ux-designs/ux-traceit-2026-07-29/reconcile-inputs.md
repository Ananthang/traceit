# Input Reconciliation — Tracet UX Spines

## Outcome

`DESIGN.md` and `EXPERIENCE.md` preserve the approved legacy visual and interaction direction while assigning permanent atomic ownership to the July 31 PRD additions. No approved qualitative product direction was dropped.

## Source disposition

| Source | Adopted | Reconciled or intentionally excluded |
| --- | --- | --- |
| `RECREATION-UX-DESIGN.md` | Visual tokens, component system, surface ownership, `UX-01`–`UX-174`, legacy locator/announcement registries, accessibility and responsive floor, UJ-1–UJ-3. | Combined Review/Viewer mutation behavior is split: Viewer is read-only. Duplicate legacy `Delete session` registry row is not repeated. |
| Approved consolidated `prd.md` + `addendum.md` | FR-31–FR-34, RA-2, approved OQ-1–OQ-9 decisions, exact consent/toolbar/retention/diagnostics/update/Viewer labels, required states and accessibility axes. | July 31 approval supersedes older open-question and “conditional additions” wording. Update-ended capture uses persisted `ready`/`partial` outcome rather than forced `partial`. |
| `RECREATION-PRD.md` | Original journeys, product outcomes, first 30 FRs and accessibility posture. | Stale open OQs and older Viewer-distribution/update wording yield to the approved consolidated PRD. |
| `RECREATION-ARCHITECTURE.md` + `ARCHITECTURE-SPINE.md` | Durable-state projection model, Chrome/MV3 boundaries, Settings/Viewer capabilities, offline/local assets, shared-components boundary. | Architecture's pre-approval conditional language yields to the approved PRD. Preferences remain in the Settings repository; evidence truth remains in domain/IndexedDB repositories. |
| `RECREATION-PLAN.md` + reconciliation reports | Permanent identifier traceability, role/name locators, matrix evidence and zero-unverified release posture. | Older deferral-at-completion language does not satisfy the approved zero-unverified release gate. Story sequencing is not duplicated into UX. |

## Closed reconciliation gaps

- New UI now owns permanent `UX-175`–`UX-380` criteria, including the reviewer-driven semantic, focus, zoom, live-region, grid, and hostile-input corrections.
- Added exact roles/names cover Consent, toolbar, Settings, retention, diagnostics, first-run/update, and narrow Viewer.
- Seven new assistive-technology transitions have exact strings and politeness.
- The combined matrix includes all legacy and added surfaces, states, viewports, themes, zoom, motion, keyboard, screen-reader, and browser-capability axes.
- Consent is a full-Popup Start step; it does not become general onboarding or block Library/Settings access.
- Review retains redaction/export; Viewer exposes read-only investigation only.
- Below 768 px Viewer restores the keyboard-operable `Download original Report` action.

## Inputs still external to UX

Public privacy/support/Viewer URLs, exact supported version matrices, accessibility manual protocol/severity rubric, final Data Inventory/taxonomies, and performance reference profiles remain release configuration or evidence. The spines use named regions and configuration slots without inventing those values.
