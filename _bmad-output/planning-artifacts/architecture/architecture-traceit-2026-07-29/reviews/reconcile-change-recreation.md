---
title: Architecture Reconciliation — Approved Sprint Change and Recreation Architecture
date: 2026-07-31
intent: update-input-reconciliation
target: ../ARCHITECTURE-SPINE.md
sources:
  - ../../../sprint-change-proposal-2026-07-31.md
  - ../../../RECREATION-ARCHITECTURE.md
status: complete
---

# Architecture Reconciliation — Approved Change + Recreation Architecture

## Verdict

**Material update required.** The current spine remains structurally sound, and its ports-and-adapters/MV3 paradigm does not need replacement. However, it cannot remain `final` unchanged because the approved sprint change reverses its central conditionality: FR-31..FR-34, NFR-27..NFR-40, OQ-1..OQ-9, and AD-17 are now approved and binding. The update must preserve AD-1..AD-17 identifiers, amend their rules in place, add new ADs only for genuinely new cross-unit decisions, and remove stale conditional/open-question language.

The Recreation Architecture is still the authoritative `ARCH-*` contract. Most of its Chrome extension, dependency-boundary, coding-style, security, packaging, and verification rules are already compressed correctly into AD-1..AD-16. The update should not copy its old tool major versions back into the spine. It does expose two omissions in the current stack rendering: source-owned shadcn/Radix primitives and `lucide-react` are not named, even though they are binding under the source architecture.

The user's additional MIT, SonarQube, and 100%-testing mandates are not fully represented by either source. They require explicit new architecture decisions/gates. The requested “100% E2E” must be expressed as 100% coverage of the browser-verifiable acceptance/journey inventory, because line/branch coverage is a unit-instrumentation measure and is not meaningful for end-to-end coverage.

## Approved Deltas That Must Land

