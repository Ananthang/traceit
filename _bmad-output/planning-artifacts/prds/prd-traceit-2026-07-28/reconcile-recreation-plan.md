# Input Reconciliation — RECREATION-PLAN.md

**Input reconciled:** `RECREATION-PLAN.md`  
**Compared with:** current `prd.md` and `addendum.md`  
**Date:** 2026-07-28  
**Scope:** omissions, semantic drift, sequencing/release/traceability conflicts, lost qualitative intent, and incompatible additions. No source document was modified.

## Gate verdict

**Not implementation-ready against the current PRD.** The plan is strong and unusually explicit for the original `FR-1`–`FR-30` / `NFR-1`–`NFR-26` contract, but the current PRD has become a larger production contract: `FR-31`–`FR-34`, `NFR-27`–`NFR-34`, `AC-RA-2.1`–`AC-RA-2.8`, `SM-6`, `SM-7`, three counter-metrics, `OQ-7`–`OQ-9`, fixed policy bounds, and a supported platform matrix. Those additions are not assigned to stories or fully recognized by the plan's traceability and release machinery.

There is no fundamental architecture incompatibility. The new requirements fit the existing local-first, MV3, durable-state, no-egress architecture. The blockers are contract binding, early sequencing, explicit story ownership, and a stricter release definition.

## Findings ordered by severity

### RP-1 — Critical: the plan is bound to the superseded requirement set

**Evidence**

- Plan frontmatter and §0 bind functional requirements to the source `RECREATION-PRD.md`.
- Plan S-005 says `verify:trace` enumerates “the three owning documents,” but the functional owner it names is still `RECREATION-PRD.md`.
- The current PRD explicitly contains 34 FRs and 34 NFRs and identifies `FR-31`–`FR-34` and `NFR-27`–`NFR-34` as production additions.
- No story in the plan claims `AC-31.*`, `AC-32.*`, `AC-33.*`, `AC-34.*`, `AC-NFR-27.1`–`AC-NFR-34.1`, or `AC-RA-2.1`–`AC-RA-2.8`.

**Impact**

The current PRD adds at least **22 functional ACs, 8 production NFR ACs, and 8 RA-2 ACs** that the story catalog cannot implement or verify. Depending on which PRD path S-005 parses, the new identifiers either disappear from the generated matrix or appear as unassigned/unverified. Both outcomes block the current PRD's zero-unverified release gate.

The plan's report schema also under-enumerates the current contract: §14.1 lists only `AC-*`, `UX-*`, and `ARCH-*`; it does not explicitly inventory `NFR-*`, `SM-*`, or the RA-2 release-gate set. `SM-6`, `SM-7`, and `SM-C1`–`SM-C3` have no planned measurement or review owner.

**Required reconciliation**

1. Rebind the plan's functional source to the current `prd.md` once finalized; retain `addendum.md` as binding implementation context but not a second identifier owner.
2. Update S-005 and `verify:trace` fixtures to enumerate `FR-*`, `NFR-*`, `AC-*`, `AC-NFR-*`, `AC-RA-*`, `SM-*`, `UX-*`, `ARCH-*`, and `S-*` from their current owners.
3. Update the story record and final report schemas so NFRs, success/counter-metrics, and both release scenarios cannot vanish by omission.
4. Add explicit planned assignments for every production addition before implementation begins.

### RP-2 — Critical: disclosure and consent arrive before capture, but the plan has no pre-capture owner

**Evidence**

- Current `FR-31` requires prominent disclosure and affirmative consent before any evidence collection, a versioned consent record, point-of-use consent for new data classes, re-consent after material practice changes, and a single versioned data inventory.
- Current `NFR-27`, `NFR-28`, `SM-6`, and `AC-RA-2.1`/`2.4` make the consent/data-inventory chain a production gate.
- Plan S-201 mentions first-run orientation and permission copy, but does not claim `AC-31.*`; S-202 can start a session without a named consent-state dependency.
- Plan S-603 and S-608 address privacy/security and store paperwork only in hardening/release, after all capture work is built.

**Impact**

This is not safely deferrable to Epic 6. If consent state, disclosure-policy versioning, and the data inventory are absent when S-201/S-202 land, every adapter is built around an incomplete start contract. Retrofitting the gate later would change popup state, start authorization, settings, permission explanations, captured session metadata, update behavior, and release documentation across multiple epics—the exact late cross-layer rewrite the plan's working rules prohibit.

**Required reconciliation**

