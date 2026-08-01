# Architecture Reviewer Gate — Rubric and PRD Reconciliation

**Reviewer lens:** BMad good-spine checklist plus reconciliation against `RECREATION-PRD.md` and `prds/prd-traceit-2026-07-28/prd.md`  
**Artifact reviewed:** `../ARCHITECTURE-SPINE.md`  
**Date:** 2026-07-29  
**Verdict:** **REJECT — not ready to finalize.** The spine is mechanically sound and preserves the nine assumption-tagged product questions as open, but it omits an entire production-capability tranche from a named source and directly contradicts the recorded media-capture fallback.

## Gate Summary

| Checklist dimension | Result | Notes |
| --- | --- | --- |
| Real divergence points fixed | Fail | Consent/Data Inventory, retention, diagnostics, Settings, toolbar/badge, and first-run/update ownership are absent. |
| Every AD rule enforceable and prevents its divergence | Partial | Most rules are enforceable; AD-7's absolute offscreen ownership conflicts with the required extension-page fallback. |
| Nothing unsafe under Deferred | Partial | OQ-1..OQ-9 are correctly open, but the required minimum environment-matrix floor is reduced to an unconstrained Phase 0 seed. |
| Named technology verified-current | Pass with qualification | Spot checks confirmed the exact Node.js, TypeScript, React, Vite, Tailwind, Zustand, Dexie, and Zod versions as published/current on 2026-07-29. Compatibility remains correctly gated by Phase 0. |
| Ratifies rather than contradicts brownfield code | Not applicable | Both PRDs define a greenfield clean-room build. |
| Covers source capabilities | Fail | The spine declares only `FR-1..FR-30` and `NFR-1..NFR-26`, despite naming the expanded PRD containing `FR-31..FR-34` and `NFR-27..NFR-40`. |
| Parent invariants preserved | Not applicable | No parent spine is declared. |
| Every owned dimension decided/deferred/open | Fail | Production privacy/disclosure data ownership and added product-surface ownership are silent. The operational envelope is present in AD-16, but incomplete against the expanded PRD. |
| No assumption-tagged OQ default adopted | Pass | OQ-1 through OQ-9 remain open. No numeric session limit, body allowlist, encryption choice, support window, audio default, five-permission list, owner assignment, or release cadence is silently adopted. |

## Critical Findings

### C-1 — The named current PRD is not covered, leaving production capabilities architecturally ownerless

**Evidence**

- Spine frontmatter binds only `FR-1..FR-30` and `NFR-1..NFR-26` (`ARCHITECTURE-SPINE.md` lines 11–15), while also naming `prds/prd-traceit-2026-07-28/prd.md` as a source (line 21).
- The current PRD contains `FR-31..FR-34` and `NFR-27..NFR-40`, and explicitly says these additions require product-owner approval before becoming the functional baseline.
- AD-13 and the Capability Map own only Popup, HUD, Workspace, Viewer, and the original requirement range. They do not assign:
  - prominent disclosure and affirmative consent (`FR-31`);
  - versioned Data Inventory and consent records (`FR-31`, `NFR-27..NFR-30`, `NFR-36..NFR-37`);
  - Settings retention and deletion behavior (`FR-32`);
  - separate privacy-safe diagnostic storage/export (`FR-33`);
  - toolbar/badge, Settings, and first-run/update communication (`FR-34`, `NFR-35`);
  - signed/reproducible Viewer distribution operations (`NFR-39..NFR-40`) if those production additions are approved.
- AD-3 defines durable product truth without naming consent records or the Data Inventory. Its statement that `chrome.storage.local` owns preferences only does not identify where auditable consent truth lives.

**Why this fails the spine test**

Two feature units can now choose incompatibly: consent may be owned by Popup, Settings, or a local preference; the Data Inventory may be a build artifact or runtime record; diagnostics may share evidence storage or use a separate bounded store; and first-run/update state may be duplicated by surfaces. These are non-obvious cross-feature ownership decisions.

**Disposition:** **Discuss, then autofix.** Do not silently adopt the expanded PRD because it is still draft. Add one explicit approval-status open item. If the owner approves the production additions, extend bindings, durable ownership, surface ownership, capability mapping, release gates, and structural seed. If not approved, explicitly classify `FR-31..FR-34`/`NFR-27..NFR-40` as excluded pending approval so the named source is not misleading.

## High Findings

### H-1 — AD-7 contradicts the recorded extension-page `getDisplayMedia` fallback

**Evidence**

- AD-7 states that one offscreen Recorder Host owns the active `MediaStream` and `MediaRecorder`; the structural diagram shows no alternate media path.
- `RECREATION-PRD.md` §13.1 records the settled capture path: prefer an offscreen consumer, but use an extension-page `getDisplayMedia` adapter when capability detection requires it.
- The current PRD repeats that both paths must preserve user activation, consent, bounded durable chunking, and equivalent product behavior.
- Spine OQ-7 says “the offscreen capture path is settled,” which drops the recorded fallback and overstates what was settled.

