---
title: Tracet Recreation Implementation Plan
status: final
created: 2026-07-17
updated: 2026-07-28
product: Tracet
build_mode: greenfield
document_role: Sequencing, story catalog, execution protocol, traceability, and verification reporting
owns:
  - Stories (S-*) and their sequencing
  - The story execution protocol and Definition of Done
  - The traceability contract and the verification report format
  - The clean-environment validation suite
does_not_own:
  - Functional requirements and acceptance criteria (RECREATION-PRD.md, FR-*/AC-*)
  - Interaction, visual, and accessibility criteria (RECREATION-UX-DESIGN.md, UX-*)
  - Structural and quality criteria (RECREATION-ARCHITECTURE.md, ARCH-*)
inputs:
  - RECREATION-PRD.md
  - RECREATION-UX-DESIGN.md
  - RECREATION-ARCHITECTURE.md
delivery_strategy: One story at a time, vertical slices, gated phases
---

# Tracet Recreation Implementation Plan

## 0. How to Use This Document Set

These four documents are the entire input to a **new, empty repository**. No code, test, fixture, or configuration is carried over from any previous implementation.

| Document | Owns | Read it to answer |
| --- | --- | --- |
| `RECREATION-PRD.md` | `FR-*`, `NFR-*`, `AC-*`, `SM-*` | What must the product do, and how do I know it did it? |
| `RECREATION-UX-DESIGN.md` | `UX-*`, accessible names and locators, announcement strings | What does it look like, how does it behave, what is each control called? |
| `RECREATION-ARCHITECTURE.md` | `ARCH-*`, boundaries, schemas, error codes, test architecture | How is it built, and what makes a change legal? |
| `RECREATION-PLAN.md` (this) | `S-*`, phases, gates, protocol, traceability, reporting | What do I build next, and what proves it is done? |

**No document restates another document's criteria.** A story lists identifiers; it never copies their text. If the criterion is wrong, fix it in its owning document — not in the story.

## 1. Goal

Build Tracet around one proven end-to-end workflow before expanding capture breadth:

```text
Prepare -> Record -> Persist -> Stop -> Review -> Protect -> Export -> Open in Viewer
```

Each phase produces a usable vertical slice and must pass its gate before the next phase expands scope. Subsystems are not built in parallel on speculation.

## 2. Working Rules

1. These four documents are the build contract. Any conflict between code and contract is a defect in one of them, resolved by amending the document in the same story.
2. Work proceeds **one story at a time**. No uncontrolled multi-area rewrite, and no story that touches every layer "to save time".
3. Tests are written before or alongside production code, never retrofitted after a story is declared complete.
4. Domain and protocol tests precede browser wiring.
5. Every cross-context change includes schema, handler, error path, contract test, and lifecycle test.
6. Every Evidence Stream includes capture policy, normalizer, health model, gap behavior, and fixtures.
7. No feature is complete without its loading, empty, degraded, failure, recovery, accessibility, and cleanup behavior where applicable.
8. No privacy, encryption, compatibility, performance, or accessibility guarantee is claimed without executable evidence or a recorded manual check.
9. Progress is measured by exit criteria, never by calendar estimates.
10. A passing test suite is evidence, not completion. Completion requires every documented criterion in scope to be implemented, traced, and independently verified.

## 3. Repository Bootstrap Strategy

The first stories create the repository itself. There is no legacy build to run beside.

- Initialize an empty repository with the technology baseline in RECREATION-ARCHITECTURE.md §15.
- Create the module structure and dependency-boundary lint rules (ARCH-73 to ARCH-78) **before** the first domain module, so no import can become legal by accident.
- Every canonical command in RECREATION-ARCHITECTURE.md §20 exists and runs — even if trivially — before Phase 1 begins. A missing command is a bootstrap defect, never an assumed gate.
- Golden Archive fixtures and legacy compatibility fixtures are **authored synthetically** in this repository with recorded provenance (ARCH-120). No fixture is copied from a prior system, and none contains real user data.

### Branch and integration policy

- Integrate small vertical changes. Do not accumulate a long-lived rewrite branch.
- Every integration requires green unit, contract, repository, and relevant browser tests.
- Architecture changes are recorded as ADR amendments in RECREATION-ARCHITECTURE.md §21 in the same change.

## 4. Story Execution Protocol

Every story follows these steps in order. A step is not optional because the story looks small.

1. **Restate the contract.** List the requirement identifiers in scope (`AC-*`, `UX-*`, `ARCH-*`) and read their text from the owning document. Do not paraphrase them into the story.
2. **Plan the tests.** For each identifier, name the layer that will verify it, using the evidence table in §5. Identify success, failure, validation, authorization, empty, loading, and responsive states that apply.
3. **Write tests first or alongside.** Test titles begin with the identifiers they verify (ARCH-95).
4. **Implement the smallest complete vertical slice.** Complete means the behavior works end to end for the criteria in scope, including its error paths — not that a layer was stubbed.
5. **Respect the boundaries.** The dependency rules in ARCH-73 to ARCH-78 are not negotiable inside a story. If the story appears to require breaking one, stop and raise an ADR.
6. **Cover the branches.** Unit tests cover every branch, business rule, validation, transformation, state transition, and error path introduced by the story.
7. **Cover the boundaries.** Integration or contract tests cover every system boundary the story touches: storage, protocol, browser API, archive format.
8. **Cover the user-visible criteria.** Every `[UI]` acceptance criterion in scope has at least one Playwright assertion tagged with its identifier.
9. **Locate by contract.** Playwright uses the roles, accessible names, and declared testids in RECREATION-UX-DESIGN.md §20. No CSS-structure selectors, no arbitrary sleeps (ARCH-105, ARCH-106).
10. **Run the full gate.** Execute the complete command list in §5.2 — not a focused test file.
11. **Fix every failure.** A story does not move to `done` with a known failure, a skipped test, a `.only`, a lowered threshold, or a new lint suppression without a justification comment.
12. **Regenerate traceability.** Run `verify:trace`, commit the regenerated matrix, and update the story record with the exact commands run and their results.

### 4.1 Scope discipline

- A story that grows beyond its listed identifiers is split, not stretched.
- Work discovered mid-story that is out of scope becomes a new story with its own identifiers. It is not folded in silently.
- A story may add tests beyond its minimum. It may never replace a required layer with a mock at a lower layer (ARCH-94).

## 5. Definition of Done

### 5.1 Required evidence by change type

| Change type | Required evidence |
| --- | --- |
| Domain, protocol, privacy, archive, or pure logic | Unit tests covering success, invalid input, boundary, and failure paths. |
| IndexedDB or repository behavior | Integration tests against the real repository adapter or a behaviorally equivalent IndexedDB environment. |
| Popup, HUD, workspace, or Viewer interaction | Component tests for the composite states plus at least one Playwright scenario per `[UI]` criterion in scope. |
| Capture adapter, service worker, offscreen recorder, or content bridge | Unit and contract tests plus Playwright coverage of the affected browser lifecycle. |
| Export, import, or compatibility behavior | Golden Archive fixtures, rejection and corruption tests, and a Playwright path where user-visible. |
| Accessibility-affecting change | Axe scan of the affected surface states plus a keyboard traversal assertion. |
| Documentation or tooling only | No new behavior test required, but the complete gate in §5.2 still must pass. |