| Approved delta | Current spine conflict or gap | Required update | Stable AD implication |
| --- | --- | --- | --- |
| PRD baseline is 34 FRs / 40 NFRs | Frontmatter binds only FR-1..FR-30/NFR-1..NFR-26 and lists the rest as conditional | Bind `FR-1..FR-34`, `NFR-1..NFR-40`, `UX-*`, and `ARCH-*`; remove `conditional_bindings` | Frontmatter and Design Paradigm prose; do not create a new AD merely for source status |
| OQ-1..OQ-9 conservative defaults are approved decisions | Design Paradigm and Deferred table explicitly say they do not bind | Remove them from open questions and project each into the owning rule/seed | Amend AD-7, AD-9, AD-11, AD-12, AD-15, AD-16, AD-17 as mapped below |
| AD-17 is adopted | AD-17 is `[RELEASE-CONDITIONAL]` and blocks implementation | Retitle as `[ADOPTED]`; delete the approval precondition; make fail-closed policy, consent, retention, diagnostics, and update-history ownership binding | **Amend AD-17 in place; never renumber it** |
| Versioned Data Inventory and disclosure policy bind | Structural seed has `policy/data_inventory` and `policy/disclosure`, but the current rule is conditional | Make those modules the sole source-controlled policy owners; require policy versions in consent/session evidence | AD-17 |
| Durable affirmative consent and re-consent bind | No binding consent repository/store exists under AD-3 | Add IndexedDB `consents`; consent evidence records policy version, decision/version metadata, and invalidation; capture fails closed without current proof | AD-3 + AD-17 |
| Retention opt-in/rules/previews/protected sessions/cleanup bind | Tombstones are mentioned only as a deletion detail; no retention owner is explicit | Settings owns configuration; retention use case selects eligible sessions; repositories execute tombstone-based, resumable deletion; protected sessions are ineligible | AD-4 + AD-13 + AD-17 |
| Bounded local diagnostics and review/export/clear bind | `infrastructure/diagnostics` is in seed, but storage format/limits and UI ownership are conditional | Create a distinct bounded diagnostics repository/store and local export format; prohibit captured content/stable cross-session identity; Settings owns inspect/export/clear | AD-3 + AD-13 + AD-17 |
| First-run/update communication binds | Settings ownership is broad but no durable communication/evidence rule is explicit | Bind durable disclosure/update evidence and persistent replay/access; lifecycle communication must not rely on transient UI state | AD-3 + AD-13 + AD-17 |
| OQ-1: signed static Viewer ZIP on official HTTPS support site | AD-16 defers Viewer distribution | Bind the distribution channel and signature verification gate while preserving a fully offline, Chrome-API-free Viewer runtime | AD-10 + AD-16; signing mechanism/key custody remains a release seed, not a reopened product decision |
| OQ-2: provisional 60-minute / 2-GiB limits, benchmarked in Foundation | Deferred table leaves values open and records impossible S-007-after-S-602 order | Bind provisional product defaults; require measured benchmark before recording-limit implementation and before any dependent story can be complete | AD-7 + AD-15; sequencing belongs in plan, but the evidence-before-implementation invariant belongs in the spine |
| OQ-3: bodies off by default; same-origin text only; 256 KiB/body, 10 MiB/session | AD-9 says policy settled under OQ-3 | Replace indirection with exact approved rule and limits | AD-9 |
| OQ-4: no application-level Archive encryption in MVP | Already substantively decided in AD-9 | Keep rule; remove OQ-4 synchronization blocker | AD-9; no new AD |
| OQ-5: current + two prior major Archive schemas for at least 24 months | AD-11 defers exact legacy window | Bind support window and require fixtures/adapters for each supported major | AD-11 |
| OQ-6: audio off by default with explicit opt-in | Audio is capability-selected but default remains open | Bind default-off and deliberate opt-in through the same consent/privacy/lifecycle path | AD-7 + AD-9 |
| OQ-7: `storage`, `offscreen`, `activeTab`, `scripting`, `tabCapture`; no broad hosts; capability audit still required | AD-12 refuses to adopt a final permission list | Treat the approved names as the permission ceiling/capability set. The audit still determines which are required vs optional and proves every declared permission is actually used; it may remove permissions, but may not add a new permission without architecture/product review | AD-12 |
| OQ-8: named publisher/privacy/support owner; public artifacts and recovery controls gate release | AD-16 leaves owner/artifacts open | Bind owner and public-artifact/recovery gates, while keeping actual URLs and secrets as release records | AD-16 |
| OQ-9: monthly planned releases; seven-day target for critical privacy/security fixes | AD-16 leaves cadence open | Bind cadence and response target as operational policy evidence | AD-16 |
| Expanded environment matrix now binds | AD-16 makes it conditional on production identifiers | Make recorder/Viewer verification matrix unconditional for release | AD-16 |
| Supply-chain reproducibility and signed Viewer distribution are explicit work | General dependency/license/reproducibility gates exist, but Viewer signing is not concrete | Add signature generation/verification, provenance, retained artifacts, and clean-build equality to release evidence | AD-15 + AD-16; a new supply-chain AD is justified only if the final rule cannot stay lean in those ADs |

## Stable AD Change Map

The safest redistillation keeps every existing identifier and applies these changes:

- **AD-1 / AD-2:** no semantic change. New policy/consent/retention/diagnostic units still obey ports-and-adapters and validated cross-runtime messages.
- **AD-3:** add durable consent evidence, bounded diagnostics, and durable first-run/update evidence to product truth. Retention configuration remains preferences; deletion execution/status is durable repository state.
- **AD-4:** make retention cleanup a tombstone-driven idempotent lifecycle, with retry/recovery and protected-session exclusion.
- **AD-5 / AD-6 / AD-8:** no approved delta changes their rules.
- **AD-7:** bind default-off audio and the provisional 60-minute/2-GiB limits; benchmark evidence precedes limit implementation.
- **AD-9:** inline OQ-3's exact body policy and OQ-4's no-application-encryption outcome; connect collection eligibility to AD-17's policy/consent proof.
- **AD-10:** retain hostile Archive behavior and add signed Viewer artifact verification at distribution/install handoff, not runtime network behavior.
- **AD-11:** bind current plus two prior Archive major versions for at least 24 months.
- **AD-12:** preserve all ARCH-136..ARCH-174 Chrome extension standards and adopt the OQ-7 permission ceiling/audit rule.
- **AD-13:** make Settings' consent disclosure/re-consent, retention, diagnostics, update history, version/support workflows unconditional.
- **AD-14:** retain Google TypeScript style and strictness. No change is needed for “good coding standards”; it is already an enforceable architectural invariant.
- **AD-15:** add Foundation benchmark precedence, 100% unit/E2E coverage semantics, SonarQube Quality Gate, signed Viewer verification, and zero-unverified release evidence.
- **AD-16:** bind signed static Viewer ZIP distribution, production matrix, named operational owner, public artifacts/recovery gates, monthly cadence, and critical-fix target.
- **AD-17:** change `[RELEASE-CONDITIONAL]` to `[ADOPTED]` and remove all approval-block wording.

