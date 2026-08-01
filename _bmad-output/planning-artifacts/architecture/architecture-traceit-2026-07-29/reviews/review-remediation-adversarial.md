# Adversarial Divergence Review — Architecture Remediation

**Artifact reviewed:** `ARCHITECTURE-SPINE.md`  
**Review focus:** Consent/source acquisition and deterministic quality/Sonar ownership  
**Gate verdict:** **REVISIONS REQUIRED**

The amended AD-9 and AD-20 establish the intended policy, but they do not yet make all compliant implementations converge on one observable result. The following integration seams remain underspecified.

- AD-9 says `Agree and choose source` “may” synchronously acquire a provisional source handle. One implementation can acquire in the trusted activation task while another can omit acquisition and await consent persistence; both satisfy the literal rule, but the latter can lose the browser gesture required by UX-186. The capability branch must say when synchronous acquisition is mandatory and when it is not applicable.

- AD-9 does not define the exact within-task order of “starts durable consent persistence” and provisional source acquisition. A handler can call the picker first and initiate the consent write afterward while claiming both occurred in the same activation task. Define the required call sequence and a traceable attempt event for it.

- The provisional handle is called “capability state,” but no port, owner, type, or lifecycle contract owns it. Popup, coordinator, offscreen recorder, and fallback extension page can each implement different custody and disposal semantics. Name the owning port and the only legal state transitions.

- “No stream is attached” and “no producer starts” do not fully define non-collection. Browser APIs can return a live `MediaStream`, begin track delivery, illuminate capture indicators, or expose frames before Tracet creates a producer. Define whether tracks must remain unread, muted, suspended, or immediately stopped until durable consent is confirmed.

- AD-9 does not specify the terminal result when picker cancellation races a consent write that later commits. UX-335 requires successfully persisted consent to survive source cancellation, while the architecture only guarantees no active session or evidence. State explicitly whether the consent commit is preserved, cancelled when possible, or ignored by attempt revision.

- Consent failure, picker failure, popup teardown, worker suspension, and a late picker success can settle in any order. No exactly-once cleanup rule prevents a late source result from escaping after the attempt already failed. Introduce an idempotent pre-session acquisition state machine with an attempt ID, terminal CAS, and mandatory late-result disposal.

- AD-7 requires a single-use expiring `tabCapture` stream ID to be consumed immediately, while AD-9 can delay attachment until consent persistence commits. Individually compliant implementations can either consume before consent and hold a live stream or wait and allow the ID to expire. Define a capability-specific handshake that reconciles single-use expiry with the no-collection gate.

- The disclosure policy version and selected data classes are not frozen into one immutable acquisition attempt. Preferences or policy can change while consent persistence and source acquisition are in flight, allowing the persisted consent, audio/source request, and eventual session to describe different selections. Bind attempt ID, policy version, selected classes, source request, and consent revision atomically.

- AD-17 requires current durable consent, but “current” is not rechecked at session creation after both asynchronous branches finish. A policy invalidation between consent commit and session creation can pass one component and fail another. Require a final compare-and-swap validation against the same policy revision before the lifecycle Start transaction.

- AD-4 protects lifecycle commands, but the pre-session `Agree and choose source` operation is outside the session state machine. Double activation, keyboard/click re-entry, or Popup reopening can create two pickers and two provisional handles while still creating only one session. Define single-flight and idempotency behavior for the pre-session attempt.

- AD-13 assigns the trusted-gesture chain to Popup, while AD-3 says durable repositories own truth and MV3 runtimes may disappear. The architecture does not state what happens to a non-durable provisional handle when Popup closes. Define teardown ownership and prove that runtime disappearance cannot orphan source access.

- AD-20 names a “root deterministic verification orchestrator” but the structural seed names no canonical command, manifest, schema, or output artifact for it. Two teams can create different root scripts, enumerate different projects, and both claim authority. Name one command and one versioned verification manifest that enumerate all required inputs and emit a schema-validated verdict.