### 5.2 The gate

A story is `done` only when all of the following are true and recorded:

1. Every identifier in scope is implemented and appears in `verify:trace` with a covering passing test.
2. The complete unit and component suite passes **with coverage thresholds enforced per path** (ARCH-99).
3. The complete contract, repository, and browser suites pass.
4. The complete Playwright suite passes — every project, not only the scenario the story added.
5. `format:check`, `lint`, `type-check`, and `build` pass from a clean working tree.
6. `verify:deps`, `verify:permissions`, `verify:egress`, `verify:no-secrets`, and `verify:viewer-isolation` pass.
7. No `any`, unjustified suppression, skipped test, `.only`, lowered threshold, or committed debug output was introduced.
8. Any manual check performed is recorded in the manual check register (§14.6) with scope, date, operator, and outcome.
9. The story record (§6) is complete, including the exact commands run and their results.

If a required check does not exist yet, the story stays in progress and the missing tooling becomes a prerequisite story. A temporary exception requires an ADR with a named owner and an expiry date. It is never an implicit approval.

### 5.3 Bootstrap exemption

Gate item 1 cannot apply to the stories that build the gate. `S-001` through `S-006` run under a single, explicit exemption:

1. They are exempt from `verify:trace` coverage only for identifiers whose verifying tool they are themselves creating.
2. Every other gate item applies to them in full.
3. `S-005` ends by back-filling traceability for `S-001` through `S-004` and publishing the result. Until that back-fill exists, Phase 0 is not complete.
4. No later story may claim this exemption. It expires when Phase 0 closes.

### 5.4 Provisional coverage

A criterion is **provisionally covered** when its test exists and passes, but the conditions that would make the test meaningful do not exist yet — for example, an assertion about event behavior written before any event producer exists.

1. A story that can only provisionally cover a criterion says so, and names the story that will re-verify it.
2. `verify:trace` records these as `provisional`, not `covered`, and lists them separately.
3. Provisional coverage is never sufficient at a phase gate that depends on the criterion, and never sufficient at the final gate.
4. The re-verifying story must fail if it removes or weakens the original assertion instead of strengthening it.

## 6. Story Record Template

Every story produces this record, stored with the change.

```markdown
# S-XXX <title>

## Contract in scope
- Functional: AC-…, AC-…
- Interaction: UX-…, UX-…
- Structural: ARCH-…, ARCH-…
- Out of scope (and why): …

## Test plan
| Identifier | Layer | Test file | Title prefix |
| --- | --- | --- | --- |

## Implementation notes
- Modules added/changed:
- Boundary rules affected:
- ADR amendments:

## Commands run
| Command | Result | Date |
| --- | --- | --- |

## Coverage delta
| Module | Statements | Branches |
| --- | --- | --- |

## Manual checks
| Check | Scope | Operator | Date | Outcome |
| --- | --- | --- | --- | --- |

## Known limitations introduced
- …

## Traceability
- `verify:trace` result:
- Identifiers newly covered:
- Identifiers still unverified:
```

## 7. Phases and Gates

### Phase 0: Repository, tooling, and contract lock

**Objective:** produce a repository in which a story can be executed and verified before any product behavior exists.

**Deliverables:** module skeleton and boundary rules; every canonical command; the Playwright extension harness; the reference page corpus; synthetic legacy fixtures; the traceability tool; the capability spike fixing the minimum supported Chrome version; recorded answers to the open questions in §10.

**Exit gate:**
- Every command in RECREATION-ARCHITECTURE.md §20 exists and runs in CI and locally on the same versions.
- `verify:trace` runs, reports every identifier as unimplemented, and fails correctly when given a test referencing an unknown identifier.
- A trivial Playwright extension scenario loads a built unpacked extension in a persistent Chromium context.
- Boundary lint rules reject a deliberate violation in each direction.
- Synthetic legacy fixtures parse with recorded provenance and contain no real data.
- Every open question in §10 has a recorded answer or a named owner and the requirements it blocks.

### Phase 1: Domain, protocol, and persistence foundation

**Objective:** build the durable core with no popup, HUD, or capture-adapter complexity.

**Exit gate:**
- `src/domain/**` and `src/protocol/**` import no React, Zustand, Chrome, or DOM symbol, enforced by lint and asserted by a test that runs with no renderer (AC-NFR-20.1).
- A session can be created, transitioned, populated with deduplicated events and chunks, finalized, recovered, and deleted entirely through tests.
- Restarting the repository layer reconstructs an identical session projection with no process memory.
- Coverage thresholds for domain, protocol, and persistence are met.

### Phase 2: First complete vertical slice

**Objective:** prove the product job with the smallest useful evidence set — video plus Marker.

**Exit gate:**
- A real unpacked extension completes Prepare → video and Marker capture → Stop → Review.
- Forced service-worker suspension loses no durable session state and no acknowledged media chunk.
- Peak media memory is bounded across a reference maximum-duration session, with a recorded measurement.
- Popup and HUD have no duplicated Start or Export ownership (UX-42).
- The popup, HUD, and Review states in scope pass axe and keyboard traversal.

### Phase 3: Evidence streams

**Objective:** add technical evidence one adapter at a time without weakening reliability or privacy.

**Adapter order:** console → actions and navigation → fetch metadata → XHR metadata → opt-in body capture.

**Definition of done per adapter:** capture policy and coverage limits documented; native-behavior preservation tests pass; runtime validation and normalization implemented; sequence, batching, acknowledgement, retry, and overflow-gap handling implemented; pause/resume and stop semantics tested; Capture Health visible in HUD and Review; sensitive-field exclusions tested with adversarial fixtures; Review lane, list row, filter, Inspector detail, and missing-data treatment implemented.

**Exit gate:**
- The reference page produces correctly ordered and synchronized evidence for every supported adapter.
- Paused intervals contain no stream data except lifecycle facts (AC-8.4).
- Queue failures create visible gaps rather than silent loss (AC-17.5).
- Seeded credentials, passwords, and forbidden headers never enter IndexedDB (AC-NFR-9.1).
- p95 capture overhead is within the NFR-2 budget, with a recorded measurement.

### Phase 4: Review, privacy projection, and library

**Objective:** turn captured evidence into an investigation and a sharing decision.

**Exit gate:**
- A tester can locate, redact, exclude, undo, preview, and confirm the exact export projection.
- A developer can find a seeded failed request and its adjacent console error within the SM-4 target.
- Review remains interactive with 10,000 events (AC-NFR-3.1).
- Library and Review pass axe and keyboard traversal across every state in RECREATION-UX-DESIGN.md §21.

### Phase 5: Archive export and standalone Viewer

**Objective:** produce a portable, validated Report and investigate it without the recorder.

**Exit gate:**
- A golden Archive round-trips with stable normalized content and valid checksums (ARCH-129).
- Every supported legacy golden file opens with documented fidelity.
- The malicious and corrupt fixture corpus fails safely with distinct error codes and no content execution.
- The Viewer bundle contains no Chrome API reference and passes in Chromium, Firefox, and WebKit.