Recommended new decisions after AD-17, because independently built units could otherwise diverge:

- **New AD — MIT project licensing:** repository and distributed source/package metadata consistently declare MIT, with a root `LICENSE`, `package.json` SPDX `license: "MIT"`, release/package checks, and dependency licenses restricted to the approved compatibility allowlist. This is distinct from ARCH-113, which checks dependency licenses but does not select Tracet's own license.
- **New AD — SonarQube quality ownership:** one canonical SonarQube project configuration consumes ESLint/test/coverage reports; the Quality Gate is blocking in CI/release, credentials remain CI secrets, scanner output never enters runtime packages, and failures cannot be bypassed by lowering thresholds. The concrete SonarQube server/project key and scanner version are environment/Phase-0 seeds.

Whether these become AD-18/AD-19 or are folded into AD-15 depends on final spine terseness. MIT is a durable product/repository decision and merits its own AD. SonarQube is a tool choice but also creates a shared CI/release gate; it merits an AD if the mandate is intended to be durable rather than a replaceable implementation seed.

## Chrome Extension Standards Reconciliation

The current spine already compresses the Recreation Architecture's Chrome requirements correctly through AD-2, AD-7, AD-8, AD-10..AD-12, AD-15, and AD-16. The update must preserve these bindings:

- Manifest V3, an evidence-based `minimum_chrome_version`, bundled/local executable assets only, extension CSP without remote code/`unsafe-eval`, narrow web-accessible resources, readable packages, approved package inventory, and icon assets at 16/32/48/128 px (ARCH-136..ARCH-143).
- Least-privilege required/optional permission split, user-gesture requests, tested denial/revocation paths, no broad hosts, and no unused permissions (ARCH-144..ARCH-149). OQ-7 now resolves the allowed capability set but does not waive the audit.
- Synchronous top-level service-worker listener registration; no authoritative module globals/keepalive tricks; alarms for durable scheduling (ARCH-150..ARCH-153).
- Single idempotently managed offscreen document, no page-instance assumptions, point-of-use injection, restricted-origin readiness blocking, nonce-authenticated world bridge, closed Shadow DOM HUD, and navigation/reinjection idempotency (ARCH-154..ARCH-161).
- Independent package/storage/protocol/Archive versions and safe forward-only storage continuity (ARCH-162..ARCH-167).
- Local Archive delivery, object-URL cleanup, no upload/sync/remote delivery code path (ARCH-168..ARCH-169).
- Reproducible semantic releases, retained artifacts, store checklist, localization seam, and zero-unverified submission gate (ARCH-170..ARCH-174).

“Google extension standards” should be rendered precisely as **Chrome Extensions Manifest V3 platform constraints plus Chrome Web Store review/release gates**. It should not be interpreted as permission to invent broad host access or Google-specific runtime services.

## Stack, UI Primitives, Icons, and Version Conflicts

The requested TypeScript + Vite + React stack is already binding. The current spine's verified pins are newer than the Recreation Architecture's baseline majors, so the update must not regress to React 18, Vite 5, Tailwind 3, ESLint 9, or an unresolved old toolchain merely by copying §15.

Two source-bound entries are missing from the current Stack table and should be restored:

- source-owned **shadcn/Radix primitives**, restricted to the finalized UX inventory and committed into the repository;
- **`lucide-react`** for application UI icons, also restricted by the UX inventory.

This is separate from extension package icons. Manifest icons at 16/32/48/128 px are required by ARCH-143 and must be bundled and verified. UI icons must be accessible: decorative icons are hidden from assistive technology; icon-only controls receive the permanent accessible names from the finalized UX contract.

