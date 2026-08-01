# Adversarial Architecture Review — UX and Plan Reconciliation

**Target:** `ARCHITECTURE-SPINE.md`  
**Inputs reconciled:** `RECREATION-UX-DESIGN.md`, `RECREATION-PLAN.md`, and the source-owned contracts they reference in `RECREATION-ARCHITECTURE.md`  
**Lens:** Can two units one level below the spine obey every AD and still make incompatible choices?

## Verdict

**Not ready to finalize.** The spine captures the right architectural direction, but it compresses away several already-settled seam contracts. Independent teams can obey every current AD yet disagree on protocol and Archive shapes, lifecycle versus health state, Review/Viewer mutation capabilities, traceability state semantics, and whether work blocked by an open question may begin. These are convergence failures, not requests for implementation detail.

## Adversarial construction

Consider two independently built units:

1. **Archive Writer (`S-501`)**
   - Emits a deterministic, redacted, versioned `.tracet` ZIP.
   - Uses `manifest.json`, `events.json`, embedded per-entry checksums, and a `formatVersion` field.
   - Rejects export until privacy review is confirmed.

2. **Archive Reader + Viewer (`S-502`/`S-503`)**
   - Treats input as hostile, validates limits and checksums, and renders no executable content.
   - Requires `manifest.json`, `events.ndjson`, `checksums.json`, and a `schemaVersion` field.
   - Normalizes only recognized versions into the investigation model.

Both units obey AD-9, AD-10, AD-11, AD-13, and AD-15. They are still unable to exchange a Report. The source architecture had already settled the top-level entry layout and minimum manifest fields; the spine retained only the qualities of the contract, not the contract authority that makes writer and reader converge.

The same counterexample exists for AD-2: a popup can send a versioned validated envelope with `version`, `requestId`, and `session.begin`, while the coordinator accepts `protocolVersion`, `messageId`, and `session.start`. Both satisfy the current generalized Rule and naming examples, but cannot communicate.

## Findings

### 1. [CRITICAL] Shared protocol and Archive contracts have properties but no canonical shape owner

**Evidence**

- AD-2 requires a versioned JSON envelope and validation, but does not bind the exact envelope, command/event catalog, or the single module that owns their schemas.
- The Protocol convention says commands use names “such as” `session.start`, leaving the canonical catalog non-binding.
- AD-10 requires a canonical `.tracet`, validation, and deterministic export, but does not bind the top-level entry layout, minimum manifest fields, or generated-schema authority.
- `RECREATION-ARCHITECTURE.md` §7 already settles the envelope fields and command/event catalog.
- `RECREATION-ARCHITECTURE.md` §13 already settles `manifest.json`, `session.json`, `events.ndjson`, `health.json`, media paths, `checksums.json`, and the minimum manifest inventory.

**Why this permits divergence**

Schema validation proves that each unit agrees with itself; it does not prove that producers and consumers share a schema. Independently authored validators can both be strict and mutually incompatible.

**Required resolution — autofix**

Add an invariant that one source-controlled protocol contract package owns the exact envelope, payload discriminants, command/event catalog, and runtime validators used by every context. Add the equivalent Archive contract authority: one schema/version module and golden contract own the required entries, minimum manifest fields, normalized serialization, writer, reader, and legacy-adapter boundary. The spine can reference the already-adopted source shapes rather than reproducing their full field lists, but “canonical” must mean one import/generation authority, not merely one file extension.

### 2. [HIGH] Lifecycle state and Capture Health can be modeled as incompatible axes

**Evidence**

- AD-3 makes lifecycle, stream health, and gaps durable.
- AD-4 says the session state machine is the sole lifecycle authority.
- AD-5 says failures roll the session to “partial/degraded semantics.”
- The spine does not state whether `degraded` is a persisted lifecycle status or a health overlay on `recording`/`paused`.
- `RECREATION-ARCHITECTURE.md` ARCH-23 already settles this: degraded is a health roll-up overlay; persisted lifecycle status may remain `recording`.
- The UX requires a stable recording/paused/stopping control state while Capture Health independently degrades (`UX-71`, `UX-73`, `UX-122`, `UX-123`, `UX-160`).

**Why this permits divergence**

The repository team can persist `status: "degraded"` as a lifecycle transition while the Popup/HUD team expects `status: "recording", health: "degraded"`. Both can claim compliance with the present wording. Recovery, Pause/Resume legality, badge projections, and final `partial` classification then disagree.