### Phase 6: Hardening and release

**Objective:** prove the build under lifecycle, performance, privacy, accessibility, and compatibility stress.

**Reliability matrix:** popup closes at every lifecycle state; service worker suspends before and after each command and acknowledgement; the active tab reloads, navigates, crashes, closes, and changes focus; the media source ends from browser UI; permission is denied and revoked; IndexedDB transactions abort and quota pressure occurs; producers flood, disconnect, retry, and send duplicate and out-of-order batches; finalization and export are interrupted.

**Performance matrix:** maximum-duration representative session; 10,000 events across all streams; large allowed bodies at the policy limit; slow and high-core devices; Review filter, seek, and scroll under load; Archive export and import near the configured size limit.

**Privacy and security matrix:** forbidden headers and password/file fields; tokens in URLs, console objects, nested JSON, and malformed content; forged `window.postMessage` events; oversized, cyclic, and deep payloads; archive traversal, duplicate entries, compression amplification, invalid checksums, and script or HTML payloads; extension permission audit and CSP review.

**Accessibility matrix:** keyboard-only operation of popup, HUD, Library, Review, and Viewer; screen-reader state announcements and timeline/list navigation; 200% zoom, forced colors, reduced motion, and theme contrast; focus return, dialogs, popovers, virtualized rows, and error recovery.

**Final release gate:**
- The release acceptance scenario (RECREATION-PRD.md §11) passes as automation and as a recorded manual run.
- No critical or high finding remains from privacy, security, accessibility, or data-loss review.
- Every NFR has a recorded result — automated or manual — or is published as unverified.
- The clean-environment suite (§13) passes from an empty machine state.
- The verification report (§14) is produced and its unverified list is explicitly populated rather than empty by omission.

## 8. Story Catalog

Stories list the identifiers they are responsible for. The generated matrix from `verify:trace` is authoritative for what is actually covered; this catalog is the planned assignment. Any identifier not claimed by a story is an unassigned gap and must be reported.

### Epic 0 — Repository and quality harness

**S-001 Repository and toolchain bootstrap**
Scope: empty repository, TypeScript strict configuration, Vite multi-entry extension build, lint, format, hooks, CI pipeline, canonical command list.
Covers: ARCH-79 to ARCH-88 (configuration), ARCH-111, ARCH-121, ARCH-123.
Evidence: a failing example per compiler and lint rule proving the rule is active; CI runs the full command list.

**S-002 Module boundaries and coverage enforcement**
Depends on: S-001.
Scope: module skeleton, dependency-boundary lint rules, per-path coverage thresholds, no-renderer test project.
Covers: ARCH-73 to ARCH-78, ARCH-08, ARCH-20, ARCH-99 to ARCH-101, AC-NFR-20.1.
Evidence: deliberate violation fixtures rejected in each direction; a threshold breach fails the run; a lint rule rejects a persisted authoritative session value in a UI store.

**S-003 Design tokens, bundled assets, primitive inventory, and OperationalState**
Depends on: S-001, S-004.
Scope: token generation from the UX frontmatter, **bundled font and icon assets with recorded licences**, approved primitive set, `OperationalState` composite, error-message composition, theme default and override, forced-colors support.
Covers: UX-01 to UX-05, UX-08 to UX-16, UX-30 to UX-36, UX-57, UX-59 to UX-63, UX-105, UX-108, UX-135, UX-155 to UX-157, UX-159, UX-172, ARCH-139, ARCH-173.
Evidence: contrast assertions in both themes; component tests for every `OperationalState` variant; a lint or architecture test that fails when a control is built outside the approved primitive set (UX-01, UX-04) or when a composite region is implemented twice (UX-60); a build assertion that no emitted asset references an external origin; a rendering test with the bundled font blocked, asserting the fallback stack does not change control geometry.
Sequencing note: depends on S-004 because its contrast, forced-colors, and axe evidence needs the accessibility harness. Build the harness first even though the components come later.

**S-004 Test harness: Playwright projects, extension loader, axe, reference page**
Depends on: S-001.
Scope: Playwright project matrix, unpacked-extension persistent context loader, deterministic media flags, service-worker suspension helper, axe integration, accessible-name registry conformance check, locally served reference page emitting console levels, fetch and XHR outcomes, navigation, clicks, submits, scrolls, seeded secrets, large bodies, circular objects, and failures.
Covers: ARCH-102 to ARCH-110, ARCH-93, UX-133, UX-134.
Evidence: a trivial extension scenario loads and asserts; the suspension helper demonstrably suspends the worker; the registry check fails when a rendered accessible name diverges from RECREATION-UX-DESIGN.md §20 and when a test uses an undeclared testid.

**S-005 Traceability tooling**
Depends on: S-004.
Scope: `verify:trace` — enumerate the identifier set from the three owning documents, parse reporter output from every suite, build the matrix, and fail on uncovered implemented identifiers, on unknown identifiers, and on provisional coverage at a gate. Ends by back-filling traceability for S-001 to S-004.
Covers: ARCH-95 to ARCH-98, ARCH-134.
Evidence: all three failure modes proven by fixtures; the `provisional` state round-trips through the matrix; the S-001 to S-004 back-fill is published.
Sequencing note: this story cannot verify itself. It runs under the bootstrap exemption in §5.3, which expires when Phase 0 closes.

**S-006 Security and supply-chain checks**
Depends on: S-001.
Scope: `verify:deps`, license allowlist, `verify:permissions`, `verify:egress`, `verify:no-secrets`, `verify:viewer-isolation`, CSP assertion, bundle budgets.
Covers: ARCH-111 to ARCH-119.
Evidence: each check fails on a planted violation and passes on the clean tree.
Sequencing note: `verify:viewer-isolation` and the bundle budgets have nothing to inspect until the Viewer entry exists. They are **provisional** here and are re-verified by S-503. A check that passes because its target is absent is not evidence.

**S-007 Capability spike and platform decisions**
Depends on: S-004.
Scope: minimal MV3 spike proving the chosen media path and offscreen chunk persistence; fix the minimum supported Chrome version; record ADR.
Covers: AC-NFR-19.1 (probe design), OQ-1, OQ-2, OQ-6 inputs.
Evidence: spike result recorded; readiness capability probes specified.

**S-008 Synthetic fixture corpus**
Depends on: S-001.
Scope: synthetic v1.0 and v1.1 legacy Archives, malicious and corrupt archive fixtures that are format-independent (traversal, duplicate entries, compression amplification, invalid ZIP structure), the reference-page event corpus, and a 10,000-event performance fixture generator.
Covers: ARCH-120, inputs for S-502, S-504, S-602.
Evidence: provenance record per fixture; secret-scan clean.
Sequencing note: **current-format golden Archives are not authored here.** The current Archive format does not exist until S-501, so S-501 generates and freezes its own goldens, and S-502 validates against them. Only legacy and format-independent adversarial fixtures can be authored in Phase 0.