Named technology versions must be freshly verified before the final spine binds them. Keep the current exact pins only if that verification still passes compatibility, security, license, browser, bundle, and lockfile checks. Prefer Vitest for the Vite-aligned unit runner only after Phase-0 compatibility evidence; the sources currently allow either Vitest or Jest and do not themselves approve a runner.

## MIT and Dependency Licensing

There is a real gap between “all dependencies have approved licenses” and “Tracet is MIT licensed.” The Recreation Architecture defines only the first through ARCH-113. To satisfy the user mandate, the updated spine should bind all of the following:

1. Root `LICENSE` contains the canonical MIT license and correct copyright holder/year.
2. `package.json` uses the SPDX identifier `MIT`; published Viewer/package metadata matches it.
3. `verify:deps` checks dependency licenses against a committed allowlist/denylist and produces a machine-readable bill or report; exceptions are time-boxed and owner-recorded.
4. `verify:package` ensures required license/notices are included and development-only artifacts are excluded.
5. Copyleft or source-availability obligations are not silently accepted merely because a dependency is technically compatible; legal compatibility remains an explicit release gate.

This does not require a license banner in every source file unless the project separately chooses that convention.

## SonarQube Mandate

SonarQube is absent from the current spine and from the Recreation Architecture's canonical commands. The update should add a deterministic, non-runtime quality boundary:

- a committed `sonar-project.properties` (or equivalent single config owner);
- import of unit coverage and test results rather than a second competing coverage calculation;
- source/test/exclusion paths aligned with repository boundaries, with generated files, build output, fixtures, and third-party shadcn source treatment explicitly defined;
- a blocking Quality Gate for new code and release, including zero unresolved blocker/critical issues and no unreviewed security hotspots;
- scanner credentials supplied only as CI secrets and never stored, logged, bundled, or exposed to extension runtime;
- a canonical `verify:sonarqube` command or CI job referenced by `verify:release` and `verify:clean` where networked analysis is available;
- no “pass” from skipped/unreachable analysis; unavailable SonarQube is Unverified and blocks the applicable gate.

SonarQube must not weaken the existing ESLint, type-check, boundary, secret, license, egress, Archive, MV3 lifecycle, or Playwright gates. It is complementary evidence, not their replacement.

## 100% Unit and End-to-End Mandate

The user mandate directly conflicts with the Recreation Architecture's graduated code-coverage thresholds (global 88/82/88 and lower adapter/UI floors) and therefore cannot be silently added as prose while leaving the threshold table unchanged.

Recommended unambiguous architecture rule:

- **Unit coverage:** the complete unit/component suite must report 100% statements, branches, functions, and lines for all instrumented first-party production TypeScript/TSX. Any technically uninstrumentable file must be in a committed, narrowly justified exclusion manifest and is still subject to identifier traceability; exclusions cannot be added merely to pass.
- **E2E coverage:** 100% of the committed `e2e-required` acceptance criteria and user-journey/state matrix has at least one passing Playwright scenario in the real unpacked extension or standalone Viewer project appropriate to the surface. “100% E2E” is not expressed as line coverage and does not require Firefox/WebKit to load the extension, which is technically impossible; those engines remain Viewer-only.
- **Traceability:** every implemented AC/UX/ARCH identifier has a passing required-layer result; all release-required identifiers are Covered or recorded manual results where automation is intrinsically unavailable. Provisional/Skipped/Retry-only/Missing remain Unverified and block release.
- **Gating:** complete suites only; no focused subsets, arbitrary sleeps, `.only`, unexplained skip, threshold reduction, retry-converted pass, or mock-only evidence for MV3/media behavior.

If the architecture instead intends “100% requirement coverage” rather than literal 100% unit code coverage, it must say so explicitly and retain the source threshold table. The two meanings are not interchangeable. Given the wording supplied, the conservative update is literal 100% unit code coverage plus 100% E2E-required inventory coverage.

## Structural Boundary Additions

The existing structural seed is directionally good but should minimally expose the newly binding owners so independent stories do not create competing modules:

