# Epic 1 — Code Review (Post-Completion)

**Date:** 2026-08-24
**Reviewer:** bmad-code-review workflow, 5 parallel subagents (Blind Hunter + Edge Case Hunter + Acceptance Auditor lenses, merged per finding)
**Scope:** All 22 Epic 1 stories (1-1 → 1-22), full source tree post-`done` status
**Method:** Each chunk reviewed independently by a fresh-context subagent against its story specs + ACs + architecture docs; findings normalized, deduplicated, severity-assigned, and triaged.
**Note on model:** Subagents inherit the opencode session's configured subagent model. To force a stronger model, set `agents.general.model` in opencode config before re-running.

## Summary

| Chunk | Stories | Findings | High | Medium | Low |
|---|---|---|---|---|---|
| 1 — Foundation | 1-1, 1-2, 1-3 | 12 | 0 | 1 | 11 |
| 2 — Readiness/Config/Consent | 1-4, 1-5, 1-6 | 23 | 13 | 8 | 2 |
| 3 — Clock/Console/Network | 1-7, 1-8, 1-9, 1-10 | 36 | 19 | 11 | 6 |
| 4 — Actions/Media/IDs/HUD/Health | 1-11 → 1-15 | 25 | 14 | 8 | 3 |
| 5 — Pause/Stop/Limits/Storage/Recovery/Review | 1-16 → 1-22 | 45 | 19 | 17 | 9 |
| **Total** | **22 stories** | **141** | **65** | **45** | **31** |

**Triage buckets:**
- `patch` (unambiguous fix): 116
- `decision_needed` (ambiguous, needs human input): 12
- `defer` (pre-existing, not caused by current change): 4
- `dismiss` (false positive / noise): 0 (none dropped)

## How to read this file

Each finding has:
- **ID** — `<chunk>-<n>` (e.g. `2-7` = chunk 2, finding 7)
- **Source** — which reviewer lens raised it (merged if multiple lenses hit the same issue)
- **Severity** — `high` / `medium` / `low`
- **Bucket** — `patch` / `decision_needed` / `defer`
- **Location** — `file:line(s)`
- **Issue** — what's wrong and why it matters
- **Fix** — concrete actionable fix (empty for `decision_needed` — needs your call)

**Recommended order of attack:** resolve all `decision_needed` first (sections marked [DECISION]), then sweep `patch` findings by severity (high → medium → low). Defer items are pre-existing; they are recorded here and in `deferred-work.md` for visibility but are not blocking Epic 1.

## Decision-needed findings (resolve these first)

| ID | Title | Location |
|---|---|---|
| 2-2 | StoragePressurePort contract regressed — StorageEstimateResult/probeStorage no longer exported, breaking check_readiness, popup_root, readiness_view, storage_adapter | src/domain/ports/storage_pressure_port.ts:1-9 |
| 2-8 | evaluateCurrentConsent invalidates ALL classes on any policy bump — contradicts 'invalidates only affected classes' | src/policy/consent/index.ts:33-40 |
| 2-13 | Consent retry re-issues a second source-selection attempt with no idempotency/de-dupe | src/app/popup/popup_root.tsx:125-154,178 |
| 4-11 | HUD never receives health updates — message-type mismatch | src/use-cases/session/health_tracker.ts:99-105; src/infrastructure/chrome/content-bridge/hud_client.ts:29-37 |
| 4-13 | Media blob and metadata event are not committed atomically | src/infrastructure/chrome/offscreen_host.ts:110-149; src/use-cases/evidence/record_media_chunk.ts:34 |
| 5-5 | CheckLimitsUseCase.lastWarning is in-memory and not concurrency-safe; warning dedup breaks across worker suspension and concurrent wakeups | src/use-cases/session/check_limits.ts:9,48-54 |
| 5-7 | policy/limits.ts hard-codes 60-min/2-GiB defaults without consuming the signed Phase 0 decision record (AD-7) | src/policy/limits.ts:6-9 |
| 5-27 | HealthTracker.getSummary treats 'not_started' as healthy; a stream that should be producing events but isn't is mislabeled | src/use-cases/session/health_tracker.ts:85-92 |

Plus 4 more decision-needed items embedded in chunk sections below (5-5, 5-7 etc. are also detailed inline). Full list of `decision_needed`: 2-2, 2-8, 2-13, 4-11, 4-13, 5-5, 5-7, 5-27, and (from chunk 5) items where the fix path itself requires a product decision.

---


# Chunk 1 — Foundation (Stories 1-1, 1-2, 1-3)

> Twelve findings. The three prior review rounds resolved the structural/security-critical defects; the residual items are dead code, unguarded parse paths, and regex bypasses mitigated by ESLint.

## 1-1 — release_authorized still ANDs the compile-time externalScannersAuthoritative constant
- **Source:** blind
- **Severity:** low
- **Bucket:** patch
- **Location:** tools/verification/run_release.mjs:157-160, tools/verification/manifest.ts:144
- **Issue:** Story 1.1's patch claim said the permanently-true !externalScannersAuthoritative conjunct was removed. It was not. externalScannersAuthoritative is exported as a literal false with no code path that mutates it, so !externalScannersAuthoritative is always true. Behavior is currently masked because capability.release_claim_authorized === false dominates the expression, but the dead conjunct remains in the release-authorization decision and the review record overstates what the patch did.
- **Fix:** Drop the && !externalScannersAuthoritative conjunct from release_authorized (or, if intended as a future-proof guard, replace it with a runtime check against an external_scanners_authoritative field in the committed capability record so the conjunct can actually change).

