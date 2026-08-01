# Architecture Reviewer Gate — Good-Spine Rubric

**Artifact reviewed:** `../ARCHITECTURE-SPINE.md`  
**Date:** 2026-07-31  
**Lens:** BMad good-spine checklist, including the approved PRD, finalized UX spines, approved sprint change proposal, `RECREATION-ARCHITECTURE.md`, operations, enforceability, and Deferred safety  
**Intent:** Finalize reviewer pass; this report does not edit the spine.

## Gate Verdict

**CHANGES REQUIRED — do not retain `status: final` yet.** The architecture has a coherent paradigm, strong runtime/data/UI boundaries, current exact stack pins, and a safe operational envelope. It is mechanically clean. However, its release traceability rule does not implement the approved zero-unverified contract, and several approved OQ/NFR decisions remain summarized rather than expressed as enforceable rules. Two compliant implementation/release units could therefore disagree about what must be verified, the capture-limit behavior, the body allowlist, release cadence, reproducibility, or signed Viewer verification.

## Checklist Results

| Good-spine checklist item | Result | Judgment |
| --- | --- | --- |
| Fixes the real divergence points for the level below and misses none | **Fail** | Most runtime, persistence, privacy, Archive, UI, test, licensing, and CI seams are fixed. Release traceability, approved capture-limit behavior, exact body-policy bounds, release cadence, and reproducible/signed distribution still admit incompatible choices. |
| Every AD Rule is enforceable and actually prevents its stated divergence | **Partial** | AD-1..AD-14 and AD-17..AD-20 are generally enforceable. AD-15 omits required identifier classes and a zero-unverified release predicate; AD-12/AD-16 refer to reproducibility and signing without fixing the approved verification protocol. |
| Nothing under Deferred could let two units diverge | **Pass** | Each Deferred row names an owner/record, blocker, latest safe resolution, and no-assumption behavior. The unresolved numeric Chrome version, permission split, Viewer URL/key recovery, rolling matrices, corpora, and ZIP choice block their dependent work before incompatible production choices can ship. |
| Named technology is verified-current | **Pass** | The memlog records an independent 2026-07-31 verification for the exact bootstrap pins. The stack also requires a Phase 0 compatibility/build/lint/scanner proof and immutable lockfile before feature code. No unpinned named runtime technology remains except the intentionally deferred ZIP implementation. |
| Ratifies rather than contradicts a brownfield codebase | **Not applicable** | This is explicitly greenfield/clean-room scope. AD-1 prohibits inheriting historical code, fixtures, or configuration. |
| Covers the driving spec/PRD capabilities | **Fail** | The metadata binds all 34 FRs/40 NFRs and AD-17 owns the expanded privacy features, but the actual Rules omit parts of approved OQ-1..OQ-5 and OQ-8..OQ-9, NFR-34, and NFR-38..NFR-40. A binding-range declaration is not a substitute for the missing invariant. |
| Preserves inherited parent invariants | **Not applicable** | No parent architecture spine is declared. The existing AD IDs are stable; no parent AD is being locally weakened. |
| Every altitude-owned dimension is decided, deferred, or open | **Partial** | Design paradigm, code boundaries, state/data ownership, protocol, runtime lifecycle, privacy, UI, testing, licensing, packaging, environments, deployment, rollback, and support are present. The operational envelope is not silent, but production reproducibility/signing and release-verdict semantics are underspecified. |

## Critical Finding

### C-1 — AD-15 does not implement the approved zero-unverified release contract

**Evidence**

- `ARCHITECTURE-SPINE.md:136-138` defines the traceability universe as only `AC-*`, `UX-*`, and `ARCH-*`, even though the approved PRD's NFR-34 and RA-2 require owned `NFR-*` and release-acceptance identifiers to be tracked as well.
- AD-15 permits `Deferred` and `Unverified` as dispositions, but explicitly makes only `Provisional` incapable of satisfying a release. It never states that a release requires zero Deferred/Unverified owned identifiers.
- `ARCHITECTURE-SPINE.md:118-120` claims to bind `ARCH-174`, whose older source rule allowed a release-time deferral with an owner. The approved PRD and approved sprint proposal supersede that escape hatch: release requires zero unverified owned identifiers.
- `ARCHITECTURE-SPINE.md:8` nevertheless marks the spine `final`.

