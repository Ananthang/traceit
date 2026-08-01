# Approved PRD and Sprint-Change Reconciliation

**Artifact reviewed:** `../ARCHITECTURE-SPINE.md`  
**Binding inputs:** `../../prds/prd-traceit-2026-07-28/prd.md`, `../../sprint-change-proposal-2026-07-31.md`  
**Supporting structural source:** `../../RECREATION-ARCHITECTURE.md`  
**Date:** 2026-07-31  
**Intent:** Update reconciliation; this report does not modify the spine.

## Verdict

**REJECT FOR HANDOFF — the spine is structurally strong but represents the superseded approval state.** The approved 34-FR/40-NFR product baseline, OQ-1 through OQ-9, and the sprint proposal's architecture edit are binding. The current spine still binds only FR-1 through FR-30 and NFR-1 through NFR-26, marks the added requirements and AD-17 conditional, and defers all nine now-approved decisions. That is a direct source-governance conflict, not a cosmetic status problem.

The update can preserve the ports-and-adapters paradigm and AD-1 through AD-16. It must adopt and strengthen the reserved production boundaries, encode the approved OQ decisions, remove obsolete approval questions, preserve only genuine release-configuration blockers, and add the user's explicit stack, licensing, SonarQube, and 100% verification constraints.

## Approval and Constraint Classification

| Input | Current authority | Required spine treatment |
| --- | --- | --- |
| PRD `status: approved`, 34 FRs, 40 NFRs | Binding product contract as of 2026-07-31 | Bind `FR-1..FR-34`, `NFR-1..NFR-40`, all owned ACs, SM-1..SM-8, and RA-1/RA-2 where architecture/release invariants are implicated. |
| Approved sprint change proposal | Binding change authorization | Apply `expanded-architecture-binding`; AD-17 becomes adopted; synchronize limits sequencing and no-encryption; preserve the feature-work readiness gate. |
| OQ-1 through OQ-9 | Approved decisions, no longer assumptions or open questions | Incorporate into stable AD rules and memlog decisions. Never leave them in Deferred. |
| PRD §13.3 and §14.3–§14.5 | Approved requirement scope with unresolved release evidence/configuration | Keep as named release blockers with owners/revisit conditions; do not misclassify the approved capability as conditional. |
| Finalized `UX-*` and `ARCH-*` sources | Binding companion contracts | Continue binding them; new permanent UX identifiers must be absorbed without freezing a numeric range. |
| User mandate: TypeScript, Vite, React, shadcn, icons, Google extension standards, MIT, SonarQube, 100% unit and E2E | Binding update constraint | Add explicit stack and quality/license invariants. Where "100% E2E" is not a code-coverage metric, define it as complete required-scenario/identifier coverage plus a fully passing, unskipped suite. |

## Critical Findings

### C-1 — Binding metadata and source-governance prose are false after approval

The spine frontmatter still binds only `FR-1..FR-30` and `NFR-1..NFR-26`, and lists `FR-31..FR-34` and `NFR-27..NFR-40` under `conditional_bindings`. The Design Paradigm calls the approved PRD a conditional addendum. AD-17 is tagged `[RELEASE-CONDITIONAL]`. The Capability Map describes a conditional policy module. The first Deferred row says expanded PRD approval is unresolved.

The approved sprint proposal expressly replaces each of those statements. The PRD now says the 34/40 baseline and all nine OQ decisions are binding for downstream planning. This mismatch allows builders to omit disclosure/consent, retention, diagnostics, update communication, reproducibility, signed Viewer distribution, and the zero-unverified release gate while still claiming spine compliance.

**Required update:**

- update frontmatter to bind `FR-1..FR-34` and `NFR-1..NFR-40`; remove `conditional_bindings`;
- name the approved PRD and sprint proposal as binding sources and update the date;
- replace conditional/addendum language with a single approved-baseline rule;
- mark AD-17 `[ADOPTED]`, remove its approval precondition, and update the Capability Map;
- remove the obsolete `Expanded PRD approval` Deferred row;
- retain the PRD's independent gates: feature implementation still waits for downstream plan reconciliation and a Ready implementation-readiness result; release still waits for NFR-34/RA-2 evidence.

### C-2 — All nine approved product decisions remain architecturally open