**Required resolution — autofix**

Bind the two orthogonal axes explicitly: the session state machine owns lifecycle; Capture Health owns per-stream state and a roll-up overlay; degradation never substitutes for the active lifecycle state; `partial` is a terminal lifecycle result justified by durable gaps/failures. Name the canonical read projections already owned by `S-106` (`CurrentSession`, `SessionListItem`, `ReviewSession`, `CaptureHealthSummary`) as the only cross-surface read shapes.

### 3. [HIGH] Review and Viewer share components without a settled capability and mutation boundary

**Evidence**

- AD-10 says Viewer and Review share domain/components.
- AD-13 says Workspace owns Review, Protect, and Export, while Viewer owns recipient investigation.
- `RECREATION-UX-DESIGN.md` §20.4 combines “Review and Viewer workspace” and lists redaction, exclusion, undo/reset, reveal-original, and export controls without marking which surface owns each.
- The source journey says an imported Report enters Investigate directly; it does not grant the Viewer Protect or re-export ownership.
- AD-9 restricts export to the protected projection, but omits the already-settled `RECREATION-ARCHITECTURE.md` ARCH-60 and UX component rule that **copy as well as export** reads the current redacted projection.

**Why this permits divergence**

One Viewer team can render the full shared `ReviewWorkspace` with redaction and export mutations; another can make it read-only and omit those controls. Both can cite AD-10 and AD-13. A Workspace team can also implement “Copy sanitized summary” from raw records through a separate sanitizer while export uses the review projection, creating user-visible disagreement about what was protected.

**Required resolution — discuss, then bind**

Add a surface-capability contract for the shared workspace: which capabilities are present in Recorder Review versus imported Viewer, whether imported Reports are immutable, and whether any Viewer change is an ephemeral local projection or a persisted/re-exportable mutation. Independently of that product choice, bind Copy and Export to the same current protected projection and require capability injection into shared components so Chrome APIs and recorder mutations cannot leak into Viewer transitively. Split or annotate the UX accessible-name registry by surface after the decision.

### 4. [HIGH] AD-15 weakens and partly contradicts the plan’s traceability state machine

**Evidence**

- AD-15 binds “every implemented AC, UX, ARCH, and story identifier” and says test titles begin with owned identifiers.
- `RECREATION-PLAN.md` §0 and §12 define only `AC-*`, `UX-*`, and `ARCH-*` as the requirement universe; `S-*` identifies ownership and sequencing, not a testable requirement.
- The plan’s §5.3 bootstrap exemption, §5.4 provisional coverage, §9 five-state model, and §17 re-verification rules are absent from the AD.
- The plan explicitly marks several early claims provisional and assigns later re-verifying stories (`S-006→S-503`, `S-205/S-207→S-307`, `S-208/S-210→S-401`, `S-401/S-407→S-501`).

**Why this permits divergence**

One trace tool can accept `S-201 ...` test titles and count a passing precondition-free test as covered. Another can reject `S-*` and keep the criterion provisional until the named later story runs. Both can plausibly implement AD-15, but they produce incompatible release verdicts.

**Required resolution — autofix**

Bind the plan’s exact acceptance model: the requirement universe is `AC/UX/ARCH`; `S-*` is ownership metadata; states are Covered, Manually verified, Provisional, Deferred, and Unverified; Provisional never satisfies a dependent phase or release gate and must name `reVerifiedBy`; unowned or skipped evidence is Unverified; the temporary S-001..S-006 bootstrap exemption expires at Phase 0 back-fill. This is an architecture-level release invariant because it determines whether two units agree that the same build is releasable.

### 5. [HIGH] Open questions preserve uncertainty but drop blocker ownership and expose a sequencing contradiction

**Evidence**

- The spine correctly avoids inventing answers for OQ-1..OQ-9, but most entries lack owner, blocked requirements/stories, and required resolution point.
- `RECREATION-PLAN.md` §10 says an unanswered question keeps dependent requirements Unverified and maps OQ-1..OQ-6 to blocking stories.
- OQ-3 blocks `S-306`; OQ-4 blocks `S-501`; OQ-5 blocks `S-008`/`S-504`; OQ-1 blocks Viewer packaging.
- The plan currently says OQ-2 is resolved by `S-007 after S-602 pilot measurement`, yet it blocks `S-210`; `S-210` is Phase 2 while `S-602` is Phase 6. That sequence cannot be executed as written.
- OQ-8 and OQ-9 appear in the spine as release blockers but have no equivalent owner/resolution row in the plan’s blocker table.

