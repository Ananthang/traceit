---
title: Tracet Sprint Change Proposal
project: traceit
date: 2026-07-31
status: approved
changeScope: major
mode: incremental
trigger: implementation-readiness-assessment
sourceReport: implementation-readiness-report-2026-07-29.md
approvedBy: Ananthan
approvedAt: 2026-07-31
routedTo:
  - Product Manager
  - Solution Architect
approvedEditProposals:
  - prd-baseline-approval
  - permanent-ux-ownership
  - expanded-architecture-binding
  - plan-reframe-and-resequence
  - story-and-traceability-gap-closure
---

# Sprint Change Proposal — Planning Baseline Reconciliation

## 1. Issue Summary

### Trigger

The 2026-07-29 implementation-readiness assessment found that Tracet's planning artifacts describe two different product baselines:

- the earlier final plan, architecture and UX baseline covering 30 FRs and 26 NFRs;
- the expanded draft PRD covering 34 FRs and 40 NFRs.

No implementation story or code exposed the problem. The change was triggered before implementation by formal readiness validation.

### Problem statement

Tracet's expanded production PRD was created after the final plan and UX baseline. The PRD, architecture, UX and story plan now describe different approved scopes, so feature implementation cannot begin without selecting one product baseline and regenerating downstream ownership and sequencing.

### Evidence

- FR-31 through FR-34 have no complete story ownership.
- FR-23, FR-24, FR-25 and FR-30 are only partially represented in the plan.
- The UX contract lacks permanent criteria and test matrices for the expanded behaviors.
- The architecture treats FR-31–FR-34 and NFR-27–NFR-40 as conditional.
- OQ-2 creates an impossible dependency from Phase 2 to the S-602 Phase 6 benchmark.
- Epics 2 and 4 claim provisional criteria that cannot be meaningfully verified until later epics.
- The plan is marked `final` despite targeting the older requirement baseline.

Source evidence: `implementation-readiness-report-2026-07-29.md`.

## 2. Impact Analysis

### Epic impact

| Area | Impact |
| --- | --- |
| Foundation / former Epic 0 | Must lock the product baseline, create the Data Inventory, run the capability audit and move the limits benchmark before capture planning. |
| Former Epic 1 | Consent, retention and diagnostics persistence boundaries must exist only after the requirements are approved. |
| Former Epic 2 | Disclosure and consent must precede collection; future-epic provisional criteria must be removed. |
| Former Epic 3 | Every capture adapter must use the approved Data Inventory/privacy taxonomy. |
| Former Epic 4 | Complete retention and diagnostics behavior is added; export-dependent criteria move to the story where export exists. |
| Former Epic 5 | Archive manifest, cleanup and hostile-input criteria must be fully assigned; Viewer distribution/signing becomes binding. |
| Former Epic 6 | Production policy, reproducibility, supply chain, accessibility and zero-unverified release gates expand substantially. |

No capability epic is obsolete. The existing structure and sequence are not viable unchanged.

### Story impact

- Add stories for the product contract/Data Inventory, consent policy and UI, retention policy/UI, diagnostics domain/UI, first-run/update communication, hostile Archive validation, supply-chain reproducibility, signed Viewer distribution and production release orchestration.
- Expand S-501 for AC-23.7 and AC-24.6.
- Split hostile Archive requirements from S-502 into a dedicated bounded-parser/security story.
- Expand or split permission-matrix work to own AC-30.5–AC-30.16.
- Remove provisional cross-epic ownership and assign each criterion once where its full preconditions exist.
- Generate a dedicated executable file for each story.

### Artifact conflicts

| Artifact | Conflict | Required adjustment |
| --- | --- | --- |
| Expanded PRD | Approved scope is still marked draft/assumption | Approve the 34-FR/40-NFR baseline and OQ-1–OQ-9 while retaining release gates. |
| UX contract | New interactions exist only as temporary PRD addendum prose | Add permanent atomic `UX-*` criteria, roles/names, states, announcements and test matrices. |
| Architecture spine | Expanded requirements and AD-17 are conditional | Bind all approved requirements, adopt AD-17 and synchronize decisions/sequencing. |
| Implementation plan | Marked final against the older baseline | Return to draft, restructure around user outcomes and regenerate traceability. |
| Story catalog | Missing and partial ownership; broad/provisional stories | Add/split stories and eliminate future-epic completion dependencies. |

### Technical and operational impact

- No code, database, deployment, monitoring, CI/CD or infrastructure rollback is required because implementation has not started.
- New approved persistence boundaries will include consent evidence and bounded diagnostics.
- Existing ports-and-adapters, durable-state, privacy-projection and hostile-Archive architecture remains suitable.
- Release verification grows to include public artifacts, signed Viewer distribution, reproducibility and supply-chain evidence.
- No sprint-status file exists; there is no sprint tracking state to modify during proposal approval.

## 3. Recommended Approach

### Selected path: Hybrid