Every OQ row in Deferred is stale. Several ADs point to those rows instead of stating the approved rule. This is unsafe because the decisions fix limits, data policy, compatibility, permissions, distribution, and release operations that independent builders cannot infer compatibly.

**Required decision projection:**

| Approved decision | Required architecture landing |
| --- | --- |
| OQ-1 | AD-10/AD-16: standalone Viewer is a versioned static ZIP from the official HTTPS support site, with SHA-256 and a detached signed release manifest; verification is fail-closed and produces a runnable directory only after checksum/signature/version/inventory validation; launch is offline and Chrome-API-free. |
| OQ-2 | AD-4/AD-7: 60-minute and 2-GiB growth limits, warnings at 80% and 90%, first limit triggers normal finalization; the Foundation benchmark precedes FR-10 implementation. The benchmark validates, but does not silently replace, approved defaults. |
| OQ-3 | AD-9: bodies off by default; allow only same-origin textual `text/*`, JSON, XML, and URL-encoded bodies; 256 KiB per body and 10 MiB per session; exclude multipart, binary, media, compressed, cross-origin, credential, and authentication-endpoint bodies. |
| OQ-4 | AD-9/AD-10: no application-level Archive encryption in MVP, and export must disclose plaintext risk before download. |
| OQ-5 | AD-10/AD-11: support v1.0/v1.1, then current plus two previous major schemas for at least 24 months after supersession; synthetic signed golden fixtures define the claim. |
| OQ-6 | AD-7/AD-9/AD-13: audio remains in MVP, defaults off, and requires explicit point-of-use selection and disclosure. |
| OQ-7 | AD-12: internal permission ceiling is `storage`, `offscreen`, `activeTab`, `scripting`, `tabCapture`, with no broad host permission. The capability audit may narrow it. Broadening requires a new product/privacy decision, disclosure update, and owner approval. Required/optional classification still comes from the signed audit; the approved ceiling itself is no longer open. |
| OQ-8 | AD-16: Ananthan owns publisher account, privacy policy, support channel, listing copy, and policy monitoring. Submission stays blocked until public privacy/support URLs and publisher recovery controls are recorded. |
| OQ-9 | AD-11/AD-16: monthly planned releases; critical privacy/security fixes target seven calendar days; Archive support follows OQ-5. |

## High Findings

### H-1 — Approved production data ownership is reserved but not fully active

AD-17 already names suitable owners, but its rule blocks their implementation pending approval. Approval has occurred. The active invariant must state:

- `src/policy/data_inventory/` is the versioned source of truth for every required Data Inventory field;
- consent evidence is durable, versioned by disclosure/product/data classes, and invalidated on material privacy change;
- collection is fail-closed until current consent is durably proven;
- retention is opt-in, excludes active/processing/recoverable sessions, and uses resumable tombstones;
- diagnostics use a separate bounded store and distinct local export format, expire after seven days, cap at 10 MiB, and exclude captured/user text, titles, host/origin/URL, permission tokens, and stable cross-session identity;
- Settings owns replay/inspection/configuration/clear/export surfaces; first-run and update communication have durable once-per-version history while remaining reachable;
- public/store/in-product disclosure and observed runtime behavior are generated from or checked against the same Data Inventory.

Without this activation, FR-31 through FR-34 can still choose incompatible persistence, retention, and policy owners.

### H-2 — Approved release assurance is summarized too loosely

AD-12, AD-15, and AD-16 mention reviewability and reproducibility, but the approved NFR-27 through NFR-40 and RA-2 now require stronger invariants:

- every context/storage/permission/Archive ingress validates before side effects and returns stable typed errors for unknown/malformed versions or types;
- full host origins and origin-bearing values are minimized/transformed under the versioned policy before persistence;
- every release dependency resolves from the immutable lockfile and passes license/vulnerability review, with owned, justified, expiring exceptions;
- two clean builds from the same commit, lockfile, toolchain image, locale, and source-date epoch produce byte-identical unsigned extension and Viewer payloads;
- signing/store wrapping occurs only after unsigned comparison;
- the Viewer checksum/signature verification key, custodian, and rotation history are owned and publicly documented;
- release requires zero unverified owned identifiers and zero unresolved critical/high privacy, security, accessibility, data-loss, or store-policy findings.