**Why this permits divergence**

A story team can treat an OQ as a parameter to choose locally, while another refuses to begin because the requirement is blocked. The spine’s “Phase 0 seed” language does not resolve the OQ-2 time inversion and may falsely imply all defaults can be settled before the measurement on which the plan says they depend.

**Required resolution — discuss/block**

Add an open-question gate matrix to the spine or its required companion: question, decision owner, authoritative recording location, blocked requirements/stories, latest resolution gate, and no-assumption behavior. Reconcile OQ-2’s sequence before `S-210`; either move the pilot measurement earlier under a named Phase 0 story or change the dependency with explicit product approval. Add owners/revisit gates for OQ-8 and OQ-9. Do not finalize the spine while the execution order is impossible.

## Reconciliation tail

The spine does retain the major quiet UX invariants: exclusive surface ownership, shared composites, the accessibility registry, WCAG 2.2 AA, keyboard equivalence, stable focus, forced colors, reduced motion, and honest partial/degraded presentation. The material UX loss is at the shared Review/Viewer capability seam and the Copy-versus-Export projection path, not the visual system generally.

The plan’s vertical-slice order, “one story at a time” discipline, browser-mechanism ownership, provisional re-verification, and phase gates remain authoritative sources. The spine should not restate every story, but it must preserve the rules that decide whether independently built stories can integrate and whether a phase may truthfully pass.

## Recheck — Current Spine

**PASS — no critical or high finding remains from this lens.**

- **Schema ownership:** AD-2 now gives `src/protocol/contract.ts` sole ownership of the exact source envelope, discriminants, catalog, validators, and generated types. AD-10 gives `src/infrastructure/archive/contract/` sole ownership of the source-defined entry layout, manifest fields, schemas, serializers, writer, reader, and adapters. The prior producer/consumer counterexamples no longer obey the ADs.
- **Lifecycle and health:** AD-4 now makes Capture Health an orthogonal per-stream state and roll-up, prohibits degradation from replacing lifecycle status, fixes terminal `partial` evidence, and names the canonical cross-surface projections.
- **Viewer capabilities:** AD-13 now makes imported Reports immutable and Viewer investigation read-only, limits Viewer state to ephemeral investigation/protected-copy state, prohibits redact/mutate/re-export, and requires explicit capability injection. AD-9 binds Copy and Export to the same protected projection.
- **Traceability:** AD-15 now fixes the `AC/UX/ARCH` requirement universe, treats `S-*` as ownership metadata, defines all five evidence states, preserves `reVerifiedBy`, makes Provisional gate-ineligible, and bounds the bootstrap exemption.
- **Open-question gates:** the matrix now names owners/records, blocked work, latest safe resolution, and no-assumption behavior for every OQ. It explicitly exposes OQ-2's impossible source-plan ordering and blocks Phase 2 until the plan moves the measurement earlier, rather than silently inventing a default.

The residual phrase “and story identifier” in AD-15's **Binds** line is editorially inconsistent with its unambiguous Rule that `S-*` is never test coverage; correcting it would improve polish, but it does not leave a critical/high two-unit divergence path.

## Final Regression Recheck

**PASS — no critical or high finding remains.**

- The canonical protocol and Archive schema owners, lifecycle/health axes, Viewer capability boundary, protected Copy/Export projection, and five-state traceability contract remain intact.
- Settings now has explicit ownership of preferences, policy access, retention, support/version details, and conditional diagnostics without becoming a second product-truth owner; AD-3 still keeps preferences in `chrome.storage.local` and durable capture truth in IndexedDB.
- The toolbar/action badge is explicitly a read-only `CurrentSession`/Capture Health projection and cannot introduce an independent lifecycle state machine.
- The environment matrix is correctly conditional on approval of the expanded production identifiers; until approval, a supported matrix is a release-blocking record rather than an inferred compatibility promise.
- AD-12 and the OQ-7 row now preserve known Chrome capability facts while withholding the exact manifest split and product minimum until S-007/S-009 evidence is recorded. Independent packaging units must wait for the same recorded decision and cannot promote a locally chosen permission set.
- AD-15's **Binds** line now agrees with its Rule: `AC/UX/ARCH` are traceability identifiers and the story system is sequencing/ownership metadata.