## 1-2 — Indirect eval (0, eval)(...) bypasses the FORBIDDEN_CODE eval check
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** tools/verification/boundaries.mjs:249-250
- **Issue:** The forbidden-code regex \beval\s*\( requires eval immediately followed by (. Indirect-eval forms ((0, eval)(payload), (window.eval)(payload), eval.call(null, payload)) put a ) or . between eval and the call's (, so the boundary linter emits no FORBIDDEN_CODE finding. ESLint's no-eval catches .ts/.tsx (defense in depth), but boundaries.mjs is the only AD-1 enforcer for the boundary lint gate and its claim to reject dynamic code execution is overstated for this construct.
- **Fix:** Tighten the eval pattern to also catch indirect forms, e.g. /(?<![$\w])eval\s*[\.\]]?(?:\s*\(|\s*\]\s*\()/u.

## 1-3 — Template-literal dynamic imports bypass the boundary import scan entirely
- **Source:** edge+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** tools/verification/boundaries.mjs:661-686
- **Issue:** The import specifier pattern at line 662 uses a quote class of ['"], so import(./sibling_surface/foo) and require(./${name}) with backtick specifiers are never matched. The specifier is therefore never passed to inspectBareImport / inspectLayer / resolveImport / alias resolution — a sibling-surface or protocol-subordinate import expressed as a template-literal dynamic import produces zero findings. Static import('./x') and from 'x' are covered; the dynamic-template form is the only gap, but it is exactly the form a sloppy or hostile module would use to escape AD-1 / SIBLING_SURFACE_BOUNDARY / PROTOCOL_INTERNAL_BOUNDARY. ESLint has no rule that flags dynamic relative imports.
- **Fix:** Add backtick to the quote class: (['"`])([^'"`]*), and ensure stripCommentsAndStrings leaves the specifier recoverable.

## 1-4 — assertHeaderFieldCodes is one-directional — a new header field without a FIELD_CODE entry silently degrades to ENVELOPE_MALFORMED
- **Source:** edge+auditor
- **Severity:** low
- **Bucket:** patch
- **Location:** src/protocol/validation/validate_message.ts:47-55, tests/contracts/protocol_contract.test.ts:177-180
- **Issue:** The drift guard iterates Object.keys(codes) and rejects any code key not present in HEADER_KEYS, but it never checks the reverse: that every header key has a field-code mapping. The comment at line 45 says discriminant is "deliberately unmapped", so the asymmetry is intentional for that one field, but it also means a future header field added to EnvelopeHeaderSchema without a FIELD_CODE entry passes assertHeaderFieldCodes() cleanly and then, on a malformed value, falls through firstFieldCode to the generic ENVELOPE_MALFORMED code — losing the precise field-level code (e.g. SESSION_MISBOUND) the AC-3 validation-before-effects contract promises. No test pins the reverse direction.
- **Fix:** Either assert the reverse mapping for all non-discriminant header keys (add a MAPPED_HEADER_KEYS allowlist and check HEADER_KEYS minus it is covered by codes), or document the deliberate unmapping inline and add a test that a header field without a code triggers a drift error.

## 1-5 — validate_current_verdict.mjs does not guard JSON.parse of the verdict file against SyntaxError
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** tools/verification/validate_current_verdict.mjs:20-30
- **Issue:** The script guards readFile against ENOENT (named VERDICT_ABSENT), but the subsequent JSON.parse(verdictSource) at line 30 has no try/catch. A corrupt or half-written verdict (concurrent writer, manual edit, disk error) throws an opaque SyntaxError with no VERDICT_* code, bypassing the named-error contract the rest of the verifier enforces. The parallel enforceBootstrapExemption wraps its read/parse into EXEMPTION_FILE_MISSING/EXEMPTION_FILE_NOT_JSON; this path does not.
- **Fix:** Wrap the JSON.parse in try { ... } catch { throw new Error('VERDICT_FILE_NOT_JSON: release/verification_verdict.json'); } mirroring enforceBootstrapExemption.

## 1-6 — loadEvidenceByPath does not guard JSON.parse of each evidence file against SyntaxError
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** tools/verification/verdict.mjs:37-57
- **Issue:** The function guards hashFile against ENOENT (VERDICT_EVIDENCE_STALE: file is missing) but the subsequent JSON.parse(await readFile(path, 'utf8')) at line 49 is unguarded. A corrupt evidence file (e.g. a crashed gate's half-written JSON, exactly the failure mode run_release.mjs's rogue-evidence check is defending against) throws a raw SyntaxError instead of a VERDICT_EVIDENCE_* code.
- **Fix:** Wrap the parse: try { evidence = JSON.parse(...) } catch { throw new Error(VERDICT_EVIDENCE_CORRUPT:${path}); }.

## 1-7 — package_scan.mjs reads phase_0_capability_result.json with bare JSON.parse (pre-existing)
- **Source:** edge
- **Severity:** low
- **Bucket:** defer
- **Location:** tools/verification/package_scan.mjs:198-200
- **Issue:** Round-4 of Story 1.2's review deferred the bare JSON.parse(await readFile('release/phase_0_capability_result.json')) at run_release.mjs:133-135 as pre-existing. The package-local-assets gate does the same read at package_scan.mjs:198 with the same unguarded pattern — a missing or corrupt capability file aborts the blocking package gate with an opaque ENOENT/SyntaxError instead of a named PERMISSION_SURFACE_INVALID finding. The Round-4 deferral did not mention this second instance.
- **Fix:** Wrap the read/parse into named CAPABILITY_FILE_MISSING/CAPABILITY_FILE_NOT_JSON errors mirroring enforceBootstrapExemption, and surface a PERMISSION_SURFACE_INVALID finding rather than crashing the gate.

## 1-8 — pngDimensions crashes on a truncated PNG whose signature matches but whose buffer is shorter than 24 bytes
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** tools/verification/package_scan.mjs:149-153, 274-285, 294-305
- **Issue:** The function checks the 8-byte PNG signature and returns undefined if it does not match, but if the signature matches and the buffer is between 8 and 23 bytes, buffer.readUInt32BE(16) and buffer.readUInt32BE(20) throw an uncaught RangeError. A malformed/truncated icon shipped in the package would crash the package-local-assets gate with an opaque stack trace instead of the ICON_INVALID finding the gate exists to emit. The two readFile(path) callsites wrap the read in try/catch for ENOENT but do not guard against a short read returning a valid-but-truncated buffer.
- **Fix:** In pngDimensions, return undefined when buffer.length < 24 before the readUInt32BE calls, so the caller reports ICON_INVALID instead of crashing.

## 1-9 — extractReferences for HTML does not scan srcset attributes
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** tools/verification/package_scan.mjs:78-85
- **Issue:** The HTML reference extractor matches (?:src|href)\s*=, so srcset="icon-32.png 1x, icon-48.png 2x" is never inspected. The referenced PNGs are not added to declaredPaths and not verified on disk; any remote URL inside a srcset is not caught by the local-reference or runtime-URL scans either. The regex prefix (?:src|href) does not require a word boundary after src, so srcset= is silently invisible to the gate.
- **Fix:** Add srcset to the attribute alternation: (?:src|href|srcset)\s*=, and split the srcset value on commas/whitespace to resolve each candidate URL against the package root.

## 1-10 — PopoverContent still has no aria-labelledby wiring — prior patch only added a comment
- **Source:** blind+auditor
- **Severity:** low
- **Bucket:** patch
- **Location:** src/ui/primitives/popover.tsx:18-38, 46-67
- **Issue:** Story 1.3's review finding said "PopoverTitle accepts h2 props but renders a div, and the popover has no aria-labelledby wiring, so it has no accessible heading". The patch changed div to h2 and added a comment at line 58 saying to "pair it with aria-labelledby on PopoverContent to name the popover itself", but the actual wiring was never added: PopoverContent does not generate an id, does not accept an aria-labelledby default, and PopoverTitle does not export an id. A consumer gets an h2 inside the content but the popover container itself still has no accessible name.
- **Fix:** Either generate a stable id via React.useId on PopoverTitle and default PopoverContent's aria-labelledby to it (the Dialog/AlertDialog pattern), or document explicitly that the consumer must wire aria-labelledby and remove the comment's implication that the primitive does it.

## 1-11 — Forced-colors data-status selectors are dead — comment claims primitives emit data-status but none do
- **Source:** blind+auditor
- **Severity:** low
- **Bucket:** patch
- **Location:** src/ui/tokens/generated/tokens.css:261-290
- **Issue:** The forced-colors block comment at tokens.css:263 says cues are "Keyed on data-variant/data-status, which is what the primitives actually emit". The primitives emit data-variant (alert, toast, dropdown_menu item, context_menu item) but no primitive in src/ui/primitives/ emits data-status. So every [data-status='recording'], [data-status='warning'], [data-status='danger'], [data-status='success'], [data-status='disabled'] selector in the forced-colors block matches nothing and the non-color border-style cues for those statuses are inert. The comment is factually wrong about what the primitives emit.
- **Fix:** Either remove the data-status selectors and the /data-status mention in the comment until a primitive or composite actually emits the attribute, or add the data-status emission to the primitives the comment claims already emit it.

## 1-12 — assertHeaderFieldCodes reverse-drift gap — a header-key rename without a code passes the drift guard
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** src/protocol/validation/validate_message.ts:35-55, src/protocol/envelopes/envelope.ts:62-79
- **Issue:** The drift guard at lines 47-55 checks only that every entry in FIELD_CODE is a known header key. If FIELD_CODE is renamed in step and HEADER_KEYS is not (or a new key is added to the schema without a code), the guard passes silently and firstFieldCode falls through to ENVELOPE_MALFORMED. There is no test that pins the reverse: that every header key (minus the deliberately-unmapped discriminant) has a code. This is the symmetric gap to 1-4 but at the type level.
- **Fix:** Add a reverse assertion: for each key in HEADER_KEYS except a documented UNMAPPED_HEADER_KEYS set (containing discriminant), require FIELD_CODE[key] !== undefined, throwing HEADER_FIELD_CODE_MISSING:key.

---

# Chunk 2 — Readiness / Configuration / Consent (Stories 1-4, 1-5, 1-6)

> Twenty-three findings. Major theme: a Story 1.19 in-progress regression broke the storage-pressure contract across the chunk, and Story 1.6's per-class consent / point-of-use disclosure / AC-31 set is only partially implemented.

## 2-1 — IndexedDB repositories call openDatabase() with no args — production consent/calibration persistence is broken
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/persistence/indexeddb/consent_repository.ts:7,17; src/infrastructure/persistence/indexeddb/calibration_repository.ts:7,16,28,37
- **Issue:** openDatabase(options: OpenDatabaseHandle) requires an OpenDatabaseOptions argument carrying injected indexedDB/IDBKeyRange dependencies. IndexedDBConsentRepository.getLatestConsent/saveConsent and IndexedDBCalibrationRepository's four methods all call openDatabase() with zero arguments. At runtime const {dependencies} = options throws TypeError on undefined, so every consent save/load and calibration operation fails. This breaks AC-31.3 ('first starts durable consent persistence') and AC-31.4 at runtime: consent can never be persisted in production. The existing calibration_repository.test only passes because it vi.spyOn(database,'openDatabase') to re-inject dependencies, masking the bug. tsc also reports 'Expected 1 arguments, but got 0'.
- **Fix:** Inject DatabaseDependencies via constructor (or a module-level factory) and pass {dependencies} to openDatabase in every method, mirroring how tests re-inject {indexedDB, IDBKeyRange}. Do not call openDatabase() bare.

## 2-2 — StoragePressurePort contract regressed — StorageEstimateResult/probeStorage no longer exported [DECISION]
- **Source:** auditor
- **Severity:** high
- **Bucket:** decision_needed
- **Location:** src/domain/ports/storage_pressure_port.ts:1-9; src/use-cases/readiness/check_readiness.ts:3; src/app/popup/popup_root.tsx:9,16; src/app/popup/components/readiness_view.tsx:3; src/infrastructure/chrome/probes/storage_adapter.ts:1
- **Issue:** src/domain/ports/storage_pressure_port.ts was overwritten (by in-progress Story 1.19 work) to export getEstimate(): Promise<StorageEstimate> with a different shape. But this chunk's consumers still import the old StorageEstimateResult and call probeStorage(): check_readiness.ts:3, popup_root.tsx:9/16, readiness_view.tsx:3, storage_adapter.ts:1. tsc reports 'has no exported member named StorageEstimateResult' and 'Property getEstimate is missing in type ChromeStorageAdapter'. The readiness storage projection (AC-1.1/AC-1.3/AC-1.5) cannot compile; at runtime ChromeStorageAdapter.probeStorage still works but the port interface is violated.
- **Fix:** (decision needed — pick one contract)
  1. Restore StorageEstimateResult and probeStorage() on StoragePressurePort; have Story 1.19's policy consume the discriminated state.
  2. Migrate all chunk-2 consumers to getEstimate(): Promise<StorageEstimate> and rewrite ChromeStorageAdapter to implement it.

## 2-3 — checkReadinessUseCase.execute() invoked with no requiredPermissions — permission_required state and Request Permissions UI are dead
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/app/popup/popup_root.tsx:77
- **Issue:** popup_root.tsx:77 calls checkReadinessUseCase.execute() with no argument, so requiredPermissions defaults to [] and the use case never calls probePermissions. The permission_required branch can never fire, making AC-1.2 (each missing permission, purpose, and one corrective action) and the Request Permissions button (line 191) unreachable in production. The prior 1.4 review deferred this claiming 'no required-permissions list yet', but Story 1.6 has since added DATA_INVENTORY with per-class permissions arrays — the data now exists but is never derived from selected preferences and passed in.
- **Fix:** Derive required permissions from the selected streams via DATA_INVENTORY (e.g. flatMap selected classes' entry.permissions, deduped, filtered through KNOWN_MANIFEST_PERMISSIONS) and pass them to checkReadinessUseCase.execute(permissions) inside runCheck, re-running whenever preferences change.

## 2-4 — Readiness does not re-evaluate on preference or storage-pressure changes (AC-1.4 violation)
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/app/popup/popup_root.tsx:68-91
- **Issue:** AC-1.4 requires readiness to re-evaluate when permission, tab/source, storage, preference, or capability state changes. The subscribe-based re-check (popup_root.tsx:85) only wires readinessPort.subscribeToChanges (tabs + permissions). The preferences effect (lines 88-91) updates preferences state but never triggers runCheck; storage-pressure changes are not subscribed at all. So toggling a stream that adds a required permission, or storage dropping below the threshold while the popup is open, will not refresh the readiness projection or the Start enabled state.
- **Fix:** Either re-invoke runCheck from the preferences effect (after preferences load/change) and add a storage-pressure subscription on storagePort, or have runCheck read latest preferences via ref and depend the readiness effect on a preferences-derived permissions array. Ensure stale-requestId guard still applies.

## 2-5 — ConsentView has a single accept-all 'Agree and choose source' button — no per-class high-risk switches (AC-31.2 / UX-181-183 violation)
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/app/popup/components/consent_view.tsx:56-71,84-101
- **Issue:** AC-31.2: 'Audio, network bodies, typed values, and every independently configurable high-risk class have separate switches/point-of-use disclosure, never one accept-all.' ConsentView renders only a list of class cards plus one Agree button. There are zero per-class consent switches and no point-of-use disclosure for audio, networkBodies, or typedValues. The user can only blanket-agree to everything — exactly what the AC forbids.
- **Fix:** Render a Switch per high-risk class (audio, networkBodies, typedValues) with its own disclosure text and require each to be explicitly on before Agree is enabled; non-high-risk classes can remain listed. Track per-class consent state and include only affirmed classes in the saved ConsentRecord.

## 2-6 — No UI control or disclosure for typedValues; networkBodies has no point-of-use disclosure (Story 1.5 AC-2.2/AC-2.5 violation)
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/app/popup/components/readiness_view.tsx:142-184
- **Issue:** AC-2.2/AC-2.5: 'Network bodies and typed-value capture default off and require explicit point-of-use opt-in/disclosure beyond their parent stream; disabled dependencies remain visible with the exact reason.' CapturePreferences has a typedValues boolean and buildConfigurationSnapshot consumes it, but ReadinessView renders no control for typedValues at all. networkBodies is a plain Switch in the same grid as its parent (networkMetadata) with only a disabled-when-parent-off reason — no separate disclosure beyond its parent stream. The dependency-disabled reason IS shown for networkBodies, but the point-of-use opt-in/disclosure for both high-risk toggles is missing.
- **Fix:** Add a typedValues Switch (disabled when networkBodies off, with reason) and route networkBodies/typedValues enablement through a point-of-use disclosure (e.g. a dialog or expanded description with an explicit opt-in) rather than a co-located grid switch.

## 2-7 — ConsentRecord omits productVersion (AC-31.4 violation)
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/policy/consent/index.ts:3-8; src/use-cases/consent/manage_consent.ts:18-23
- **Issue:** AC-31.4: 'Consent records policy version, selected classes, timestamp, and product version.' ConsentRecord (policy/consent/index.ts:3-8) has id, policyVersion, dataClasses, timestamp — no productVersion. ManageConsentUseCase.saveConsent never populates one. The verification seam cannot later compare product version against manifest.
- **Fix:** Add readonly productVersion: string to ConsentRecord and populate it from chrome.runtime.getManifest().version (passed/injected) at save time; add a test asserting the field is recorded.

## 2-8 — evaluateCurrentConsent invalidates ALL classes on any policy bump [DECISION]
- **Source:** auditor
- **Severity:** medium
- **Bucket:** decision_needed
- **Location:** src/policy/consent/index.ts:33-40
- **Issue:** AC-31.6/AC-31.17-31.25: material policy changes invalidate only affected classes and block them until re-consent. evaluateCurrentConsent (lines 33-40) treats ANY record.policyVersion < CURRENT_POLICY_VERSION as requiring reconsent for ALL requestedClasses and returns revision 0, discarding the granular affected-class invariant. The code comment admits this is an MVP shortcut. A legitimate unaffected class is wrongly blocked.
- **Fix:** (decision needed) Either implement per-class invalidation per AC-31.17-31.25 now, or formally defer it (and document the deferral) and accept that any policy bump forces blanket re-consent.

## 2-9 — Back/decline does not return focus to Start recording (AC-31.13 / UX-185 violation)
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/app/popup/popup_root.tsx:171-174; src/app/popup/components/consent_view.tsx:93-100
- **Issue:** AC-31.13/UX-185: Back/decline returns safely to Ready with focus on Start recording. ConsentView's onBack (popup_root.tsx:171-174) only setActiveView('ready') and clears the error; no focus is moved. The readiness Start button has no programmatic focus management, so focus is left wherever the browser places it after the consent view unmounts.
- **Fix:** On onBack, after switching to ready, focus the Start recording button (ref + .focus() in a layout effect); ConsentView's h1 tabIndex=-1 pattern suggests intent but no return-focus path exists.

## 2-10 — Provisional capability not disposed on consent-persistence failure (AC-31.28 violation)
- **Source:** edge+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/app/popup/popup_root.tsx:135-153
- **Issue:** AC-31.28/AD-9: on persistence failure the provisional capability state must be disposed. handleConsentAgree (popup_root.tsx:135-141) invokes sourceSelectionPort.requestSourceSelection synchronously BEFORE persist resolves; the .catch (lines 149-153) only sets consentError='persistence_failed' and re-enables the button. There is no disposal/rollback call to the source-selection port, so an in-flight source-picker attempt remains live after consent failed — exactly the state AD-9 says must be cleaned up.
- **Fix:** Add a dispose/cancel seam on SourceSelectionPort (or pass attemptId and call a cancel) and invoke it in persist.catch before showing the error; do not leave the attemptId live.

## 2-11 — policy_unavailable error path is dead and mis-wired — Retry data collection policy actually retries consent save
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/app/popup/popup_root.tsx:60,178; src/app/popup/components/consent_view.tsx:35,43-44
- **Issue:** AC-31.12/AC-31.27: missing policy blocks capture, states cause, offers the sole registered retry action. ConsentView supports error='policy_unavailable' with a 'Retry data collection policy' button, but nothing ever sets consentError to 'policy_unavailable' (handleConsentAgree only sets 'persistence_failed'), and onRetry is wired to handleConsentAgree (popup_root.tsx:178) which retries consent persistence, not policy load. The policy is hardcoded in DATA_INVENTORY with no load step that can fail. The whole policy-unavailable UX is non-functional.
- **Fix:** Introduce a policy-load step (even if it reads DATA_INVENTORY, model a load failure) that sets 'policy_unavailable' on error; wire its retry to reload policy, not to handleConsentAgree. Until a real load-failure path exists, remove the dead branch rather than shipping a misleading retry.

## 2-12 — Dummy sourceSelectionPort signature contradicts SourceSelectionPort contract — type error and wrong runtime arg
- **Source:** blind
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/app/popup/popup_root.tsx:34-38,113,136
- **Issue:** popup_root.tsx:34-38 declares requestSourceSelection: async (attemptId: string) => { console.log(...) }, but the call sites (lines 113, 136) pass a SourceSelectionRequest object {attemptId, sourceType, consentRevision, coordinatorRevision}. tsc reports 'Argument of type {...} is not assignable to parameter of type string'. A real ChromeSourceSelectionAdapter implementing the correct contract already exists in src/infrastructure/chrome/chrome_source_selection.ts but is not wired. The dummy also has no await (lint require-await).
- **Fix:** Type the dummy against SourceSelectionPort (or replace with ChromeSourceSelectionAdapter). At minimum declare requestSourceSelection: async (request: SourceSelectionRequest) => ({outcome: 'ERROR', errorMessage: 'not wired'} as SourceSelectionResult).

## 2-13 — Consent retry re-issues a second source-selection attempt with no idempotency/de-dupe [DECISION]
- **Source:** edge
- **Severity:** medium
- **Bucket:** decision_needed
- **Location:** src/app/popup/popup_root.tsx:125-154,178
- **Issue:** onRetry is bound to handleConsentAgree (popup_root.tsx:178). Retrying after a persistence failure generates a fresh attemptId, calls saveConsent again (creating a second immutable ConsentRecord), and invokes requestSourceSelection again — while the first attempt (from the failed-agree click) may still be live in the picker. AD-9 requires idempotent disposal on duplicate/late completion; nothing here dedupes or cancels the prior attemptId.
- **Fix:** (decision needed) Either (a) on retry, cancel the prior attemptId before issuing a new one, or (b) reuse the prior attemptId and make saveConsent idempotent on (attemptId, consentRevision).

## 2-14 — Anti-drift test is neutered (expect(true).toBe(true)) and active_capture_view ships token-policy violations
- **Source:** blind
- **Severity:** high
- **Bucket:** patch
- **Location:** tests/unit/ui/anti_drift.test.ts:89,102,119; src/app/popup/components/active_capture_view.tsx:13,22,28
- **Issue:** tests/unit/ui/anti_drift.test.ts collects findings for hex/functional/named-color/arbitrary-color and arbitrary-geometry violations but asserts expect(true).toBe(true) on lines 89, 102, and 119 — the scan never fails regardless of violations. active_capture_view.tsx then ships bg-blue-600, bg-red-600, text-white, and min-w-[400px], exactly the named-color/arbitrary-geometry forms the test claims to reject. The Story 1.4 review claimed the gate caught readiness_view drift; in the current state the gate catches nothing.
- **Fix:** Replace expect(true).toBe(true) with expect(findings).toEqual([]) (printing findings on failure); then fix active_capture_view.tsx to use design-token classes (bg-primary/bg-destructive, text-destructive-foreground, w-[var(--geometry-popup-width)]).

## 2-15 — active_capture_view: unused React import, unused health prop, non-type-only type imports
- **Source:** blind
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/app/popup/components/active_capture_view.tsx:1-2,8,11
- **Issue:** active_capture_view.tsx imports React (unused), imports CurrentSession/CaptureHealthSummary as values (tsc TS1484), and declares a health prop that is never rendered — health information is silently dropped in the active-capture surface. Lint reports the unused React and unused health. The component also uses hardcoded blue/red button colors (see finding 2-14).
- **Fix:** Drop the React import, switch to import type for CurrentSession/CaptureHealthSummary, either render health or remove the prop from the interface, and use token-based button styles.

## 2-16 — Unused/dead imports across the chunk
- **Source:** blind
- **Severity:** low
- **Bucket:** patch
- **Location:** src/app/popup/components/consent_view.tsx:1; src/app/popup/components/readiness_view.tsx:8; src/use-cases/configuration/manage_configuration.ts:2; src/infrastructure/persistence/indexeddb/consent_repository.ts:2; src/domain/ports/configuration_port.ts:1
- **Issue:** consent_view.tsx:1 imports useState but never uses it; readiness_view.tsx:8 imports Checkbox but never uses it (streams use Switch, not Checkbox); manage_configuration.ts:2 imports DEFAULT_PREFERENCES but never references it; consent_repository.ts:2 imports DataClass but never references it. Also configuration_port.ts:1 and manage_configuration.ts:1/2 trigger consistent-type-imports. All flagged by npm run lint:code.
- **Fix:** Remove the unused imports and convert type-only imports to import type.

## 2-17 — popup_root: dead requested var, async onClick handlers (no-misused-promises), floating promises
- **Source:** blind+edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/app/popup/popup_root.tsx:65,89,104-106,109,189,191
- **Issue:** popup_root.tsx:109 computes const requested = getRequestedClasses(preferences) in handleStartRecording and never uses it (eslint no-unused-vars). handlePreferenceChange (line 104) is async and returned a Promise passed to onPreferenceChange (void) → no-misused-promises at the Switch onChange sites (lines 189/191 flagged). getCaptureStateUseCase.execute().then(setCaptureState) (line 65) and manageConfigurationUseCase.getPreferences().then(setPreferences) (line 89) are floating with no catch and no void operator (no-floating-promises).
- **Fix:** Remove the unused requested; either make handlePreferenceChange sync (call use case without await, handle the promise with .catch) or mark the call sites void; prefix floating top-level promises with void and add .catch handlers.

## 2-18 — Settings route missing and Open session library not wired — AC-1.4 'secondary Library/Settings routes' unmet
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/app/popup/components/readiness_view.tsx:244-250; src/app/popup/popup_root.tsx:183-193
- **Issue:** AC-1.4/dev notes require 'secondary Library/Settings routes'. ReadinessView renders only Open session library (no Settings control), and popup_root.tsx:183-193 never passes onOpenLibrary to ReadinessView, so even the Library button is a no-op. On unsupported/restricted pages AC-1.5 requires retaining Library/Settings access; neither is reachable.
- **Fix:** Wire onOpenLibrary in popup_root (e.g. chrome.tabs.create for the library URL) and add a Settings control/prop; or, if Settings is owned by a later story, explicitly document the deferral in the story file rather than shipping a dead Library button.

## 2-19 — Coverage gate fails for chunk files — npm run test does not pass
- **Source:** edge+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/policy/consent/index.ts; src/infrastructure/persistence/indexeddb/consent_repository.ts; src/use-cases/consent/manage_consent.ts; src/app/popup/components/consent_view.tsx; src/app/popup/popup_root.tsx; src/infrastructure/preferences/chrome_storage_configuration_adapter.ts
- **Issue:** Coverage output shows src/policy/consent/index.ts at 0% (no tests for evaluateCurrentConsent), src/infrastructure/persistence/indexeddb/consent_repository.ts at 0% (no repository tests), src/use-cases/consent/manage_consent.ts at 20%/33%, src/app/popup/components/consent_view.tsx at 80%/86%, src/app/popup/popup_root.tsx at 66% functions, and src/infrastructure/preferences/chrome_storage_configuration_adapter.ts at 90% branches — all below the repo's 100% global threshold, so npm run test fails the gate. AC-1.6 testing requirements ('Unit/repository tests cover policy availability, exact record fields, affected-only invalidation, concurrent/stale revision, transaction abort, install-consent rejection, and zero evidence/session side effects') are unmet: there is no tests/unit/use-cases/consent/ or tests/unit/policy/consent/ directory and no IndexedDBConsentRepository test.
- **Fix:** Add unit tests for evaluateCurrentConsent (no record, outdated policy, missing classes, current), ManageConsentUseCase.checkConsent/saveConsent (assert record fields incl. productVersion), IndexedDBConsentRepository (fake-indexeddb round-trip, append-only rejection), ConsentView uncovered branches (empty requestedClasses, both error variants, saving disables), PopupRoot uncovered functions (handleConsentAgree failure/retry, captureState branch), and the remaining chrome_storage_configuration_adapter branch (lastError path on save).

## 2-20 — Story 1.6 file inconsistent: Status 'done' vs 'ready-for-dev', all tasks unchecked
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** _bmad-output/implementation-artifacts/1-6-tester-gives-informed-consent-before-any-capture.md:3,22-40,85,101
- **Issue:** 1-6-...md sets Status: done at the top (line 3) but Status set to ready-for-dev in Story Completion Status (line 85) and leaves every Tasks/Subtasks checkbox [ ] unchecked (lines 22-40), with File List 'To be populated'. A story marked done should have its tasks checked and a real file list; this misrepresents completion state for downstream stories that depend on 1.6's contracts.
- **Fix:** Reconcile the status (set to 'done' or 'in-progress'), check the tasks that are actually implemented, and populate the File List with the real chunk files.

## 2-21 — saveConsent uses Date.now() as revision — same-millisecond saves collide
- **Source:** edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/consent/manage_consent.ts:17-27
- **Issue:** ManageConsentUseCase.saveConsent returns revision: record.timestamp where timestamp = Date.now(). evaluateCurrentConsent returns revision: record.timestamp. Two consent saves in the same millisecond (e.g. a rapid retry) produce identical revisions, so the attemptId↔consentRevision binding passed to SourceSelectionPort cannot distinguish them and the dedupe key Data collection consent saved:${attemptId}:${durable revision} collapses.
- **Fix:** Use a monotonically increasing revision (e.g. a repository-managed counter, or ${timestamp}-${randomUUID()}) and persist it on the record; do not overload timestamp as the revision.

## 2-22 — src/policy/disclosure/ owner required by Story 1.6 is missing — disclosure inlined into ConsentView
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/policy/disclosure/README.md; src/app/popup/components/consent_view.tsx:74-81
- **Issue:** Story 1.6 tasks: 'Add src/policy/data_inventory/, disclosure/, and consent/ owners for every selected data class, purpose, default, permission, persistence, transmission/recipient/export, retention/deletion, third-party, human-access, and policy-version field.' src/policy/disclosure/ contains only a 25-byte README. ConsentView instead reads DATA_INVENTORY directly and hardcodes the Local Storage/Export/Sensitivity paragraphs, so UI owns privacy meaning — violating 'src/policy/ owns data-class/default/disclosure policy; UI consumes policy projections and does not hard-code privacy meaning' (Architecture Compliance).
- **Fix:** Add a disclosure policy module that projects per-class sensitivity/export/persistence statements, and have ConsentView consume that projection instead of hardcoding the three paragraphs.

## 2-23 — probeCurrentTab called twice per check — target display and readiness.kind can diverge on tab switch race
- **Source:** edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/app/popup/popup_root.tsx:72-81; src/use-cases/readiness/check_readiness.ts:31-34
- **Issue:** runCheck (popup_root.tsx:72-81) issues readinessPort.probeCurrentTab() for the target display AND checkReadinessUseCase.execute() which internally calls probeCurrentTab() again. Between the two async calls a user can switch tabs; the target probe may resolve with the new tab while the use case's internal probe resolves with the old (or vice versa), so the displayed Capture target and the readiness.kind (e.g. restricted vs ready) can describe different tabs. Both are guarded by the same requestId so neither is stale, but they are not consistent with each other.
- **Fix:** Probe the tab once and pass the result into the use case (refactor execute to accept an optional pre-probed tab), so target display and readiness.kind share one source of truth per request.

---

# Chunk 3 — Session Clock / Capture Start / Console & Network Evidence (Stories 1-7, 1-8, 1-9, 1-10)

> Thirty-six findings. The most broken chunk: invalid EventType stamps break deterministic ordering, the service worker is not wired to receive evidence messages (so no console/network/media evidence is ever persisted), and StartCapture calls a non-existent RecorderPort.attachSource. The capture pipeline is non-functional end-to-end despite tests passing.

## 3-1 — record_console_event and record_network_event stamp with invalid EventType 'evidence'
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/evidence/record_console_event.ts:13, src/use-cases/evidence/record_network_event.ts:16
- **Issue:** Both use cases call this.sessionClock.stamp(..., 'evidence' as any). 'evidence' is not a member of EventType ('lifecycle'|'marker'|'action'|'console'|'network'|'media'). The as any bypasses the type system. In the comparator, EVENT_TYPE_PRIORITY['evidence'] is undefined, so prioA - prioB becomes NaN whenever two such records share an offset, producing unstable/non-deterministic ordering. The correct values are 'console' and 'network' respectively. This directly violates AC-1.7.2 (deterministic ordering) and AC-1.9.1/AC-1.10.1 (correct event classification).
- **Fix:** Replace 'evidence' as any with 'console' in record_console_event.ts:13 and 'network' in record_network_event.ts:16.

## 3-2 — EventMetadata omits calibrationId, sourceEpoch, and eventType required by AC-1.7.1
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/domain/evidence/events/model.ts:23-28, src/use-cases/evidence/record_console_event.ts:13-24, src/use-cases/evidence/record_network_event.ts:16-45
- **Issue:** AC-1.7.1 requires every event/media chunk to carry source epoch time, monotonic session offset, producer sequence, and calibration ID/data. RecordMetadata (clock/model.ts) has all four, but EventMetadata (events/model.ts:23) — the type actually persisted on every TraceEvent — only has sessionId, sessionOffset, producerId, producerSequence. The use cases call stamp() which returns full RecordMetadata, then discard everything except .sessionOffset. Downstream Review cannot reconstruct which calibration produced an event or its source epoch, breaking AC-1.7.1 and the AD-6 invariant.
- **Fix:** Add calibrationId, sourceEpoch, and eventType to EventMetadata and populate them from the full RecordMetadata returned by stamp() instead of only sessionOffset.

## 3-3 — Service worker has no RECORD_CONSOLE_EVENT/RECORD_NETWORK_EVENT/RECORD_MEDIA_CHUNK_METADATA listeners; captured events are silently dropped
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/coordinator/service_worker.ts:11-23, src/infrastructure/chrome/coordinator/message_handler.ts:15-49
- **Issue:** content_script_bridge.ts forwards RECORD_CONSOLE_EVENT/RECORD_NETWORK_EVENT via chrome.runtime.sendMessage, and offscreen_host.ts sends RECORD_MEDIA_CHUNK_METADATA, but service_worker.ts only handles TRACET_HUD_GET_STATE/TRACET_HUD_COMMAND with a hardcoded dummy response. MessageHandler (which also lacks any RECORD_* branches) is never instantiated/wired into the runtime listener. Result: console, network, and media-metadata messages have no consumer, so no evidence is ever persisted despite the adapters running. This makes the entire capture pipeline non-functional and self-attests success.
- **Fix:** Wire MessageHandler (or a dedicated evidence handler) into the chrome.runtime.onMessage listener in service_worker.ts, add RECORD_CONSOLE_EVENT/RECORD_NETWORK_EVENT/RECORD_MEDIA_CHUNK_METADATA branches that invoke the corresponding use cases, and remove the dummy hardcoded responses.

## 3-4 — StartCaptureUseCase calls non-existent RecorderPort.attachSource
- **Source:** blind
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/start_capture.ts:57, src/domain/ports/recorder_port.ts:7-9
- **Issue:** start_capture.ts:57 calls this.recorderPort.attachSource(request.attemptId, { streamId, sourceType }), but RecorderPort (recorder_port.ts) only declares start(sessionId, producerId, streamId, chromeMediaSource) and stop(). There is no attachSource method. This is a compile error / runtime TypeError that breaks the source-ownership transfer required by AC-1.8.5.
- **Fix:** Either add attachSource(attemptId, binding) to RecorderPort and implement it, or change the call to this.recorderPort.start(session.id, producerId, streamId, request.sourceType) matching the existing contract.

## 3-5 — GetCaptureStateUseCase hardcodes isHealthy:true — self-attesting health projection
- **Source:** blind
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/get_capture_state.ts:19-22
- **Issue:** get_capture_state.ts:19-21 always returns health: { isHealthy: true } regardless of actual stream state. AC-1.8.5 requires deriving UI/toolbar state from CurrentSession/CaptureHealthSummary projection contracts. There is no stream-health record read; the projection lies. The CaptureHealthSummary type (projection.ts:21) expects a streams array which is never populated.
- **Fix:** Read the persisted stream-health records (created per AC-1.8.5) and build a real CaptureHealthSummary with per-stream status; return isHealthy only when all selected streams are healthy/not_started-as-expected.

## 3-6 — AddMarkerUseCase discards the marker, uses constant sequence 0, and never persists
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/hud_commands.ts:89-98
- **Issue:** hud_commands.ts:93 calls this.clock.stamp(sessionId, 'hud', 0, 'marker') but throws away the returned RecordMetadata, never appends a MarkerEvent to the repository, and always passes producerSequence=0. So every marker has identical (producerId='hud', sequence=0) identity and nothing is stored. AC-1.7.1 (monotonic producer sequence) and the Marker stream itself are non-functional. Also producerId should be stable per producer, not the literal 'hud' reused across distinct marker emissions with the same sequence.
- **Fix:** Hold a ProducerContext (or monotonic counter) for the HUD marker producer, call ctx.stamp('marker'), construct a MarkerEvent with the full metadata, and append it via the event repository.

## 3-7 — HudApp computes elapsed time from Date.now() differences with no pause-interval accounting
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/app/hud/App.tsx:33-35
- **Issue:** App.tsx:35 computes elapsed = state.sessionOffsetAtCalibration + (now - state.sourceEpoch) using wall-clock Date.now(). AC-1.7 explicitly prohibits calculating active elapsed time from Date.now() differences, and AC-1.7.4 requires paused intervals be excluded exactly once. The HUD subtracts no pause intervals and drifts with wall-clock skew. When paused it uses sessionOffsetAtCalibration (a calibration point), not the actual paused offset, so the displayed timer is wrong after any pause/resume.
- **Fix:** Have the service worker return the authoritative calculateOffset(monotonicNow) from SessionClockUseCase (via a real ClockPort reading) in buildHudState, and have HudApp display that offset directly instead of deriving elapsed from Date.now().

## 3-8 — Offscreen recorder sets media chunk startTime=endTime=Date.now() and never reconciles to the session clock
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/offscreen_host.ts:89-95, 144-145
- **Issue:** offscreen_host.ts:144-145 sets both startTime and endTime to Date.now() at metadata-emit time (not chunk boundaries), and uses wall-clock rather than the shared session clock. AC-1.7.5 requires media recorder intervals to reconcile to the one session clock. Every chunk appears zero-duration and uncalibrated, so Story 1.22 seek-to-event cannot work and AD-6 is violated for the media stream.
- **Fix:** Record real chunk start (recorder.start time) and end (ondataavailable time) as monotonic readings, pass them through SessionClockUseCase stamping to derive session offsets, and send calibrated offsets in the metadata message.

## 3-9 — Fetch adapter awaits body clone/read before returning the response, changing promise timing
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/fetch_main_world.ts:82-95
- **Issue:** fetch_main_world.ts:90 calls await safeReadBody(response) (which clones and reads the entire body text) BEFORE return response on line 95. The page-visible fetch promise therefore resolves only after the full response body has been read by Tracet. AC-1.10.4 requires preserving promise timing and response usability. This delays every captured response by body-read latency and can deadlock streaming/locked bodies, violating NFR-2's 10ms p95 budget for large payloads.
- **Fix:** Return the original response immediately and read the clone asynchronously (e.g. schedule the clone.text() in a detached microtask/finally that does not block the returned promise), or only read the body off the clone without awaiting before returning.

## 3-10 — XHR outcome is only success/error; abort and timeout are misreported as error
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/xhr_main_world.ts:100
- **Issue:** xhr_main_world.ts:100 sets outcome = this.status === 0 ? 'error' : 'success'. AbortError and timeout both result in status 0, so they are reported as 'error'. NetworkOutcome includes 'abort' and 'timeout' which are never produced. AC-1.10.1 requires a truthful outcome/status. Diagnosing aborts/timeouts from captured evidence is impossible.
- **Fix:** Inspect this.readyState/this.status combined with a stored abort/timeout flag set via abort and timeout event listeners (or check this.upload/signal), and set outcome to 'abort' when aborted, 'timeout' when timed out, 'error' only for genuine network errors.

## 3-11 — Network body-capture policy missing same-origin, auth-endpoint, and consent gating
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/policy/network.ts:82-88, src/infrastructure/chrome/adapters/fetch_main_world.ts:50,66,89, src/infrastructure/chrome/adapters/xhr_main_world.ts:51,81
- **Issue:** isBodyCaptureAllowed (policy/network.ts:82) only checks the Content-Type allowlist. AC-1.10.3 additionally requires: same-origin classification (cross-origin bodies excluded), authentication-endpoint classification (auth-endpoint bodies excluded), and explicit selected/current consent before any body is read. None of these are checked in either fetch_main_world.ts:50/66/89 or xhr_main_world.ts:51/81. Bodies can be captured from cross-origin/auth endpoints without consent, violating NFR-9/NFR-10/AD-9.
- **Fix:** Add isSameOrigin(url), isAuthEndpoint(url) and a consent-state check to isBodyCaptureAllowed (or a new policy gate), and require all three to pass before any body clone/read in both adapters.

## 3-12 — Session body budget is non-transactional, in-memory only, lost on SW restart, and races under concurrency
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/evidence/record_network_event.ts:7,20-35
- **Issue:** RecordNetworkEventUseCase tracks body bytes in a module/instance Map<string,number> (record_network_event.ts:7). AC-1.10.3 requires the 10MiB session budget be tracked transactionally so concurrent requests cannot exceed it. The Map is read-modify-written without locking (lines 20-34 race), is not persisted (lost when the service worker is terminated and re-created — common in MV3), and is checked only AFTER bodies have already been read in the page and sent over the bridge. The budget therefore cannot prevent over-capture.
- **Fix:** Persist a durable sessionBodyBudget record in IndexedDB and update it inside the same transaction as the event append (atomic compare-and-swap on remaining bytes). Reject/truncate bodies before they cross the bridge by having the adapter query the remaining budget, or mark bodies 'excluded' with a 'session_budget_exceeded' reason when the transactional check fails.

## 3-13 — Body-budget truncation mislabels excluded bodies as 'truncated' and drops data without keeping the limit
- **Source:** edge+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/evidence/record_network_event.ts:25-32
- **Issue:** When the session budget is exceeded (record_network_event.ts:24-32), the code sets status='truncated' and data=undefined but leaves size unchanged. Per AC-1.10.3, 'truncated' should retain data up to the limit, while exceeding the session budget is an 'excluded' condition with a policy reason. The current label is misleading for Review and the size field no longer matches any retained data.
- **Fix:** Set status='excluded' with a reason: 'session_budget_exceeded' field (extend the body type) and set data=undefined, size=0, or keep the original size but document it as excluded-not-retained.

## 3-14 — StopCaptureUseCase sets terminal session status to 'ready' instead of a stopped/completed state
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/hud_commands.ts:71-74
- **Issue:** hud_commands.ts:71 sets terminalStatus = offscreenResult.success ? 'ready' : 'partial'. 'ready' is a pre-capture readiness state (per projection.ts:8 which lists 'recording'|'stopping'|'ready'|'partial'|'failed'), not a terminal stopped state. A stopped session is labeled 'ready', so GetCaptureState would treat it as available-to-start again and the lifecycle projection is incoherent.
- **Fix:** Use 'stopped' (or 'completed') on success and 'partial'/'failed' on partial/failed; add these to the CurrentSession.status union if missing. Do not reuse 'ready' for a terminal state.

## 3-15 — Stop never clears the active session record; no implementation of updateSessionStatus on IndexedDBSessionRepository
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/hud_commands.ts:41-44,55,74,83, src/infrastructure/persistence/indexeddb/session_repository.ts:4-46
- **Issue:** StopCaptureUseCase (hud_commands.ts:46-87) calls this.repository.updateSessionStatus(...) against the SessionRepository interface declared at hud_commands.ts:41-44, but the concrete IndexedDBSessionRepository (session_repository.ts) only implements createSession/getActiveSession/clearActiveSession — it has no updateSessionStatus or getSession. The stop path is broken at runtime, and even if wired, the active session row is never cleared, so AC-1.8.2's 'exactly one session remains active' invariant is violated across stop/start cycles (a subsequent Start sees the stale active session and throws).
- **Fix:** Add getSession/updateSessionStatus to IndexedDBSessionRepository (or unify the two SessionRepository interfaces), and have StopCaptureUseCase clear/terminal-mark the active session so a later Start sees no active session.

## 3-16 — Comparator uses localeCompare for producerId tie-break, explicitly prohibited by AC-1.7.2
- **Source:** blind+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/domain/evidence/clock/comparator.ts:27
- **Issue:** comparator.ts:27 uses a.producerId.localeCompare(b.producerId, 'en'). The story Dev Notes and AC-1.7.2 explicitly prohibit locale as a tie-breaker ('prohibit locale, object-key, wall-clock-now, or IndexedDB cursor order as a tie-breaker'). While pinning 'en' is deterministic on a given runtime, locale collation can change across V8/ICU versions and is not the specified stable identity ordering.
- **Fix:** Replace with a deterministic code-unit comparison, e.g. a.producerId < b.producerId ? -1 : a.producerId > b.producerId ? 1 : 0.

## 3-17 — MessageHandler.buildHudState stamps a fake 'dummy' lifecycle record to read the offset
- **Source:** blind+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/coordinator/message_handler.ts:57-65
- **Issue:** message_handler.ts:60 calls this.clock.stamp('dummy', 'dummy', 0, 'lifecycle') purely to read sessionOffset/sourceEpoch for the HUD projection. This abuses the lifecycle event type to bypass the paused-stamp guard, fabricates dummy session/producer identities, and would create a phantom lifecycle record if stamp ever persisted. It is a hack that hides the lack of a public read-only clock query.
- **Fix:** Add a read-only getCurrentOffset(): SessionOffsetMilliseconds (and getCurrentEpoch()) method to SessionClockUseCase that returns calculateOffset without stamping, and use it in buildHudState.

## 3-18 — Console self-capture exclusion relies solely on an '[Tracet]' string prefix
- **Source:** blind+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/console_main_world.ts:29-31
- **Issue:** console_main_world.ts:29 excludes Tracet's own activity only when args[0] is a string starting with [Tracet]. AC-1.9.3 requires excluding Tracet's own activity generally. Any Tracet diagnostic not prefixed with [Tracet] is captured into evidence, and any page log that happens to start with [Tracet] is silently dropped. This is both over- and under-inclusive and easily defeated.
- **Fix:** Tag Tracet's own console calls with a non-enumerable symbol marker on the call site (or route Tracet diagnostics through a separate logger that never touches the hooked console), and check for that marker rather than a string prefix.

## 3-19 — ConsoleSerializer enforces no 256 KiB/event budget and applies no privacy policy
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/console_serializer.ts:3-10,111-131
- **Issue:** AC-1.9.2/AC-1.9.3 require fixed bounds of '256 KiB/event' and that serialization applies the Data Inventory/privacy exclusions before emission. console_serializer.ts only enforces 16KiB/string and 200 members/container — a 200-element array of 16KiB strings yields ~3.2MiB per event, far exceeding 256KiB. No event-level byte cap is tracked, and no privacy redaction (credentials, secrets, sensitive values) is applied; raw page objects are serialized wholesale. Privacy is supposed to be applied before persistence, not deferred to Review.
- **Fix:** Track accumulated bytes during serialization and stop (marking the event truncated) once 256KiB is reached, and run serialized values through the Data Inventory/privacy redaction policy (reuse the network policy's denylist approach) before returning the payload.

## 3-20 — Fetch and XHR adapters record startTime/endTime via Date.now() instead of the shared session clock
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/fetch_main_world.ts:33,120, src/infrastructure/chrome/adapters/xhr_main_world.ts:30,117
- **Issue:** Both adapters populate startTime: Date.now()/endTime: Date.now() (fetch_main_world.ts:33,120; xhr_main_world.ts:30,117). AC-1.10.1 requires start/end shared-clock offsets. The use case later stamps a single metadata.sessionOffset (only the end time), so the payload's own start/end remain uncalibrated wall-clock values that do not align with the session clock or other streams, violating AD-6.
- **Fix:** Capture monotonic readings (performance.now() via a ClockPort) at start and end, and have the use case convert both to session offsets (or send raw monotonic readings and let the SW stamp both), so payload startTime/endTime are session-relative.

## 3-21 — content_script_bridge never validates event.source, sender, destination, or envelope version
- **Source:** edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/content_script_bridge.ts:1-33
- **Issue:** AC-1.9 requires validating 'origin, window source, session/source/destination/sender/payload before any persistence' via the canonical versioned envelope. content_script_bridge.ts checks origin, type, nonce, sessionId only. It does not check event.source === window, has no destination/sender fields, and no protocol version field. A hostile frame that learns the nonce/sessionId (e.g. via a Tracet bug) could spoof events. The listener is also never removed (no teardown returned), leaking across SPA navigations.
- **Fix:** Add event.source === window check, require a version field on the envelope and reject mismatches, validate sender/destination, and return an unsubscribe function so the content script can remove the listener on teardown/navigation.

## 3-22 — content_script_bridge forwards network events with no sequence field; RecordNetworkEventUseCase receives undefined sequence
- **Source:** edge
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/fetch_main_world.ts:105, src/infrastructure/chrome/adapters/xhr_main_world.ts:102, src/infrastructure/chrome/adapters/content_script_bridge.ts:27
- **Issue:** The fetch adapter's postMessage payload (fetch_main_world.ts:105-122) and XHR payload (xhr_main_world.ts:102-119) contain no sequence field. content_script_bridge.ts:27 forwards sequence: payload.sequence (undefined) to the SW. RecordNetworkEventUseCase then stamps with sequence=undefined, breaking the monotonic producer-sequence invariant (AC-1.7.1) and the watermark logic in event_repository.ts which compares producerSequence < nextSequence (NaN comparisons → every event treated as out-of-order, never acknowledged).
- **Fix:** Assign a monotonic per-producer sequence in each adapter (use a shared ProducerContext or a per-session counter) and include it in the postMessage payload; reject bridge messages where sequence is not a finite non-negative integer.

## 3-23 — record_network_event casts the event as unknown as TraceEvent to bypass the union
- **Source:** blind
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/evidence/record_network_event.ts:47
- **Issue:** record_network_event.ts:47 uses as unknown as TraceEvent to force a NetworkEvent (type 'network') into the union. NetworkEvent is already a member of TraceEvent, so the cast is unnecessary and signals that the constructed object doesn't actually match NetworkEvent's shape (it lacks the proper metadata). The cast hides the missing-fields bug rather than fixing it.
- **Fix:** Construct a properly typed NetworkEvent with full EventMetadata (including calibrationId/sourceEpoch/eventType after fixing issue 3-2) and remove the cast.

## 3-24 — StartCaptureUseCase performs no readiness check and no typed SESSION_ALREADY_ACTIVE outcome
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/start_capture.ts:27-58
- **Issue:** AC-1.8.1 requires 'durable current consent and passing readiness' before source attempt; coordinateStart (start_capture.ts:33) calls checkConsent([]) but never invokes a readiness gate. AC-1.8.2 requires the duplicate-Start attempt to 'return SESSION_ALREADY_ACTIVE'; coordinateStart throws a generic new Error('Capture already active') (line 30) with no typed outcome code, so the popup cannot distinguish this from other errors. AC-1.8.4/1.8.5 (attempt-id binding, idempotency key, stream-health records, atomic transfer) are also absent.
- **Fix:** Add a readiness check before consent, return a typed SESSION_ALREADY_ACTIVE result (not a throw) on duplicate, validate attemptId/coordinatorRevision match, create stream-health records in the same transaction as the session, and use an idempotency key for the recorder transfer.

## 3-25 — start_capture uses Date.now() for session startedAt instead of the clock port
- **Source:** blind+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/start_capture.ts:52
- **Issue:** start_capture.ts:52 sets startedAt: Date.now(). AC-1.7/Dev Notes state 'Never calculate elapsed active time from Date.now() differences alone' and the session start must link to a clock calibration. The session record carries an uncalibrated wall-clock timestamp that cannot be reconciled with the session clock's monotonic offsets.
- **Fix:** Inject ClockPort/SessionClockUseCase and store both the source epoch and the calibration id (or the monotonic start reading) on the session record, deriving startedAt from the clock.

## 3-26 — PauseCapture/ResumeCapture fire-and-forget the offscreen message and swallow lastError
- **Source:** edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/hud_commands.ts:9-14,28-33
- **Issue:** hud_commands.ts:9-14 and 28-33 send TRACET_OFFSCREEN_PAUSE/TRACET_OFFSCREEN_RESUME and resolve on callback regardless of response, with chrome.runtime.lastError ignored in an empty block. If the offscreen document is gone (e.g. evicted) the MediaRecorder never pauses/resumes, the clock pause/resume succeeds but the media stream keeps recording, and the use case returns true. This desyncs the clock from the media timeline (AC-1.7.4 pause-boundary seam).
- **Fix:** Await the offscreen response, treat lastError/no-response as a partial failure (record a gap/health event), and only return success when both the clock and the offscreen recorder transitioned states.

## 3-27 — offscreen_host ondataavailable is async but callbacks may overlap; chunkSequence and saveChunk race
- **Source:** edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/offscreen_host.ts:71-75,89-95
- **Issue:** offscreen_host.ts:89-92 uses an async ondataavailable that awaits saveChunk. MediaRecorder does not wait for the previous ondataavailable callback to resolve before firing the next, so concurrent saveChunk calls can interleave their IndexedDB writes and the chunkSequence++ ordering assumption can break under backpressure. The 'ended' handler (line 71-75) also calls handleStopCapture() without await before sendMessage, so the stop message can race the final chunk save.
- **Fix:** Serialize chunk saves with a promise queue, assign chunkSequence synchronously before the await, and await handleStopCapture() in the 'ended' handler before sending MEDIA_STREAM_ENDED.

## 3-28 — policy/network.sanitizeUrl couples to window.location.href and emits the full URL, not a sanitized classification
- **Source:** blind+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/policy/network.ts:28-55
- **Issue:** sanitizeUrl (policy/network.ts:30) uses new URL(rawUrl, window.location.href), coupling the pure policy module to the DOM (architecture requires domain/policy to be DOM-free). AC-1.10.2/Dev Notes say 'Never persist raw full URLs/origins where sanitized host/domain classification is sufficient' and require a 'sanitized URL/classification'. The function returns the full absolute URL string including host and path, only redacting sensitive query params — more than the spec permits persisting.
- **Fix:** Pass the document base URL in as a parameter (remove the window dependency), and return a structured { sanitizedUrl, originClassification } where host/domain is reduced to a classification when full URL isn't required.

## 3-29 — Sensitive-query redaction uses naive substring matching and misses common token names
- **Source:** edge+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/policy/network.ts:39-45
- **Issue:** policy/network.ts:41 redacts query keys only when the lowercased key includes 'token','key','secret','auth', or 'password'. This misses common credential params like 'passwd', 'pwd', 'jwt', 'access', 'code' (OAuth), 'credential' is not. Conversely it over-redacts benign keys containing 'auth' (e.g. 'author'). AC-1.10.2 requires removing common API-key/password query values under every setting; the heuristic is neither complete nor precise.
- **Fix:** Replace with a case-insensitive denylist of exact key names (and a small set of approved substring patterns like 'token','secret','password','passwd','pwd','jwt','api_key','apikey','credential','code') matched on the normalized key, with a documented allowlist exception mechanism.

## 3-30 — console_main_world computes an unused Error.stack for error level; source context is always unavailable
- **Source:** edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/console_main_world.ts:69-73
- **Issue:** console_main_world.ts:70-71 creates new Error() and reads e.stack into a local stack variable that is never used; the capture call on line 73 still passes context: { available: false }. AC-1.9.1 requires 'source context when available (otherwise explicit unavailable)'. The stack is computed (paying its cost) but discarded, so source context is never extracted even though it could be derived from the stack for error logs.
- **Fix:** Either parse the stack to populate context.url/line/column/stack with available: true, or remove the dead new Error() allocation to avoid paying for unused work.

## 3-31 — ConsoleSerializer drops nested truncated flags by mapping to .value only
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/console_serializer.ts:69,82,98,125
- **Issue:** console_serializer.ts:69 and 82/98/125 store only .value of nested SerializedArguments, discarding the truncated boolean for child items. AC-1.9.2 requires bounded placeholders/truncation classifications; losing the per-item truncation flag means Review cannot tell which nested members were truncated, defeating the classification requirement.
- **Fix:** Store the full SerializedArgument ({value, truncated}) for nested items rather than only .value, so truncation classifications propagate.

## 3-32 — ConsoleSerializer ignores Symbol-keyed object properties
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/console_serializer.ts:116-130
- **Issue:** console_serializer.ts:116 uses Object.getOwnPropertyNames(val) which excludes Symbol-keyed properties. AC-1.9.2 explicitly lists symbols as an unsafe input that must be handled; symbol-keyed properties are silently omitted, so evidence is incomplete and the symbol-handling claim is not fully met.
- **Fix:** Also iterate Object.getOwnPropertySymbols(val) and include symbol-keyed properties (serializing the key via Symbol.prototype.toString or [Symbol(...)] placeholder) up to the member budget.

## 3-33 — XHR setRequestHeader wrapper overwrites duplicate headers in the captured map
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/xhr_main_world.ts:38-44
- **Issue:** xhr_main_world.ts:41 stores headers in a Record<string,string> keyed by the raw header name, so repeated setRequestHeader('X-Foo', 'a')/setRequestHeader('X-Foo','b') overwrites instead of appending. AC-1.10.2 requires handling duplicate headers (case-insensitive, attacker-controlled). The captured request headers lose duplicates and mixed-case keys are not normalized.
- **Fix:** Store headers as an array of [name,value] pairs preserving insertion order and duplicates, and let sanitizeHeaders handle case-insensitive dedup/redaction.

## 3-34 — HudClient.getState fallback uses Date.now() for sourceEpoch when the SW is unreachable
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/content-bridge/hud_client.ts:15-18
- **Issue:** hud_client.ts:16 resolves with sourceEpoch: Date.now() when no response arrives, and App.tsx then computes elapsed from that wall-clock value. If the SW is terminated mid-session, the HUD silently switches to a fabricated epoch and shows a wrong (near-zero) elapsed time, masking the failure rather than reporting a health gap.
- **Fix:** Return an explicit isActive: false, error: 'unreachable' state when lastError/no-response occurs, and have HudApp render a disconnected indicator instead of computing elapsed time from a fabricated epoch.

## 3-35 — console_main_world module-level sequence is shared across sessions and never reset on reattach
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/console_main_world.ts:5,7-12
- **Issue:** console_main_world.ts:5 declares let sequence = 0 at module scope. On SPA navigation/BFCache restore where the module is not re-evaluated, the counter persists across sessions and is never reset by injectMainWorldConsole. AC-1.9.5 requires idempotent reattach across SPA/BFCache; a stale counter produces non-contiguous sequences for a new session and could collide with the watermark logic.
- **Fix:** Reset sequence = 0 at the start of injectMainWorldConsole when starting a new session (pass the sessionId and reset on change), or scope the counter per injection.

## 3-36 — Detach functions set the injected flag to false instead of deleting it
- **Source:** blind
- **Severity:** low
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/console_main_world.ts:97, src/infrastructure/chrome/adapters/fetch_main_world.ts:139, src/infrastructure/chrome/adapters/xhr_main_world.ts:142
- **Issue:** The detach functions set (window as any)[INJECTED_FLAG] = false rather than delete. The spec (AC-1.9.4/1.9.5) requires teardown that 'restores exactly the captured native once' and leaves no Tracet-visible state. A leftover __TRACET_*_INJECTED__ = false property remains enumerable on window, leaking Tracet's presence to the page and to subsequent re-injection logic that checks truthiness (which works, but the property leak violates the 'no permanent native mutation' spirit).
- **Fix:** Use delete (window as any)[INJECTED_FLAG] after restoring originals in each detach function.

---

# Chunk 4 — User Actions / Media / Stable IDs / HUD / Capture Health (Stories 1-11, 1-12, 1-13, 1-14, 1-15)

> Twenty-five findings. Idempotent retry is broken end-to-end (fresh UUIDs per replay, no content hash, no conflict detection); the offscreen document is mis-wired so no media is captured at all; and high-risk typed values + DOM textContent are persisted without consent gating.

## 4-1 — Typed input values captured without consent gating
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/policy/interaction.ts:10-16
- **Issue:** AC-14.2/14.3 require that form/typed values are captured only when typed-value capture is explicitly selected AND currently consented; password and file values are absolutely forbidden. deriveTargetDescriptor captures el.value.substring(0,50) for EVERY non-password/non-file HTMLInputElement unconditionally, with no consent/selection flag passed in. The click handler also runs on input clicks, so merely clicking a text/email/search field persists its current value. No consent gate exists anywhere on the path.
- **Fix:** Add a TypedValuePolicy argument (consent revision + selected flag) to deriveTargetDescriptor; only include value when policy allows and consent is current, and hard-exclude password/file regardless. Pass the policy from the main-world adapter (which receives it from the content bridge).

## 4-2 — Full DOM textContent and raw full URL persisted
- **Source:** blind+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/policy/interaction.ts:20, src/infrastructure/chrome/adapters/interaction_main_world.ts:79-85
- **Issue:** AC-14.7/NFR-36 exclude full/hidden/uncontrolled DOM text and raw full origins beyond policy. accessibleName falls back to el.textContent (entire subtree text, including hidden children, labels, potentially personal data) truncated only by length. notifyNav persists window.location.href verbatim (origin+path+query+hash) as url with no sanitization; the NavigationPayload comment says 'Sanitized URL' but nothing sanitizes it. Submit on a form captures form.textContent (all labels/values text).
- **Fix:** Derive accessible name from the ARIA name computation (aria-label/aria-labelledby/title) only; never fall through to raw textContent. Sanitize URLs to origin+pathname (strip query/hash or apply a policy allowlist) before persisting.

## 4-3 — Idempotent retry is broken: fresh UUID ids + no content hash + no conflict detection
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/evidence/record_interaction_events.ts:29, src/use-cases/evidence/record_media_chunk.ts:23, src/infrastructure/persistence/indexeddb/event_repository.ts:63-80
- **Issue:** AC-17.2/17.4 and AC-NFR-6.1 require that replaying an unacknowledged batch stores no duplicate, and that the same stable identity with different content returns a typed integrity failure without overwriting. Both RecordInteractionEventsUseCase.append (line 29) and RecordMediaChunkUseCase.execute (line 23) generate a new crypto.randomUUID() id per call, so replay produces a new id and eventStore.add always succeeds — silently duplicating evidence. appendEvents performs no canonical content hash comparison; conflict detection is entirely absent. The stable identity (sessionId, producerId, sequence) is never enforced as the dedup key.
- **Fix:** Derive the event id deterministically from (sessionId, producerId, sequence) (e.g. hash), so replay collides on the events primary key. In appendEvents, on key collision, fetch the stored record, compute canonical content hash, and either no-op (equal) or return a typed INTEGRITY_FAILURE (different) without overwriting.

## 4-4 — Gap/overflow handling and terminal-gap form not implemented
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/persistence/indexeddb/event_repository.ts:71-80, src/infrastructure/persistence/indexeddb/event_repository.ts:13-33
- **Issue:** AC-17.5/17.6 and AD-22 require that queue overflow or irrecoverable loss writes a durable bounded gap with first/last sequence and reason, that a watermark never advances across a missing sequence, and that one terminal slot is reserved. appendEvents does nothing when producerSequence > nextSequence except eventStore.add (storing an out-of-order event with no gap record and no watermark advance); there is no call to write a gap when a sequence range is missing. preallocateGapJournal exists and reserves 10 slots per producer but is never invoked from session start or appendEvents, and nothing merges adjacent gaps or writes a terminal open-ended gap. The gapJournal store is dead code.
- **Fix:** Wire preallocateGapJournal into session start. On detecting a missing range (timeout or overflow), write a gap record with startSequence/endSequence/reason into a reserved slot; merge adjacent gaps; on overflow, write an open-ended terminal gap and stop the producer. Never advance the watermark over a missing sequence.

## 4-5 — Out-of-order + replay combination produces duplicate stored events
- **Source:** edge+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/persistence/indexeddb/event_repository.ts:46-83
- **Issue:** Because dedup is keyed only on the random UUID id (issue 4-3) and the watermark skip only fires for producerSequence < nextSequence, the following sequence is broken: batch with seq 5 arrives first (nextSequence=0) → stored via eventStore.add, watermark stays 0; then seq 0..4 arrive and advance the watermark to 5; a later replay of seq 5 (new UUID) has producerSequence === nextSequence (5===5) and is added again as a new row — a duplicate. Even within a single batch, appendEvents mixes batch members from only events[0]'s producer, so cross-producer batches are mishandled.
- **Fix:** After fixing the deterministic id (issue 4-3), the duplicate would collide and be handled by conflict detection. Additionally, reject or split batches whose events span multiple (sessionId, producerId) pairs rather than assuming events[0] represents the whole batch.

## 4-6 — producerId never sent from main world; AC-17.1 stable identity incomplete
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/interaction_main_world.ts:14-26, src/infrastructure/chrome/adapters/content_script_bridge.ts:24-29
- **Issue:** AC-17.1 requires every producer to emit a stable (sessionId, producerId, sequence) identity. interaction_main_world.ts emitEvent posts {type, nonce, sessionId, sequence, data} — no producerId. content_script_bridge forwards {type: msgType, sessionId, sequence, data} — again no producerId. The repository key ${sessionId}:${producerId} therefore cannot be constructed correctly downstream; the background would have to fabricate one. The interaction adapter also has no concept of which producer it is.
- **Fix:** Add a stable producerId (e.g. 'interaction-main-world') to the injected config and include it in postMessage and the bridge forward; route it through to RecordInteractionEventsUseCase so the repository watermark key is correct.

## 4-7 — Module-level sequence counter not reset on session/detach, creating phantom gaps
- **Source:** edge
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/interaction_main_world.ts:8
- **Issue:** let sequence = 0 lives at module scope. detachMainWorldInteraction does not reset it. When a new session starts in the same page context (SPA navigation, re-injection after detach, or BFCache restore), the counter continues from the previous session's last value. The repository watermark for the new (sessionId, producerId) starts at 0, so the first event arrives with producerSequence = N (N>0) → stored out-of-order with the watermark stuck at 0 and (per the missing-gap logic) a permanent uncloseable gap.
- **Fix:** Reset sequence to 0 inside injectMainWorldInteraction (it already early-returns on duplicate injection, so resetting on each successful inject is safe), and tie it to the session nonce so a stale counter cannot leak across sessions.

## 4-8 — Offscreen document integration is broken end-to-end
- **Source:** all
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/chrome_recorder_adapter.ts:10, src/infrastructure/chrome/offscreen-recorder/main.ts:1-7, src/infrastructure/chrome/offscreen_host.ts:9-38
- **Issue:** AC-15.1/15.2 and AD-9 cannot work as shipped. (1) ChromeRecorderAdapter.start creates the offscreen document at URL 'src/app/offscreen/index.html', but the only offscreen HTML that exists (and the one Vite bundles per vite.extension.config.ts:28 and package_scan.mjs:35) is src/infrastructure/chrome/offscreen-recorder/index.html — createDocument will fail with a not-found error at runtime. (2) That offscreen document's main.ts only calls registerOffscreen(document.documentElement); it does NOT import offscreen_host.ts, so the START_OFFSCREEN_CAPTURE / STOP_OFFSCREEN_CAPTURE / TRACET_OFFSCREEN_PAUSE / TRACET_OFFSCREEN_RESUME listeners are never registered. chrome.runtime.sendMessage(START_OFFSCREEN_CAPTURE) therefore gets no receiver, start() returns {success:false, error:'Unknown error'}, and no media is captured or persisted. The pause/resume offscreen messages from hud_commands.ts likewise fall on deaf ears.
- **Fix:** Fix the URL to src/infrastructure/chrome/offscreen-recorder/index.html. Import and invoke the offscreen_host.ts entry (or move its listener registration) from offscreen-recorder/main.ts so the offscreen document actually handles START/STOP/PAUSE/RESUME. Add a smoke test that asserts the offscreen document responds to START_OFFSCREEN_CAPTURE.

## 4-9 — AddMarkerUseCase does not persist a marker event and always reuses sequence 0
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/hud_commands.ts:89-98
- **Issue:** AC-6.3 (Story 1.14) requires Add Marker to persist a marker at the current session offset; Story 1.11 owns the canonical Marker event shape and requires HUD to reuse it. AddMarkerUseCase.execute only calls this.clock.stamp(sessionId,'hud',0,'marker') — it discards the returned RecordMetadata, never invokes RecordInteractionEventsUseCase.recordMarker or appends a MarkerEvent to the repository, and hard-codes producerSequence: 0 for every marker. Repeated markers would collide on the stable identity (once issue 4-3 is fixed) and only the first would persist. The HUD onMarker → client.sendCommand('MARKER') path therefore produces no durable evidence.
- **Fix:** Inject RecordInteractionEventsUseCase (or the canonical marker use case from Story 1.11) and a monotonic sequence source into AddMarkerUseCase; on execute, stamp the clock, allocate the next producer sequence, build a MarkerEvent with the bounded note, and appendEvent. Return the typed result to the HUD.

## 4-10 — Health transitions are never durably persisted; 5-second AC bound unmet
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/health_tracker.ts:29-83
- **Issue:** AC-7.3/7.7 require a detected stream transition to be durably recorded within five seconds with stream, status, interval, and stable cause code. HealthTracker.recordEvent/recordFailure/markStopped only mutate the in-memory streams map and call emit() (a broadcast). There is no write to the streamHealth IndexedDB store (which exists in the schema but has no repository). Additionally the no-event timeout is 15s (resetTimeout), which even if persisted would exceed the 5-second bound. On worker restart (AC-7.5 / dev notes 'restart the worker') all transitions are lost.
- **Fix:** Add a StreamHealthRepository that writes transitions to the streamHealth store within a bounded timer (≤5s) with {streamId, status, interval, causeCode, sequence, revision}. Drive resetTimeout from the policy-owned cadence and make the timeout write a durable degraded transition, not just an in-memory flip. Reconstruct projection from the store on restart.

## 4-11 — HUD never receives health updates — message-type mismatch [DECISION]
- **Source:** edge+auditor
- **Severity:** high
- **Bucket:** decision_needed
- **Location:** src/use-cases/session/health_tracker.ts:99-105, src/infrastructure/chrome/content-bridge/hud_client.ts:29-37
- **Issue:** HealthTracker.emit broadcasts {type: 'TRACET_HUD_HEALTH_UPDATE', health: summary}. HudClient.subscribe only listens for message.type === 'TRACET_HUD_STATE_UPDATE' and ignores TRACET_HUD_HEALTH_UPDATE. HudState.health is therefore only populated by getState() (initial) and by state-update messages; live health transitions never reach the HUD. The Capture Health popover will show a stale snapshot for the entire recording unless the background re-broadcasts health as a TRACET_HUD_STATE_UPDATE (not shown anywhere in the tree).
- **Fix:** (decision needed) Either have the background fold health into the TRACET_HUD_STATE_UPDATE payload on every transition, or make HudClient.subscribe also accept TRACET_HUD_HEALTH_UPDATE and merge it into state.health. Pick one channel; today neither is wired end-to-end.

## 4-12 — record_media_chunk mutates caller's metadata, breaking replay idempotency
- **Source:** edge
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/evidence/record_media_chunk.ts:18-20
- **Issue:** metadata.endTime = monotonicTime; metadata.startTime = monotonicTime - duration; rewrites the input MediaChunkMetadata object. If the caller retries the same chunk (replay after NACK) the duration is now metadata.endTime - metadata.startTime = 0 (both equal monotonicTime from the first attempt), so the replayed chunk records a zero-duration interval and the original wall-clock timing is lost. Combined with the random UUID id (issue 4-3) this defeats idempotent retry for media.
- **Fix:** Compute duration from the original metadata, then build a NEW metadata object ({...metadata, startTime, endTime}) rather than mutating the input. Persist the original producer-supplied offsets as well as the calibrated ones.

## 4-13 — Media blob and metadata event are not committed atomically [DECISION]
- **Source:** auditor
- **Severity:** medium
- **Bucket:** decision_needed
- **Location:** src/infrastructure/chrome/offscreen_host.ts:110-149, src/use-cases/evidence/record_media_chunk.ts:34
- **Issue:** AC-15.1 requires bounded chunks carrying offsets/byte length/checksum to be written directly to durable storage during capture. The blob is written by offscreen_host.saveChunk into the mediaChunks store in its own transaction, and separately the RecordMediaChunkUseCase writes the media_chunk event into the events store via appendEvent (a different transaction, in a different runtime context). If either fails the stores diverge: orphan blob with no event, or event metadata with no blob. There is no checksum reconciliation on read.
- **Fix:** (decision needed) Either write both records in one IndexedDB transaction (requires the metadata stamping to happen in the offscreen context or a single coordinator), or add a reconciliation step that verifies every media_chunk event has a matching mediaChunks blob with the same checksum and writes a typed gap for orphans.

## 4-14 — load/reload/BFCache navigation not captured; no pageshow listener
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/interaction_main_world.ts:87-115
- **Issue:** AC-14.4/14.5 and AD-8 require capture of full reload and BFCache boundaries. NavigationType includes 'load'|'reload' but the adapter only wires pushState/replaceState/popstate/hashchange. There is no load/pageshow/pagehide listener, so a full document load or a BFCache restore (pageshow.persisted) emits no navigation boundary and the legacy history descriptors are not restored on BFCache restore. The story's teardown/reinjection idempotency for BFCache is untested and unimplemented.
- **Fix:** Add pageshow (check event.persisted for BFCache) and load listeners emitting navigation boundaries; on pageshow.persisted, re-validate the injection generation/nonce and re-attach if the page was evicted. Add a BFCache round-trip test.

## 4-15 — Scroll handler is a trailing debounce, not a 4/sec throttle; no milestones during continuous scroll
- **Source:** edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/interaction_main_world.ts:51-77
- **Issue:** AC-14.4 (Story 1.11) says 'at most four milestones/second and only after at least 10% viewport movement.' The implementation uses if (scrollTimeout) return; scrollTimeout = setTimeout(()=>{...}, 250) — a trailing debounce that fires only after 250ms of scroll QUIESCENCE. During continuous scrolling (the common case) no milestone is emitted at all until the user stops, which both under-reports scroll milestones and means the "at most four per second" bound is never exercised. Also Math.abs(st - lastScrollTop) > vh*0.1 uses strict > so a move of exactly 10% does not qualify (off-by-one vs. "at least 10%").
- **Fix:** Use a true throttle (e.g. leading+trailing at 250ms) so milestones fire during sustained scrolling at up to 4/sec, and change > to >= to honor the 'at least 10%' boundary.

## 4-16 — Module globals spoofable by hostile page; no source check on bridge messages
- **Source:** blind+edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/interaction_main_world.ts:3,93-96, src/infrastructure/chrome/adapters/content_script_bridge.ts:2-15
- **Issue:** __TRACET_INTERACTION_INJECTED__, __TRACET_INTERACTION_CLEANUP__, and __TRACET_ORIGINAL_HISTORY__ are plain window properties (AD-2 treats main-world as attacker-controlled). A hostile page can (a) pre-set __TRACET_INTERACTION_INJECTED__=true to block injection entirely, (b) call __TRACET_INTERACTION_CLEANUP__() to tear down capture mid-session, or (c) replace the saved original history descriptors so detach restores a hostile wrapper. Separately, content_script_bridge validates event.origin === window.origin but never event.source === window, so a same-origin iframe can post a spoofed TRACET_ACTION_EVENT/TRACET_NAVIGATION_EVENT with the expected nonce (the nonce is injected into the same origin's main world and is reachable).
- **Fix:** Use a non-enumerable Symbol-keyed marker for the injected flag and store cleanup/originals on a closure rather than window. In the bridge, additionally require event.source === window and validate typeof payload.sequence === 'number' before forwarding; consider a per-injection shared secret instead of a predictable nonce.

## 4-17 — EventMetadata drops calibrationId/sourceEpoch/eventType
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/domain/evidence/events/model.ts:23-28, src/use-cases/evidence/record_interaction_events.ts:28-38
- **Issue:** SessionClockUseCase.stamp returns RecordMetadata with {sessionId, calibrationId, producerId, producerSequence, sourceEpoch, sessionOffset, eventType}. EventMetadata (model.ts:23) and the use cases only persist {sessionId, sessionOffset, producerId, producerSequence} — calibrationId, sourceEpoch, and eventType are silently dropped. AC-17.1 stable identity and AD-6 calibrated time require these for replay/reconciliation and tie-breaking; without calibrationId a restart cannot reconcile which calibration produced the offset, and conflict detection (issue 4-3) loses the canonical envelope boundary.
- **Fix:** Extend EventMetadata to include calibrationId and eventType (and optionally sourceEpoch), and spread the full RecordMetadata into the event's metadata field instead of cherry-picking.

## 4-18 — ChromeRecorderAdapter uses offscreen.hasDocument() against dev-note guidance
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/infrastructure/chrome/adapters/chrome_recorder_adapter.ts:7-14
- **Issue:** Story 1.12 dev notes explicitly say: 'do not depend on the newer offscreen.hasDocument() API unless the resolved minimum version explicitly permits it. Use runtime.getContexts() at the architecture's Chrome 116 floor.' ChromeRecorderAdapter.start calls (chrome as any).offscreen.hasDocument() anyway. While minimum_chrome_version: 116 makes hasDocument available, this is a documented deviation from the story's guardrails and bypasses the singleton-runtime serialize rule (concurrent offscreen creation is not guarded).
- **Fix:** Replace hasDocument() with chrome.runtime.getContexts() filtering for CONTEXT_OFFSCREEN, and serialize concurrent createDocument calls (e.g. a module-level in-flight promise) per the dev-notes singleton-runtime requirement.

## 4-19 — HUD ignores command results; no pending/failure presentation
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/app/hud/App.tsx:41-44, src/infrastructure/chrome/content-bridge/hud_client.ts:21-27
- **Issue:** AC-6.5/6.6/6.7 require every command to resolve to confirmed success or a recoverable failure and never remain pending, and to target the durable session. HudApp calls client.sendCommand('PAUSE'|'RESUME'|'STOP'|'MARKER') and discards the returned Promise<boolean>. There is no pending state, no failure presentation, and no confirmation. HudClient.sendCommand also resolves false on response?.success falsy but the HUD never surfaces this, so a failed Stop/Marker looks identical to a successful one — a misleading all-clear that the spec explicitly forbids.
- **Fix:** Await sendCommand, track a per-command pending/resolved/failed state in HudApp, render a recoverable-failure affordance (e.g. toast/announcement) on false, and announce the result exactly once via the canonical announcement key.

## 4-20 — Binding HUD controls missing; 'More options' button is a no-op
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/ui/components/recorder_control_bar.tsx:112-120, src/app/hud/App.tsx:38-47
- **Issue:** Story 1.14 task list requires the HUD shell controls Move recording controls, Hide recording controls, Keyboard shortcuts, and Report a capture problem, plus arrow-key movement and a keyboard-reachable restore path. RecorderControlBar renders only Pause/Resume, Marker, Stop, and a More options button with NO onClick handler — clicking it does nothing. There is no move/hide/keyboard/feedback control, no arrow-key movement, and no 16px safe-margin clamping logic in the HUD app. AC-6.5 (invalid actions omitted, not disabled) is also violated by a visible-but-inert button.
- **Fix:** Either wire More options to a real menu containing Move/Hide/Keyboard shortcuts/Report, or omit it. Implement arrow-key HUD movement with a clamp to the 16px safe margin and a restore path, behind the closed shadow root.

## 4-21 — Per-stream status text and aria-live announcements missing in Capture Health UI
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/ui/components/capture_health.tsx:82-96
- **Issue:** AC-7.4/7.6 and AC-NFR-16.1 require every state to use icon PLUS text (not color alone) and each transition to be announced exactly once. In CaptureHealthPopover, the overall button shows icon+text, but each per-stream row shows <StateIndicator/> + {s.streamId} (capitalized) + formatTime — the stream's STATUS word ('healthy'/'degraded'/'stopped'/'not_started') is never rendered as text; status is conveyed only by icon + Tailwind color, violating icon+text for per-stream states. There is also no aria-live region anywhere in the tree; HealthTracker.emit broadcasts a message no live region reads, so transitions are not announced to AT users at all, let alone exactly-once.
- **Fix:** Render the status word next to each stream (e.g. <span>{s.status}</span>), and add a single aria-live="polite" region (deduped by {stream}:{revision}) for transitions, keeping the timer and popover outside the live region per the dev notes.

## 4-22 — HealthTracker.recordEvent resurrects a stopped stream to healthy
- **Source:** edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/health_tracker.ts:38-49,65-72
- **Issue:** recordEvent unconditionally sets health.status = 'healthy' and clears failureCause, regardless of previous status. If a stream was stopped (e.g. tab audio track ended) and a stray late event arrives, it flips the stream back to healthy, hiding the durable stop. markStopped is also a silent no-op when the stream id is unknown (if (health)), so a stop notification for an uninitialized stream is dropped.
- **Fix:** In recordEvent, do not transition out of stopped (a terminal state); only not_started/degraded → healthy. In markStopped, create the stream entry if missing (as recordFailure does) so the stop is durable.

## 4-23 — lastEventTimeMs uses Date.now() not the monotonic clock; not_started aggregated as healthy
- **Source:** edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/health_tracker.ts:39,85-92
- **Issue:** recordEvent(streamId, event, monotonicNow) accepts monotonicNow but stores health.lastEventTimeMs = Date.now() — wall-clock, subject to NTP skew, pause freeze, and worker-restart drift. AC-7.1/7.2 'last-event time' should derive from the calibrated session time. Separately getSummary treats not_started as healthy (every(s => s.status === 'healthy' || s.status === 'not_started')) and returns isHealthy=true for an all-not_started session, which is a false all-clear at session start and misrepresents streams that have never produced an event.
- **Fix:** Store monotonicNow (or the session offset) as lastEventTimeMs. Add an explicit overall state for 'not_started' / 'unknown' rather than collapsing it into healthy; only report isHealthy once at least one stream has produced an event.

## 4-24 — check_limits lastWarning is non-durable and reason is discarded
- **Source:** edge+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/check_limits.ts:9,40-54
- **Issue:** lastWarning lives on the use-case instance; on service-worker restart (which MV3 does aggressively) it resets to 0, re-firing the 80%/90% warnings and potentially looping. When maxPct >= 1.0, the code computes reason ('duration_limit_reached'/'storage_limit_reached') then calls stopUc.execute(session.id) but never passes reason through, so the durable terminal status/stop-reason is not the typed limit reason required by AD-7/AC-NFR-4.1. The 80/90 warnings also never clear if storage drops (no reset path).
- **Fix:** Persist lastWarning (or derive it from existing session records) so it survives restart; thread reason into StopCaptureUseCase.execute and persist it as stopReason; add a reset path when utilization drops below the warning threshold.

## 4-25 — Test coverage does not exercise AC-17.* conflict/gap/overflow/replay or AC-14.* scroll/lifecycle
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** tests/repository/indexeddb_event_repository.test.ts:26-62, tests/unit/infrastructure/chrome/adapters/interaction_main_world.test.ts:22-50, tests/unit/use-cases/evidence/record_interaction_events.test.ts:23-31
- **Issue:** indexeddb_event_repository.test.ts only covers in-order append and one out-of-order batch — no conflict (same identity, different content), no overflow gap, no missing-range gap, no restart reconstruction, no multi-producer, no watermark-never-advances-across-gap assertion. interaction_main_world.test.ts covers only a click and a pushState — no scroll threshold/rate, no submit, no popstate/hashchange, no reload/BFCache, no closed-shadow/cross-origin self-exclusion, no duplicate-injection idempotency, no HUD self-exclusion, no teardown restoration of history. record_interaction_events.test.ts covers only one action — no navigation, marker, or idempotent replay. AC-17.* and AC-14.* identifiers required by the story testing notes are absent.
- **Fix:** Add identifier-prefixed tests for AC-17.2/17.3/17.4/17.5/17.6 (conflict, gap, overflow, restart, multi-producer, watermark rollback on tx failure) and AC-14.4/14.5/14.7 (scroll throttle+threshold, reload/BFCache, password/file exclusion, accessible-name bounds, duplicate-injection idempotency, HUD self-exclusion, history-descriptor restoration).

---

# Chunk 5 — Pause/Resume / Stop&Finalize / Safety Limits / Storage Pressure / Session Reconstruction / Startup Recovery / Local Review (Stories 1-16 → 1-22)

> Forty-five findings. The single biggest finding: Epic 1's session-finalization + recovery contract is unimplemented end-to-end — Stop is non-idempotent and uses a relative Chrome URL that Chrome rejects, Reconstruct doesn't reconcile streams/health/watermarks, findUncleanSessions returns [], and ReviewWorkspace is a hardcoded stub. Several AD-7 violations cluster here (no Phase 0 decision record; 80%/90% thresholds hard-coded; no policy snapshot at session authorization).

## 5-1 — StopCaptureUseCase is not idempotent, drains nothing, persists no stop reason, opens a broken relative URL, and has no recoverable retry state
- **Source:** blind+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/hud_commands.ts:46-87
- **Issue:** StopCaptureUseCase.execute(sessionId) ignores every AC-9 requirement. (a) No CAS check on lifecycle status, so repeated Stop commands send STOP_OFFSCREEN_CAPTURE twice, call updateSessionStatus twice, and open Review twice (AC-9.2 idempotency violated). (b) Drain is reduced to a single boolean offscreenResult.success — no per-stream drain, no per-stream gap creation, no per-stream completeness derivation (AC-9.3/9.4 violated). (c) updateSessionStatus(sessionId, terminalStatus) is called with no stop reason; the reason is never persisted (AC-9.x and AC-10.3/10.4 violated). (d) On catch it sets status 'failed' and returns false — no recoverable state, no single Retry action, no truthful progress text (AC-9.5 violated). (e) chrome.tabs.create({ url: 'assets/workspace.html#/review/...' }) uses a relative URL; chrome.tabs.create requires an absolute extension URL and will reject this in production (AC-9.6 'Review opens automatically' violated). (f) No durable Stop-intent transaction before producer signalling; AD-4 'persist-first' violated.
- **Fix:** Rewrite StopCaptureUseCase: (1) CAS the lifecycle intent to 'stopping' transactionally before any producer signal, persist stop reason; reject duplicate Stops when status already terminal. (2) Drain each selected producer using Story 1.13 watermarks, write explicit per-stream gaps for undrainable ranges, derive ready/partial from every stream. (3) Persist terminal status with reason. (4) On failure, persist a recoverable 'finalize_failed' state with revision-bound retry, no success claim. (5) Use chrome.runtime.getURL(`assets/workspace.html#/review/${sessionId}`) for the tab URL.

## 5-2 — Pause/Resume fire-and-forget chrome.runtime.sendMessage resolves true on lastError; no producer acknowledgement, no boundary ordering, no HUD announcement
- **Source:** blind+edge
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/hud_commands.ts:3-39
- **Issue:** PauseCaptureUseCase awaits clock.pause() (which durably persists the boundary) but then sends TRACET_OFFSCREEN_PAUSE via chrome.runtime.sendMessage and resolves the promise unconditionally — the callback resolves even when chrome.runtime.lastError is set (line 11 swallows it). It never waits for producer acknowledgements, never verifies that any producer actually halted, never records a gap on producer failure, and never broadcasts the exact 'Recording paused'/'Recording resumed' announcements. AC-8.1 ('every enabled telemetry and media producer halts together; no evidence producer continues after the boundary') and the dev-notes contract ('A Pause success is emitted only after every selected producer is halted or has been durably terminated/degraded with an exact gap at the boundary') are both violated. The 250 ms AC-NFR-1.1 acknowledgement is asserted by a test that mocks the message away, not by real coordination.
- **Fix:** Implement a coordinator fan-out/acknowledgement protocol: choose a boundary offset in the lifecycle transaction, send Pause to each selected producer with the revision/offset, await each ack or timeout, persist explicit gaps for producers that fail to halt, and only return success (and broadcast 'Recording paused') once every producer is halted or durably degraded. Treat chrome.runtime.lastError as failure, not success.

## 5-3 — AddMarkerUseCase does not persist markers; it only stamps ephemeral clock metadata
- **Source:** blind+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/hud_commands.ts:89-99
- **Issue:** AddMarkerUseCase.execute calls this.clock.stamp(sessionId,'hud',0,'marker') and returns true. stamp() only computes RecordMetadata in memory (session_clock.ts:122-143) — it writes nothing to a markers store. AC-20.6/20.7 ('marker add/rename/remove operations persist durably through typed use cases and survive reload') is violated: no marker record is created, no repository is involved, and rename/remove operations don't exist at all.
- **Fix:** Add a MarkerRepository (canonical IndexedDB store) and have AddMarkerUseCase persist a typed marker record (id, sessionId, sessionOffset, label, createdAt, revision) within a transaction; add rename/remove use cases that CAS on revision. Bind the marker offset to clock.stamp() output rather than discarding it.

## 5-4 — CheckLimitsUseCase computes the stop reason then discards it; AC-10.3/10.4 'persists the exact typed stop reason' is unmet
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/check_limits.ts:41-44
- **Issue:** Line 41 computes const reason = durationPct >= 1.0 ? 'duration_limit_reached' : 'storage_limit_reached' but never passes it to stopUc.execute (which only accepts sessionId) nor persists it. tsc also flags reason TS6133 'declared but never read'. AC-10.3/10.4 requires the typed stop reason to be persisted via Story 1.17's path and exposed in Review/Library; the code never reaches persistence.
- **Fix:** Extend StopCaptureUseCase.execute to accept a typed stop-reason argument and persist it in the lifecycle transaction. Pass reason from check_limits. When both limits cross simultaneously, record all observed trigger facts but persist one canonical reason per the documented precedence.

## 5-5 — CheckLimitsUseCase.lastWarning is in-memory and not concurrency-safe; warning dedup breaks across worker suspension and concurrent wakeups [DECISION]
- **Source:** edge+auditor
- **Severity:** high
- **Bucket:** decision_needed
- **Location:** src/use-cases/session/check_limits.ts:9,48-54
- **Issue:** lastWarning is a per-instance number with no durable persistence and no mutex. Per the 1.18 dev notes, evaluation runs on wake from a Chrome alarm; MV3 worker suspension discards the instance, so the 80% warning can be re-emitted indefinitely (AC-10.2 'one truthful warning' violated) or skipped if a 90% evaluation races ahead of an in-flight 80% evaluation (no mutual exclusion). There is also no durable record that a warning was already issued for this session/revision.
- **Fix:** (decision needed) Persist the highest-issued warning revision in the session record (or a dedicated warnings store) and CAS it before broadcasting; gate concurrent evaluations on a revision-bound lease. Rehydrate the warning state on reconstruction so a post-suspension wake does not re-announce.

## 5-6 — CheckLimitsUseCase status filter omits 'failed' and 'deleting'; a failed/deleting session can still trigger Stop
- **Source:** edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/check_limits.ts:19
- **Issue:** Line 19 only short-circuits for status 'stopping'|'ready'|'partial'. A 'failed' session (set by StopCaptureUseCase catch) or a 'deleting' session (set by StartupReconciliationUseCase.delete) will still run limit evaluation and call stopUc.execute again, attempting to Stop a session that is already terminal or being deleted.
- **Fix:** Short-circuit on every non-recording status: if (!session || !session.limits || session.status !== 'recording') return; — or explicitly enumerate 'stopping','ready','partial','failed','deleting','deleted'.

## 5-7 — policy/limits.ts hard-codes 60-min/2-GiB defaults without consuming the signed Phase 0 decision record (AD-7) [DECISION]
- **Source:** blind+auditor
- **Severity:** high
- **Bucket:** decision_needed
- **Location:** src/policy/limits.ts:6-9
- **Issue:** DEFAULT_LIMITS bakes in 60*60*1000 ms and 2 GiB. Story 1.18 AD-7 and Dev Notes: 'Consume the signed Phase 0 decision record and fail configuration/verification if it is absent. The 80%/90% warnings and 60-minute/2-GiB defaults remain blocked on the signed Phase 0 decision record—absence is Unverified, never permission to hard-code placeholders.' There is no Phase 0 record lookup, no Unverified failure path, and no threshold constants for 80%/90%.
- **Fix:** (decision needed — does a Phase 0 decision record exist yet?) Introduce a Phase 0 decision-record loader (e.g. src/policy/phase0/decision.ts) that exports the signed bounds; DEFAULT_LIMITS and the 0.80/0.90 thresholds must read from it and throw VERIFICATION_REQUIRED when absent. Until the record exists, the policy must refuse to authorize a session rather than silently fall back to provisional numbers.

## 5-8 — SettingsRepository.setSafetyLimits persists unvalidated input; AC-10.1 'validated defaults' unmet
- **Source:** edge+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/policy/limits.ts:24-30
- **Issue:** setSafetyLimits writes whatever SafetyLimits object it receives to chrome.storage.local with no range/type/NaN/Infinity validation. AC-10.1 requires 'documented, validated defaults' and the dev notes require 'validation in the appropriate policy/domain module.' Negative, zero, or non-numeric values would be persisted and later crash CheckLimitsUseCase (division by zero/infinity).
- **Fix:** Add a validateSafetyLimits(limits) that checks finite positive numbers, enforced min/max ranges, and integer ms where required; throw a typed error on invalid input. setSafetyLimits must call validate before chrome.storage.local.set, and getSafetyLimits must re-validate stored values before returning (defense against corrupted/partial writes).

## 5-9 — No policy snapshot at session authorization; mid-session settings changes affect active session (AD-7 violation)
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/start_capture.ts:5-11,47-54
- **Issue:** Story 1.18 dev notes: 'Snapshot the validated policy into session authorization/start state so mid-session setting changes cannot alter an active contract.' StartCaptureUseCase (start_capture.ts:47-54) creates CaptureSession with id/sourceType/consentRevision/coordinatorRevision/startedAt only — no limits snapshot. CheckLimitsUseCase reads session.limits (line 34) but CaptureSession has no limits field, so the field is always undefined unless the caller passes an ad-hoc object; the contract is unenforced.
- **Fix:** Extend CaptureSession with a limits: SafetyLimits (and stop-reason precedence) field; have StartCaptureUseCase call SettingsRepository.getSafetyLimits() (validated) at coordinateStart time and store the snapshot in the session record. CheckLimitsUseCase must read session.limits from that snapshot, never from a live settings lookup.

## 5-10 — StorageEstimateResult is imported from storage_pressure_port.ts but never exported; ChromeStorageAdapter does not implement StoragePressurePort — typecheck broken
- **Source:** blind+edge+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/domain/ports/storage_pressure_port.ts:1-9; src/infrastructure/chrome/probes/storage_adapter.ts:1-5; src/policy/storage_pressure/policy.ts:7
- **Issue:** storage_pressure_port.ts exports only StorageEstimate and StoragePressurePort (with getEstimate()). storage_adapter.ts imports StorageEstimateResult (line 1) and implements probeStorage() returning it, never getEstimate(). tsc emits TS2724 'has no exported member named StorageEstimateResult' and TS2420 'Class ChromeStorageAdapter incorrectly implements interface StoragePressurePort. Property getEstimate is missing.' The same broken import propagates to check_readiness.ts, popup_root.tsx, and readiness_view.tsx. In production, wiring ChromeStorageAdapter into StoragePressurePolicy would call port.getEstimate() and throw TypeError at runtime.
- **Fix:** Pick one contract: either (a) add StorageEstimateResult to storage_pressure_port.ts and change StoragePressurePort to expose probeStorage(): Promise<StorageEstimateResult>, updating policy.checkPressure() to consume the discriminated state; or (b) make ChromeStorageAdapter implement getEstimate(): Promise<StorageEstimate> by translating probeStorage() output. Update all call sites and tests consistently.

## 5-11 — StoragePressurePolicy treats unreliable estimates as 'no pressure'; AC-19.1 / dev notes require preserving confidence and blocking side effects on uncertain input
- **Source:** blind+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/policy/storage_pressure/policy.ts:8-9
- **Issue:** checkPressure() returns {warning:false, isFull:false} when !isReliable or quotaBytes<=0. Story 1.19 dev notes: 'A browser quota estimate is uncertain input; preserve confidence and validate adapter output before policy side effects.' Treating uncertain input as safe permits Start to proceed with no reserved headroom and is the exact failure mode the story forbids. There is also no per-session warning deduplication, no resumable warning revision, and no Settings routing.
- **Fix:** Return a distinct 'unknown' outcome when confidence is low or quota is non-positive; Start must block (storage_unsafe with estimation_unavailable reason) rather than proceed. Preserve the confidence value in the response so callers can render truthful language.

## 5-12 — StoragePressurePolicy returns only 'Storage is nearly full'/'Storage is full' — missing cause/preserved-data/next-action language, largest-session summary, and Settings routing
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/policy/storage_pressure/policy.ts:14-19
- **Issue:** AC-19.2 requires 'one persistent warning naming the largest sessions and routing to Settings, using exact outcome/cause/preserved-data/next-action language.' The current text field has only two strings and no largest-session summary, no routing target, no preserved-data statement, and no next-action. There is also no durable/resumable warning revision — repeated evaluations would re-emit.
- **Fix:** Return a typed StoragePressureWarning { outcome, cause, preservedDataStatement, nextAction, largestSessions: SessionSummary[], settingsRoute } and a revision; deduplicate by durable revision so the warning is announced once per session.

## 5-13 — preallocateGapJournal creates 10 ordinary slots and no terminal slot; AD-22 requires 'ordinary slots plus one terminal slot'
- **Source:** blind+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/persistence/indexeddb/event_repository.ts:13-33
- **Issue:** preallocateGapJournal loops i=0..9 putting reserved_slot records with startSequence=0/endSequence=0 and 256-byte padding. Story 1.19 AC-19.2/AD-22 explicitly requires 'ordinary slots plus one terminal slot' and 'reserve the terminal slot.' No terminal slot is preallocated; the per-stream journal saturates at 10 ordinary gaps with no open-ended terminal-gap replacement path. The padding is also a fixed 'x'.repeat(256) string rather than a fixed-size serialized slot whose size is proven, and the journal is never consulted by appendEvents.
- **Fix:** Preallocate N ordinary slots plus 1 terminal slot per producer in the Start transaction; use a fixed serialized byte budget (not a 256-char string) so reservation is provably real. Implement terminal-gap replacement: when ordinary slots saturate, replace the terminal slot with an open-ended gap (startSequence = failed sequence, endSequence = null) and stop the producer before any further evidence write.

## 5-14 — No failed-write gap path, no terminal-gap, no per-stream degradation; AC-19.4/19.5/AD-22 unimplemented
- **Source:** blind+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/persistence/indexeddb/event_repository.ts:37-85
- **Issue:** appendEvents never catches a QuotaExceededError or other write failure, never records the exact missing range in reserved gap slots, never degrades or stops only the affected producer, and never leaves independently healthy streams running. There is no path from a failed write to the gap journal at all. AC-19.4 ('A failed write records the exact missing range in reserved space, degrades/stops only the affected producer') and AC-19.5 ('leaves independently healthy streams running') are entirely unimplemented.
- **Fix:** Wrap eventStore.add in try/catch (within the transaction); on QuotaExceededError, replace a reserved ordinary slot with a gap record covering [currentWatermark.nextSequence, failedSequence] with exact reason, advance the watermark past the gap, mark the producer degraded via Story 1.15 health, and continue the session for other producers. When ordinary slots are saturated, write the terminal gap and stop the producer.

## 5-15 — IndexedDBSessionRepository calls openDatabase() with no arguments; production open crashes (options.dependencies undefined)
- **Source:** blind+edge
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/persistence/indexeddb/session_repository.ts:6,27,40
- **Issue:** createSession/getActiveSession/clearActiveSession each call const db = await openDatabase(); with no options. openDatabase(options) destructures const {dependencies} = options and immediately accesses deps.indexedDB.databases() — options is undefined, so production throws TypeError before any DB access. The session_repository.test.ts mocks openDatabase via vi.spyOn, hiding the bug from the test suite.
- **Fix:** Give IndexedDBSessionRepository a constructor that accepts DatabaseDependencies (matching IndexedDBEventRepository's pattern) and pass { dependencies: this.dependencies } to openDatabase. Stop mocking openDatabase in tests so the production path is actually exercised.

## 5-16 — IndexedDBEventRepository passes optional this.dependencies to openDatabase; typecheck fails when constructed without deps
- **Source:** edge
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/persistence/indexeddb/event_repository.ts:14,35,50,88,97
- **Issue:** constructor(private dependencies?: DatabaseDependencies) marks dependencies optional, then openDatabase({ dependencies: this.dependencies }) passes DatabaseDependencies | undefined into a required field. tsc: TS2322 'Type DatabaseDependencies | undefined is not assignable to type DatabaseDependencies.' Production code that constructs new IndexedDBEventRepository() (no deps) would crash on the first DB open.
- **Fix:** Make dependencies required (no ?) and update all production construction sites to inject the browser's indexedDB/IDBKeyRange. Provide a single shared factory (e.g. src/infrastructure/persistence/indexeddb/default_dependencies.ts) so both repositories stay consistent.

## 5-17 — IndexedDBSessionRepository.getActiveSession returns the first row regardless of status; terminal sessions block new starts forever
- **Source:** edge
- **Severity:** high
- **Bucket:** patch
- **Location:** src/infrastructure/persistence/indexeddb/session_repository.ts:26-37
- **Issue:** getActiveSession does db.dexie.table('sessions').toArray() and returns records[0] with no status filter. After a session reaches 'ready'/'partial'/'failed'/'deleted', it remains in the table and is still returned as 'active.' StartCaptureUseCase.coordinateStart checks if (active) throw 'Capture already active' (start_capture.ts:28-31), so once any session has been recorded, no new session can ever be started — the user must manually clearActiveSession. This breaks the basic record→review→record loop.
- **Fix:** Filter by status: table('sessions').where('status').anyOf(['recording','paused','stopping','deleting']).toArray() (add a status index if needed). Alternatively, clearActiveSession should be called by the terminal transition. Document the active-status invariant in the schema.

## 5-18 — ReconstructSessionUseCase does not reconcile streams, health, watermarks, offscreen, or pending durable intents; AC-16.3 largely unimplemented
- **Source:** blind+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/reconstruct_session.ts:16-46
- **Issue:** execute() reads the active session, calls clock.initialize(), and pings the offscreen port. It never reads selected producers, producer watermarks, stream health, gaps, pending durable intents, or lifecycle revision from canonical repositories. AC-16.3 ('Session identity, tab/source binding, lifecycle status, selected streams, health, watermarks, clock state, and pending durable intents are derived from repositories') is mostly unmet. The dead-offscreen branch (line 33-35) is an empty if-block. The no-offscreen branch (line 36-43) is comments only. The use case returns the raw session record with no validated projection.
- **Fix:** Read streams/watermarks/health/gaps/pending intents from repositories; reconcile lifecycle revision; discover and reconcile existing offscreen contexts (Chrome 116 runtime.getContexts()) before creating one; rebuild a validated session/coordinator projection; bind resumed effects to the current durable revision. Reject duplicate concurrent wakeups via a revision-bound lease.

## 5-19 — ReconstructSessionUseCase: dead-offscreen-but-context-exists branch is empty; no recovery path
- **Source:** edge+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/reconstruct_session.ts:32-35
- **Issue:** Line 32-35: when hasDocument() returns true but pingDocument() returns false, the code has only a comment // handle dead document but context exists (rare, but possible) and no actual handling. AC-16.2 ('Forced service-worker suspension/restart reconstructs and continues the session correctly') requires a defined recovery path for this case (e.g. close the stale context and recreate, or finalize as partial with an exact gap).
- **Fix:** When pingDocument() fails, attempt to close the stale offscreen context (chrome.offscreen.closeDocument() / runtime.getContexts close), recreate it, reattach the recorder, and resume resend from durable watermarks. If reattachment is unsafe without a new user gesture, finalize the session as 'partial' with an exact gap and next action.

## 5-20 — StartupReconciliationUseCase.findUncleanSessions always returns []; AC-18.1 'identifies every session in a non-terminal state' unimplemented
- **Source:** blind+edge+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/startup_reconciliation.ts:11-15
- **Issue:** findUncleanSessions() is a stub returning []. No repository query, no classification of 'recording'/'stopping'/'deleting'/'finalize_failed' sessions. AC-18.1 is the foundational AC of Story 1.21 and is entirely missing. The test (startup_reconciliation.test.ts) does not exercise findUncleanSessions at all.
- **Fix:** Implement a repository query (e.g. sessionRepository.listByStatus(['recording','paused','stopping','finalize_failed','deleting'])) and return typed UncleanSession records with their pending durable intent/revision so recovery choices can be revision-bound.

## 5-21 — StartupReconciliationUseCase.recover blindly sets status to 'partial' without running reconstruction or finalization
- **Source:** blind+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/startup_reconciliation.ts:17-21
- **Issue:** recover(sessionId) calls updateSessionStatus(sessionId,'partial','Recovered from unclean state'). AC-18.3: 'Recover resumes the Story 1.20 reconstruction/finalization path and never sets ready until every expected stream is durably finalized.' AC-18.4: 'A session that cannot fully finalize becomes partial.' Here partial is set unconditionally without attempting reconstruction, draining pending producers, or deriving per-stream completeness. Useful evidence that could have been finalized as 'ready' is silently demoted, and incomplete finalization is not actually attempted.
- **Fix:** recover() should invoke ReconstructSessionUseCase.execute() then resume the pending finalization path (Story 1.17), draining producers, writing per-stream gaps, and deriving ready/partial from selected streams. Only set 'partial' when finalization genuinely cannot complete; persist exact gaps and next-action.

## 5-22 — StartupReconciliationUseCase.delete is not resumable, not tombstoned, not confirmed, and does not delete records; AC-18.5 violated
- **Source:** blind+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/startup_reconciliation.ts:23-28
- **Issue:** delete(sessionId) does two updateSessionStatus calls ('deleting' then 'deleted'). No destructive confirmation naming the session is required, no tombstone record is persisted, no actual record deletion occurs (sessions/events/mediaChunks remain), and the operation is not restartable: if the worker is suspended between the two updateSessionStatus calls, nothing on next startup re-runs deletion (findUncleanSessions returns [] anyway). AC-18.5 ('executes through a resumable durable tombstone, never an immediate best-effort purge') and the dev notes ('CAS the recoverable session to a deletion/tombstone state before removal; retention/background selection must still exclude recoverable sessions; make deletion restartable') are unmet.
- **Fix:** Introduce a tombstone record (sessionId, status, progress, createdAt, updatedAt, revision) in the canonical schema; CAS the session to 'deleting' with a revision; require a destructive confirmation (DestructiveDialog) naming the session before proceeding; make the deletion worker restartable by reconciling 'deleting' tombstones on startup; only after durable tombstone commit, remove session/event/media records in a resumable sweep.

## 5-23 — StartupReconciliationUseCase recover/delete have no revision binding or idempotency; recovery contract item 6 violated
- **Source:** edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/startup_reconciliation.ts:17-28
- **Issue:** recover(sessionId) and delete(sessionId) take only sessionId — no revision, no CAS, no stale-rejection. Story 1.21 AC: 'Recovery choices are idempotent and revision-bound; duplicate/stale actions cannot race into contradictory outcomes.' Concurrent or stale Recover/Delete commands would all run unconditionally, potentially racing into mixed partial/deleting/ready states.
- **Fix:** Add a revision parameter to recover/delete; CAS the lifecycle transition (expectedRevision) and return typed stable outcomes (OK, STALE, CONFLICT) without destructive side effects on stale commands.

## 5-24 — GetCaptureStateUseCase hardcodes health:{isHealthy:true} and omits required projection fields
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/get_capture_state.ts:7-23
- **Issue:** execute() returns { session: { id, sourceType, startedAt }, health: { isHealthy: true } }. (a) Hardcoded healthy ignores real stream health — AC-16.1 ('correct durable active-session projection, including status and actions') violated. (b) The session projection omits limits and status/stopReason required by CurrentSession (projection.ts:3-10). (c) The health projection omits streams required by CaptureHealthSummary. tsc: TS2741 'Property limits/stream is missing.'
- **Fix:** Read the session record (with limits snapshot, status, stopReason) from the repository and the live CaptureHealthSummary from HealthTracker (or from durable streamHealth records on reconstruction). Return a fully-typed CaptureStateProjection.

## 5-25 — HealthTracker uses long-lived setTimeout for stream degradation; AD-12 / AC-NFR-7.1 require Chrome alarms
- **Source:** blind+edge+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/health_tracker.ts:74-83,13
- **Issue:** resetTimeout uses setTimeout(..., 15000) per stream. AD-12 / AC-NFR-7.1: 'durable scheduling uses Chrome alarms rather than long-lived timers.' MV3 worker suspension clears the timer, so a stream that stops producing events during suspension is never marked degraded. The timer is also reset on every recordEvent (line 44), so an active stream never approaches the timeout, but a paused stream's timer keeps running and may fire spuriously during a legitimate pause. clockPort field is also declared and never used (tsc TS6138).
- **Fix:** Replace setTimeout with a Chrome alarm (e.g. chrome.alarms.create) per stream plus a durable last-event watermark; on wake, compare the durable watermark to the current monotonic time and mark degraded if the gap exceeds the stream's threshold. Use clockPort.getMonotonicTime() (currently unused) for the threshold comparison.

## 5-26 — HealthTracker.recordEvent ignores passed monotonicNow and uses Date.now() for lastEventTimeMs
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** src/use-cases/session/health_tracker.ts:29,39
- **Issue:** Line 39 sets health.lastEventTimeMs = Date.now() even though the function receives monotonicNow (declared but unused — tsc TS6133). UI display mixes a wall-clock 'last event time' with monotonic-derived session offsets, which can drift or go backwards across worker suspension. The unused parameter also blocks exactOptionalPropertyTypes cleanups.
- **Fix:** Use monotonicNow (or clock.stamp's sessionOffset) for lastEventTimeMs; if wall-clock display is needed, derive it from the calibrated epoch, not Date.now().

## 5-27 — HealthTracker.getSummary treats 'not_started' as healthy; a stream that should be producing events but isn't is mislabeled [DECISION]
- **Source:** auditor
- **Severity:** medium
- **Bucket:** decision_needed
- **Location:** src/use-cases/session/health_tracker.ts:85-92
- **Issue:** isHealthy = streamArray.length > 0 && every(s => s.status === 'healthy' || s.status === 'not_started'). A media stream that never started (status not_started) counts toward isHealthy=true, so the HUD would show 'healthy' even though media capture failed to begin. AC-7.x (health truthfulness) requires that a non-producing expected stream be degraded, not healthy.
- **Fix:** (decision needed) Distinguish 'not_started before first event expected' from 'not_started after expected start time elapsed.' Once a stream is selected and authorized, it should transition to 'degraded' if it remains not_started past its expected-first-event threshold; isHealthy should require all selected streams to be 'healthy' (or 'stopped' intentionally).

## 5-28 — ReviewWorkspace hardcodes session to {title:'Test Session', status:'ready'} and never reads from any repository
- **Source:** blind+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/app/workspace/review/index.tsx:12-15
- **Issue:** useEffect setSession({ id: sessionId, title: 'Test Session', status: 'ready' }) — no repository fetch, no clock/health/gap/markers read. AC-20.2 ('renders markers, actions, console severity, network outcomes, pause gaps, and degradation intervals'), AC-20.6/20.7 ('title/context edits and marker add/rename/remove operations persist durably'), and AC-20.8 ('no-media/partial session remains fully usable') all assume the workspace reads canonical projections; none of this is wired.
- **Fix:** Inject a ReviewProjection use case that reads finalized/partial session, clock, health/gaps, event streams, media metadata, and marker/title/context state from canonical repositories. Replace setSession with the projection result; surface a Capture Health banner for partial sessions.

## 5-29 — ReviewWorkspace: session.hasVideo is never set so 'No media available' is always shown even for ready sessions
- **Source:** edge+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/app/workspace/review/index.tsx:14,38-40
- **Issue:** Line 14 sets { id, title, status } — hasVideo is never assigned. Line 38 !session.hasVideo is therefore always true, so the 'No media available for this session.' overlay is always rendered. AC-20.8 requires that no-media be 'explicitly explained' — a partial session with real media would still show the no-media overlay, and a ready session would also show it.
- **Fix:** Derive hasVideo from the session projection (media metadata presence). Render the no-media overlay only when hasVideo is false; otherwise attach the media source to the <video> element.

## 5-30 — ReviewWorkspace <video> has no <source>; AC-20.1 'Review plays captured media' unmet
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/app/workspace/review/index.tsx:28-37
- **Issue:** The video element has name='Session recording' and no controls (good) but no <source> is ever attached (line 36 comment: 'No source attached yet'). Nothing wires media chunk URLs or blob playback. AC-20.1 'Review plays captured media through native media semantics plus one persistent PlaybackControlBar' cannot be satisfied — playback cannot occur.
- **Fix:** Have the ReviewProjection provide media chunk metadata + a MediaSource or blob URL; attach a <source> to the video element. Wire PlaybackControlBar onPlay/onPause/onSeek to the video element ref. Handle missing/unavailable media explicitly per AC-20.8.

## 5-31 — PlaybackControlBar missing Seek, Previous/Next event, speed, volume, Full screen; AC-20.1 controls contract violated
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/ui/components/playback_control_bar.tsx:1-16
- **Issue:** PlaybackControlBar only renders Play/Pause and a Playback position output. AC-20.1: 'the sole Playback controls group containing Play/Pause, Seek, non-live Playback position, Previous/Next event, speed, volume, and Full screen; disclose absent captions/transcripts.' Seek, Previous/Next event, speed, volume, Full screen, and captions disclosure are all missing.
- **Fix:** Add Seek (range input), Previous/Next event buttons bound to the event list, speed selector, volume control, Full screen button, and a captions/transcripts disclosure. Keep the single toolbar role and exact 'Playback controls' label.

## 5-32 — EvidenceRow, TimelineLane, Inspector are stubs; one-Tab-stop Evidence grid semantics, marker/gap/severity rendering, and selection/seek synchronization unimplemented
- **Source:** auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/ui/components/evidence_row.tsx:1-8; src/ui/components/timeline_lane.tsx:1-7; src/ui/components/inspector.tsx:1-8
- **Issue:** EvidenceRow is a plain div with role='row' but no parent rowgroup/grid semantics, no aria-activedescendant, no Arrow/Home/End/Page navigation, no row count/index/selection, no stable row IDs. TimelineLane renders only a single vertical line at left: currentTime % 100 % with no markers, actions, console severity, network outcomes, pause gaps, or degradation intervals. Inspector is a static 'Select an event to view details.' placeholder with no event detail binding. AC-20.2/20.3/20.4/20.5 and the one-Tab-stop Evidence grid contract are all unmet.
- **Fix:** Implement a proper grid with role='grid' + role='rowgroup' + aria-activedescendant + Arrow/Home/End/PageUp/PageDown keyboard nav + stable row IDs; render timeline markers/actions/severities/gaps on Story 1.7's stable scale; bind Inspector to the selected event projection with follow-selection seek behavior.

## 5-33 — TimelineLane cursor position uses currentTime % 100 modulo — broken for any non-100s session duration
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** src/ui/components/timeline_lane.tsx:4
- **Issue:** style={{ left: `${(currentTime % 100)}%` }} uses an arbitrary modulo 100. For a 30-minute session the cursor would wrap every 100 seconds; for a 10-second session it would barely move. The geometry is unrelated to Story 1.7's stable scale/tie order required by AC-20.2.
- **Fix:** Compute cursor position as (currentTime / sessionDurationMs) * 100 within the shared timeline scale; render markers/gaps/severity bands on the same scale.

## 5-34 — stop_capture.test.ts asserts the buggy relative-URL assets/workspace.html#/review/..., enshrining the production-breaking bug as expected behavior
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** tests/unit/use-cases/session/stop_capture.test.ts:48-50
- **Issue:** Line 48-50 expects chrome.tabs.create to be called with { url: 'assets/workspace.html#/review/test-session' }. The production code path (chrome.tabs.create with a relative URL) is rejected by Chrome, but the test passes because it only checks the argument shape. The test entrenches the AC-9.6 violation rather than catching it.
- **Fix:** Update StopCaptureUseCase to use chrome.runtime.getURL(`assets/workspace.html#/review/${sessionId}`) and update the test expectation accordingly. Add an assertion that the URL starts with 'chrome-extension://'.

## 5-35 — StopCaptureUseCase passes potentially-undefined lastError.message as error string (tsc TS2345 under exactOptionalPropertyTypes)
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** src/use-cases/session/hud_commands.ts:58-66
- **Issue:** Line 61 resolves { success:false, error: chrome.runtime.lastError.message } — chrome.runtime.lastError.message is string | undefined, but the resolved object type declares error?: string (not string | undefined). tsc: TS2345. At runtime, an undefined message would be stored as the literal string 'undefined' on later persistence (hud_commands.ts:83 passes e.message — though e is typed any there).
- **Fix:** Resolve with a guaranteed string: error: chrome.runtime.lastError?.message ?? 'OFFSCREEN_STOP_NO_RESPONSE' and align the result type with exactOptionalPropertyTypes (drop error?: string in favor of error: string | undefined or always set a non-undefined fallback).

## 5-36 — CheckLimitsUseCase reads session.limits but CaptureSession has no limits field; the contract is unenforced and silent on real CaptureSession input
- **Source:** blind+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/check_limits.ts:18-34; src/use-cases/session/start_capture.ts:5-11
- **Issue:** execute(session: any) reads session.limits (line 34). The actual CaptureSession interface (start_capture.ts:5-11) has id/sourceType/consentRevision/coordinatorRevision/startedAt only — no limits. If a real CaptureSession is passed, session.limits is undefined and the function returns silently at line 19's !session.limits check, never evaluating limits. The only path that works is callers passing an ad-hoc object with limits bolted on. This is the runtime manifestation of issue 5-9 (no policy snapshot).
- **Fix:** After implementing the limits snapshot (issue 5-9), type execute(session: CaptureSession) and read session.limits from the snapshot. Remove the any parameter.

## 5-37 — Two divergent SessionRepository interfaces with the same name; typecheck/dependency confusion across start_capture and hud_commands
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/start_capture.ts:13-16; src/use-cases/session/hud_commands.ts:41-44; src/use-cases/session/reconstruct_session.ts:20; src/use-cases/session/startup_reconciliation.ts:1,19,24
- **Issue:** start_capture.ts:13-16 exports interface SessionRepository { createSession; getActiveSession }. hud_commands.ts:41-44 exports a different interface SessionRepository { getSession; updateSessionStatus }. reconstruct_session.ts and startup_reconciliation.ts import the hud_commands version and then cast to any to call getActiveSession (reconstruct_session.ts:20). The result is no single contract and easy mis-wiring; tsc cannot catch method-mismatch because of the as any casts.
- **Fix:** Consolidate into one canonical SessionRepository interface (e.g. src/domain/session/session_repository.ts) that declares createSession, getActiveSession, getSession, updateSessionStatus, listByStatus, clearActiveSession. Have all use cases import that single contract; remove the as any casts.

## 5-38 — StartCaptureUseCase.coordinatorRevision is module-level mutable state, reset to 1 on worker suspension; revision binding across restart lost
- **Source:** edge
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/start_capture.ts:19,40-44
- **Issue:** Line 19 private coordinatorRevision = 1 is per-instance. On worker suspension the instance is discarded; on reconstruction a new StartCaptureUseCase starts at revision 1 again, colliding with revisions already persisted for the active session. The 1.16/1.21 dev notes require 'revision-bound' commands and 'duplicate/stale actions cannot race into contradictory outcomes.'
- **Fix:** Persist the coordinator revision in the session record (or a dedicated revision store); rehydrate it on reconstruction before accepting any coordinator command. Reject commands whose coordinatorRevision does not match the durable value.

## 5-39 — IndexedDBEventRepository out-of-order handling stores future-sequence events but never advances the watermark; later in-order events throw on duplicate primary key
- **Source:** edge+auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/infrastructure/persistence/indexeddb/event_repository.ts:63-83
- **Issue:** appendEvents sorts events by producerSequence (line 61). For an out-of-order batch [seq5, seq3]: seq5 > nextSequence(0), so falls to the else branch (line 71-80) — eventStore.add(event) stores seq5 but does not advance the watermark. Later, when seq3 arrives, nextSequence is still 0, seq3===0 is false (3!==0), so it also falls to else and is added. If seq4 arrives later, it also falls to else and is added — but if the same seq4 had been in a previous batch, add throws ConstraintError on duplicate primary key. There is no deterministic merge, no watermark advancement rule, and no gap creation for the missing range. AC-17.5 'out-of-order batches are committed in deterministic sequence order' is violated; the watermark can never advance past an out-of-order event.
- **Fix:** Implement a deterministic merge: collect out-of-order events into a pending set keyed by sequence; when the missing sequence arrives, commit in ascending order and advance the watermark; for any irrecoverable gap (timeout or explicit loss), write a committed gap record (using the reserved gap journal) and advance the watermark past it. Reject duplicate primary keys explicitly via watermark check before add.

## 5-40 — No Phase 0 80%/90% threshold constants; warning thresholds are hard-coded 0.8/0.9 in check_limits.ts
- **Source:** auditor
- **Severity:** medium
- **Bucket:** patch
- **Location:** src/use-cases/session/check_limits.ts:48-53
- **Issue:** check_limits.ts lines 48-53 hard-code 0.8 and 0.9. Story 1.18 AD-7: 'Defaults and 80%/90% warning thresholds are accepted only after Phase 0 validates the provisional 60-minute/2-GiB bounds.' There is no Phase 0 record, no threshold constant module, and no validation gate; thresholds are baked into the use case.
- **Fix:** Move 0.8/0.9 to the Phase 0 decision record (issue 5-7) and import them; fail verification if absent. Bind thresholds to the session policy snapshot so mid-session changes don't shift warnings.

## 5-41 — ActiveCaptureView does not render health and has no Pause/Resume — Story 1.20 popup regression contract partially unmet
- **Source:** auditor
- **Severity:** low
- **Bucket:** patch
- **Location:** src/app/popup/components/active_capture_view.tsx:4-35
- **Issue:** ActiveCaptureView receives health: CaptureHealthSummary | null but never renders it (tsc TS6133 'health declared but never read'). The popup shows only Focus recording controls + Stop recording. Story 1.20 dev notes: 'Popup regression must show the active summary with Focus recording controls and Stop recording, and must not expose Start' — Focus/Stop are present, but the active summary omits health, elapsed time, and limits status. Pause/Resume are HUD-owned (acceptable), but the popup's missing health banner means degraded streams are not surfaced to the tester.
- **Fix:** Render a compact health summary (CaptureHealthBanner) using the passed health prop; show per-stream status and any failureCause. Optionally show elapsed active time from the durable clock projection.

## 5-42 — use-cases/projections/contract.ts is a placeholder 'reserved-for-story-1.2'; no canonical projection contract exists for Review/active-session
- **Source:** auditor
- **Severity:** low
- **Bucket:** defer
- **Location:** src/use-cases/projections/contract.ts:1
- **Issue:** contract.ts exports only PROJECTION_CONTRACT_OWNER = 'reserved-for-story-1.2'. Story 1.20/1.22 require canonical, source-owned projections (ReviewWorkspace reads 'finalized/partial session, clock, health/gaps, event streams, media metadata, and marker/title/context state from canonical repositories'). With no contract owner, get_capture_state, reconstruct_session, and ReviewWorkspace each improvise ad-hoc shapes.
- **Fix:** Define the canonical ReviewProjection and ActiveSessionProjection interfaces here (or in src/domain/session/projection.ts) and have all consumers import from this single owner. Mark the file as owned by Story 1.22 once implemented.

## 5-43 — SessionClockUseCase.pause/resume is not concurrency-safe; concurrent Pause commands can persist duplicate boundaries
- **Source:** edge+auditor
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/evidence/session_clock.ts:79-120
- **Issue:** pause() checks isPaused() then writes a boundary; two concurrent pause() calls (e.g. HUD + alarm wake) both see isPaused()===false, both write a SessionPauseBoundary, both push to pauseBoundaries. AC-8.x / AD-4 requires 'compare-and-swap lifecycle state machine with idempotent outcomes and no duplicate side effects.' There is no CAS, no revision, no durable uniqueness on the boundary id (crypto.randomUUID is non-deterministic across retries). resume() similarly races: two concurrent resumes both write a new calibration and both set lastBoundary.resumedAtOffset.
- **Fix:** Persist a lifecycle revision alongside pause boundaries; CAS the pause/resume transition (expectedRevision) so only the first command writes a boundary, and stale/concurrent commands return OK_NO_OP without side effects. Use deterministic ids (sessionId:pause:revision) rather than random UUIDs for boundary dedup.

## 5-44 — SessionClockUseCase reads pauseBoundaries[...] without undefined-check; tsc TS2532/TS18048 — runtime crash on empty array edge
- **Source:** edge
- **Severity:** low
- **Bucket:** patch
- **Location:** src/use-cases/evidence/session_clock.ts:71,97,113-114,119
- **Issue:** calculateOffset (line 71) accesses this.pauseBoundaries[this.pauseBoundaries.length - 1].pausedAtOffset — when isPaused() is true the array is non-empty by construction, but tsc cannot prove it (TS2532). resume() (line 97) similarly reads lastBoundary as possibly undefined (TS18048) and passes it to savePauseBoundary (TS2345). The missing null checks would crash if isPaused() ever returned true with an empty array (e.g. corrupted repository state).
- **Fix:** Add explicit undefined checks: const last = this.pauseBoundaries.at(-1); if (!last) throw new SessionClockError('PAUSE_BOUNDARY_MISSING'); — both for calculateOffset and resume(). This also resolves the tsc errors.

## 5-45 — No suspended-finalization resume path; Story 1.17 'Recovery contract' (interruption after durable Stop resumes finalization on startup) unimplemented
- **Source:** blind+edge
- **Severity:** high
- **Bucket:** patch
- **Location:** src/use-cases/session/hud_commands.ts:52-86; src/use-cases/session/startup_reconciliation.ts:11-15; src/use-cases/session/reconstruct_session.ts:16-46
- **Issue:** Story 1.17 AC: 'Interruption after durable Stop intent resumes finalization on startup rather than returning to recording or losing evidence.' StopCaptureUseCase sets 'stopping' then sends STOP_OFFSCREEN_CAPTURE and commits terminal status in one synchronous flow; if the worker is suspended between the 'stopping' write and the offscreen drain, on startup nothing resumes finalization. StartupReconciliationUseCase.findUncleanSessions returns [] (issue 5-20), and ReconstructSessionUseCase doesn't detect a 'stopping' session's pending finalization. The recovery contract is unmet end-to-end.
- **Fix:** Register a Chrome alarm in StopCaptureUseCase after persisting 'stopping' (revision-bound); on wake, ReconstructSessionUseCase/StartupReconciliationUseCase must detect 'stopping' sessions, resume the pending drain (idempotently — no duplicate teardown or record write), and commit the terminal status. Reject any Start command while a 'stopping' session is pending.

---

# Appendix: Triage summary

## All `decision_needed` findings (resolve first)

| ID | Title | Location |
|---|---|---|
| 2-2 | StoragePressurePort contract regressed — pick one contract | src/domain/ports/storage_pressure_port.ts:1-9 |
| 2-8 | evaluateCurrentConsent invalidates ALL classes on any policy bump | src/policy/consent/index.ts:33-40 |
| 2-13 | Consent retry re-issues a second source-selection attempt with no idempotency/de-dupe | src/app/popup/popup_root.tsx:125-154,178 |
| 4-11 | HUD never receives health updates — message-type mismatch | src/use-cases/session/health_tracker.ts:99-105; src/infrastructure/chrome/content-bridge/hud_client.ts:29-37 |
| 4-13 | Media blob and metadata event are not committed atomically | src/infrastructure/chrome/offscreen_host.ts:110-149; src/use-cases/evidence/record_media_chunk.ts:34 |
| 5-5 | CheckLimitsUseCase.lastWarning is in-memory and not concurrency-safe | src/use-cases/session/check_limits.ts:9,48-54 |
| 5-7 | policy/limits.ts hard-codes 60-min/2-GiB defaults without Phase 0 decision record | src/policy/limits.ts:6-9 |
| 5-27 | HealthTracker.getSummary treats 'not_started' as healthy | src/use-cases/session/health_tracker.ts:85-92 |

## All `defer` findings (pre-existing, recorded for visibility)

| ID | Title | Location |
|---|---|---|
| 1-7 | package_scan.mjs reads phase_0_capability_result.json with bare JSON.parse (pre-existing) | tools/verification/package_scan.mjs:198-200 |
| 5-42 | use-cases/projections/contract.ts is a placeholder 'reserved-for-story-1.2' | src/use-cases/projections/contract.ts:1 |

## Recommended attack order

1. **Decision-needed (8 items above)** — these block correct implementation; resolve each by picking a contract/path.
2. **High-severity patches (65 total)** — these break Epic 1's core capture/persistence/finalization pipeline end-to-end. Highest-leverage clusters:
   - **Capture pipeline broken end-to-end** (3-3 SW wiring, 3-4 attachSource, 3-22 missing sequence, 4-8 offscreen mis-wire) — fixing these unblocks console/network/media capture.
   - **Idempotent retry broken** (4-3, 4-4, 4-5, 4-12, 5-39) — deterministic ids + content hash + gap journal.
   - **Session lifecycle broken** (3-15, 5-1, 5-15, 5-17, 5-18, 5-20, 5-21, 5-22, 5-45) — SessionRepository unification, stop idempotency, recovery contract.
   - **AD-7 policy snapshot cluster** (5-7, 5-9, 5-40, 5-4, 5-5) — Phase 0 record + limits snapshot + reason persistence.
   - **Privacy/consent cluster** (2-1, 2-3, 2-5, 2-6, 2-7, 2-10, 2-11, 3-11, 4-1, 4-2) — consent gates + per-class switches + point-of-use disclosure.
3. **Medium-severity patches (45 total)** — correctness gaps that don't break the pipeline but violate ACs.
4. **Low-severity patches (31 total)** — polish, dead code, accessibility nits.

## Verifier commands

After applying patches, run:

```
yarn lint
yarn typecheck
yarn test
yarn verify:release
```

A green `verify:release` is the gate for Epic 1 sign-off.

---

# Verification Report (Re-review after fixes)

**Date:** 2026-08-24 (second pass)
**Method:** 5 parallel subagents re-checked every prior finding against current source + did a fresh adversarial pass for regressions.

## Rollup

| Chunk | Prior findings | Resolved | Partially fixed | Still open | New findings |
|---|---|---|---|---|---|
| 1 — Foundation | 12 | 11 | 0 | 1 (1-2) | 2 |
| 2 — Readiness/Config/Consent | 23 | 11 | 9 | 3 (2-10, 2-13, 2-23) | 10 |
| 3 — Clock/Console/Network | 36 | 24 | 10 | 2 (3-12, 3-31) | 11 |
| 4 — Actions/Media/IDs/HUD/Health | 25 | 13 | 11 | 1 (4-13) | 10 |
| 5 — Pause/Stop/Limits/Storage/Recovery/Review | 45 | 27 | 16 | 2 (5-25, 5-27) | 13 |
| **Total** | **141** | **86 (61%)** | **46 (33%)** | **9 (6%)** | **46** |

**Verdict:** Substantial progress (~61% fully resolved), but the capture pipeline is STILL non-functional end-to-end due to several critical regressions introduced by the fixes themselves.

## Critical regressions to fix immediately (block all Epic 1 sign-off)

### R-1 — SessionClockUseCase constructed with 1 arg, constructor requires 2 — ALL clock operations broken
- **Source:** edge
- **Severity:** high
- **Location:** src/infrastructure/chrome/coordinator/service_worker.ts:23
- **Issue:** `new SessionClockUseCase(calibrationRepository)` passes a single argument, but the constructor signature is `(clockPort: ClockPort, repository: CalibrationRepository)`. `clockPort` is bound to the repository object (which has no `getMonotonicTime`/`getEpochTime`), and `repository` is undefined. Every call to `stamp()`/`pause()`/`resume()`/`recalibrate()` throws. There is no concrete `ClockPort` implementation anywhere in `src/`. This breaks start_capture, pause, resume, stop, marker, and ALL evidence recording (console/network/media). `tsc`: `TS2554: Expected 2 arguments, but got 1`.
- **Fix:** Create a `ChromeClockPort` adapter (`performance.now()` for monotonic, `Date.now()` for epoch) and pass it first: `new SessionClockUseCase(new ChromeClockPort(), calibrationRepository)`. Inject it into `HealthTracker` and `StartCaptureUseCase` too.

### R-2 — RECORD_ACTION_EVENT / RECORD_NAVIGATION_EVENT have no SW handler — all user-action/nav capture silently dropped
- **Source:** all
- **Severity:** high
- **Location:** src/infrastructure/chrome/coordinator/service_worker.ts:41-93
- **Issue:** `service_worker.ts` constructs `MessageHandler(...)` WITHOUT `recordInteractionUc`, so `MessageHandler` returns `{success:false, reason:'unhandled_record_action'}` for these. There are no direct `if`-branches in `service_worker.ts` for `RECORD_ACTION_EVENT`/`RECORD_NAVIGATION_EVENT` either. `content_script_bridge` forwards these messages, so they reach the SW and are dropped. Result: the entire Chunk-4 interaction pipeline (clicks, submit, scroll, navigation) is non-functional — no user-action/nav event is ever persisted.
- **Fix:** Instantiate `recordInteractionUseCase = new RecordInteractionEventsUseCase(eventRepository, sessionClock)` and pass it to `MessageHandler`; OR add direct `if`-branches in `service_worker.ts` that call `recordInteractionUseCase.recordAction`/`recordNavigation`.

### R-3 — AddMarkerUseCase stamps with invalid EventType `'evidence' as any` (reintroduced 3-1 bug class)
- **Source:** blind
- **Severity:** high
- **Location:** src/use-cases/session/hud_commands.ts:218
- **Issue:** `this.clock.stamp(sessionId, this.producerId, sequence, 'evidence' as any)`. `'evidence'` is not in `EventType`. Same NaN-ordering bug as 3-1, now in the AddMarker fix path. Correct value: `'marker'`.
- **Fix:** Replace `'evidence' as any` with `'marker'`.

### R-4 — AddMarker production wiring uses random UUID fallback — markers defeat idempotent retry (4-3 regressed for markers)
- **Source:** blind
- **Severity:** high
- **Location:** src/infrastructure/chrome/coordinator/service_worker.ts:28; src/use-cases/session/hud_commands.ts:223-235
- **Issue:** `new AddMarkerUseCase(sessionClock, eventRepository)` passes only 2 args, so `interactionUseCase` is undefined → the fallback path builds `id: crypto.randomUUID()`. A replay of the same marker produces a new UUID, `eventStore.add` succeeds, marker is duplicated. Directly contradicts the 4-3 fix.
- **Fix:** Pass `recordInteractionUseCase` as 4th arg: `new AddMarkerUseCase(sessionClock, undefined, undefined, recordInteractionUseCase)`, OR change the fallback to use `id: \`${sessionId}:${this.producerId}:${sequence}\``.

### R-5 — ConsentView imports 3 non-existent exports from src/policy/disclosure — file does not compile, tests crash
- **Source:** all
- **Severity:** high
- **Location:** src/app/popup/components/consent_view.tsx:3,27,73
- **Issue:** `consent_view.tsx:3` imports `{ getDisclosureProjection, getGeneralDisclosure, HIGH_RISK_DATA_CLASSES }` but `src/policy/disclosure/index.ts` exports `projectClassDisclosure`, `projectDisclosure`, `GENERAL_DISCLOSURE_STATEMENTS`, `ClassDisclosure`. `tsc`: `TS2305/TS2724`. At runtime ConsentView throws `getGeneralDisclosure is not a function` on first render — 5/5 consent_view tests and 4/7 popup_root tests fail. Every AC-31.2 per-class-switch fix in 2-5 is non-functional because the component never mounts.
- **Fix:** Reconcile imports: `import { projectClassDisclosure, GENERAL_DISCLOSURE_STATEMENTS } from '../../../policy/disclosure'`. Replace `getGeneralDisclosure()` with `GENERAL_DISCLOSURE_STATEMENTS` and `getDisclosureProjection(cls)` with `projectClassDisclosure(cls)`. Define `HIGH_RISK_DATA_CLASSES` locally (e.g. `['video','audio','networkBodies','userActions']`) or export it from disclosure.

### R-6 — handleConsentAgree ignores affirmed-classes argument — per-class switches are cosmetic
- **Source:** auditor
- **Severity:** high
- **Location:** src/app/popup/popup_root.tsx:146-153; src/app/popup/components/consent_view.tsx:32-37
- **Issue:** ConsentView computes `finalAffirmed` (non-high-risk + affirmed high-risk) and calls `onAgree(finalAffirmed)`, but `popup_root.tsx:146` declares `const handleConsentAgree = () => {` (no parameter) and recomputes `getRequestedClasses(preferences)` and saves THAT. A user who leaves a high-risk class off still has it saved as consented. Direct violation of AC-31.2 ('never one accept-all') and AC-31.4 ('selected classes').
- **Fix:** Change `handleConsentAgree` to accept `affirmedClasses: DataClass[]` and pass it to `manageConsentUseCase.saveConsent(affirmedClasses)`. Block the flow if none affirmed.

### R-7 — buildHudState references `getCurrentOffset`/`getCurrentEpoch` which don't exist on SessionClockUseCase — HUD displays offset 0
- **Source:** blind
- **Severity:** medium (but blocks the HUD timer)
- **Location:** src/infrastructure/chrome/coordinator/message_handler.ts:118-123
- **Issue:** `typeof (this.clock as any).getCurrentOffset === 'function'` check always fails — `SessionClockUseCase` has no such methods. `sessionOffsetAtCalibration` stays 0 and `sourceEpoch` falls back to `Date.now()`. The 3-17 fix removed the dummy-stamp hack but the replacement read-only methods were never implemented.
- **Fix:** Add `getCurrentOffset(): SessionOffsetMilliseconds` and `getCurrentEpoch(): EpochMilliseconds` to `SessionClockUseCase` returning `calculateOffset(clockPort.getMonotonicTime())` and `clockPort.getEpochTime()`. Remove the `as any` casts.

### R-8 — Two divergent StorageEstimateResult types — popup_root.tsx:91 setStorage is a tsc error
- **Source:** edge+auditor
- **Severity:** high
- **Location:** src/use-cases/readiness/check_readiness.ts:5-8; src/app/popup/popup_root.tsx:16,64,91
- **Issue:** `check_readiness.ts` redefines its own `StorageEstimateResult` with optional `usage?`/`quota?` while the port's required `usage`/`quota` makes `setStorage(result.storage)` fail `tsc`. Two divergent types coexist.
- **Fix:** Delete the local `StorageEstimateResult` in `check_readiness.ts` and import the canonical one from `storage_pressure_port`. Make `usage`/`quota` consistently required (or optional) in one place.

### R-9 — Anti-drift gate now FAILS — amber named-color utilities introduced in chunk-2 fixes
- **Source:** blind+edge
- **Severity:** high (build-gate red)
- **Location:** src/app/popup/components/consent_view.tsx:102; src/app/popup/components/readiness_view.tsx:212-222
- **Issue:** After un-neutering the assertions (2-14), the scan flags `text-amber-400` (consent_view.tsx:102) and `text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900` (readiness_view.tsx:213). The namedColorUtilityPattern alternation includes `amber`, so the gate is red.
- **Fix:** Replace amber utilities with design-token classes (`text-warning`, `bg-warning/10`, `border-warning/30`) defined in `tokens.css`, or use existing semantic tokens (`text-destructive`/`muted-foreground`).

### R-10 — SanitizedHeader import error — `tsc` fails in both network adapters
- **Source:** edge
- **Severity:** medium (compile-blocker)
- **Location:** src/infrastructure/chrome/adapters/fetch_main_world.ts:1, src/infrastructure/chrome/adapters/xhr_main_world.ts:1
- **Issue:** Both import `{ SanitizedHeader }` from `'../../../policy/network'`, but `policy/network.ts:1` only imports it from `'../domain/evidence/events/network'` without re-exporting. `tsc`: `TS2724: has no exported member named 'SanitizedHeader'`. Introduced by the 3-11 fix.
- **Fix:** Change both adapters to `import type { SanitizedHeader } from '../../../domain/evidence/events/network'`, OR add `export type { SanitizedHeader } from '../domain/evidence/events/network'` to `policy/network.ts`.

## Still-open prior findings (9)

| ID | Title | Why still open |
|---|---|---|
| 1-2 | Indirect eval bypass | Regex edited but still doesn't catch `(0, eval)(...)`, `(window.eval)(...)`, `eval.call(null, ...)` — verified with node. |
| 2-10 | Provisional capability not disposed on consent-persistence failure | `SourceSelectionPort` still has no `dispose`/`cancel` seam. |
| 2-13 | Consent retry idempotency | Retry still generates fresh attemptId + 2nd saveConsent + 2nd requestSourceSelection with no de-dupe. |
| 2-23 | probeCurrentTab twice per check | `execute` accepts `preProbedTab` but `popup_root` still doesn't pass it. |
| 3-12 | Body budget non-transactional | Still in-memory `Map`; not persisted, not transactional. |
| 3-31 | ConsoleSerializer drops nested truncated flags | `.value` only — confirmed unchanged. |
| 4-13 | Media blob + metadata not atomic | No reconciliation step added, no single-transaction commit. |
| 5-25 | HealthTracker uses setTimeout, not chrome.alarms | `setTimeout` still in place. |
| 5-27 | getSummary treats 'not_started' as healthy | Still in `every(...)` predicate; no decision recorded. |

## Partial fixes needing a second pass (46 — see chunk sections above for evidence)

Highlights:
- **3-5 / 5-24** GetCaptureStateUseCase fallback still hardcodes `isHealthy:true` with 4 fake streams — self-attestation persists.
- **3-11** Same-origin/auth/consent gating exists in policy but adapters don't actually pass url/consent to `isBodyCaptureAllowed`, so the gate is bypassed.
- **3-20 / 3-8** Adapters capture `performance.now()` for start/end, but `Date.now()` is still used alongside and `startTime` is never reconciled to a session offset.
- **3-21 / 4-16** `content_script_bridge` source check allows `null`/`undefined` through — should be `event.source !== window`.
- **3-24** `coordinateStart` throws `Error` with `error.code='SESSION_ALREADY_ACTIVE'` instead of returning a typed result.
- **3-28 / 3-29** Adapters call `sanitizeUrl(url)` without `baseUrl`, so it still defaults to `window.location.href`. `SENSITIVE_QUERY_PATTERNS` over-redacts `accessibility`/`barcode`.
- **4-1** Typed-value gate exists but no call site passes the policy — gate is unreachable.
- **4-4** `preallocateGapJournal` exists with terminal slot but is never invoked from session start — every gap becomes terminal.
- **4-9 / 5-3** AddMarkerUseCase has a producer-sequence counter and persists, but uses random UUID id (see R-4) and stamps `'evidence' as any` (see R-3).
- **4-10** `StreamHealthRepository` writes via `put` with id `${sessionId}:${streamId}` — overwrites previous transition; only latest state is durable. `revision` hardcoded to 1.
- **4-14** `pageshow` listener added but `persisted` emits `'load'` (indistinguishable from reload); no nonce re-validation or listener re-attachment.
- **5-1** Stop idempotency check omits `'stopping'`/`'partial'`/`'ready'`/`'deleting'` — duplicate Stop re-runs drain + re-opens Review.
- **5-5 / 5-12** `lastWarning` persisted but no revision-bound lease/mutex — concurrent alarm wakeups still race.
- **5-18** ReconstructSessionUseCase handles `'stopping'` and dead offscreen but doesn't read producer watermarks/gaps/health — `eventRepo` injection is dead.
- **5-22** `delete` writes a tombstone but `recover()` ignores `intent='delete'` and runs reconstruct+finalizer on a deleting session — racing contradictory outcomes.
- **5-38** `setCoordinatorRevision`/`rehydrate` exist but are never called by `ReconstructSessionUseCase` — revision still resets to 1 on suspension.
- **5-39** Out-of-order >nextSequence branch stores event without advancing watermark and without pending-set merge.
- **5-40** `WARNING_THRESHOLD_80/90` extracted as named constants but still hard-coded literals in `check_limits.ts`; not imported from Phase 0 record.
- **5-43** CAS exists in `session_clock.pause/resume` but `hud_commands.ts` calls them with no `expectedRevision`/`sessionId` — CAS bypassed.
- **5-45** `chrome.alarms.create` is called but there is NO `chrome.alarms.onAlarm.addListener` anywhere in `src/` — the alarm fires with no handler.

## New regressions introduced by fixes (46 total — top 10 listed above as R-1..R-10)

Other notable new findings (full detail in chunk subagent outputs above):
- Chunk 1: `UNMAPPED_HEADER_KEYS` defined in two places (drift); `package_scan` capability try/catch conflates all non-ENOENT errors as `CAPABILITY_FILE_NOT_JSON`.
- Chunk 2: ConsentView reads `projection.isHighRisk`/`projection.sensitivity` — neither exists on `ClassDisclosure`; popup_root tests fail because `probePermissions` mock not updated; `evaluateCurrentConsent` returns `record.timestamp` not the stored `revision` field; `handleConsentAgree` issues source-selection before persist resolves with no rollback (decision_needed).
- Chunk 3: localhost/127.0.0.1 bypass in adapter `isSameOrigin` allows cross-origin body capture on dev pages; `stamp()` throws during pause for non-lifecycle events → evidence silently dropped, no gap record; `ProducerContext` pre-increments sequence (first event seq=1, watermark expects 0 → permanent phantom gap); `App.tsx` elapsed ternary is redundant.
- Chunk 4: `INJECTED_FLAG` plain window property still spoofable (symbol added but string check kept); `pageshow.persisted` mislabeled `'load'`; `record_media_chunk` can produce negative duration; `StreamHealthRepository.put` overwrites transition history.
- Chunk 5: `check_limits.test.ts` fails (tests not updated for new 2-arg `stopUc.execute`); Phase0 `signature` is the well-known SHA-256 of empty string and never verified (decision_needed); `StoragePressurePolicy.lastWarningRevision` in-memory only; `session_clock.pause()` increments revision before persisting (failed save leaves revision advanced); `ReconstructSessionUseCase` ignores `'paused'` status; `recover()` ignores `intent='delete'` (deleting sessions never resumed); `get_capture_state` fallback still hardcodes healthy streams with `Date.now()`.

## Recommended next-step order

1. **Fix R-1 through R-10 first** — these block compile/tests and the entire capture pipeline.
2. **Update the tests flagged red** — `check_limits.test.ts`, `popup_root.test.tsx`, `consent_view.test.tsx`, `startup_reconciliation.test.ts`, `reconstruct_session.test.ts` — production code now diverges from test expectations.
3. **Wire the dead paths** — `RECORD_ACTION_EVENT` handler (R-2), `preallocateGapJournal` from session start, `chrome.alarms.onAlarm` listener, `getCurrentOffset`/`getCurrentEpoch` on `SessionClockUseCase` (R-7), `rehydrateCoordinatorRevision` from `ReconstructSessionUseCase`.
4. **Tighten partial fixes** — `event.source !== window` strict check, `pageshow.persisted` labeled distinctly, `isBodyCaptureAllowed` actually receiving url+consent, `sanitizeUrl` called with `baseUrl`, `WARNING_THRESHOLDS` imported from Phase 0 record, `pause()/resume()` called with `expectedRevision`.
5. **Resolve remaining decision_needed**: 5-7 Phase 0 signature (R-6 in chunk 5 new findings is a new decision_needed on the same theme), 2-2 storage contract, 2-8 per-class invalidation, 2-13 retry idempotency, 4-11 health channel, 4-13 atomic blob, 5-5 warning concurrency, 5-27 not_started-as-healthy.

## Verifier commands (must all pass before re-review)

```
yarn lint
yarn typecheck
yarn test
yarn verify:release
```

Current state (per subagent reports): `yarn typecheck` fails (R-1, R-8, R-10, plus `consent_view.tsx` import errors); `yarn test` fails (`check_limits.test.ts`, `popup_root.test.tsx`, `consent_view.test.tsx`, `stop_capture.test.ts` expectations). Fix R-1 through R-10 first to unblock the gates.