The update should make these rules explicit rather than relying on "reproducibility is a release gate." Two release implementations could otherwise choose incompatible inputs, signing order, or exception handling.

### H-3 — Current traceability semantics conflict with the approved zero-unverified gate

AD-15 permits `Deferred` and `Unverified` states but does not clearly state that no release-scope owned identifier may remain in either state at release. The older ARCH-174 source even allowed an identifier to be deferred with an owner. NFR-34 and RA-2 now supersede that release escape hatch: the signed final report must contain zero unverified owned identifiers, and release cannot rely on provisional, deferred, skipped, retried-only, or undocumented manual evidence.

**Required update:** retain intermediate lifecycle states for planning, but define the release predicate as 100% verification disposition for every approved `AC-*`, `NFR-*`, `UX-*`, `ARCH-*`, RA, and other explicitly owned release identifier. `Covered` and recorded `Manually verified` are the only terminal release-satisfying states. A manual-by-design criterion is not an E2E gap, but it must have its signed record.

### H-4 — The requested UI stack is only partially present

The spine already names TypeScript, React, Vite, Tailwind, and Lucide-compatible Chrome icon gates indirectly, but its Stack omits the source-approved UI primitive and icon choices. `RECREATION-ARCHITECTURE.md` fixes source-owned shadcn/Radix primitives plus `lucide-react`, limited to the UX-approved inventory. The update should bind:

- TypeScript + Vite multi-entry Manifest V3 build + React;
- source-owned shadcn/Radix primitives checked into the repository, not remotely loaded at runtime;
- `lucide-react` for interface icons, using the UX accessible-name/non-color registry;
- packaged extension icons at 16, 32, 48, and 128 px, plus current store-listing assets, all bundled and allowlisted;
- no Google branding or Material Design inference: "Google standard" retains the PRD's precise MV3/store-policy meaning.

Exact package versions must still pass the architecture skill's independent current-version and compatibility verification before being rebound.

### H-5 — MIT licensing and SonarQube are absent

Neither is named in the current spine. Dependency license allowlisting does not license the Tracet package itself, and generic lint/test gates do not establish SonarQube ownership.

**Required update:**

- publish project/package metadata as MIT and include a root MIT `LICENSE`; ensure extension and Viewer distributions carry the required license/notice material;
- keep third-party license allowlisting and attribution separate from the project's MIT license;
- make SonarQube a build/CI analysis adapter only, never a runtime dependency, browser SDK, analytics channel, or source of captured evidence;
- pin the scanner/configuration, import test/coverage reports deterministically, exclude only generated/vendor/build artifacts by named policy, and make the approved quality gate blocking;
- require zero new blocker/critical issues, no unresolved security hotspot at release, and no coverage dilution in Sonar through exclusions. Exact server/project URLs and credentials remain environment-owned secrets, not architecture literals.

### H-6 — Existing coverage thresholds contradict the user's 100% mandate

The supporting `RECREATION-ARCHITECTURE.md` sets global unit thresholds below 100% and lower per-path thresholds for infrastructure/UI/app code. The spine does not state percentages, so a builder following the source can satisfy the architecture below the user's new requirement.

The update must define "100%" in mechanically testable terms:

1. **Unit/component code coverage:** 100% statements, branches, functions, and lines for all instrumentable production TypeScript/TSX source, enforced globally and per-file/per-path. Generated schemas, declarations, and bootstrap-only entry shims may be classified as non-instrumentable only through a checked allowlist; they may not hide product logic.
2. **E2E requirement coverage:** 100% of automation-eligible `[UI]` and `[BROWSER]` acceptance criteria, applicable `UX-*` states/matrices, and E2E-designated `ARCH-*` rules have a passing Playwright/browser test in the traceability report.
3. **E2E execution:** the complete required project/platform matrix passes with no skips, quarantine, `.only`, retry-only success, or future-epic provisional evidence.
4. **Manual criteria:** requirements explicitly classified `[MANUAL]` remain signed manual evidence; they are not relabeled as E2E merely to claim a percentage.
5. **Layer integrity:** 100% unit and E2E gates do not replace contract, repository, malicious-Archive, real MV3 lifecycle, accessibility, performance, supply-chain, and manual release verification.