- “Every executable production TypeScript/TSX file” leaves generated JavaScript, build plugins, extension manifests, CSS behavior, schemas, workers emitted from non-TS inputs, and release scripts outside the explicit source-accounting rule. Define the complete production/release input universe and the separate deterministic gate that owns each non-TypeScript class.

- LCOV merging rejects missing, duplicate, and unrecognized files, but path normalization, source-map ownership, generated-source treatment, project overlap, and platform-specific separators are undefined. Different compliant mergers can produce different denominators. Specify canonical repository-relative paths and one source-accounting algorithm.

- SonarQube is optional and non-authoritative, yet AD-15 blocks release on unresolved critical/high findings. The spine does not say whether SonarQube findings, when the optional job runs, enter that blocking findings register. One pipeline can ignore a critical Sonar finding and another can block on it. Define a single policy: either Sonar findings are advisory and excluded from release verdicts, or they enter a deterministic triage register with explicit ownership and disposition rules.

- AD-20 says SonarQube consumes “only” the validated merged LCOV artifact, although SonarQube necessarily analyzes source to produce code findings. Clarify that LCOV is the sole coverage input while source analysis is supplemental; otherwise implementations can interpret the rule as coverage-only ingestion or violate it merely by running normal analysis.

- The optionality signals conflict: `sonar-project.properties` is mandatory in the structural seed and a SonarQube Server version appears in the pinned stack, while AD-20 says Sonar exists only “if retained.” Define the configuration that means enabled, allow omission of Sonar-only files when disabled, and keep the deterministic orchestrator identical in both modes.

- The required Vitest-project set is not independently enumerated. A project omitted from the orchestrator is no longer “required,” so the orchestrator can pass its own completeness check while missing a package or architectural path. Cross-check discovered workspaces and production entry points against a committed allowlisted manifest whose omissions fail closed.

- AD-15’s S-001..S-006 bootstrap exemption is coupled to story sequencing metadata even though the same rule says `S-*` is never coverage and the epic plan is being restructured. Equivalent work under renamed or split stories will diverge. Define the exemption by verifier capability/artifact and an objective expiry condition, not story IDs.

- The Deferred and Open Questions table still leaves upstream sub-100 coverage thresholds binding through the declared source contract until a later synchronization. That permits the architecture spine and its binding upstream architecture to yield different pass thresholds during readiness. Resolve the upstream threshold conflict before declaring this architecture final or explicitly supersede the conflicting clauses here.

The gate can pass after the consent/source path has one explicit pre-session state machine and the quality path has one canonical verification manifest, command, verdict schema, source universe, and Sonar-finding policy.

## Final Pass — 2026-08-01

**Gate verdict:** **REVISIONS REQUIRED**

The amended spine closes the original trusted-task ordering ambiguity, gives `SourceSelectionPort` ownership of provisional capability state, separates `active_tab` and `display_picker` acquisition paths, reconciles expiring `tabCapture` IDs with delayed recorder attachment, names the canonical verification manifest/command/verdict, removes the deferred upstream sub-100 threshold conflict, and makes SonarQube non-authoritative with a triage bridge into AD-15.

Remaining divergence findings:

- AD-9 enumerates consent failure, source cancellation/failure, replacement, stale completion, and revision mismatch as terminal cleanup events, but it still does not name Popup teardown, owner-context loss, or attempt timeout. A provisional `MediaStream` can therefore remain live after the Popup that owns the trusted-gesture chain disappears without any listed condition forcing the `SourceSelectionPort` terminal CAS. Add owner teardown/context-loss/deadline as explicit terminal events and require exactly-once track stop or capability invalidation.