**S-009 Chrome extension manifest and permission baseline**
Depends on: S-001, S-007.
Scope: the Manifest V3 manifest, `minimum_chrome_version`, extension-pages CSP, icon set, web-accessible-resource entries with justifications, the required-versus-optional permission split, the permission justification register, `verify:manifest`, and `verify:package`.
Covers: ARCH-136 to ARCH-149, AC-30.4, AC-NFR-22.1, AC-NFR-23.1, AC-NFR-25.1, AC-NFR-26.1, UX-158.
Evidence: a planted `eval`, a planted remote asset, an undeclared permission, and a test file in the package each fail the corresponding check; the built extension loads unpacked with the declared permission set only.
Sequencing note: this lands before the first browser story, because a permission decided late becomes a permission that is hard to remove.

**S-010 Release, packaging, and version policy**
Depends on: S-009.
Scope: semantic version policy, tag-reproducible builds, artifact retention, the store submission checklist emitted by `verify:release`, and the four independent version values wired into the build.
Covers: ARCH-141, ARCH-142, ARCH-170 to ARCH-172, ARCH-162 build wiring.
Evidence: two builds from the same tag produce identical normalized output; the checklist lists every outstanding manual item and exits non-zero when one is unrecorded.

### Epic 1 — Durable core

**S-101 Session state machine**
Depends on: S-002.
Covers: AC-5.4, AC-5.5, AC-8.2, AC-8.5, AC-9.2, AC-NFR-6.1, ARCH-01, ARCH-21 to ARCH-26.
Evidence: exhaustive transition table including every invalid transition; duplicate-command idempotency.

**S-102 Protocol envelopes, validation, and Result**
Depends on: S-002.
Covers: ARCH-04, ARCH-27 to ARCH-30, ARCH-126, AC-NFR-18.1.
Evidence: contract fixtures for valid, malformed, unknown-version, duplicate, and out-of-order messages, each asserting no side effect occurred.

**S-103 IndexedDB v2 schema and migrations**
Depends on: S-002.
Covers: ARCH-02, ARCH-39 to ARCH-43, ARCH-162.
Evidence: migration machinery with an upgrade test between two schema versions; multi-store transaction and abort tests; the four independent version values recorded on every session record.

**S-104 Event append, acknowledge, deduplicate, and gap**
Depends on: S-102, S-103.
Covers: AC-17.1 to AC-17.6, ARCH-03, ARCH-31 to ARCH-35.
Evidence: duplicate replay, out-of-order batches, overflow gap records, watermark transactionality.

**S-105 Time model and calibration**
Depends on: S-102.
Covers: AC-11.1 to AC-11.3, ARCH-36 to ARCH-38.
Evidence: synthetic long-session drift tests; deterministic equal-offset ordering.

**S-106 Query projections**
Depends on: S-103.
Covers: AC-1.8, projections `CurrentSession`, `SessionListItem`, `ReviewSession`, `CaptureHealthSummary`.
Evidence: raw storage shapes are not reachable outside infrastructure.

**S-107 Error model**
Depends on: S-102.
Covers: ARCH-89 to ARCH-92.
Evidence: every listed code is constructed and asserted; diagnostics contain no evidence fields.

**S-108 Settings repository and capture defaults**
Depends on: S-103.
Scope: the preferences repository over `chrome.storage.local`, the default capture policy, duration and storage limit values, retention policy, and theme preference.
Covers: AC-2.2 defaults source, AC-10.1 storage of limits, ARCH-167.
Evidence: a fresh profile yields bodies and typed values off; preference writes stay within the documented storage limits; no evidence field is ever written to preference storage.
Sequencing note: this is in Epic 1 deliberately. The Settings **surface** is S-408 in Epic 4, but the popup in Epic 2 reads capture defaults from this repository. Without it, S-201 invents its own defaults and AC-2.2 becomes untestable.

### Epic 2 — First vertical slice

**S-201 Popup Ready state**
Depends on: S-106, S-108, S-007, S-003.
Covers: AC-1.1 to AC-1.9, AC-2.1 to AC-2.6, AC-3.1, AC-3.2, AC-3.4, AC-30.1, AC-30.3, ARCH-09 to ARCH-11, UX-17 to UX-20, UX-37, UX-38, UX-64 to UX-67, UX-119 to UX-121, UX-167, UX-171, and the popup rows of UX-132.
Evidence: readiness blockers, skeleton state, defaults-off assertions read from the settings repository, capability probes from the S-007 spike, permission justification copy, first-run orientation, axe and keyboard traversal.

**S-202 Session start command and coordinator**
Depends on: S-201, S-101, S-009.
Scope: the start command path, durable session creation, single-active-session enforcement, tab and source binding, toolbar badge state, optional permission requests, and service-worker lifecycle discipline. **It does not own the media source picker** — see the sequencing note.
Covers: AC-5.1 to AC-5.3, AC-30.2, ARCH-12 to ARCH-14, ARCH-147, ARCH-148, ARCH-150 to ARCH-153, UX-39, UX-40, UX-68, UX-160 to UX-162, UX-168.
Evidence: concurrent start rejection; no authoritative value in a worker global; listeners registered synchronously and surviving a forced restart; optional permission denial leaves the rest of the product usable; the popup renders the active-session surface rather than Ready.

**S-203 Recorder Host, source selection, and chunk persistence**
Depends on: S-202, S-103.
Scope: the offscreen Recorder Host, the user-authorized source-selection flow including cancellation and denial, and bounded chunk persistence.
Covers: AC-4.1 to AC-4.5, AC-15.1 to AC-15.6, AC-NFR-4.1, ARCH-44 to ARCH-46, ARCH-154 to ARCH-156.
Evidence: real picker cancellation leaves no active session; chunks persisted during capture; bounded peak memory measurement; external stream end handled; offscreen creation is idempotent after browser termination.
Sequencing note: `AC-4.1` to `AC-4.5` moved here from S-202. They are `[BROWSER]` criteria about the real source picker and cannot be verified against a fake media port, so the story that owns the picker must own them.

**S-211 Content script host runtime**
Depends on: S-202, S-004.
Scope: point-of-use injection, restricted-origin detection, re-injection safety across navigation, history routing and back/forward cache, the shadow-root host, and the nonce-authenticated bridge shell.
Covers: ARCH-157 to ARCH-161, UX-163 to UX-166, UX-169.
Evidence: a strict-CSP fixture page renders the host correctly; repeated injection creates no duplicate listeners or hosts; a restricted origin becomes a readiness blocker rather than a capture failure.
Sequencing note: added because nothing else owned the page runtime. S-204 renders the HUD into it and S-301 puts the adapter bridge on top of it; both were silently assuming it existed.

**S-204 HUD shell and controls**
Depends on: S-203, S-211, S-003.
Covers: AC-6.1 to AC-6.7, ARCH-16 to ARCH-18, UX-06, UX-21 to UX-26, UX-41 to UX-43, UX-70, UX-71, UX-74, UX-122 to UX-124, UX-138, and the HUD rows of UX-132.
Evidence: no disabled controls rendered; stable geometry across states; shadow-root isolation; no host-page persistence; zoom and focus-trap checks.