1. Add a Phase 0/1 story for the versioned data inventory and consent-policy/consent-record model.
2. Make S-201 render the initial and point-of-use disclosures and claim the applicable `AC-31.*` UI criteria.
3. Make S-202 depend on consent authorization and prove that capture cannot begin without valid consent for the selected data classes.
4. Make every adapter declare its data classes and purpose in the inventory before its story can pass.
5. Split update-time re-consent into S-607 and re-verify the complete flow in a new RA-2 release story.

### RP-3 — High: FR-32, FR-33, and FR-34 are only implied by old story scopes, not implementable or traceable

**Evidence**

- S-108 mentions a retention policy; S-401 owns manual deletion; S-408 broadly mentions retention behavior and diagnostics. None claims `AC-32.*` or `AC-33.*`.
- S-107 proves diagnostics contain no evidence fields, but no story owns inspecting a diagnostic bundle before export, exporting it separately/local-only, or displaying the privacy-policy version and release support contact.
- S-201 mentions orientation and S-607 handles an update that ends capture, but no story owns the full `AC-34.*` contract: non-blocking no-account first run, persistent access from Settings, communication after compatibility/permission/data-practice changes, and once-per-version persistence.

**Impact**

The plan has partial mechanisms but no end-to-end product slices. A developer could satisfy the old scope while still omitting automatic-retention safety, storage-use visibility, sanitized support export, public support metadata, re-readable first-run information, and material-practice update communication.

**Required reconciliation**

- **Retention:** extend S-108 with retention defaults/model; make S-408 depend on S-108 and own the Settings UI; re-verify transactional/tombstone deletion with S-401/its repository path. Explicitly assign all `AC-32.*`.
- **Diagnostics/support:** extend S-107 with the safe diagnostic schema; add a diagnostic export/preview slice to S-408 or a separate story; require local-only output and configured support/privacy metadata. Explicitly assign `AC-33.*`.
- **First run/update:** split `AC-34.1`–`34.3` into the pre-capture popup/Settings sequence and `AC-34.4`–`34.5` into S-607; re-verify in RA-2.

### RP-4 — High: release completion semantics are weaker than the current production gate

**Evidence**

- Plan Phase 6 says every NFR must have a recorded result “or is published as unverified,” and §14/§16 allow a populated unverified list and completion with requirements “explicitly deferred with an owner.”
- The addendum requires every `AC-*`, `NFR-*`, `UX-*`, and `ARCH-*` identifier to have automated or dated manual evidence and requires zero unverified identifiers.
- Current `NFR-34` and `AC-RA-2.8` require zero unverified owned identifiers and zero unresolved critical/high privacy, security, accessibility, data-loss, or store-policy findings.
- The user explicitly requested production readiness with nothing skipped.

**Impact**

The same build could be called complete by the plan while failing the PRD/addendum production gate. “Published as unverified” is valuable during development, but cannot be an allowed final-release outcome. The plan's `Deferred` state is also too permissive for this requested release unless the PRD itself first removes that item from MVP.

**Required reconciliation**

1. Preserve `unverified` and `deferred` as development/reporting states.
2. Change the production release gate so both counts must be zero for all in-scope identifiers; a deferral is legal only after the owning requirement document is amended to place the behavior outside the release.
3. Add critical/high **store-policy** findings to the explicit blocker list everywhere the gate is restated.
4. Make S-606 depend on a dedicated RA-2 story and fail unless the machine-readable counts and signed manual records satisfy `AC-NFR-34.1` and `AC-RA-2.8`.

### RP-5 — High: decisions, platform coverage, and release operations drift from the current PRD

**Evidence**

- Plan §10 contains only OQ-1 through OQ-6. Current PRD adds OQ-7 (five-permission/no-broad-host baseline), OQ-8 (publisher/privacy/support ownership), and OQ-9 (monthly release and seven-day critical-fix target).
- Plan OQ-2 says S-007 resolves duration/storage “after S-602 pilot measurement,” but S-007 is Phase 0 and S-602 is Phase 6. This is a circular/impossible chronology.
- Current PRD already supplies working defaults: 60 minutes/2 GiB, warning thresholds, body limits, audio off, no Archive encryption, compatibility duration, permission ceiling, ownership, and cadence. The plan still treats only the first six as open and does not route owner confirmation.
- Current PRD's release configuration requires recorder coverage on current supported Chrome across Windows 11, current/previous macOS, and Ubuntu 22.04/24.04, plus current/previous-two Viewer browser releases. The plan declares browser projects and generic clean-environment execution, but no OS/version matrix or owner.
- OQ-9 adds a 24-month compatibility support ledger and operational release response target; S-504/S-607 cover compatibility behavior but not the ledger/cadence/critical-fix operating evidence.