- AD-20 says “deterministic triage” can promote a Sonar item into the AD-15 blocking findings set, but it does not name the triage owner, command, decision schema, reproducible inputs, or criteria separating a repository finding from a dismissed/tool-only finding. Two pipelines can classify the same Sonar output differently while both claim deterministic triage. Put the triage policy and signed disposition record in `tools/verification/manifest.ts` or a single named companion contract, and include its hash/result in `verification_verdict.json`.

- AD-20 continues to say SonarQube consumes “only validated merged LCOV,” although normal Sonar analysis also consumes source. One implementation can run coverage import only while another runs source analysis plus coverage and produces an incomparable finding set. State that merged LCOV is the sole coverage input while the digest-pinned source tree and scanner configuration are the supplemental analysis inputs.

- `release/verification_verdict.json` is listed in the structural seed without being classified as generated, immutable evidence for the current run, or a checked-in artifact. Branch automation can consume a stale repository copy while another implementation consumes the just-emitted verdict. Require regeneration by `yarn verify:release`, bind commit/lockfile/toolchain/manifest hashes in the verdict, and forbid branch/release automation from accepting a pre-existing file.

- AD-15 still grants its bootstrap exemption by `S-001..S-006` even though the same rule defines `S-*` as sequencing metadata and the epic plan is being reframed and split. Renamed or divided enabling work can gain or lose the exemption without any verification capability changing. Replace story IDs with the exact verifier artifacts under construction and an objective Phase 0 back-fill completion record.

The source-selection path is otherwise convergent, the canonical deterministic gate is materially defined, and the upstream threshold conflict is closed. The five residual rules above must be made explicit before the architecture can pass the adversarial divergence gate.

## Final Adversarial Recheck — 2026-08-01

**Gate verdict:** **REVISIONS REQUIRED**

The current spine closes the prior provisional-source cleanup finding by making success an exactly-once transfer and making source failure/cancel, consent failure, supersession, revision mismatch, Popup unload/context loss, coordinator restart recovery, and a 30-second unattached deadline idempotent terminal cleanup events. It also closes stale-verdict acceptance through removal of any prior verdict plus current-run commit, manifest, lockfile, toolchain, run-ID, completion-time, and gate-artifact bindings. The bootstrap exemption is now manifest-owned, limited to verification-orchestrator source, objectively expires before the first non-verification production source, and requires self-verification backfill.

Two divergence findings remain:

- AD-20 correctly removes external scanners from authoritative evidence, but the Stack preamble still says Phase 0 “must prove the complete build/lint/scanner/plugin set” before feature code. One implementation can treat scanner execution as mandatory Phase 0 evidence while another follows AD-20 and omits it. Remove `scanner` from that sentence or explicitly call it optional, non-gating feedback.

- AD-22 reserves a fixed-size per-stream quota-gap journal and allows only adjacent missing ranges to merge. It does not define the terminal behavior when non-adjacent write failures exhaust all reserved slots. Implementations can overwrite an earlier exact gap, silently omit a new gap, merge across preserved evidence and overstate loss, or stop different scopes. Define one fail-closed saturation rule, such as reserving a terminal overflow slot that records an explicit unknown range and permanently stops only the affected producer through the ordinary finalize/gap path.

Source-selection races, current-run verdict binding, manifest-owned bootstrap expiry, and the prior Sonar triage ambiguity are closed. The architecture passes after the stale scanner prerequisite and quota-journal saturation behavior are made deterministic.

## Terminal Gate Recheck — 2026-08-01

**Gate verdict:** **PASS**

- The Stack preamble now requires the complete build/lint/test/plugin set and no longer makes scanner configuration or execution a Phase 0 prerequisite. This is consistent with AD-20's treatment of external scanner output as non-authoritative developer feedback.

- AD-22 now reserves a terminal journal slot, writes an open-ended terminal gap when non-adjacent failures exhaust ordinary slots, and stops only the affected producer before any later evidence attempt. Journal saturation therefore has one fail-closed, evidence-preserving outcome without stopping healthy streams.

Both prior divergence findings are closed. No blocker remains within the scope of this terminal recheck.