**S-205 Pause and resume semantics**
Depends on: S-204.
Covers: AC-8.1, AC-8.3, AC-8.6, UX-139, UX-140. **Provisional:** AC-8.4, re-verified by S-307.
Evidence: media timeline halts, ordered boundary events persisted, frozen timer.
Sequencing note: AC-8.4 asserts that no non-lifecycle event falls inside a paused interval. Epic 2 has no event producers, so the assertion passes over an empty set. It is recorded as provisional and re-run against every adapter in S-307. A gate that depends on AC-8.4 does not accept the Epic 2 result.

**S-206 Markers**
Depends on: S-204.
Covers: AC-14.6, UX-72, UX-91, UX-141.
Evidence: marker acknowledgement does not change HUD geometry.

**S-207 Stop and finalize**
Depends on: S-203, S-104.
Covers: AC-9.1, AC-9.2, AC-9.5, AC-9.6, UX-74, UX-144, UX-145. **Provisional:** AC-9.3 and AC-9.4, re-verified by S-307.
Evidence: idempotent stop proven by duplicate commands; media drain; recoverable finalization failure with retry.
Sequencing note: the drain-or-gap criteria are only meaningful once event producers can have pending work. In Epic 2 the queue is always empty at stop. Re-verified in S-307 with a producer deliberately left mid-batch.

**S-208 Minimal Review with playback and Marker lane**
Depends on: S-207, S-106.
Covers: AC-20.1, AC-20.6, AC-20.7, AC-3.5, AC-11.5, UX-49 to UX-51, UX-76, UX-77. **Provisional:** AC-3.3, re-verified by S-401.
Evidence: seek-to-Marker; rename persists durably and survives reload.
Sequencing note: AC-3.3 requires the renamed session to appear in the Session Library, which does not exist until S-401. Epic 2 verifies persistence only; the Library half is re-verified there.

**S-209 Durable recovery**
Depends on: S-207.
Covers: AC-16.1 to AC-16.4, AC-18.1 to AC-18.5, AC-NFR-5.1, AC-NFR-7.1, UX-69, UX-75.
Evidence: forced suspension and popup-close scenarios; partial-session path when full recovery is impossible.

**S-210 Recording limits**
Depends on: S-207.
Covers: AC-10.1 to AC-10.4, UX-146. **Provisional:** AC-10.5, re-verified by S-401.
Evidence: warning before limit; auto-stop routes through normal finalization; reason persisted and shown in Review.
Sequencing note: AC-10.5 also requires the stop reason in the Library row, which arrives with S-401.

### Epic 3 — Evidence streams

Execution order within this epic is **S-309, S-301, S-302, S-303, S-304, S-305, S-307, S-308, S-306**. The capture-time privacy policy is built before the first adapter, not after the fourth.

**S-301 Main-world bridge and adapter contract**
Depends on: S-211, S-102, S-309.
Covers: ARCH-15, ARCH-47 to ARCH-52, ARCH-159.
Evidence: forged, replayed, and malformed bridge payloads rejected; native API snapshot and exact restore verified.

**S-302 Console adapter**
Depends on: S-301, S-309.
Covers: AC-12.1 to AC-12.6.
Evidence: adversarial serialization fixtures; self-capture exclusion; behavior preservation.

**S-303 Actions and navigation adapter**
Depends on: S-301.
Covers: AC-14.1 to AC-14.5, AC-14.7.
Evidence: password and file values never captured under any configuration; bounded scroll milestones.

**S-304 Fetch metadata adapter**
Depends on: S-301.
Covers: AC-13.1, AC-13.3 to AC-13.5, AC-13.8, AC-13.9, AC-NFR-2.1.
Evidence: overhead benchmark with adapters on and off; abort, stream, and rejection preservation.

**S-305 XHR metadata adapter**
Depends on: S-304.
Covers: AC-13.2, AC-13.8.
Evidence: event-order and readystate preservation.

**S-306 Opt-in body capture**
Depends on: S-305, S-309.
Covers: AC-13.6, AC-13.7, AC-NFR-10.1, ARCH-56.
Evidence: allowed, oversized, wrong-type, and cross-origin policy cases.

**S-307 Capture health and gaps end to end**
Depends on: S-302, S-104.
Covers: AC-7.1 to AC-7.7, AC-NFR-8.1, ARCH-05, UX-73, UX-142, UX-143. **Re-verifies:** AC-8.4, AC-9.3, AC-9.4 from Epic 2.
Evidence: fault injection per stream; five-second reflection budget; healthy streams unaffected; a paused interval containing real producer activity yields no non-lifecycle events; a stop issued with a producer mid-batch drains or writes a gap.

**S-308 Storage pressure**
Depends on: S-103.
Covers: AC-19.1 to AC-19.5, UX-87, UX-149.
Evidence: simulated quota failure degrades one stream and records a gap; no automatic deletion.

**S-309 Capture-time privacy policy** *(built first in this epic)*
Depends on: S-102, S-108.
Covers: AC-NFR-9.1, ARCH-06, ARCH-53 to ARCH-57.
Evidence: seeded-secret corpus with a persistent-store scan asserting zero hits.

### Epic 4 — Review, privacy, and library

**S-401 Workspace shell and Session Library**
Depends on: S-106, S-003.
Covers: AC-28.2 to AC-28.8, UX-44 to UX-47, UX-85 to UX-88. **Re-verifies:** AC-3.3, AC-10.5 from Epic 2. **Provisional:** AC-28.1 and AC-28.4, re-verified by S-501.
Evidence: transactional delete or resumable tombstone; corrupt row remains visible; a renamed session and an auto-stopped session both render correctly in the row.
Sequencing note: the Library row shows export state and offers export, neither of which exists until the Archive writer in S-501. Those two criteria are provisional here.

**S-402 Synchronized Review workspace**
Depends on: S-401, S-208.
Scope: as described, **built against browser-neutral ports from the start** — media source, storage, file access, and clipboard are interfaces, with the Chrome implementation supplied by the extension entry.
Covers: AC-20.2 to AC-20.5, AC-20.8, AC-13.9 disclosure, AC-NFR-3.1, UX-27 to UX-29, UX-48 to UX-55, UX-79, UX-114 to UX-118, UX-125 to UX-128.
Evidence: virtualization preserves focus and announced position; timeline geometry stable under filtering; **a boundary test renders the full Review workspace with no Chrome API available**, failing if any component reaches for one.
Sequencing note: this constraint exists because S-503 reuses these components in a browser with no extension APIs. Without the neutral-port rule here, S-503 stops being a Viewer story and becomes a rewrite of this epic.

**S-403 Investigation tools**
Depends on: S-402.
Covers: AC-27.1 to AC-27.8, UX-89 to UX-102.
Evidence: filters do not move playback position; keyboard reaches every result and detail; focus returns to the invoking control on dialog close and never moves on live update.

**S-404 Capture Health visualization**
Depends on: S-402, S-307.
Covers: AC-7.2 in Review, UX-52, UX-78.
Evidence: gaps and degradation intervals drawn on the shared timeline with cause and preserved data.

