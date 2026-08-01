# Architecture Remediation Currency and Reality Review

**Artifact:** `../ARCHITECTURE-SPINE.md`  
**Review date:** 2026-08-01  
**Lens:** named technology/version currency and architectural fit after the AD-9 and AD-20 amendments  
**Verdict:** **PASS — no current critical or high currency/reality issue remains.**

## Scope

This pass reviews only the amended architecture spine. It reuses the project's existing primary-source-backed currency records rather than reopening settled package selection:

- `review-currency-architecture.md`, including its final PASS recheck;
- `review-currency-2026-07-31.md`, including its final primary-source corrections and compatibility recheck;
- `.memlog.md` version and remediation entries dated 2026-07-31.

## Reality and Fit Recheck

| Claim or amendment | Result | Existing evidence and fit |
| --- | --- | --- |
| Chrome 116+ service-worker `tabCapture` stream ID consumed by an offscreen document | **Pass** | Existing currency review confirms the Chrome 116 boundary and the service-worker-to-offscreen path. AD-7 keeps the stream ID single-use and short-lived and retains a capability-gated `getDisplayMedia` fallback. |
| AD-9 trusted-gesture consent/source ordering | **Pass** | The amendment adds no speculative platform version. It preserves the browser call in the trusted activation task while classifying the resulting source handle as provisional capability state. Session creation, producer start, stream attachment, collection, and evidence persistence remain gated on durable consent. This is compatible with the already-verified transient-activation requirement and removes the prior UX/architecture contradiction. |
| Manifest V3 and least-privilege Chrome extension model | **Pass** | The current spine continues to bind MV3, point-of-use capability checks, no broad host permission, local bundled assets, synchronous worker listener registration, and durable state. The numeric product minimum remains evidence-owned by S-007 instead of being inferred from the preferred path. |
| Playwright 1.62.1 | **Pass** | The final 2026-07-31 currency recheck records the published npm package and signed Microsoft `v1.62.1` release. AD-15 correctly distinguishes bundled Playwright Chromium development coverage from separately required branded-current-Chrome recorder evidence. |
| Node 24.18.0 LTS, TypeScript 5.9.3, ESLint 10.8.0, and typescript-eslint 8.65.0 | **Pass** | Existing review evidence confirms the selected TypeScript lies inside the parser/plugin support range, ESLint 10 is supported, and Node 24 satisfies the toolchain. |
| React 19.2.8, Vite 8.1.5, Tailwind 4.3.3, shadcn CLI 4.8.2, Lucide React 1.27.0 | **Pass** | All are recorded as published compatible bootstrap pins. The spine treats generated shadcn components as source-owned and Phase 0 plus the immutable lockfile as the final compatibility proof. |
| Vitest and `@vitest/coverage-v8` 4.1.10; Vite/Tailwind integration pins | **Pass** | The paired Vitest packages and matching Tailwind integration plugin were added during the prior currency remediation and are internally consistent in the current Stack table. |
| AD-20 optional SonarQube policy | **Pass** | The amendment removes SonarQube availability from story, merge, and release authority without weakening deterministic lint, type, test, coverage, security, browser, accessibility, package, or traceability gates. Optional SonarQube Server 2026.1.4 LTA remains a reality-checked CI seed, digest-pinned if enabled, with no runtime or distributable dependency. |
| Sonar JavaScript LCOV input property | **Pass** | `sonar.javascript.lcov.reportPaths` remains the verified supported property, but is now supplemental only; it cannot create an external-service completion dependency. |
| Package licensing | **Pass** | The selected runtime/tooling components remain compatible with the repository's MIT distribution posture subject to the binding generated dependency inventory, allowlist, and third-party notice gate in AD-19. |

## Regression Check on the Two Amendments

### AD-9

The amended decision fixes an ordering invariant rather than adding a new browser technology claim. It now distinguishes source authorization/acquisition from product collection and evidence persistence, preserves the trusted browser gesture, and keeps durable consent authoritative. No current-version or platform-fit regression is introduced.

### AD-20

The amended decision reduces coupling to external analysis infrastructure. The deterministic local orchestrator is authoritative and SonarQube is optional supplemental CI analysis. The already verified SonarQube version, LCOV property, digest pinning, and CI-secret isolation remain valid if the optional integration is enabled. No mandatory service-availability assumption remains.

## Findings

No current critical, high, medium, or low currency/reality finding is raised by this remediation review. Bootstrap must still perform the spine's required lockfile and compatibility proof, and S-007 must still record the numeric minimum Chrome version; those are existing gates, not review defects.

## Final Verdict

**PASS.** The amended spine is currency/reality-cleared for the architecture reviewer gate.

---

## Final Pass After Upstream Synchronization — 2026-08-01

**Verdict:** **PASS — no critical or high currency/reality regression remains.**

### Recheck Results

- **Capability-specific source selection is now reality-aligned.** `EXPERIENCE.md` UX-186 no longer implies that both recorder paths open a picker: it distinguishes the already-invoked active tab on the `tabCapture` path from the browser picker on the `getDisplayMedia` fallback. Its interaction rule now starts the one-use active-tab capability or display picker synchronously in the same trusted activation task, matching AD-7 and amended AD-9.
- **Consent remains the product collection gate.** The synchronized UX and AD-9 both allow only provisional browser capability acquisition before persistence completes; session creation, recorder attachment, producer start, collection, and evidence persistence still wait for successful durable consent and source confirmation. This does not add a new browser-version assumption.
- **PRD acceptance criteria remain compatible.** AC-4.1 still requires the media request in user activation, while AC-31.12 blocks capture on consent-persistence failure. The amended architecture and synchronized UX now provide the missing executable ordering without weakening either criterion.
- **The SonarQube amendment remains current and internally consistent.** No selected runtime/toolchain pin changed. Deterministic local verification remains authoritative; optional SonarQube 2026.1.4 LTA remains a digest-pinned CI seed only when enabled, using the already verified LCOV property and never creating a runtime or completion dependency.
- **Stack evidence remains valid.** The prior primary-source-backed checks for Chrome 116+, Playwright 1.62.1, Node 24.18.0/TypeScript 5.9.3/ESLint 10/typescript-eslint 8.65.0, React/Vite/Tailwind, and paired Vitest packages still apply unchanged.

### Final Gate Position

No currency or technology-fit amendment is required. Phase 0 lockfile proof and the S-007 numeric Chrome-minimum decision remain planned executable gates, not open reviewer findings.