**Why this fails the spine test**

One release implementation can require every `AC-*`, `NFR-*`, `UX-*`, `ARCH-*`, and `RA-*` record to be Covered or recorded Manually verified; another can omit direct NFR/RA disposition or ship an owner-deferred identifier. Both can claim compliance with the current AD-15 wording, but only the first satisfies the approved product contract.

**Disposition:** **Autofix before finalization.** Amend AD-15 in place so the traceability universe includes every approved owned identifier class, including `NFR-*` and release-acceptance identifiers. Preserve intermediate planning states, but state the release predicate explicitly: every release-owned identifier is Covered or has a complete recorded Manual verification; Provisional, Deferred, Unverified, missing, skipped, retry-only, and manual-without-record evidence all block release. Do not renumber the AD.

## High Findings

### H-1 — Approved OQ decisions did not fully land as enforceable Rules

**Evidence**

The spine says all OQ-1..OQ-9 values are decisions (`ARCHITECTURE-SPINE.md:35`), but the owning Rules omit material approved behavior:

| Approved decision | Current Rule | Missing invariant that can diverge |
| --- | --- | --- |
| OQ-1 / NFR-40 | AD-16 says signed ZIP with signature/checksum verification | SHA-256, detached signed release manifest, publicly owned verification key/rotation history, and the exact fail-closed validation order are not bound. |
| OQ-2 | AD-7 says Phase 0 validates provisional 60-minute/2-GiB limits | Those values are approved defaults; warnings at 80% and 90% and normal finalization when the first limit is reached are absent. A benchmark validates the defaults; it does not silently replace them. |
| OQ-3 | AD-9 says same-origin textual content | The approved textual allowlist (`text/*`, JSON, XML, URL-encoded) and explicit multipart, binary, media, compressed, cross-origin, credential, and authentication-endpoint exclusions are absent. |
| OQ-5 | AD-11 says current plus two prior major schemas for 24 months | The initial v1.0/v1.1 support commitment and synthetic signed golden-fixture ownership are not explicit. |
| OQ-8 / OQ-9 | AD-16 names manual policy dependencies, and Deferred names Ananthan for artifacts | The adopted accountability for publisher/privacy/support/listing/policy monitoring, monthly planned-release cadence, and seven-calendar-day critical privacy/security target are absent from every Rule. |

The authoritative memlog already records all of these decisions, including OQ-2/OQ-9, so this is a redistillation loss rather than a new product question.

**Why this fails the spine test**

These values fix product behavior, collection policy, compatibility support, and release operations. Independent feature/release units cannot recover the same implementation from the current Rules, despite the spine claiming the OQs are closed.

**Disposition:** **Autofix.** Amend the existing owning Rules (AD-7, AD-9, AD-11, AD-16) using the already-approved values; do not create new OQs. Keep only mechanism/evidence details genuinely listed under Deferred.

### H-2 — Reproducibility and signed Viewer distribution are release labels, not an executable protocol

**Evidence**

- AD-12 lists “reproducibility” as a gate (`ARCHITECTURE-SPINE.md:120`) without fixing the approved reproducibility inputs and comparison point.
- AD-16 requires a signed ZIP and checksum verification (`ARCHITECTURE-SPINE.md:144`) but does not require two clean builds from the same commit, immutable lockfile, toolchain image, locale, and source-date epoch to produce byte-identical unsigned extension and Viewer payloads before signing/store wrapping.
- It also does not bind the approved SHA-256 plus detached signed-manifest contract or public verification-key/rotation record from NFR-40/OQ-1.
- AD-19/AD-20 govern licensing and analysis but do not close this supply-chain seam.

**Why this fails the spine test**

Two release units may both claim a “reproducible signed build” while comparing different stages or inputs—for example, comparing signed artifacts after nondeterministic wrapping versus comparing unsigned payloads before signing. Viewer installers may verify only a checksum, only a signature, or both in a different trust order. These outcomes are incompatible with NFR-38..NFR-40.

**Disposition:** **Autofix.** Strengthen AD-12 or AD-16 with the approved clean-build equality contract, immutable dependency/exception rules, comparison-before-signing order, retained provenance, SHA-256 plus detached-manifest verification, and public trust-anchor/rotation ownership. The exact signing implementation, key material, and URL may remain Deferred.