**S-405 Privacy detection**
Depends on: S-402.
Covers: AC-21.2, ARCH-58.
Evidence: known-sensitive and known-false-positive fixtures; no claim of complete safety in any string.

**S-406 Review changes and redaction**
Depends on: S-405.
Covers: AC-22.1 to AC-22.8, ARCH-59 to ARCH-61, UX-80.
Evidence: preview equals export projection; undo and reset; raw record unchanged.

**S-407 Export readiness summary**
Depends on: S-406.
Covers: AC-21.1, AC-21.3, AC-21.4, AC-21.6, UX-58. **Provisional:** AC-21.5, re-verified by S-501.
Evidence: the summary blocks export without explicit confirmation; accepted warnings are recorded.
Sequencing note: AC-21.5 asserts that *no* code path produces an Archive without the privacy review. That claim can only be tested once an Archive writer exists, so S-501 re-verifies it with a static check plus a test that calls the writer directly.

**S-408 Settings surface**
Depends on: S-401.
Scope: capture defaults, privacy exclusions and body policy, duration and storage limits, retention behavior, theme and accessibility preferences, diagnostics and version information.
Covers: UX-56, AC-2.2 defaults source, AC-10.1 configuration, AC-19.2 route target, ARCH-92.
Evidence: a changed default is honored by the next session's readiness projection; the diagnostics export contains no evidence fields.

### Epic 5 — Archive and Viewer

**S-501 Archive writer**
Depends on: S-407.
Scope: the writer, plus **generating and freezing the current-format golden Archives** that S-502, S-602, and the release gates validate against.
Covers: AC-23.1 to AC-23.6, AC-24.1 to AC-24.5, ARCH-63 to ARCH-67, ARCH-168, ARCH-169, UX-81, UX-82, UX-147, UX-148. **Re-verifies:** AC-21.5, AC-28.1, AC-28.4 from Epic 4.
Evidence: deterministic normalized output across two runs; cancellation and failure leave the session intact; object URLs revoked; a static check proving no writer entry point bypasses the privacy projection; Library export state and export action now exercised end to end.

**S-502 Archive reader and validation**
Depends on: S-501, S-008.
Covers: AC-25.1 to AC-25.8, AC-NFR-11.1, ARCH-07, ARCH-68 to ARCH-70, ARCH-72.
Evidence: distinct error codes per rejection class; no content execution; incremental parsing.

**S-503 Standalone Viewer**
Depends on: S-502, S-403.
Covers: AC-26.4, AC-27.1 to AC-27.8 in the Viewer, UX-07, UX-83, UX-84, UX-129 to UX-131, UX-137, ARCH-19, ARCH-78, ARCH-131. **Re-verifies:** ARCH-117 and the bundle budgets from S-006.
Evidence: passes in Chromium, Firefox, and WebKit; the isolation and bundle-budget checks now have a real target and are re-run as blocking.

**S-504 Legacy compatibility adapters**
Depends on: S-503, S-008.
Covers: AC-26.1 to AC-26.5, ARCH-71, ARCH-130.
Evidence: source file unmodified; unavailable fields reported, not defaulted; legacy shapes contained.

**S-505 Optional plain video export**
Depends on: S-501.
Covers: PRD §8.1 secondary output.
Evidence: no string implies that plain video contains the full technical Report.

### Epic 6 — Hardening and release

**S-601 Lifecycle reliability matrix**
Depends on: Epic 5 complete.
Covers: AC-NFR-5.1, AC-NFR-6.1, AC-NFR-7.1, ARCH-124, ARCH-127.
Evidence: the full reliability matrix in §7 Phase 6 executed as automation.
Sequencing note: the rows of this matrix that apply to a subsystem are run **when that subsystem lands**, not saved for Epic 6. This story consolidates and runs the complete matrix. Discovering a lifecycle defect here that invalidates Epic 2 is a planning failure, not a hardening success.

**S-602 Performance matrix**
Covers: AC-NFR-1.1 to AC-NFR-4.1, AC-11.4, ARCH-125.
Evidence: recorded measurements against each budget, on the declared reference hardware profile.

**S-603 Privacy and security matrix**
Covers: AC-NFR-9.1 to AC-NFR-13.1, AC-NFR-22.1, ARCH-62, ARCH-114 to ARCH-120, ARCH-128, ARCH-137, ARCH-138, UX-170.
Evidence: adversarial corpus results; permission and CSP audit; egress assertion during full E2E; a product-copy scan asserting no unimplemented encryption or safety claim; every surface exercised with the network disabled.

**S-604 Accessibility matrix**
Covers: AC-NFR-14.1 to AC-NFR-17.1, UX-103 to UX-113, UX-136, UX-137, UX-150 to UX-154.
Evidence: axe across the §21 surface and state matrix; keyboard traversal per surface; recorded screen-reader checks.

**S-605 Release acceptance scenario**
Covers: AC-RA-1.1 to AC-RA-1.4, SM-1 to SM-3.
Evidence: one automated Playwright scenario plus a recorded manual run.

**S-607 Update continuity and version compatibility**
Depends on: S-605.
Scope: `verify:update` — the released-version upgrade matrix, migration failure handling, downgrade refusal, and update-during-capture behavior.
Covers: AC-29.1 to AC-29.6, ARCH-163 to ARCH-166, UX-173, UX-174.
Evidence: an upgrade path from every released schema version with representative data; an injected migration failure that preserves the prior data; a downgrade attempt that refuses to write; an extension reload during an active session that produces a `partial` session with the reason recorded and the user told once.
Sequencing note: this exists because the greenfield decision removed migration *from the old product* and quietly removed migration *to the next version of this one* with it. The first shipped release creates the obligation.

**S-608 Store submission readiness**
Depends on: S-607, S-010.
Scope: the store submission checklist, single-purpose statement, privacy disclosure and data-use declaration, permission justification copy, listing assets, and the release and rollback runbook.
Covers: AC-NFR-21.1, AC-NFR-24.1, ARCH-135, ARCH-171, ARCH-172, ARCH-174.
Evidence: the generated checklist with every manual item recorded; a documented review comparing the published disclosure to the implemented capture behavior; a retained prior artifact proven to still build and pass its gates.

**S-606 Clean-environment validation and verification report**
Depends on: S-608.
Covers: §13 and §14 of this document, ARCH-122, ARCH-132 to ARCH-134.
Evidence: the report itself, produced from generated data, with a populated unverified list and a populated provisional list.
Sequencing note: this runs last. It is numbered before S-607 and S-608 only because those were added after the catalog was first written; execution order follows the dependency lines, not the numbers.

## 9. Unassigned-Gap Rule

Before the final gate, every identifier in the three owning documents is in exactly one of these states, and the count of each is published in the verification report:

| State | Meaning |
| --- | --- |
| Covered | Claimed by a story and verified by a passing test in `verify:trace`. |
| Manually verified | Claimed by a story and recorded in the manual check register with scope, date, operator, and outcome. |
| Provisional | Covered by a passing test whose preconditions do not exist yet, with a named re-verifying story (§5.4). Counts as uncovered at every gate. |
| Deferred | Explicitly out of MVP scope with a written reason and an owner. |
| **Unverified** | Everything else, including anything no story claimed. |