**Impact**

Phase 0 cannot close coherently, and release evidence can be green on one runner while failing the declared production support matrix. Permission scope, public-policy ownership, and operational maintenance could remain implicit until submission.

**Required reconciliation**

1. Replace the stale OQ table with OQ-1–OQ-9 and their current working defaults/confirmation status.
2. Resolve the OQ-2 loop: S-007 sets a capability-informed provisional limit; S-602 validates it; any change returns through a product-decision amendment before release.
3. Make S-009 enforce the OQ-7 ceiling and require an explicit decision/disclosure amendment before any broader permission.
4. Add ownership/public URL/2FA/reviewer-contact checks to S-608 and the manual register.
5. Add a versioned OS/browser matrix to S-004/S-604/S-606 and RA-2.
6. Add a compatibility-support ledger and cadence/security-fix operational record to S-607/S-608.

### RP-6 — Medium: production tone and state honesty are not explicitly gated

**Evidence**

- Current `NFR-33` requires calm, exact operational language: outcome, known cause, preserved evidence, and next action; it prohibits success claims while an applicable warning/gap remains.
- The addendum describes one calm diagnostic instrument and excludes decorative visual behavior that competes with evidence state.
- Plan S-003 includes error-message composition and `OperationalState`, and many UX IDs preserve visual behavior, but no story or release pass claims `AC-NFR-33.1` or audits every exceptional state.

**Impact**

The mechanisms can exist while copy drifts into generic success/error language. That loses qualitative intent central to trust: partial evidence must feel useful and honest, not falsely “complete.”

**Required reconciliation**

Assign `AC-NFR-33.1` to the primitive/error-model foundation provisionally, require every feature story to add its exceptional states to a copy registry, and run a blocking complete-state audit in hardening.

## Alignment preserved

The plan and current PRD/addendum remain strongly aligned on the following:

- one end-to-end journey before capture breadth;
- durable state outside popup/service-worker memory;
- bounded incremental media and event persistence;
- idempotent, versioned, validated cross-context protocol;
- capture-time exclusion plus mandatory review before export;
- `.tracet` as the canonical deterministic Report;
- local-first/no-account/no-egress MVP;
- standalone Viewer without Chrome extension APIs;
- Manifest V3, restrictive CSP, no remote runtime assets, permission minimization, package inspection, and reviewer readiness;
- keyboard, screen-reader, zoom, forced-colors, reduced-motion, and multi-state accessibility;
- provisional-coverage discipline and re-verification when real preconditions exist;
- reproducible builds, retained rollback artifacts, clean-environment verification, and generated traceability.

These should be preserved while the plan is extended; the reconciliation does not call for an architectural reset.

## Recommended sequence correction

The smallest coherent update is:

1. **Before Phase 0 closes:** bind the canonical PRD/addendum, expand identifier parsing/reporting, record OQ-1–OQ-9 status, establish the versioned data inventory, and define the supported environment matrix.
2. **Before S-201/S-202:** implement consent-policy and consent-record persistence; make readiness/start depend on valid consent for selected streams.
3. **As each adapter lands:** register its data classes/purpose and prove point-of-use consent where applicable.
4. **Epic 4:** complete retention, diagnostics/support, persistent privacy/first-run information, and their end-to-end criteria.
5. **S-607:** add update disclosure/re-consent and compatibility support-ledger evidence.
6. **Epic 6:** add explicit owners for `AC-NFR-27.1`–`34.1`, `SM-6`, `SM-7`, and `AC-RA-2.1`–`2.8`; execute RA-2 before S-606.
7. **Final gate:** zero in-scope deferred/unverified identifiers and zero unresolved critical/high release findings.

## New-requirement compatibility result

No current PRD addition requires abandoning the implementation plan's architecture. The only direct contract incompatibilities are:

- the plan can currently release with published unverified/deferred items, while the production contract cannot;
- the plan starts capture without a named consent contract, while current FR-31 forbids collection before consent;
- the plan's OQ-2 resolution order references a Phase 6 measurement from a Phase 0 decision;
- the plan's trace source and schema do not encompass the current PRD's full identifier set.

Resolve those before implementation; the remaining gaps can be added as bounded stories within the existing phase structure.