## Medium Findings

### M-1 — Several source `ARCH-*` decisions survive only through broad `Binds` metadata

`RECREATION-ARCHITECTURE.md` remains named as binding, but a future builder reading the build substrate can still miss decisions whose exact shape is not projected into a Rule: update/reload during active capture finalizes through normal Stop with a reason (ARCH-166), all user-facing strings pass through one message layer (ARCH-173), URL-query sanitization combines the denylist and user rules (ARCH-55), and the user-error catalog is source-owned and updated atomically (ARCH-89). These are real but narrower divergence points than C-1/H-1/H-2.

**Disposition:** **Autofix where still intended; otherwise explicitly delegate.** Add the smallest enforceable wording to the relevant existing AD/convention, or state precisely that the corresponding source section is the single canonical owner required by downstream stories. Do not restate the entire source architecture.

### M-2 — Capability mapping understates operational and policy ownership

The map correctly covers Chrome Web Store delivery and code quality, but “Recovery and updates” names only session repositories/migrations, and no row owns reproducible Viewer signing/distribution or release cadence/policy monitoring. This does not create a new subsystem, but it makes the operational rules harder for story authors to locate.

**Disposition:** **Autofix after H-1/H-2.** Extend the existing capability-map rows to point to AD-16 and its release records; do not add implementation detail.

## Deferred and Operational Envelope Review

The Deferred section is appropriately narrow and safe:

- numeric Chrome minimum and required/optional permission split are resolved before capture implementation and use only the approved maximum set meanwhile;
- unsigned local Viewer builds cannot be promoted to production before URL/signature/key-recovery evidence exists;
- public privacy/support/publisher artifacts block store submission and placeholders are forbidden;
- absent compatibility-matrix cells are Unverified;
- absent performance/security/accessibility evidence blocks its dependent verdict;
- no Archive feature code may choose an unbounded ZIP fallback before the spike/ADR.

The operational/environmental dimension is present rather than silently omitted: local unpacked development, isolated packaged verification, Chrome Web Store recorder delivery, official-site Viewer delivery, recorder and Viewer platform families, no-backend/no-telemetry constraints, rollback by retained artifact resubmission, and manual policy/reviewer dependencies all have owners or gates. H-1/H-2 concern the precision of those rules, not an absent operations section.

## Source Reconciliation Summary

- **Approved PRD / sprint change:** Expanded privacy ownership and all 34 FRs/40 NFRs are adopted. The remaining material losses are release-verdict semantics and exact OQ/NFR production rules.
- **Finalized UX spines:** AD-13 and AD-18 correctly bind permanent UX-01..UX-380, exclusive surface ownership, Viewer capability removal, protected Copy/Export projection, source-owned shadcn/Radix primitives, Lucide accessibility, named matrices, WCAG 2.2 AA, and all applicable states. No critical/high UX ownership loss was found.
- **`RECREATION-ARCHITECTURE.md`:** Core runtime, durable-state, protocol, clock, media, adapter, privacy, hostile Archive, dependency, testing, MV3, permission, worker, packaging, and rollback decisions are preserved. M-1 lists the narrower source rules that remain delegated too loosely.
- **User constraints:** TypeScript/Vite/React, source-owned shadcn/Radix, Lucide icons, Google TypeScript style, Chrome MV3/store standards, MIT licensing, SonarQube, 100% unit coverage, 100% applicable E2E trace coverage, and a named structural seed are all present and enforceable, subject to C-1's release-traceability repair.

## Mechanical Check

The prescribed `uv run` command could not execute because `uv` is not installed. Running the same linter directly with Python succeeded:

```text
ok: true
total_findings: 0
```

No placeholders, duplicate AD IDs, missing Binds/Prevents/Rule fields, or unpinned named Stack entries were found.

## Required Gate Outcome

The spine can pass this rubric after:

1. AD-15 includes all approved identifier classes and an explicit zero-Provisional/Deferred/Unverified release predicate.
2. Approved OQ-1..OQ-5 and OQ-8..OQ-9 details are projected into their existing owning Rules without reopening product decisions.
3. Reproducible-build comparison and signed Viewer verification are enforceable at the approved pre-signing/trust-boundary stages.
4. Clear source-rule losses in M-1 are either distilled or explicitly delegated to a single canonical owner.
5. Mechanical lint is re-run and `status: final` is restored only after these semantic fixes pass review.