An identifier is never silently absent. `verify:trace` enumerates the full identifier set from the documents, so an identifier no story claimed appears as unverified rather than disappearing.

## 10. Open Questions and Blocking Stories

Each question in RECREATION-PRD.md §13 is answered before the requirements it blocks are implemented. Until answered, the dependent requirements are reported as unverified.

| Question | Answer recorded in | Resolve by | Blocks |
| --- | --- | --- | --- |
| OQ-1 Viewer distribution | PRD §13 | S-007 | S-503 packaging |
| OQ-2 Duration and storage defaults | PRD §13 | S-007 after S-602 pilot measurement | S-210, AC-NFR-4.1 |
| OQ-3 Allowed body content types | PRD §13 | before S-306 | S-306 |
| OQ-4 Export encryption scope | PRD §13 | before S-501 | S-501 |
| OQ-5 Supported legacy fixtures | PRD §13 | before S-008 | S-008, S-504 |
| OQ-6 Audio default | PRD §13 | S-007 | S-201, S-203 |

## 11. Test Strategy Summary

### 11.1 Layer responsibilities

The layer table in RECREATION-ARCHITECTURE.md §17.1 is authoritative. This plan adds only the sequencing rule: domain and protocol tests precede browser wiring, and no browser test substitutes for a missing unit test.

### 11.2 Playwright scenario inventory

The inventory is generated, not hand-listed. Each scenario declares its identifiers in the title, and the report groups them by project. The inventory must show, per project:

- scenario count and pass/fail/skip counts,
- the identifiers each scenario covers,
- the browser, viewport, and theme the project ran under,
- any scenario that passed only on retry, listed as a defect (ARCH-109).

### 11.3 Accessibility testing

- Automated axe scans across every surface and state in RECREATION-UX-DESIGN.md §21; serious and critical violations are blocking.
- Keyboard-only traversal per surface: reach, operate, and return focus for every control.
- Forced-colors and 200% zoom rendering checks.
- A recorded manual screen-reader pass per release covering recording start, pause, degradation, stop, export, timeline navigation, and virtualized list position.

### 11.4 Manual checks that automation cannot replace

These are required, and each produces a register entry (§14.6):

1. Screen-reader announcement quality and ordering on the recorder surfaces.
2. HUD legibility and non-interference over at least five real third-party pages, light and dark.
3. Browser source-picker behavior with a real user selection, including cancel.
4. Perceived responsiveness of Review scrubbing on the slowest supported device profile.
5. Fixture provenance confirmation that no golden Archive contains real user data.

## 12. Traceability Contract

1. Requirement identifiers live only in their owning document (RECREATION-PRD.md §0.1).
2. Tests declare the identifiers they verify at the start of their titles (ARCH-95).
3. `verify:trace` generates the matrix from reporter output for every suite, in every story.
4. The generated matrix is committed with the change so a reviewer can diff coverage, not just code.
5. A story that changes an identifier's meaning updates the owning document in the same change.
6. The matrix has these columns:

| Requirement | Owning doc | Class | Story | Test layer | Test title | Result | State | Re-verified by |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

7. Hand-editing the generated matrix is a defect. If the matrix is wrong, the annotation or the tool is wrong.

## 13. Clean-Environment Validation Suite

Run after all stories are complete, and again before any release. It proves the repository builds and verifies itself with no local state.

1. Clone the repository into an empty directory on a runner with no project cache and no global toolchain assumptions.
2. Activate the pinned Node and Yarn versions through Corepack from the repository files alone.
3. `yarn install --immutable` — a lockfile change here is a failure, not a fixup.
4. Run, in order and recording each result: `format:check`, `lint`, `type-check`, `test:unit` with coverage, `test:contracts`, `test:repository`, `test:browser`, `build`, `verify:manifest`, `verify:package`, `verify:permissions`, `verify:egress`, `verify:no-secrets`, `verify:viewer-isolation`, `verify:archives`, `verify:update`, `verify:deps`, `test:e2e`, `test:a11y`, `test:performance`, `verify:trace`.
5. Load the built unpacked extension into a fresh browser profile and run the release acceptance scenario.
6. Open an exported Archive in the Viewer from a separate origin with no extension installed.
7. Collect artifacts: coverage report, Playwright report and traces, axe results, dependency and license report, generated traceability matrix, bundle size report.
8. Produce the verification report in §14 from the collected artifacts, not from memory.

| Rule |
| --- |
| The suite runs the same commands as story verification. A command that only exists in CI, or only locally, is a defect. |
| A step that requires manual intervention is named in the report as a manual step, not silently performed. |
| Any failure stops the release. Re-running until green without a fix is prohibited and is visible through the retry list. |

## 14. Final Verification Report

The report is generated from artifacts and published with the release. Every section below is required; an empty section must state "none" explicitly rather than being omitted.

### 14.1 Implemented requirement identifiers

Full list of `AC-*`, `UX-*`, and `ARCH-*` identifiers implemented in this build, with the story that implemented each.

### 14.2 Requirement-to-test traceability

The generated matrix from §12, plus a summary count per state (covered / manually verified / provisional / deferred / unverified) and per owning document. Provisional entries are listed in full with their re-verifying story and that story's result.

### 14.3 Unit coverage by module, including branch coverage

| Module path | Statements | Branches | Functions | Lines | Threshold | Result |
| --- | --- | --- | --- | --- | --- | --- |

Branch coverage is reported per module, never only globally. Any module below its threshold is a failure, not a note.

### 14.4 Playwright scenario inventory and browser/device coverage

| Project | Browser | Viewport | Theme | Scenarios | Passed | Failed | Skipped | Passed only on retry |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

Plus the identifier-to-scenario listing, and an explicit statement of the platform limitation: extension scenarios run in Chromium only; Firefox and WebKit coverage applies to the standalone Viewer.

### 14.5 Accessibility results

- Axe results per surface and state from RECREATION-UX-DESIGN.md §21, with violation counts by impact.
- Keyboard traversal results per surface.
- Forced-colors, 200% zoom, and reduced-motion results.
- Recorded manual screen-reader pass with operator, tool, version, and findings.

### 14.6 Security and dependency results, and the manual check register

- Dependency audit result with any accepted advisory, its justification, owner, and expiry.
- License allowlist result.
- Permission audit versus the approved list, with each justification.
- Egress, secret-scan, viewer-isolation, and CSP assertion results.
- Malicious Archive corpus results by rejection class.
- Bundle size versus budget per entry.

Manual check register:

| Check | Scope | Operator | Date | Outcome | Evidence link |
| --- | --- | --- | --- | --- | --- |

### 14.7 Build and deployment results

- Clean-environment suite result, with the command list and each result.
- Build outputs and sizes for the extension and the Viewer.
- Manifest validation result and declared minimum Chrome version.
- Packaged file inventory result: what shipped, and confirmation that no test, fixture, or development artifact did.
- Unpacked-extension load result in a fresh profile.
- Update-path result: the upgrade matrix from every released schema version, migration failure handling, downgrade refusal, and update-during-capture behavior.
- Store submission checklist: permission justifications, single-purpose statement, privacy disclosure, data-use declaration, listing assets, and outstanding manual items.
- Retained rollback artifact: which prior version is the rollback target, and confirmation that it still builds and passes its gates.
- Reproducibility note: whether two clean builds from the same tag produced identical normalized output.