**Why this fails the spine test**

An implementation following AD-7 literally cannot implement the required fallback without violating an adopted invariant. It can therefore fail FR-4/FR-15 on supported environments where the preferred path is unavailable.

**Disposition:** **Autofix.** Amend AD-7 so media ownership belongs to a `RecorderPort`/media-capture adapter with the offscreen host as the preferred implementation and the extension-page adapter as the capability-gated fallback. Both implementations must share the same durable chunk repository, clock, consent, lifecycle, health, and bounded-memory rules. Update OQ-7 to say only the concrete permission split and numeric minimum Chrome version remain open.

### H-2 — Source precedence and approval status are unresolved rather than modeled

**Evidence**

- `RECREATION-PRD.md` is the original approved-looking 30-FR/26-NFR contract.
- The named current PRD is `status: draft`, says it is not approved for implementation, and requires explicit owner approval for its Google/production additions.
- The spine silently uses the original binding range while also adopting selected production concerns in AD-12, AD-15, AD-16, and OQ-8.

**Why this fails the spine test**

Builders cannot tell which parts of the newer PRD are binding, conditional, or merely informative. Selective adoption can drift product, architecture, UX, and release verification in different directions.

**Disposition:** **Discuss.** Record a single non-assumptive source-precedence rule: the original identifiers remain binding; expanded production identifiers are conditional until explicit owner approval; fixed Google/MV3 constraints already present in authoritative source artifacts remain binding; `[ASSUMPTION]` OQ defaults never become decisions without owner confirmation.

### H-3 — Deferred environment coverage loses a fixed minimum floor

**Evidence**

- The spine defers the “supported OS/browser matrix” wholesale to Phase 0.
- Current PRD §13.3 does not leave that floor wholly open: it requires recorder coverage including current supported Chrome on Windows 11, current and previous macOS releases, and Ubuntu 22.04/24.04 LTS; Viewer testing must include current and two previous stable Chromium, Firefox, and WebKit/Safari-class releases.
- Exact version numbers are appropriately release configuration, but the minimum platform families and breadth are already specified.

**Why this fails the spine test**

Two teams can choose incompatible test matrices while both claiming to satisfy the Deferred item. That can invalidate compatibility and release evidence.

**Disposition:** **Defer precisely.** Preserve the PRD's minimum matrix floor as a constraint if the expanded production additions are approved; defer only rolling numeric versions, reference profiles, and final recorded evidence. If approval is pending, link the floor to the same approval-status open item rather than erasing it.

## Medium / Low Tail

### M-1 — The capability map understates recovery and update communication

“Recovery and updates” maps only to session repositories and migrations. It does not distinguish data migration/recovery from user-facing update communication, consent invalidation after privacy-practice changes, or the one-time/reachable Settings presentation required by FR-34. Resolve with C-1 rather than creating a separate subsystem by default.

### M-2 — AD-4's mutation wording is broader than its lifecycle scope

The title and bindings concern lifecycle mutations, but the Rule says “Every mutation” requires an idempotency key and revision CAS. Applied literally to append-only media chunks, diagnostics, and projections, that creates unnecessary contention and conflicts with specialized transactional rules. Narrow it to lifecycle/entity mutations or explicitly name which mutation classes use unique keys, append-only identities, or CAS.

## Confirmed Strengths

- The design paradigm is named, concise, and appropriate for MV3 runtime suspension.
- AD-1, AD-2, AD-3, AD-5, AD-6, AD-8 through AD-12, and AD-15 identify genuine cross-unit divergence points and are generally enforceable.
- The operational/environmental dimension is not absent: AD-16 covers local development, packaged verification, Chrome Web Store deployment, no-cloud posture, rollback, and manual release dependencies.
- Archive hostility, privacy-before-persistence/export, independent schema versioning, runtime trust boundaries, and durable event delivery faithfully preserve the original PRD.
- The user’s no-assumptions instruction is respected for OQ-1 through OQ-9. In particular, the spine does **not** adopt the current PRD's assumption-tagged static Viewer distribution, 60-minute/2-GiB limit, body allowlist, plaintext Archive, compatibility duration, audio default, five-permission set, named owner, or monthly cadence.

## Mechanical and Version Checks