---

## Recheck — Amended Spine, 2026-07-31

### Recheck Verdict

**CHANGES STILL REQUIRED — the prior critical finding is closed, but two high findings remain.** Mechanical lint passes with zero findings. The amendment now has a complete trace universe and release predicate, fixes capture-limit warnings/finalization and operational ownership/cadence, adds deterministic branded-Chrome release evidence, strengthens Sonar coverage ingestion, and introduces AD-21 for shared compatibility/provenance. It does not yet fully encode the approved body/Archive support policy or the exact NFR-39/NFR-40 reproducibility and verification inputs.

### Prior Finding Closure

| Prior finding | Recheck result | Evidence |
| --- | --- | --- |
| C-1 — incomplete trace universe and no zero-unverified release predicate | **Closed** | AD-15 now binds FR, NFR, AC, AC-NFR, SM, RA, UX, and ARCH ownership; defines the atomic universe; derives parent FR/NFR verdicts; and requires zero Provisional, Deferred, or Unverified identifiers plus zero unresolved critical/high findings at release (`ARCHITECTURE-SPINE.md:136-138`). |
| H-1 — approved OQ operating decisions incompletely projected | **Partially closed** | AD-7 now binds 80%/90% warnings and typed normal Stop/finalization at either hard limit; AD-16 binds Ananthan's operational ownership, monthly releases, and the seven-day critical-fix target. OQ-3 and the initial OQ-5 compatibility commitment remain incomplete, as detailed below. |
| H-2 — reproducibility/signing was only a label | **Partially closed** | AD-21 now owns one signed compatibility/provenance manifest, artifact/SBOM/license hashes, two clean byte-for-byte builds, pre-signing compatibility tests, and fail-closed release/open/update/rollback. Exact NFR-39/NFR-40 inputs and algorithms remain incomplete, as detailed below. |
| M-1 — broad `ARCH-*` rules delegated too loosely | **Still medium; no critical/high escalation** | ARCH-166, ARCH-173, ARCH-55, and ARCH-89 remain available only through the explicitly binding `RECREATION-ARCHITECTURE.md` contract or broad Binds metadata. This is still a build-substrate clarity issue, but the authoritative source prevents an actual contradiction. |
| M-2 — capability map omitted provenance ownership | **Closed** | The map now includes Release compatibility and provenance, owned by AD-11, AD-16, AD-19, and AD-21 (`ARCHITECTURE-SPINE.md:347`). |

### Remaining High Findings

#### H-R1 — The exact approved OQ-3 and initial OQ-5 rules are still missing

**Evidence**

- AD-9 still reduces OQ-3 to “same-origin textual content only” with byte ceilings (`ARCHITECTURE-SPINE.md:102`). It does not bind the approved allowlist (`text/*`, JSON, XML, URL-encoded) or the explicit multipart, binary, media, compressed, cross-origin, credential, and authentication-endpoint exclusions.
- AD-11 requires current plus two prior major schemas for 24 months using approved synthetic fixtures (`ARCHITECTURE-SPINE.md:114`), but it does not preserve the approved initial v1.0/v1.1 support commitment or state that synthetic **signed golden** fixtures define support.

**Why this remains high**

Two capture-policy implementations can classify the same body differently while each claims “textual,” and two Viewer implementations can begin their compatibility window at different initial schemas or use incompatible fixture authority. These are approved product decisions, not release-configuration questions.

**Required fix:** amend AD-9 with the exact MIME/content allowlist and exclusions; amend AD-11 with v1.0/v1.1 initial support and signed-golden-fixture ownership. Keep the AD IDs stable.

#### H-R2 — AD-21 does not yet bind the exact NFR-39/NFR-40 reproducibility and Viewer verification contract

**Evidence**

