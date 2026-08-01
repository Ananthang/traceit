# Downstream Adversarial Acceptance Review

**Artifacts reviewed:** `prd.md`, `addendum.md`  
**Review stance:** handoff to UX, architecture, story creation, QA, security/privacy, and release  
**Date:** 2026-07-28  
**Verdict:** **NO-GO for downstream implementation.** The product spine is strong, all declared identifiers are unique, and the architecture/UX intent is unusually well preserved. However, three critical blockers and several high-severity testability/ownership defects mean downstream teams would still have to invent binding behavior.

## Finding summary

| Severity | Count |
| --- | ---: |
| Critical | 3 |
| High | 5 |
| Medium | 2 |
| Low | 0 |
| **Total** | **10** |

## Critical findings

### DA-1 — Critical: the production baseline is still draft and owner-unapproved

**Location**

- `prd.md` frontmatter: `status: draft`
- `prd.md` §13.1 and §13.4: OQ-1 through OQ-9 remain `[ASSUMPTION]`
- `prd.md` §13.5: FR-31–FR-34, NFR-27–NFR-38, SM-6–SM-8, and RA-2 require explicit product-owner approval
- `addendum.md` frontmatter and §§5/9: implementation-affecting defaults remain assumptions

**Impact**

This is not merely missing release configuration. The assumptions determine the permission ceiling, capture mechanism, data classes, body-capture allowlist and size limits, session cutoff, Archive confidentiality posture, Viewer distribution, compatibility obligation, publisher ownership, and security-fix cadence. UX, architecture, and stories cannot safely treat them as binding, while QA cannot treat dependent criteria as verifiable. If work starts now, rejecting any assumption later causes cross-layer rework.

**Concrete fix**

Walk OQ-1 through OQ-9 individually with the product owner. For each, record **approved**, **replaced**, or **rejected** in the memlog with the chosen value and reason. Separately approve the production-addition set in §13.5. Update both artifacts to remove `[ASSUMPTION]` from approved decisions, reconcile any rejected dependent criteria, and only then set the PRD/addendum to `final`.

### DA-2 — Critical: requirement ownership and traceability are knowingly broken downstream

**Location**

- `prd.md` §0.1 says `UX-*`, `ARCH-*`, and `S-*` remain owned by the three `RECREATION-*` documents.
- `prd.md` §13.5 acknowledges that `RECREATION-PLAN.md` still targets 30 FRs / 26 NFRs.
- `addendum.md` §10 requires the plan to add the new requirements.
- `addendum.md` §11 defines binding UI states, labels, roles, and announcements without permanent `UX-*` identifiers and says the UX source must be updated before implementation.
- `prd.md` adds `AC-23.7`, `AC-24.6`, `AC-25.9`, and `AC-25.10` to existing source FRs, but §13.5's approval list and §14.1's additions summary do not identify these four as additions. Existing plan stories cover only AC-23.1–23.6, AC-24.1–24.5, and AC-25.1–25.8.

**Impact**

The zero-unverified release rule cannot be satisfied with the current owners. Story creation has no owner for 26 added functional ACs, 12 added NFR ACs, RA-2, or the temporary UX delta. Exact labels are simultaneously declared UX-owned and defined in the addendum, creating two sources of truth. The four silently appended ACs are especially dangerous: they look source-owned but have no approval marker or story assignment.

**Concrete fix**

Before story creation:

1. Update `RECREATION-UX-DESIGN.md` with permanent IDs for consent, retention, diagnostics, update notice, toolbar/Settings coverage, and the narrow-Viewer state; remove temporary ownership from the addendum after cross-referencing the new IDs.
2. Update `RECREATION-ARCHITECTURE.md` for consent storage, data-inventory/version contracts, diagnostic schema/export, URL/origin rules, retention execution, and supply-chain gates with permanent `ARCH-*` IDs.
3. Update `RECREATION-PLAN.md` to parse this PRD and assign every new AC/NFR/RA/metric to a story and verification layer.
4. Explicitly classify and approve `AC-23.7`, `AC-24.6`, `AC-25.9`, and `AC-25.10` as production additions, or remove them in favor of existing atomic criteria/architecture IDs.

