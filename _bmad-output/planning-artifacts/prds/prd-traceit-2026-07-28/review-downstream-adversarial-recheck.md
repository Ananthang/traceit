# Downstream Adversarial Acceptance Recheck

**Artifacts reviewed:** `prd.md`, `addendum.md`, `review-downstream-adversarial.md`  
**Date:** 2026-07-28  
**Review stance:** focused recheck after acceptance-criteria repairs  
**Revised verdict:** **NO-GO for downstream implementation.** Consent coverage is now sufficiently explicit for handoff, and the retention criteria no longer deadlock on their own tombstone. The package remains blocked by two critical approval/ownership defects and five high-severity contract defects.

## Revised finding summary

| Status | Count | Findings |
| --- | ---: | --- |
| Remaining Critical | 2 | DA-1, DA-2 |
| Remaining High | 4 | DA-4, DA-6, DA-7, DA-8 |
| Downgraded Critical → High | 1 | DA-3 |
| Resolved | 1 | DA-5 |
| Remaining Medium | 2 | DA-9, DA-10 |
| **Total findings rechecked** | **10** | |

## Critical findings still open

### DA-1 — Remaining Critical: production baseline is still draft and owner-unapproved

**Evidence**

- `prd.md` frontmatter remains `status: draft`.
- `prd.md` §13.4 still lists OQ-1 through OQ-9 as assumptions.
- `prd.md` §13.5 still states that FR-31–FR-34, NFR-27–NFR-38, SM-6–SM-8, and RA-2 require explicit product-owner approval.
- `addendum.md` frontmatter remains `status: draft`, and §9 says its working defaults become binding only after owner confirmation.

**Recheck result**

No approval memlog or approved/replaced/rejected disposition is present. The repaired criteria cannot become a production baseline until the owner approves the assumption set and production additions.

### DA-2 — Remaining Critical: downstream traceability and permanent ownership are still unsynchronized

**Evidence**

- `prd.md` §13.5 still says `RECREATION-PLAN.md` targets the old 30-FR/26-NFR contract and must be synchronized before implementation.
- `addendum.md` §10 states that no new identifier is implementation-ready until the plan assigns an owning story and verification class.
- `addendum.md` §11 still provides temporarily binding UI definitions and requires permanent `UX-*` identifiers before implementation.
- The production additions still lack synchronized permanent `ARCH-*`, `UX-*`, and `S-*` ownership in their declared source documents.

**Recheck result**

The documents correctly identify the gap, but acknowledging it does not satisfy traceability. Story creation, architecture, UX, and QA still cannot demonstrate end-to-end ownership for the added requirements.

## High findings still open

### DA-3 — Downgraded Critical → High: tombstone execution is repaired, but the policy summary still contradicts it

**Evidence of repair**

- `AC-32.4` no longer forbids retention from operating on every tombstoned session; it protects active, processing, and recoverable sessions from candidate selection.
- `AC-32.10` now requires a retention-created deletion tombstone to resume during reconciliation until completion or a typed recoverable failure.
- `AC-32.6` retains the transactional/resumable behavior shared with FR-28.

**Remaining defect**

- `prd.md` §13.2 still says opt-in retention rules “cannot delete active, processing, recoverable, or tombstoned sessions.”

That fixed product-policy bound can still be read as prohibiting the resumed deletion required by `AC-32.10`. The operative acceptance criteria now support a safe implementation, so the original deadlock is downgraded from Critical; however, the same-document contradiction must be removed or narrowed to “cannot select an already tombstoned session as a new candidate.”

### DA-4 — Remaining High: atomicity remains inconsistent with composite criteria and verification classes

**Evidence of improvement**

- FR-31, FR-32, and RA-2 were split into additional criteria.
- Manifest permissions, broad-host exclusion, minimum Chrome version, final verification, and tombstone resumption now have separate pass/fail rows.

**Remaining defect**