If the owner instead intended literal browser code coverage of every source branch from E2E alone, that would be a materially different and usually misleading metric; the architecture should not claim it without an explicit decision and instrumentation design.

## Medium Findings

### M-1 — Structural seed needs test and policy ownership to match the new gates

The existing folder seed is good and should remain minimal, but the update should expose the non-obvious owners that the approved scope and new quality requirements add: policy/Data Inventory, consent repository, retention, bounded diagnostics, release/signature verification, test layers, and quality configuration. Suggested seed additions are ownership-level directories such as `use-cases/consent`, `use-cases/retention`, `infrastructure/persistence/consent`, `infrastructure/persistence/diagnostics`, `infrastructure/release/viewer_verification`, and top-level test/config locations. Do not add a generic `utils` or turn the spine into a full generated tree.

### M-2 — Release blockers must be narrowed to genuine configuration/evidence gaps

After removing OQ-1 through OQ-9 and approval status from Deferred, retain these blockers:

- public privacy/Limited Use/support/Viewer-distribution URLs, support email, publisher and reviewer contacts, recovery controls;
- Viewer signing-key custodian and rotation record;
- numeric `minimum_chrome_version` selected by the capability matrix;
- rolling browser/OS versions within the approved platform-family floor;
- reference hardware/workloads, memory ceiling, benchmark profiles;
- forbidden-secret/query corpora, final Data Inventory, accessibility rubric, usability protocol, and store/reviewer artifacts;
- exact ZIP implementation and any still-unselected unit runner after current compatibility/license/security verification.

These block a claim or release, not adoption of the approved FR/NFR capability.

### M-3 — The supported-platform floor is now unconditional

AD-16 currently makes the recorder OS and Viewer browser-family matrix conditional on expanded-scope approval. Approval occurred. The architecture must bind the minimum families in PRD §13.3 and defer only rolling numeric versions and recorded results.

## Confirmed Compatible Invariants

The approved change does not require replacing the spine's core paradigm. The following remain compatible and should retain stable AD IDs:

- AD-1 ports-and-adapters dependency direction and greenfield boundary;
- AD-2 validated cross-context contracts;
- AD-3 durable IndexedDB product truth, extended with consent/diagnostics ownership;
- AD-4 transactional/idempotent lifecycle;
- AD-5 sequenced acknowledgements and explicit gaps;
- AD-6 calibrated session clock;
- AD-7 capability-selected, durable, bounded media runtime;
- AD-8 isolated, policy-first capture adapters;
- AD-9 privacy before persistence and export, strengthened with approved OQ bounds;
- AD-10 hostile/versioned Archive API, strengthened with signed Viewer distribution;
- AD-11 independent version axes, strengthened with OQ-5/OQ-9;
- AD-12 local-only, least-privilege MV3 packaging, strengthened with approved OQ-7 and RA-2;
- AD-13 exclusive surface ownership and shared accessibility conventions;
- AD-14 Google TypeScript style floor and strict compiler/lint rules;
- AD-15 executable verification, strengthened with the zero-unverified and 100% gates;
- AD-16 package/policy operations rather than cloud infrastructure, strengthened with OQ-1/OQ-8/OQ-9;
- AD-17's reserved ownership model, converted to adopted behavior.

## Required Reconciliation Outcome

The updated spine is ready for its reviewer gate only when all of the following are true:

1. Binding metadata, design prose, AD-17, capability mapping, and Deferred agree that the 34/40 PRD and OQ-1 through OQ-9 are approved.
2. Every OQ decision has landed in an enforceable AD rule and none remains an open question.
3. Approved release/configuration gaps remain explicit blockers without weakening approved capability ownership.
4. TypeScript/Vite/React, source-owned shadcn/Radix, `lucide-react`, packaged icon requirements, MIT licensing, and CI-only SonarQube are bound coherently.
5. Unit coverage and E2E/requirement coverage are each defined and enforced as 100%, without converting manual requirements or lower test layers into false E2E evidence.
6. NFR-34 and RA-2 admit no deferred/unverified release escape hatch.
7. Feature implementation remains blocked until the plan/story reconciliation completes and implementation readiness returns Ready; Chrome Web Store submission remains blocked until all release evidence is complete.