### DA-3 — Critical: retention cannot recover from its own tombstone

**Location**

- `prd.md` `AC-32.4`: retention never deletes a tombstoned Capture Session.
- `prd.md` `AC-32.6`: retention-driven deletion uses the same transactional or resumable-tombstone behavior as FR-28.
- `prd.md` `AC-28.6`: interrupted deletion may leave a resumable tombstone.
- `addendum.md` §11.3 includes cleanup-in-progress and cleanup-failed retention states.

**Impact**

If retention cleanup begins, writes a tombstone, and is interrupted, the resumed retention path encounters a tombstoned session. AC-32.4 forbids deleting it, while AC-32.6 requires completing the tombstoned deletion. This can create permanently stranded evidence and storage pressure. Implementations can choose opposite behaviors and each cite a valid AC.

**Concrete fix**

Separate **candidate selection** from **authorized deletion execution**:

- Retention may never select an already tombstoned session as a new candidate.
- A tombstone created by an already-authorized manual or retention deletion must be resumed to completion or explicitly rolled back.
- Persist deletion initiator, policy version, target session revision, and phase.
- Add ACs for retry after restart, state change between preview and execution, idempotent completion, failed cleanup messaging, and proof that active/processing/recoverable sessions cannot become new retention candidates.

## High findings

### DA-4 — High: “atomic acceptance” is contradicted by umbrella criteria and mixed verification classes

**Location**

- `prd.md` §0.2 requires one assertion and one pass/fail outcome per AC.
- Composite examples: `AC-23.7`, `AC-24.6`, `AC-25.9`, `AC-25.10`, `AC-31.7`, `AC-NFR-29.1`, `AC-NFR-30.1`, `AC-NFR-34.1`, `AC-NFR-35.1`, `AC-NFR-37.1`, `AC-NFR-38.1`, and `AC-RA-2.2`–`AC-RA-2.7`.
- `AC-31.7` is marked `[LOGIC]` but includes external store/privacy/listing artifacts and observed runtime behavior.
- `AC-NFR-38.1` is marked `[LOGIC]` although vulnerability exceptions require owner, justification, and expiry approval.
- `AC-RA-2.5` is `[UI]` but includes screen-reader verification that the PRD elsewhere treats as recorded manual work.
- `AC-RA-2.6` combines browser lifecycle, security corpus, compatibility, and data-integrity matrices under one `[BROWSER]` result.

**Impact**

A criterion can half-pass while reporting green, and a test at one layer can incorrectly claim evidence for work owned by another. The duplicated umbrella ACs also allow tests to cover the umbrella without demonstrating the smaller source ACs, or vice versa, making traceability misleading.

**Concrete fix**

Keep RA-2 as a release **roll-up gate**, not a set of atomic implementation ACs. Each RA-2 row should reference a fixed list of already-atomic AC/manual records and pass only when all are green. Split compound NFRs into atomic ACs by concern and verification class. Remove redundant umbrella ACs such as AC-23.7/AC-25.9 where existing ACs already enumerate the contract; preserve any missing field as a new atomic criterion.

### DA-5 — High: consent covers pre-capture UX but not the pre-install policy surface or complete failure state machine

**Location**