1. Perform a PRD MVP/baseline review and approve one product contract.
2. Directly reconcile UX and architecture against that contract.
3. Fundamentally regenerate and resequence the epic/story plan.
4. Re-run implementation readiness before feature work.

### Alternatives considered

| Option | Result | Effort | Risk | Reason |
| --- | --- | --- | --- | --- |
| Direct adjustment only | Viable only after baseline approval | High | Medium | Editing downstream artifacts before choosing scope would preserve ambiguity. |
| Rollback | Not viable | Low | Low | There is no implementation or sprint state to roll back. |
| MVP review only | Necessary but insufficient | Medium | Low | It selects scope but does not repair UX, architecture or stories. |
| Hybrid | Recommended | High planning effort | Low-to-medium after approval | Resolves scope first, then repairs every downstream contract without code rework. |

### Timeline impact

Feature implementation is delayed until planning reconciliation and a successful readiness re-check. No completed implementation is discarded, so the change avoids code rework and reduces later privacy, data-loss, store-review and sequencing risk.

### MVP impact

The core MVP and its primary journeys remain achievable. The proposal does not reduce capabilities. It makes the already-described production additions binding and traceable. Chrome Web Store submission remains separately blocked until public artifacts and RA-2 evidence exist.

## 4. Detailed Change Proposals

### 4.1 PRD baseline approval

**Artifact:** `prds/prd-traceit-2026-07-28/prd.md`

**OLD**

```text
status: draft

The draft is not approved for implementation.
OQ-1 through OQ-9 are assumptions.
FR-31–FR-34 and NFR-27–NFR-40 require owner approval.
```

**NEW**

```text
status: approved

The 34-FR/40-NFR baseline is approved for downstream planning.
Feature implementation remains blocked until downstream readiness passes.
OQ-1 through OQ-9 use the approved conservative defaults.
FR-31–FR-34 and NFR-27–NFR-40 are binding MVP requirements.
```

Approved decisions:

- OQ-1: signed static Viewer ZIP from the official HTTPS support site.
- OQ-2: provisional 60-minute/2-GiB limits, validated in Phase 0 before FR-10.
- OQ-3: bodies off by default; same-origin textual content only; 256 KiB/body and 10 MiB/session.
- OQ-4: no application-level Archive encryption in MVP; plaintext risk disclosed.
- OQ-5: current plus two prior major Archive schemas for at least 24 months.
- OQ-6: audio off by default with explicit opt-in.
- OQ-7: `storage`, `offscreen`, `activeTab`, `scripting` and `tabCapture`; no broad hosts, subject to capability audit.
- OQ-8: Ananthan owns publisher/privacy/support responsibilities; release waits for public artifacts and recovery controls.
- OQ-9: monthly planned releases and a seven-day target for critical privacy/security fixes.

**Rationale:** Select one binding product baseline while keeping implementation and store-release gates distinct.

### 4.2 Permanent UX ownership

**Artifact:** `RECREATION-UX-DESIGN.md`

**OLD**

```text
UX-56 broadly mentions retention and diagnostics.
UX-171/UX-173 partially cover first-run and updates.
No permanent complete contract exists for the expanded UI requirements.
```

**NEW**

Allocate permanent identifiers beginning at UX-175 for:

- full-popup disclosure and consent, focus handling, decline/failure and re-consent;
- retention opt-in, rules, previews, protected sessions and cleanup states;
- diagnostic review/export/clear, versions and support details;
- first-run and update effects, preserved evidence and persistent access;
- toolbar state names and narrow-Viewer original-report access.

Extend the accessible-name registry, announcement registry, key flows and all light/dark/forced-colors/reduced-motion/keyboard/zoom/screen-reader matrices.

**Rationale:** Every approved UI requirement needs permanent atomic ownership and stable test locators.

### 4.3 Expanded architecture binding

**Artifact:** `architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md`

**OLD**

```text
FR-1..FR-30 and NFR-1..NFR-26 bind.
Expanded requirements and AD-17 are conditional.
```

**NEW**

```text
FR-1..FR-34, NFR-1..NFR-40, UX-* and ARCH-* bind.
AD-17 is ADOPTED.
```

Bind `src/policy/data_inventory/`, disclosure policy, durable consent evidence, a bounded diagnostics store/local format, tombstone-based retention, fail-closed collection, Settings ownership, and signed offline Viewer verification. Synchronize the no-encryption decision and move the limits benchmark before recording-limit implementation.

**Rationale:** Convert already-compatible reserved boundaries into the binding implementation contract.

### 4.4 Plan reframe and resequence

**Artifact:** `RECREATION-PLAN.md`

**OLD**

```text
status: final
Technical Epics 0/1/6
Cross-epic provisional completion
Phase 2 depends on an Epic 6 benchmark
```

**NEW**

```text
status: draft-reconciling

Foundation workstream — contract lock and enabling verification
Epic 1 — Tester authorizes and safely starts capture
Epic 2 — Tester controls and recovers a durable recording
Epic 3 — Tester captures synchronized privacy-filtered evidence
Epic 4 — Tester reviews, protects and manages local evidence
Epic 5 — Developer opens and investigates a portable report
Epic 6 — Users receive a verifiable production release
```

