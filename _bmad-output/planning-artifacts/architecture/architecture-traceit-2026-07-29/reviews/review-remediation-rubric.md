# Remediation Rubric Review — Architecture Spine

**Reviewed:** `ARCHITECTURE-SPINE.md` (updated 2026-07-31)  
**Lens:** BMad good-spine checklist  
**Verdict:** **FAIL — not safe to hand to the level below.** The spine is mechanically clean and unusually comprehensive, but one binding-contract conflict and two unresolved implementation divergences remain. AD-20 is internally clear yet contradicted by documents the spine declares binding; AD-9 states an ordering that is not executable consistently across its two capture paths; and FR-19 lacks an owning invariant.

## Gate summary

| Checklist dimension | Result | Notes |
| --- | --- | --- |
| Real divergence points covered | **Fail** | Storage-pressure detection and policy (FR-19) have no enforceable owner/rule. |
| Every AD enforceable and prevents its stated divergence | **Fail** | AD-9's “synchronously acquire” language and consent/handle race are not implementable consistently for both `tabCapture` and `getDisplayMedia`. |
| Deferred cannot cause lower-level incompatibility | **Fail** | The upstream threshold synchronization is deferred even though the spine simultaneously declares the conflicting upstream contract binding; the conflicting Plan copy of AD-20 is not listed for synchronization at all. |
| Named technology current and fit | **Pass** | Spot checks support the declared stack: Node 24.18.0 is LTS; Vite 8.1.5 and the cited lint/test pins exist; SonarQube 2026.1 supports TypeScript through 5.9.3 and `sonar.javascript.lcov.reportPaths`. The TypeScript 5.9.3 pin is therefore a deliberate analyzer-compatibility pin, not stale-by-accident. |
| Input capabilities covered | **Fail** | 33/34 functional areas are structurally represented; FR-19 is only named in AD-7's Binds list and is not actually governed. |
| Every feature-altitude dimension decided/deferred/open | **Pass, conditional** | Boundaries, protocols, state, data, privacy/security, UI ownership, deployment/environments, operations, release, migration, and verification are represented. This does not cure the specific failures above. |

The deterministic lint completed successfully with **0 findings** (run directly with Python because `uv` is unavailable).

## Findings

### CRITICAL — AD-20 contradicts documents the spine declares binding

**Evidence:** The spine says `RECREATION-ARCHITECTURE.md`, `RECREATION-PLAN.md`, and all `ARCH-*` rules are one binding implementation contract. AD-20 then makes SonarQube optional and makes the deterministic orchestrator authoritative (`ARCHITECTURE-SPINE.md:30-43, 165-169`). However:

- `RECREATION-PLAN.md:148` still defines AD-20 as a **blocking** SonarQube gate whose absence/failure blocks merge and release.
- `RECREATION-PLAN.md:341` still carries `PLAN-CONFLICT-1` saying that decision is unresolved.
- `RECREATION-ARCHITECTURE.md:553-573` still binds sub-100 coverage thresholds, while AD-15/AD-20 require 100% statements, branches, functions, and lines globally and per architectural path.
- Deferred mentions only the architecture threshold synchronization; it does not include the Plan's contradictory AD-20 and story/gate consequences.

Two story teams can therefore implement incompatible merge/release gates while each truthfully claims compliance with a binding source. Deferring reconciliation is not safe because verification behavior is a lower-level bootstrap decision, not late release evidence.

**Disposition:** **Autofix upstream contracts before handoff.** Make one artifact authoritative or synchronize every binding copy now: `RECREATION-ARCHITECTURE.md` §17.3, `RECREATION-PLAN.md` AD-20, `PLAN-CONFLICT-1`, S-006/S-612, and repeated gate wording. Remove this item from Deferred only after the contracts agree.

### HIGH — AD-9's trusted-gesture rule conflates invocation, asynchronous acquisition, and a live stream