- The prescribed `uv run .../lint_spine.py` command could not run because `uv` is unavailable in this workspace.
- Running the same linter directly with Python succeeded with `ok: true` and zero mechanical findings.
- Spot-checked current package publications:
  - [Node.js 24.18.0 LTS](https://nodejs.org/en/blog/release/v24.18.0)
  - [TypeScript 7.0.2](https://www.npmjs.com/package/typescript)
  - [React 19.2.8](https://www.npmjs.com/package/react)
  - [Vite 8.1.5](https://www.npmjs.com/package/vite)
  - [Tailwind CSS 4.3.3](https://www.npmjs.com/package/tailwindcss)
  - [Zustand 5.0.14](https://www.npmjs.com/package/zustand)
  - [Dexie 4.4.4](https://www.npmjs.com/package/dexie)
  - [Zod 4.4.3](https://www.npmjs.com/package/zod)

## Required Gate Outcome

Before finalization:

1. Resolve the approval/source-precedence status of the expanded PRD without adopting any `[ASSUMPTION]` OQ default.
2. Reconcile the resulting approved requirement range into bindings, ownership, structural seed, capability map, operations, and Deferred.
3. Correct AD-7 and OQ-7 to preserve the recorded capability-gated extension-page fallback.
4. Re-run the semantic gate after those changes.

## Recheck — 2026-07-29

**Verdict:** **REJECT — critical finding C-1 and high findings H-1/H-2 are substantially repaired, but three high findings remain.** Mechanical lint remains clean.

### Resolved

- The original and expanded PRD ranges now have explicit binding versus conditional status; `[ASSUMPTION]` defaults are expressly non-binding.
- AD-17 reserves owners for conditional consent, Data Inventory, retention, diagnostics, and update-history capabilities and blocks their implementation until approval.
- AD-7 and the runtime diagram now preserve the source-recorded offscreen-preferred plus extension-page `getDisplayMedia` fallback.
- Lifecycle mutation wording is correctly narrowed, and the minimum environment families are no longer left wholly unconstrained.

### Remaining High Findings

1. **H-4 — AD-12 adopts the assumption-tagged OQ-7 permission list and pre-empts the required Phase 0 minimum-version decision.** It fixes exactly `storage`, `offscreen`, `tabCapture`, `scripting`, and `activeTab`, matching the expanded PRD's `[ASSUMPTION]` OQ-7 default, even though binding `RECREATION-PRD.md` says the concrete required/optional lists remain open until S-007/S-009 evidence. It also fixes `minimum_chrome_version` to at least 116 while the Stack still says the numeric minimum is fixed by S-007 and ARCH-136 delegates that floor to the capability spike. **Required fix:** restore policy-only constraints in AD-12 (least privilege, no broad hosts, point-of-use/optional where proven); leave the exact list and overall minimum version to recorded capability/call-site evidence. AD-7 may retain Chrome 116 as the preferred-path capability threshold without making it the product minimum.

2. **H-5 — Binding Settings and toolbar/badge ownership is still incomplete.** `UX-*` is unconditionally binding; final `RECREATION-UX-DESIGN.md` already defines Settings (UX-56) and toolbar/badge behavior (UX-160..UX-162). The seed adds `app/settings`, but AD-13 still assigns exclusive workflow ownership only to Popup, HUD, Workspace, and Viewer; AD-17 treats Settings chiefly as conditional-production ownership, and no rule owns toolbar/badge projection updates. **Required fix:** make Settings' binding preference/configuration workflow and the coordinator-owned toolbar/badge projection explicit in AD-13; keep only the new FR-31..FR-34 production capabilities conditional in AD-17.

3. **H-6 — The expanded PRD environment floor is applied unconditionally despite pending approval.** AD-16 directly binds the Windows/macOS/Ubuntu and cross-browser matrix from the unapproved expanded PRD, while the source-precedence rule says its new product policy does not bind before owner approval. This does not adopt an OQ default, but it still violates the spine's stated precedence. **Required fix:** either attach that matrix floor to expanded-PRD approval or record explicit product-owner adoption; until then, preserve the final-source environment requirements and defer the added matrix without erasing it.

## Final Recheck — 2026-07-29

**Verdict:** **PASS — no critical or high rubric/PRD findings remain.** Mechanical lint is clean.

- **H-4 resolved:** AD-12 now distinguishes known API capability facts from the final manifest decision. The exact required/optional permission split and overall product `minimum_chrome_version` remain blocked on OQ-7 plus S-007/S-009 evidence; Chrome 116 is only the preferred-path capability threshold.
- **H-5 resolved:** AD-13 now gives Settings binding preference/configuration ownership and defines the toolbar/action badge as a read-only current-session/health projection with no independent state machine. Conditional production-only responsibilities remain in AD-17.
- **H-6 resolved:** AD-16 now makes the expanded Windows/macOS/Ubuntu and Viewer-browser matrix conditional on approval of the expanded production identifiers; no unapproved environment promise is inferred.
- The source-governance rule remains explicit, all conditional production capabilities are implementation-blocked pending owner approval, and none of the assumption-tagged OQ defaults is silently adopted.