- `prd.md` §0.2 still requires every AC to express one assertion and one pass/fail outcome.
- Composite or mixed-layer criteria remain, including `AC-23.7`, `AC-24.6`, `AC-25.9`, `AC-25.10`, `AC-31.7`, `AC-NFR-29.1`, `AC-NFR-30.1`, `AC-NFR-34.1`, `AC-NFR-35.1`, `AC-NFR-37.1`, `AC-NFR-38.1`, and multiple `AC-RA-2.*` rows.
- RA-2 is still expressed as implementation ACs rather than an explicit roll-up over named atomic evidence.

Downstream tests can still partially pass compound rows or claim evidence at the wrong verification layer.

### DA-6 — Remaining High: diagnostics are still blacklist-based and URL privacy rules remain subjective

**Evidence of improvement**

- `AC-31.14` now requires a field-level Data Inventory with purpose, default, permission, persistence, transmission, recipients, retention, deletion, third parties, and human-access policy.
- Diagnostics now have explicit local generation, no-network, and distinct-format criteria.

**Remaining defect**

- `AC-33.1` still permits undefined “operational metadata” after excluding named evidence classes; no versioned allowlisted diagnostics schema or serialization size/depth/count limits are binding.
- `AC-13.1` still uses undefined “sanitized URL.”
- NFR-36 still depends on the subjective condition “when a sanitized host/domain classification is sufficient.”
- `prd.md` §13.3 still lists the final data inventory and sensitive-query taxonomy as release-configuration items rather than populated, versioned artifacts.

Engineering can still invent persistent URL shapes and diagnostic fields, preventing deterministic privacy verification.

### DA-7 — Remaining High: quantitative, metric, and release gates are still non-reproducible

**Evidence**

- `prd.md` §§13.3, 14.3, and 14.4 still defer the reference hardware/workload profiles, forbidden-secret corpus, sensitive-query taxonomy, accessibility rubric, usability protocol, supported-version selections, and metric measurement contracts.
- SM-8 is still absent from the §14.4 measurement-contract list.
- NFR-38 still permits a “time-boxed” moderate-or-higher vulnerability exception without a numeric maximum, severity authority, approver, expiry behavior, or automatic release consequence.

The added criteria are structurally clearer, but their prerequisite artifacts still have no versioned owner/path contract. Independent teams cannot reproduce the same release result.

### DA-8 — Remaining High: standalone Viewer delivery and signing remain undefined

**Evidence**

- OQ-1 and `addendum.md` §9 still assume a “separately distributable, signed static local bundle.”
- The deliverable format, recipient open path, execution origin model, signed object, verifier/trust anchor, key custody, verification-failure behavior, update path, revocation, and recovery remain unspecified.
- The MVP non-goal for distribution outside the Chrome Web Store is still not explicitly scoped to the recorder, while RA-1 requires Viewer use without recorder installation.

UX and architecture must still choose product-defining behavior before implementing the Viewer journey.

## Resolved finding

### DA-5 — Resolved: consent now covers both policy gates and material failure states

The revised contract now separates pre-install Chrome Web Store disclosure/installation consent from in-product, data-class-specific consent. `AC-31.10`–`AC-31.15` cover re-consent, store disclosure, persistence failure, decline/leave behavior, field-level inventory, and installation consent. Existing source-picker cancellation criteria plus the addendum's consent state matrix cover cancellation without creating an active session. These additions resolve the original high-severity gap.

Implementation should still record whether a valid consent record persists after picker cancellation, but that UX persistence detail does not reopen the original release-blocking privacy defect.

## Downstream gate

The package may proceed only after:

1. DA-1 and DA-2 are closed with owner approval and synchronized permanent ownership.
2. The stale tombstone prohibition in §13.2 is reconciled with `AC-32.10`.
3. Composite rows are split or explicitly defined as roll-up gates.
4. URL/diagnostic field contracts, metric prerequisites, and Viewer distribution/signing are deterministic and versioned.