**Evidence:** AD-9 says the click may “synchronously acquire a provisional browser source handle” and prohibits stream attachment or collection until consent commits (`ARCHITECTURE-SPINE.md:99-103`). AD-7 requires both an expiring, single-use `tabCapture` stream ID and a `getDisplayMedia` fallback (`:87-91`). Chrome's API contract says `getMediaStreamId()` returns a **Promise**, and the resulting ID expires after a few seconds; the Chrome 116 path obtains it in a service worker for later consumption in the offscreen document. The fallback's successful result is already a `MediaStream`, not a neutral source token. See [Chrome tabCapture API](https://developer.chrome.com/docs/extensions/reference/api/tabCapture) and [Chrome screen-capture guidance](https://developer.chrome.com/docs/extensions/how-to/web-platform/screen-capture).

The rule therefore does not specify one executable state machine for: invocation under activation, consent-commit success/failure, picker success/cancel, popup teardown, stream-ID expiry, and disposal of a fallback live stream. One implementer can consume early to prevent expiry (violating the apparent no-stream-before-commit rule); another can wait for the commit (risking expiry and requiring a new gesture); a third can treat a provisional `getDisplayMedia` stream as “not collection.” AD-9 consequently does not reliably prevent the divergence named in its `Prevents` clause.

**Disposition:** **Discuss, then amend AD-9 in place.** Define separate executable sequences for the preferred and fallback adapters, use “invoke/request in the trusted activation” rather than “synchronously acquire,” define the exact meaning of collection versus a provisional live stream, assign coordination/cleanup ownership outside an ephemeral popup, and specify timeout/expiry plus all settlement-order outcomes.

### HIGH — FR-19 storage pressure has no enforceable architecture rule

**Evidence:** FR-19 requires detecting quota pressure before writes fail and applying the user's configured policy. AD-7 lists FR-19 in `Binds`, but its rule only defines provisional per-session duration/size limits and fixed 80%/90% warnings (`ARCHITECTURE-SPINE.md:87-91`). AD-3 owns persisted data, AD-4 owns deletion, and AD-17 owns retention selection, but none defines who samples browser quota, how pressure is projected, what the user-selectable policies are, how active writes are reserved/admitted, or how pressure interacts transactionally with retention, manual deletion, and durable gap/partial semantics. The Capability Map also has no storage-pressure row.

Separate repository, recorder, retention, and UI builders can therefore choose incompatible pressure thresholds and actions—rejecting writes, stopping capture, deleting sessions, or warning only—while no AD settles the seam.

**Disposition:** **Autofix in the spine.** Add or amend an AD to assign the quota/pressure policy owner and executable contract: estimation/admission boundary, projection, configurable actions, active-session protection, deletion/tombstone coordination, and the required Stop/gap/failure behavior. Add storage pressure to the Capability Map.

## Positive observations

- All 21 ADs have unique IDs and complete `Binds`/`Prevents`/`Rule` mechanics; no placeholders or unpinned named stack entries were found.
- The spine covers the feature-altitude breadth expected of this product, including the commonly missed deployment, environment, operations, signing, rollback, and provenance dimensions.
- AD-20 itself is materially stronger after the amendment: its local source-accounting and merged-LCOV rule is enforceable, and official SonarQube documentation confirms the named LCOV parameter and TypeScript 5.9.3 fit ([SonarQube JS/TS coverage](https://docs.sonarsource.com/sonarqube-server/2026.1/analyzing-source-code/test-coverage/javascript-typescript-test-coverage), [SonarQube supported TypeScript versions](https://docs.sonarsource.com/sonarqube-server/analyzing-source-code/languages/javascript-typescript-css)). Its remaining blocker is contract reconciliation, not the amended rule's local semantics.

## Gate decision

Do not mark this spine implementation-ready until all three findings are resolved. The AD-20 source conflict and AD-9 sequencing ambiguity affect Phase 0/Foundation work; FR-19 affects a required MVP capability and cannot safely remain implicit.

---

## Final-pass rerun — amended contracts

**Rerun verdict:** **FAIL — two high-severity findings remain.** The amended spine is mechanically clean and closes the original AD-20 conflict. The spine-local AD-9 state machine and FR-19 ownership are materially repaired, but the binding Plan has not actually been synchronized to those decisions, and AD-22's quota-failure rule cannot guarantee its required durable outcome.

### Prior-finding closure

| Prior finding | Status | Verification |
| --- | --- | --- |
| AD-20 conflicts with binding inputs | **Closed** | `RECREATION-ARCHITECTURE.md` §17.3 now requires 100% statements/branches/functions/lines globally and per production path. `RECREATION-PLAN.md:148` now makes SonarQube optional, `PLAN-CONFLICT-1` is absent, and S-612 states that missing/failed/skipped/unavailable Sonar analysis has no verdict effect. The spine's `tools/verification/manifest.ts` and sole `yarn verify:release` verdict owner make AD-20 enforceable. |
| AD-9 conflates synchronous invocation/acquisition and lacks race ownership | **Partially closed** | Spine AD-7/AD-9 now distinguish invocation from asynchronous completion, assign the attempt state machine to `SourceSelectionPort`, bind `attemptId`/target/consent/coordinator revisions, define unbound provisional streams, and cover cancellation, stale completion, replacement, failure, and exactly-once cleanup. `EXPERIENCE.md` UX-186 and the focus/interaction rule agree. The binding Plan still carries the superseded AD-7/AD-9 copies, so cross-input convergence is not closed. |
| FR-19 has no enforceable owner/policy | **Partially closed** | New AD-22 assigns `StoragePressurePort`, `src/policy/storage_pressure/`, evaluation points, user policy, warning projection, tombstone deletion, and per-stream degradation; the Capability Map now includes storage pressure. The failure-path durability rule remains unenforceable at hard quota exhaustion. |

The deterministic lint rerun completed with **0 findings**.

### HIGH — `RECREATION-PLAN.md` still embeds superseded AD-7/AD-9 and omits AD-22

**Evidence:** The spine declares `RECREATION-PLAN.md` part of the binding implementation contract. Yet its Additional Requirements section still says the old AD-7 directly selects the recorder route and the old AD-9 requires current consent to fail closed “before source selection or persistence” (`RECREATION-PLAN.md:135-137`). That contradicts amended spine AD-7/AD-9, which deliberately invokes source selection before awaiting consent persistence and assigns provisional state to `SourceSelectionPort`. The Plan has no AD-22 entry at all, even though its AD inventory reproduces AD-1 through AD-21. S-308 describes some storage-pressure outcomes but does not cite AD-22 in its primary scope.

A story builder can therefore follow the Plan's binding copy and reintroduce the exact consent/gesture ordering conflict the amendment was meant to remove; a storage-pressure builder can implement S-308 without the new single-owner invariant.

**Disposition:** **Autofix the Plan before handoff.** Replace its AD-7 and AD-9 copies with the amended rules, add AD-22 to the Additional Requirements/architecture inventory, and add AD-22 to S-308's owned scope. Machine-check copied AD IDs/text against the spine to prevent future drift.

### HIGH — AD-22 requires a durable gap write after persistence has reported quota failure

**Evidence:** AD-22 says repositories return typed per-write quota outcomes, then requires a failed write to record the exact missing range as a **durable** stream gap. At hard IndexedDB quota exhaustion, the same durable store that rejected the evidence write is not guaranteed to accept a second gap-record write. S-308 repeats the requirement that quota failure or partial write “records the exact gap,” but neither contract reserves emergency metadata headroom, precommits an intent/range record, defines a separate guaranteed-capacity journal, or specifies the honest fallback when gap persistence also fails.

Two repositories can diverge incompatibly: one may acknowledge degradation in memory/UI despite no durable gap; another may stop the full session; another may delete data to make room despite the no-hidden-deletion rule. The current Rule therefore cannot guarantee the stated prevention of failed writes being represented honestly after restart.

**Disposition:** **Amend AD-22 in place.** Choose one enforceable durability mechanism—reserved metadata headroom, a pre-write pending-range journal resolved atomically, or another explicitly bounded durable channel—and define the no-space fallback. An evidence item must never be acknowledged unless either it or its explicit gap is durably committed; if neither commit can succeed, persist/derive a recoverable session-level storage-failure state through a guaranteed mechanism or stop without claiming a durable per-stream gap.

### Final good-spine checklist

| Checklist dimension | Result |
| --- | --- |
| Real divergence points covered | **Fail** — the hard-quota durability seam remains unresolved. |
| Every AD enforceable and prevents its stated divergence | **Fail** — AD-22 assumes a second write succeeds after quota rejection. |
| Deferred cannot cause lower-level incompatibility | **Pass** |
| Named technology current and fit | **Pass** |
| Input capabilities covered | **Pass in the spine; fail across binding inputs** — FR-19 is covered by AD-22, but the Plan omits that invariant. |
| Every feature-altitude dimension decided/deferred/open | **Pass** |

### Final gate decision

AD-20 is closed. Do not mark the planning set implementation-ready until the Plan is synchronized to amended AD-7/AD-9/AD-22 and AD-22 defines a quota-exhaustion-safe durability mechanism.

---

## Final closure recheck

**Final verdict:** **PASS — the good-spine rubric gate is satisfied.** No critical or high findings remain. The deterministic lint rerun completed with **0 findings**.

### Closure verification

| Remaining finding from prior pass | Final status | Evidence |
| --- | --- | --- |
| Plan embeds superseded AD-7/AD-9 and omits AD-22 | **Closed** | `RECREATION-PLAN.md` Additional Requirements now carries the `SourceSelectionPort`-owned AD-7 split, the consent-first/invoke-without-awaiting AD-9 sequence with unbound provisional state and idempotent disposal, and AD-22's single storage-pressure owner plus reserved gap journal. These agree with the current spine; the old “consent before source selection” language is gone. |
| AD-22 attempts an unreserved durable write after hard-quota failure | **Closed** | Current AD-22 requires Start to allocate fixed-size per-stream gap-journal slots that evidence writes cannot consume; inability to reserve them blocks Start. Failed writes update those reserved slots, so honest loss recording no longer depends on capacity remaining after the evidence write fails. Adjacent gaps merge without journal growth, deletion still requires persisted opt-in and AD-4 tombstones, and only the affected stream degrades. |

### Final rubric result

| Checklist dimension | Result |
| --- | --- |
| Real divergence points covered | **Pass** |
| Every AD enforceable and prevents its stated divergence | **Pass** |
| Deferred cannot cause lower-level incompatibility | **Pass** |
| Named technology current and fit | **Pass** |
| Input capabilities covered and binding inputs reconciled | **Pass** |
| Every feature-altitude dimension decided/deferred/open | **Pass** |

The spine is safe to hand to the level below. As non-blocking traceability polish, S-308 could cite AD-22 explicitly in its primary scope, but its ownership is already unambiguous through FR-19/AC-19.1..AC-19.5 and the Plan's binding Additional Requirements.