- `prd.md` FR-31/AC-31.1–31.6 gate collection before first capture.
- `addendum.md` §11.1 makes **Agree and choose source** both the consent action and the user activation for the browser source picker.
- `prd.md` NFR-27 cites the Chrome Web Store disclosure/consent baseline, while RA-2 starts from a “clean profile” and does not explicitly verify the pre-install store surface.
- The current consolidated [Chrome Web Store Disclosure Requirements](https://developer.chrome.com/docs/webstore/program-policies/disclosure-requirements) require pre-install disclosure/affirmative consent; the PRD's explicit acceptance starts after installation.

**Impact**

Store disclosure could be complete yet not tested before installation, or the in-product consent could be mistaken as sufficient for the store's timing requirement. The combined consent/picker action also lacks defined outcomes for consent persistence failure, source-picker cancellation, picker denial, popup closure during consent, or loss of user activation after an asynchronous consent write. It is unclear whether a cancelled picker leaves consent recorded.

**Concrete fix**

Add separate requirements for:

1. **Pre-install/store disclosure and consent evidence**, with the exact compliant mechanism confirmed by the policy owner rather than inferred.
2. **In-product pre-collection consent**, with an explicit state machine and durable transition rules.
3. Browser ACs proving: consent-write failure never opens capture; source-picker cancel/deny leaves no active session; whether valid consent persists after cancellation; Back changes nothing; popup closure is recoverable; and the same gesture legally reaches the picker on every supported capture path.

### DA-6 — High: the privacy boundary is not field-level testable, and diagnostics use a blacklist rather than an allowlist

**Location**

- `prd.md` AC-13.1 captures a “sanitized URL” without defining the stored shape.
- `prd.md` NFR-36 uses the subjective condition “when a sanitized host/domain classification is sufficient.”
- `prd.md` §13.3 defers the sensitive-query taxonomy and final data inventory.
- `prd.md` AC-33.1 excludes named evidence classes but otherwise permits undefined “operational metadata.”
- `addendum.md` §§4–5 defer exact record fields to architecture, which has not yet been synchronized for these additions.

**Impact**

Engineering must decide when an origin is “sufficient,” what URL components remain, how paths/queries/fragments/userinfo/ports are treated, and which diagnostic identifiers are safe. A persistent-store scan cannot prove a subjective sufficiency rule. New diagnostic fields can silently become allowed because the contract is exclusion-based. This is a privacy and store-disclosure blocker.

**Concrete fix**

Create one versioned, field-level Data Inventory that specifies for every capture and diagnostic field: source, exact normalized shape, necessity/purpose, consent class, persistence store, retention, export behavior, redaction, and prohibition rules. Define diagnostics through a versioned allowlisted schema with size/depth/count bounds; unknown fields fail serialization. Replace “when sufficient” with deterministic per-field URL/origin rules and fixtures.

### DA-7 — High: release and metric bounds are acknowledged as non-reproducible but are not assigned prerequisite owners

**Location**

- `prd.md` §14.3 admits missing profiles/corpora for AC-11.4, AC-13.3/13.4, AC-NFR-2.1, AC-NFR-3.1, AC-NFR-4.1, AC-NFR-26.1, privacy artifacts, and store artifacts.
- `prd.md` §14.4 admits missing operational contracts for SM-1 through SM-7.
- `SM-8` exists in §10 but is missing from §14.4's measurement-contract table.
- `NFR-38` permits “time-boxed” moderate-or-higher vulnerability exceptions without a maximum duration, severity authority, approval role, or release behavior when the deadline expires.
- The supported OS/browser matrix is stated in §13.3 but has no stable version-selection rule or runner ownership.

**Impact**

Story acceptance for performance, privacy, compatibility, accessibility, usability, and supply chain remains non-reproducible. “Current” browser/OS versions drift with time. Two teams can report different results against different hardware, corpora, severity systems, or browser releases. An expired vulnerability exception has no specified gate outcome.

**Concrete fix**

Promote every §14.3/14.4 dependency into a named Phase 0 prerequisite with owner, artifact path, version, and blocking story. Add SM-8 to the measurement table. Define the vulnerability severity source, exception approver, maximum expiry, remediation/revisit rule, and automatic release failure after expiry. Version the OS/browser matrix at release-candidate cut rather than using unrecorded “current” labels.

### DA-8 — High: Viewer distribution and signing are product-critical but undefined and conflict with a distribution non-goal

**Location**

- `prd.md` OQ-1 and §8.5: “separately distributable, signed static local bundle.”
- `prd.md` §8.2: distribution outside the Chrome Web Store, including sideloading, is an MVP non-goal.
- `prd.md` RA-1 requires a developer to open the Report without installing the recorder.
- `addendum.md` repeats the signed local Viewer assumption but defines no package, signature verification, installation/open path, update path, key custody, revocation, or recovery.

**Impact**

It is unclear whether the non-goal applies only to the recorder or also to the Viewer. “Signed” is not testable without an artifact format, signer, trust anchor, verification step, and failure behavior. Browser-neutral local execution can differ materially between `file:` URLs, a local server, a packaged desktop wrapper, and a downloadable static archive. UX and architecture cannot implement UJ-2 without choosing one.

**Concrete fix**

Explicitly scope the Chrome Web Store distribution non-goal to the recorder. Define the Viewer deliverable (for example, static directory/ZIP plus launcher, or another named form), how a recipient obtains and opens it, which origin model it uses, what is signed, who holds keys, how verification failure appears, how updates are delivered, and how old bundles remain compatible. Add end-to-end ACs for a recipient machine with no extension installed.

## Medium findings

### DA-9 — Medium: the below-768 Viewer action is contradictory for invalid imports

**Location**

- `prd.md` §8.5 and NFR-32 require a keyboard-operable **Download original Report** action below 768 px.
- `addendum.md` §11.3 explicitly includes “original Report unavailable due to invalid/import-failed state.”

**Impact**

The PRD reads as an unconditional action, while the addendum permits a state where the action cannot work. UX can render a broken control, hide a required control, or expose an untrusted invalid file without a defined policy.

**Concrete fix**

Split NFR-32 into atomic states: when a validated original file is retained, expose the download action; when no safe source file exists, omit/disable it with an exact explanation and recovery action. Define whether an invalid file may be re-downloaded byte-for-byte and whether that is safe.

### DA-10 — Medium: compatibility and operational promises are not versioned acceptance contracts

**Location**

- `prd.md` OQ-5: v1.0/v1.1 plus current and two prior **major** Archive schemas for at least 24 months.
- `prd.md` AC-25.5 uses an unspecified “supported range.”
- `prd.md` AC-23.1/23.7 use `minimumViewerVersion` without defining comparison semantics.
- `prd.md` OQ-9: monthly planned releases and a seven-day target for critical fixes.
- §14.2 mentions a 24-month support ledger, but there is no AC for ledger content, expiry, deprecation notice, emergency release timing, or missed-SLA handling.

**Impact**

Minor versions v1.0/v1.1 and “two prior major schemas” are mixed without a declared compatibility policy. The system cannot deterministically decide whether a report is supported or which Viewer is minimum. The release cadence/security target is an untraced promise, so zero-unverified reporting cannot prove it.

**Concrete fix**

Define Archive semantic-version compatibility rules, comparison behavior, the initial-release interpretation of “two prior majors,” support-ledger schema, deprecation/expiry behavior, and `minimumViewerVersion` resolution. Convert OQ-9 into an owned operational NFR/AC or remove it from the product contract and place it in an operations policy with equivalent approval and evidence.

## Positive controls verified

- No duplicate FR, AC, NFR, or RA identifiers were found in the current PRD.
- The source FR-1–FR-30 and their original ACs remain present.
- The product thesis, local-first boundary, partial-session honesty, privacy-before-export principle, MV3 durability model, no-egress posture, and accessible operational tone are internally coherent.
- The PRD explicitly audits many of its remaining evidence gaps rather than hiding them.
- The addendum correctly recognizes that plan and UX synchronization must happen before implementation.

These strengths make the defects repairable without changing the product thesis or architecture spine.

## Downstream gate

Do not hand this package to implementation until:

1. DA-1 through DA-3 are resolved and recorded.
2. Permanent `UX-*`, `ARCH-*`, and `S-*` ownership exists for every production addition.
3. Consent, retention, diagnostics, Viewer distribution, and URL/data-inventory contracts are deterministic.
4. Composite acceptance criteria are split or explicitly modeled as roll-up gates.
5. All quantitative/manual evidence prerequisites have named owners and versioned artifacts.

After those fixes, rerun the downstream acceptance audit before setting `status: final`.