```text
src/
  app/
    settings/                 # disclosure, retention, diagnostics, update history UI
  use-cases/
    consent/
    retention/
    diagnostics/
  domain/
    consent/                  # decisions/invalidation; no browser/framework types
    retention/                # eligibility/protection/cleanup state
    diagnostics/              # approved bounded operational schema only
  infrastructure/
    persistence/
      indexeddb/              # consents, diagnostics, tombstone-backed cleanup adapters
    diagnostics/              # local bounded format/export adapter
  policy/
    data_inventory/           # versioned data classes and permitted uses
    disclosure/               # versioned disclosure/consent policy
  ui/
    components/               # source-owned approved shadcn/Radix inventory
    icons/                    # lucide wrappers/accessible icon conventions if needed
```

Dependency direction remains `app/ui -> use cases -> domain`, infrastructure implements domain ports, and policy is a source-controlled input to use cases/domain rather than UI-owned text. Do not add a generic `utils` or a cross-surface shared state store. Settings owns workflows, not repository truth.

Repository/tooling seed should additionally reserve clear roots such as `tests/`, `scripts/verify/`, `public/icons/` (or the build system's single manifest-asset owner), `sonar-project.properties`, `LICENSE`, and one package manager lockfile. These are seed paths, not additional ADs unless code reveals a better compliant structure.

## Contradictions and Required Resolutions

### Blocking contradictions

1. **Approved baseline vs conditional frontmatter/design prose:** the spine says expanded identifiers are non-implementable; the approved change says they are binding MVP. Remove the stale conditional language everywhere.
2. **AD-17 status:** `[RELEASE-CONDITIONAL]` contradicts the approved proposal's explicit “AD-17 is ADOPTED.” Amend the existing ID.
3. **Deferred table:** all nine OQs are now decisions. Leaving them in Deferred would make builders choose between an approved proposal and the spine.
4. **Coverage requirement:** source thresholds below 100% conflict with the user's literal 100% unit-test mandate. Rewrite the coverage rule/table or explicitly obtain a less strict interpretation; do not claim both.
5. **SonarQube:** required by the user but absent from all gates. A release could currently pass without it.
6. **Project MIT license:** dependency-license verification does not establish project licensing.

### Reconciliation details, not blockers

1. **OQ-7 is approved but audit-dependent:** the named permission set is the maximum approved capability set, while the audit determines exact manifest inclusion and required/optional placement. This is not permission ambiguity and should no longer be called an open product question.
2. **Signed Viewer ZIP lacks mechanism detail:** distribution and verification are binding; signing format, trust anchor/key custody, rotation, and revocation/recovery are release seeds that must be settled before packaging.
3. **Recreation stack majors are stale relative to the current spine:** inherit its structural choices, not its old version numbers. Re-verify before binding exact current pins.
4. **No-encryption decision is consistent:** OQ-4 approval confirms AD-9; it is not a conflict to reopen.
5. **Viewer support-site download does not violate no-runtime-egress:** downloading the signed static ZIP is a release/distribution operation. The installed/opened Viewer remains offline and contains no runtime endpoint.
6. **“100% E2E” cannot mean every source branch:** define it as complete browser-verifiable acceptance/journey coverage, with real extension contexts and Viewer cross-browser projects.

## Reconciliation Acceptance Checklist

The updated spine is reconciled only when:

- frontmatter binds all 34 FRs and 40 NFRs and has no conditional bindings;
- AD-17 is adopted and its implementation block is gone;
- every OQ-1..OQ-9 outcome appears in an owning AD/seed and none remains in Deferred;
- consent, retention, diagnostics, Data Inventory, disclosure, and update communication have exclusive owners and durable boundaries;
- signed Viewer distribution, support matrix, operational ownership, release cadence, and early limits benchmark bind;
- all ARCH-136..ARCH-174 Chrome extension/store constraints remain represented;
- TypeScript/Vite/React remain, shadcn/Radix and `lucide-react` are restored, and manifest icon sizes remain gated;
- MIT licensing and SonarQube have explicit verification ownership;
- the existing sub-100 coverage table is reconciled with the 100% mandate and E2E coverage is defined as a measurable inventory;
- no AD is renumbered and no approved decision is mislabeled assumption/question;
- any still-unknown mechanism (exact ZIP/signature tooling, Sonar project/server metadata, exact tool versions) is deferred with owner and latest safe resolution gate rather than invented.