- AD-21 records two clean byte-for-byte build results and several tool digests (`ARCHITECTURE-SPINE.md:174`), but does not require the two builds to use the same toolchain image, locale, and source-date epoch or state that equality is over the unsigned extension and Viewer payloads before signing/store wrapping.
- AD-21 requires artifact hashes, a signed manifest, signatures, a verification algorithm, and fail-closed checksum validation, but it does not require **SHA-256**, explicitly name a **detached** signed release manifest, or bind public ownership and rotation history for the verification key as required by NFR-40/OQ-1.
- The Deferred row may legitimately hold the actual URL, key recovery, and exact signing implementation; it cannot defer the already-approved hash, detached-manifest, comparison-stage, or public trust-record rules.

**Why this remains high**

A release unit can compare signed or store-wrapped outputs, omit locale/source-date normalization, choose a different checksum algorithm, or keep trust-anchor history private while still satisfying the current AD-21 wording. Those outcomes conflict with the approved production contract.

**Required fix:** amend AD-21 to bind identical commit/lockfile/toolchain-image/locale/source-date-epoch inputs, byte-identical **unsigned** extension and Viewer payloads before signing/store wrapping, SHA-256 artifact checksums, a detached signed release manifest, and publicly documented verification-key ownership/rotation history. Leave key material, signing implementation, recovery procedure, and final URL in Deferred.

### Recheck Checklist

| Gate area | Result |
| --- | --- |
| Trace universe and release predicate | **Pass** |
| Capture-limit operating rule | **Pass** |
| Operational owner, cadence, and critical-fix target | **Pass** |
| Exact body-capture policy | **Fail — H-R1** |
| Archive initial compatibility/support authority | **Fail — H-R1** |
| Reproducibility comparison protocol | **Fail — H-R2** |
| Signed Viewer verification protocol | **Fail — H-R2** |
| Broad source-ARCH projection | **Partial — medium only** |
| Deferred safety | **Pass** |
| Mechanical lint | **Pass — zero findings** |

---

## Final Recheck — H-R1 / H-R2 Closure, 2026-07-31

### Verdict

**PASS — no critical or high rubric finding remains.** Mechanical lint passes with zero findings.

### Targeted Closure Evidence

| Required closure | Result | Evidence |
| --- | --- | --- |
| Exact OQ-3 MIME/content allowlist | **Pass** | AD-9 permits only explicitly enabled, same-origin textual `text/*`, JSON, XML, and URL-encoded bodies, retaining the approved 256-KiB/body and 10-MiB/session bounds (`ARCHITECTURE-SPINE.md:102`). |
| Exact OQ-3 exclusions | **Pass** | AD-9 excludes multipart, binary, media, compressed, cross-origin, credential, and authentication-endpoint bodies before persistence (`ARCHITECTURE-SPINE.md:102`). |
| OQ-5 initial compatibility and fixture authority | **Pass** | AD-11 explicitly supports v1.0 and v1.1, then current plus two prior major schemas for at least 24 months after supersession; synthetic signed golden fixtures are the executable support contract (`ARCHITECTURE-SPINE.md:114`). |
| Clean-build inputs and unsigned comparison | **Pass** | AD-21 fixes the same source commit, immutable lockfile, toolchain image, locale, and source-date epoch; it requires byte-identical unsigned extension and Viewer payloads before signing or store wrapping (`ARCHITECTURE-SPINE.md:174`). |
| SHA-256 and detached signed manifest | **Pass** | AD-21 requires SHA-256 artifact/SBOM/license hashes and a detached signed manifest/signature, with the signature algorithm and verification results included (`ARCHITECTURE-SPINE.md:174`). |
| Public verification-key ownership/rotation | **Pass** | The public HTTPS Viewer page must publish the pinned verification key and Ananthan-owned custodian/rotation history (`ARCHITECTURE-SPINE.md:174`). |
| Offline fail-closed materialization | **Pass** | The offline verifier takes the files explicitly, exits non-zero and creates no runnable directory on inventory/checksum/signature/version mismatch, and materializes the Viewer only after complete validation (`ARCHITECTURE-SPINE.md:174`). |

### Final Rubric Position

The prior critical traceability defect and all high OQ/reproducibility/signing findings are closed. The remaining broad-`ARCH-*` projection note is editorial/medium only because `RECREATION-ARCHITECTURE.md` is explicitly binding and no contradictory local Rule remains. Deferred items stay safely gated before their dependent implementation or release claims.