Move the limits benchmark into Foundation. Assign AC-8.4/AC-9.3/AC-9.4 to S-307 only; AC-3.3/AC-10.5 to S-401 only; AC-21.5/AC-28.1/AC-28.4 to S-501 only; and first meaningful Viewer isolation/budget evidence to S-503 only.

**Rationale:** Eliminate forward dependencies and organize product work around observable outcomes.

### 4.5 Story and traceability gap closure

**Artifact:** `RECREATION-PLAN.md` and generated story files

Add story ownership for:

- product contract/Data Inventory;
- consent policy/repository and disclosure UI;
- retention policy/repository and Settings UI;
- diagnostics domain/export and Settings/support UI;
- first-run/update communication;
- hostile Archive validation for AC-25.9–AC-25.32;
- supply-chain/reproducibility, signed Viewer distribution and production release orchestration.

Modify S-501 to add AC-23.7 and AC-24.6. Expand/split permission work to own AC-30.5–AC-30.16. Assign FR-31–FR-34 and NFR-27–NFR-40 completely.

Each generated story file must contain its user/stakeholder outcome, exact identifiers, Given/When/Then scenarios, error/lifecycle/accessibility/cleanup paths, test layers, explicit dependencies and no provisional completion.

**Rationale:** Reach complete current-contract ownership without making existing broad stories larger.

## 5. Implementation Handoff

### Scope classification

**Major** — fundamental planning synchronization and epic/story replan. No code rollback.

### Handoff recipients

| Recipient | Responsibility | Deliverable |
| --- | --- | --- |
| Product Owner / Product Manager | Ratify OQ-1–OQ-9 and the 34/40 baseline | Approved PRD |
| UX Designer | Convert the approved delta into permanent atomic UX ownership | Updated final UX contract |
| Solution Architect | Bind approved requirements and resolve sequencing/decision conflicts | Updated architecture spine |
| Product Manager / Product Owner | Regenerate user-value epics, executable stories and complete traceability | Updated plan and story files |
| Developer | Begin implementation only after readiness passes | Story-by-story implementation evidence |

### Required execution order

1. PRD update and approval.
2. UX update.
3. Architecture update.
4. Epics and stories regeneration.
5. Implementation-readiness re-check.
6. Feature implementation only after a ready result.

### Success criteria

- One approved PRD baseline exists.
- OQ-1–OQ-9 are recorded decisions, not assumptions.
- Every approved UI behavior has permanent atomic UX ownership.
- Architecture binds every approved FR/NFR/UX/ARCH identifier.
- All 34 FRs and 40 NFRs have explicit story and verification ownership.
- No phase or epic depends on a future-epic provisional criterion.
- The OQ-2 benchmark occurs before recording-limit implementation.
- No story is marked done with provisional evidence.
- Implementation-readiness is re-run and returns ready before feature work.

## 6. Checklist Record

| Checklist area | Status | Notes |
| --- | --- | --- |
| Trigger and context | [x] Done | Readiness assessment is the trigger; no implementation story exists. |
| Epic impact | [x] Done | Every epic is affected; capabilities remain viable. |
| Artifact conflicts | [x] Done | PRD, UX, architecture, plan and story catalog require synchronized changes. |
| Path evaluation | [x] Done | Hybrid selected; rollback is not applicable. |
| Proposal components | [x] Done | Issue, impacts, approach, action plan and handoff are defined. |
| Proposal accuracy review | [x] Done | User selected Continue on 2026-07-31. |
| Explicit implementation approval | [x] Done | Ananthan approved the proposal (`yes lgtm`) on 2026-07-31. |
| Sprint-status update | [N/A] | No sprint-status file or active sprint exists. |
| Final handoff | [x] Done | Major scope routed to Product Manager and Solution Architect. |

## 7. Approval and Execution Log

| Date | Event | Outcome |
| --- | --- | --- |
| 2026-07-31 | Incremental trigger/context review | Approved |
| 2026-07-31 | Epic impact review | Approved |
| 2026-07-31 | Artifact impact review | Approved |
| 2026-07-31 | Hybrid path-forward review | Approved |
| 2026-07-31 | PRD edit proposal | Approved |
| 2026-07-31 | UX edit proposal | Approved |
| 2026-07-31 | Architecture edit proposal | Approved |
| 2026-07-31 | Plan restructure proposal | Approved |
| 2026-07-31 | Story/traceability proposal | Approved |
| 2026-07-31 | Complete proposal review | Continued |
| 2026-07-31 | Final authorization | Approved by Ananthan: `yes lgtm` |

### Handoff notice

- **Change scope:** Major
- **Routed to:** Product Manager and Solution Architect
- **First execution workflow:** Update and approve the PRD baseline
- **Subsequent workflows:** UX update → architecture update → epics/stories regeneration → implementation-readiness re-check
- **Feature implementation:** Remains blocked until readiness returns Ready