### 14.8 Known limitations

Required content, stated plainly:

- Every identifier in the **unverified** state and why.
- Every deferred requirement, its owner, and the condition for revisiting.
- Capture coverage limits — WebSocket frames, service-worker-owned requests, browser cache behavior, some cross-origin bodies.
- Platform limits — Chromium-only extension testing; no Firefox, Safari, Edge-specific, or mobile support.
- Any accepted dependency advisory or exception with its expiry.
- Any performance budget met only on the reference profile.

### 14.9 Completion statement rules

1. The report never states a completion percentage derived from passing tests.
2. Completion is claimed only when every identifier is covered, manually verified, or explicitly deferred with an owner — and the unverified count is zero and shown as zero.
3. If the unverified count is greater than zero, the report states the build is **incomplete** and lists what remains, regardless of suite results.
4. Verification of a requirement is performed by a test or a check that could fail. A criterion whose only evidence is that nothing crashed is unverified.

## 15. Decisions That Must Not Drift

- The service worker is never the sole owner of active session state.
- Full-session media is never buffered or messaged as one in-memory value.
- Popup and HUD never own authoritative lifecycle state.
- The HUD contains neither Start nor Export.
- Network bodies and typed values remain off by default.
- Privacy review remains mandatory before export.
- `.tracet` remains the canonical Report; plain video is secondary.
- Viewer code remains independent of Chrome extension APIs.
- Partial sessions remain visible, recoverable, and explicitly labeled.
- Accessible names change in RECREATION-UX-DESIGN.md §20 first, in the same story as the code.
- Coverage thresholds and boundary rules are never relaxed to make a story pass.
- New features do not enter MVP until the vertical-slice and hardening gates pass.

## 16. Completion Definition

The recreation is complete when a tester can capture a failure through lifecycle interruptions, review synchronized evidence, remove sensitive content, export a validated versioned Archive, and hand it to a developer who investigates it locally without the recorder — and when that claim is supported by:

- every documented requirement implemented, traced to a passing test or a recorded manual check, or explicitly deferred with an owner;
- a clean-environment run that reproduces the whole pipeline from an empty machine;
- a published verification report whose unverified list is populated by the tool rather than by omission.

A green suite is necessary and not sufficient. Until the traceability matrix, the manual register, and the known-limitations list all agree, the build is incomplete.

## 17. Sequencing Pressure Test

The catalog was reviewed for hidden dependencies before any story was executed. Each defect below was a real ordering fault in the first draft; each resolution is now embedded in the story it affects. This section exists so that a future change to the sequence does not silently reintroduce one.

| # | Hidden dependency found | Why it was dangerous | Resolution |
| --- | --- | --- | --- |
| 1 | `AC-8.4`, `AC-9.3`, `AC-9.4` were owned by Epic 2 stories, but no event producer exists until Epic 3. | The tests pass over an empty set. The matrix reports covered, and nobody revisits the assertion once producers arrive. | Provisional coverage (§5.4). S-307 re-verifies with real producers and a producer left mid-batch. |
| 2 | `S-202` owned the source-picker criteria while `S-203` owned the Recorder Host. | `AC-4.1` to `AC-4.5` are `[BROWSER]` criteria about a real picker; they cannot be verified against a fake media port. | The criteria moved to S-203, which owns the picker. |
| 3 | `S-008` was to author golden Archives for the current format in Phase 0. | The current format is not designed until S-501. A golden file cannot precede its format. | S-008 authors legacy and format-independent adversarial fixtures only. S-501 generates and freezes the current goldens. |
| 4 | `S-005` builds `verify:trace`, but gate item 1 requires `verify:trace` to pass. | Circular: the bootstrap stories cannot satisfy the gate they are creating. | Bootstrap exemption (§5.3) with a mandatory back-fill that closes Phase 0. |
| 5 | No story owned the settings repository, yet `AC-2.2` (defaults off) is verified in Epic 2 and Settings is Epic 4. | S-201 would invent its own defaults, and the criterion would test the popup against itself. | New S-108 in Epic 1 owns the repository; S-408 owns only the surface. |
| 6 | No story owned the content-script page runtime. S-204 and S-301 both assumed it existed. | Injection, restricted origins, re-injection, and shadow-root hosting would have been improvised inside a HUD story. | New S-211, sequenced before S-204. |
| 7 | `S-503` was to reuse Review components behind browser-neutral ports, but `S-402` was never told to build them that way. | S-503 becomes a rewrite of Epic 4 under release pressure. | S-402 now builds against neutral ports from the start, with a boundary test that renders Review with no Chrome API available. |
| 8 | `S-302` (console) preceded `S-309` (capture-time privacy policy) in the catalog, while `S-306` depended on it. | The first adapter would ship with ad-hoc exclusions, and the policy would be retrofitted across four adapters. | Epic 3 execution order is now explicit: S-309 first. |
| 9 | `verify:viewer-isolation` and the bundle budgets were declared complete in `S-006`, before any Viewer bundle existed. | A check that passes because its target is absent is not evidence. | Provisional in S-006, re-verified as blocking in S-503. |
| 10 | `AC-3.3`, `AC-10.5`, `AC-28.1`, `AC-28.4`, `AC-21.5` each straddled two epics — half the assertion had no surface yet. | Each would have been declared covered by the half that could run. | Each is provisional in the earlier story with a named re-verifying story. |
| 11 | `S-104` depended on `S-103` but not `S-102`, though `events.appendBatch` is a protocol contract. | The batch path would be built against an unvalidated shape. | Dependency corrected. |
| 12 | `S-003` needed contrast, forced-colors, and axe evidence, but depended only on `S-001`. | The design system would ship before the harness that proves it accessible. | S-003 now depends on S-004. |
| 13 | `S-601` ran the whole reliability matrix after Epic 5. | A lifecycle defect found there invalidates work from three epics earlier. | Matrix rows run when their subsystem lands; S-601 consolidates. |
| 14 | Nothing owned the extension update path. | Greenfield removed migration from the old product, and removed migration to the next version of this one with it. Chrome updates silently, possibly mid-recording. | New FR-29, ARCH §23.6, and S-607. |
| 15 | Nothing owned the Chrome extension platform contract: manifest, permissions, CSP, remote code, offscreen reasons, worker lifecycle, packaging, store policy. | Every one of these is a store rejection or a late architectural change. | New ARCH §23, NFR-21 to NFR-26, FR-30, and stories S-009, S-010, S-608. |

### 17.1 Rules that keep the sequence honest

1. A criterion whose preconditions do not exist is provisional, never covered.
2. A story that owns a `[BROWSER]` criterion must own the browser mechanism that criterion describes.
3. A fixture cannot precede the format it is a fixture for.
4. A constraint that a later story depends on is written into the earlier story, not discovered by the later one.
5. A check whose target does not exist yet is provisional, however green it runs.
