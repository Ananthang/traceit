# Story Draft — Epics 3 and 4

## Shared Definition of Done

Every story below references this shared contract rather than repeating it as feature acceptance criteria:

- Only atomic `AC-*`, `AC-NFR-*`, `UX-*`, `ARCH-*`, `SM-*`, and `RA-*` identifiers explicitly assigned to the story may be claimed as covered. A later compatibility, matrix, integration, or release story verifies existing evidence and never becomes a second owner.
- `tools/verification/manifest.ts` remains the sole verification inventory. `yarn verify:release` removes any prior verdict and must emit a complete schema-valid `release/verification_verdict.json` bound to the current manifest, source commit, lockfile, toolchain, run ID, completion time, and gate-artifact hashes.
- Applicable production TypeScript/TSX has 100% statements, branches, functions, and lines, globally and per architecture path. Applicable contract, real-IndexedDB, browser, E2E, accessibility, hostile-input, performance, package, dependency/license, traceability, and clean-environment gates pass without exclusions, focused tests, arbitrary waits, retry-only evidence, or lowered thresholds.
- Applicable rendered states pass the registered role/name locator contract and required light, dark, forced-colors, reduced-motion, keyboard-only, 200% zoom, axe, and supported screen-reader cells. Missing required evidence is Unverified.
- External scanner output is optional non-authoritative feedback and is never required merge/release evidence.
- Each story records exact backward dependencies, changed atomic identifiers, normal/error/lifecycle/cleanup evidence, and leaves no Provisional, Deferred, Unverified, unowned, or duplicate-owned in-scope identifier.

## Epic 3: Developer Opens and Investigates a Portable Report

The developer can safely validate an untrusted `.tracet`, open current and supported legacy formats, and investigate the immutable report locally and offline without installing Tracet or exposing Chrome-only capabilities.

**Sole parent-FR completion map:** FR-25 → Story 3.2; FR-26 → Story 3.5; FR-27 → Story 3.6.

### Story 3.1: Quarantined Archive Intake Contract

As a report recipient,
I want an untrusted Report to remain quarantined until its outer contract is validated,
So that selecting or dropping a file cannot render content or mutate trusted state prematurely.

**Acceptance Criteria:**

**Given** Epic 2's deterministic `.tracet` contract and writer are complete
**When** a file is selected or dropped into Viewer
**Then** the intake use case copies only bounded input into quarantined temporary state and validates file type, Archive signature, required-entry inventory, declared schema version, manifest shape, and declared checksums before returning a normalized intake result
**And** no Archive-controlled text, markup, script, URL, media, or object is rendered, executed, or committed to a trusted repository during intake.

**Given** an input has an unknown type, missing critical entry, duplicate critical declaration, unsupported envelope version, malformed manifest, or invalid checksum declaration
**When** intake validation fails
**Then** it returns a stable typed rejection containing the known cause, unchanged-original availability, and retryability
**And** it creates no normalized Report model or runnable Viewer workspace.

**Given** the Viewer is refreshed, closed, interrupted, or given a second file during intake
**When** the current intake attempt is cancelled or superseded
**Then** its readers, workers, object URLs, temporary entries, and buffered chunks are released idempotently
**And** a late completion cannot replace the newer attempt.

**Given** intake is non-rendered infrastructure
**When** applicability is calculated
**Then** it claims no Viewer UI or parent-FR completion identifier
**And** its contract, boundary, hostile-input, allocation, cancellation, and cleanup tests satisfy the Shared Definition of Done.

### Story 3.2: Bounded Hostile Archive Validation

As a report recipient,
I want every Archive entry validated within explicit safety limits before viewing,
So that malformed or malicious Reports fail safely with a specific recoverable outcome.

**Acceptance Criteria:**

**Given** Story 3.1 has accepted the outer intake contract
**When** the Archive parser validates entries
**Then** it incrementally verifies required paths, normalized names, entry and total expanded sizes, compression ratios, checksums, schema shapes, media bounds, event bounds, and parser allocation limits before producing a trusted normalized Report
**And** parser allocation is never sized directly from an untrusted declaration.

**Given** an entry is absolute, traversing, a symlink, hard link, device entry, duplicate critical entry, normalization collision, decompression bomb, oversized entry/archive, checksum mismatch, corrupt structure, or unsupported schema
**When** validation reaches the first deterministic rejection
**Then** it renders exactly one registered alert headed `Report contains an unsafe entry`, `Report exceeds the supported size limit`, `Report checksum failed`, `Report is corrupt`, or `Report version is not supported`, as applicable
**And** the state exposes the cause, whether the unchanged original remains available, and exactly one `Choose another report` action.

**Given** parsing fails, is cancelled, is superseded, or the Viewer closes
**When** cleanup runs
**Then** every worker, stream, temporary entry, object URL, normalized partial object, and allocated buffer is released once
**And** no rejected content remains reachable by the Viewer workspace.

**Given** the hostile-input corpus covers every rejection class and boundary
**When** the complete parser and Viewer-rejection suite runs
**Then** FR-25 and its assigned atomic leaves are complete with no path that renders before validation
**And** all rejection states, focus behavior, keyboard selection of the next action, and cleanup evidence satisfy the Shared Definition of Done.

### Story 3.3: Immutable Offline Viewer Playback

As a developer,
I want to play a validated Report locally without installing the recorder,
So that I can correlate media and evidence while the source Report remains unchanged.

**Acceptance Criteria:**

**Given** Story 3.2 returns a trusted current-format Report model
**When** Viewer opens the Report
**Then** it runs without a Chrome API, account, network request, remote asset, remote configuration, or mutable imported repository
**And** the original Report bytes remain immutable while playback, selection, and filter state stay ephemeral.

**Given** a Report contains playable media and synchronized event offsets
**When** the developer uses `Playback controls`
**Then** the native `<video>` named `Session recording` has no native `controls` attribute and the sole PlaybackControlBar provides Play/Pause, Seek, position, Previous/Next event, speed, volume, and Full screen
**And** `Playback position` is a non-live output and timeline geometry remains fixed during playback and selection.

**Given** media is absent, corrupt after validation, unsupported by the browser, or contains a committed gap
**When** Viewer presents the session
**Then** it names the unavailable capability or missing interval without showing a false loading frame
**And** preserved evidence, playback limitations, and the available next action remain explicit.

**Given** playback ends, another Report is selected, or Viewer closes
**When** lifecycle cleanup runs
**Then** playback stops and media elements, decoded resources, workers, timers, listeners, and object URLs are released idempotently
**And** reopening the unchanged Report starts from a clean ephemeral state.

**Given** the playback states are exercised by keyboard and assistive technology
**When** the Shared Definition of Done runs
**Then** visible controls, focus order/return, non-live time output, missing-media treatment, reduced motion, forced colors, and offline/no-egress assertions pass
**And** this story claims no parent FR before the complete investigation capability is delivered.

### Story 3.4: Keyboard-Complete Evidence Investigation

As a developer,
I want to filter evidence, navigate results, inspect details, and copy a protected summary,
So that I can isolate a failure without mutating or leaking the Report.

**Acceptance Criteria:**

**Given** Story 3.3 has opened a trusted Report
**When** the developer filters by stream, severity, network method/outcome/status, or free text
**Then** results update without changing playback position or timeline scale and an empty result states that no evidence matched with `Clear filters` next in Tab order
**And** playback speed changes retain timeline alignment.

**Given** Evidence contains up to the 10,000-event reference fixture
**When** keyboard navigation uses ArrowUp/ArrowDown, Home/End, or PageUp/PageDown
**Then** the `Evidence` grid remains one Tab stop, keeps DOM focus, uses `aria-activedescendant`, exposes `aria-rowcount`, and assigns stable row IDs, `aria-rowindex`, `aria-selected`, and the five registered gridcells
**And** filtering preserves the active row when present or activates the first result without moving DOM focus.

**Given** an event is selected
**When** the developer opens Inspector or invokes `Copy sanitized summary`
**Then** structured fields precede raw protected data, the copy uses the current protected projection, and no original secret, mutation, redaction, export, Settings, or Chrome-only action becomes available
**And** copy failure leaves focus on the initiating control and exposes one retryable outcome.

**Given** virtualization, filtering, selection, or Report replacement changes rendered rows
**When** lifecycle cleanup runs
**Then** stale active-descendant IDs, row subscriptions, copy buffers, timers, and prior Report selections are removed
**And** no result from the previous Report appears in the next workspace.

**Given** the complete investigation surface runs through the Shared Definition of Done
**When** accessibility and performance verification executes
**Then** the fixed headers `Timestamp`, `Stream`, `Summary`, `Severity`, and `Outcome`, cell names, result counts, contained table scrolling, focus preservation, protected copy, and 10,000-event responsiveness pass
**And** this story remains a supporting implementation rather than a duplicate FR-27 completion owner.

### Story 3.5: Isolated Legacy Compatibility and Disclosure

As a developer,
I want supported legacy Reports normalized through isolated adapters,
So that I can investigate older evidence without changing the original or contaminating current Viewer code.

**Acceptance Criteria:**

**Given** Stories 3.1 and 3.2 have identified a supported legacy schema
**When** the compatibility layer opens v1.0, v1.1, or a supported current-minus-one/current-minus-two major format
**Then** exactly one version-specific adapter normalizes it into the current domain model without mutating the source file
**And** no legacy shape escapes the adapter boundary into Viewer or shared Review components.

**Given** a legacy field or capability did not exist
**When** normalization and rendering complete
**Then** the Report discloses its source format and names the unavailable capability rather than inventing a default
**And** all remaining playback and investigation capabilities operate through the same current read-only contract.

**Given** a legacy adapter encounters an unknown field, invalid historical shape, conversion failure, or unsupported version
**When** it rejects the input
**Then** it returns a typed, version-specific cause through the registered Viewer rejection state
**And** no partially converted model is rendered or retained.

**Given** a compatibility adapter or fixture is superseded after its policy window
**When** the support register is updated
**Then** current plus two prior major schemas remain supported for at least 24 months after supersession and signed golden fixtures retain the exact support evidence
**And** obsolete temporary conversion state and object URLs are cleaned deterministically.

**Given** all supported legacy fixtures and unavailable-capability states pass the Shared Definition of Done
**When** traceability is evaluated
**Then** FR-26 and its assigned atomic leaves have exactly one owner in this story
**And** Story 3.6 may verify the Viewer matrix without re-owning them.

### Story 3.6: Responsive Cross-Browser Viewer Completion

As a developer using a supported desktop browser or narrow layout,
I want the complete read-only investigation capability to remain accessible,
So that browser choice, viewport width, or zoom does not silently remove evidence access.

**Acceptance Criteria:**

**Given** Stories 3.3 through 3.5 provide current and legacy investigation capabilities
**When** Viewer renders at 768 CSS px or wider
**Then** playback, filtering, selection, Inspector, and `Copy sanitized summary` are present while Marker editing, redaction, exclusion, undo/reset, privacy acknowledgement, export/re-export, Settings, and Chrome-only actions are absent
**And** omitted capabilities leave no disabled control, empty menu group, shortcut handler, or timeline-layout gap.

**Given** the top-level Viewer layout viewport is below 768 CSS px at load, after resize, or after zoom-driven layout change
**When** the responsive mode is selected using current CSS layout pixels only
**Then** `Viewer requires a wider window` exposes `Open accessible investigation view` and exposes `Download original Report` only when an unchanged valid original exists
**And** the accessible single-column view supplies the complete read-only capability set at 767 px and 375 px, at 100% and 200% zoom.

**Given** layout mode changes while a control or grid row owns focus
**When** that element remains available or is removed
**Then** focus remains on the same control when possible and otherwise moves to the Viewer workspace heading
**And** named table viewports contain horizontal scrolling without making the page scroll in two dimensions.

**Given** Chromium, Firefox, and WebKit/Safari-class targets run locally with network denied
**When** package and runtime isolation checks execute
**Then** Viewer and its transitive bundle contain no Chrome API, recorder mutation capability, remote asset, telemetry, or external-resource loading state
**And** each browser cleans workers, media, object URLs, downloads, and ephemeral state after every scenario.

**Given** every capability presence/absence row, wide/narrow state, browser target, keyboard route, screen-reader model, and theme/zoom axis passes the Shared Definition of Done
**When** traceability is finalized
**Then** FR-27 and its assigned atomic leaves are complete with this story as sole parent-FR completion owner
**And** no release story may claim those feature criteria again.

## Epic 4: Users Keep Evidence and Understand Product Updates

Users retain evidence across extension updates, receive precise first-run and update communication, and receive a reproducible, signed, policy-compliant release with verifiable compatibility and rollback.

**Sole parent-FR completion map:** FR-34 → Story 4.2; FR-29 → Story 4.4. Stories 4.5–4.9 own release evidence only and never re-own an earlier product criterion.

### Story 4.1: Non-Blocking First-Run Orientation and Notice History

As a first-time tester,
I want a concise explanation of capture and local data handling that never blocks access,
So that I can understand Tracet before recording without completing an account or onboarding flow.

**Acceptance Criteria:**

**Given** Epic 1 Popup and Settings surfaces are complete and the profile has not acknowledged orientation
**When** Popup opens
**Then** a non-modal region named `Getting started with Tracet` appears inside the product/state header and states what Tracet captures, that evidence is stored locally, how capture starts, where privacy controls live, and that no account is required
**And** Ready, Session Library, and Settings remain available.

**Given** the user activates `Dismiss orientation`
**When** the acknowledgement is durably stored
**Then** the region is removed without changing consent or access and focus moves to the programmatically focusable `Prepare recording` heading
**And** the content remains reachable in Settings under `Product notices`.

**Given** acknowledgement persistence fails, the Popup reloads, or the extension restarts
**When** orientation state is reconstructed
**Then** no false dismissal is shown, entered product state remains preserved, and exactly one actionable failure or safe retry outcome is exposed
**And** rendering or hydrating the region never moves focus or emits a duplicate announcement.

**Given** orientation is visible, dismissed, or reopened from Settings
**When** its Popup 360×520 and Settings 768 matrix runs
**Then** all universal accessibility axes and cleanup of listeners/acknowledgement subscriptions satisfy the Shared Definition of Done
**And** this story supports but does not complete FR-34.

### Story 4.2: Truthful Update Impact Communication

As a returning tester,
I want an update notice that states exactly what changed and what happened to my evidence,
So that I know whether action or re-consent is required without losing product access.

**Acceptance Criteria:**

**Given** Story 4.1 notice history exists and an applicable product or data-practice version changes
**When** Popup next opens
**Then** a region named `Tracet updated` appears once for that version and states the exact compatibility, permission, privacy-practice, or active-session impact, what evidence was preserved or that none was affected, and the required action or that no action is required
**And** it exposes `Review update changes` without moving focus or blocking Ready, Library, or Settings.

**Given** the user dismisses the inline notice or closes update details
**When** focus is restored
**Then** it moves to `Prepare recording`, `Review update changes`, or the registered `Product notices` heading according to the current surface
**And** update details remain reachable from Settings history.

**Given** the update changes an affected privacy practice
**When** the notice is evaluated
**Then** only affected collection routes to Consent and remains blocked until re-consent while unaffected product access and collection remain available
**And** Popup emits `Tracet updated. Review what changed` politely and the re-consent alert emits its assertive message once per canonical event key.

**Given** notice derivation, persistence, dismissal, or detail loading fails
**When** the failure is presented
**Then** the user sees the known cause, preserved notice/evidence state, and exactly one next action without a false success claim
**And** stale version listeners and detail state are cleaned on update, logout-independent profile reset, or surface closure.

**Given** all no-impact, compatibility, permission, privacy, active-session-ready, and active-session-partial states pass the Shared Definition of Done
**When** traceability is finalized
**Then** FR-34 and its assigned atomic leaves are complete with Story 4.2 as sole parent-FR owner
**And** release packaging may verify the notice but never re-own it.

### Story 4.3: Forward-Only Storage and Contract Migration Continuity

As a tester with existing local evidence,
I want an extension update to preserve or explicitly reject my prior data,
So that a new version cannot silently destroy, orphan, or corrupt sessions.

**Acceptance Criteria:**

**Given** Epic 1 repositories and the current storage, protocol, and Archive versions are complete
**When** a released storage schema is upgraded
**Then** one forward-only migration graph preserves prior records, records extension/storage/protocol/Archive versions independently, and commits the new schema only after the migration transaction succeeds
**And** representative prior-version fixtures prove preservation and reconstruction.

**Given** migration fails, is interrupted, encounters corrupt prior data, or older code opens a newer schema
**When** the repository evaluates write safety
**Then** previous data remains intact, older code refuses writes, and a typed recoverable or explicitly unreadable outcome names the affected records
**And** no fallback deletes, rewrites, or silently defaults unknown data.

**Given** the extension service worker restarts during migration
**When** startup reconciliation runs
**Then** migration resumes or rolls back idempotently from durable migration state and no surface renders an optimistic current-schema projection
**And** locks, temporary stores, partial indexes, and migration markers are cleaned only after a durable terminal result.

**Given** current and representative prior-version repository fixtures execute the Shared Definition of Done
**When** traceability is evaluated
**Then** this story owns the migration/continuity leaves supporting FR-29 but not the parent completion verdict
**And** Story 4.4 completes active-session update behavior without duplicating these leaves.

### Story 4.4: Active-Session Update Finalization and Recovery

As a tester recording during an extension update,
I want every producer to finalize or declare its exact gap before the session is classified,
So that update continuity never turns incomplete evidence into a false success.

**Acceptance Criteria:**

**Given** Stories 4.2 and 4.3 are complete and an update/reload begins during an active Capture Session
**When** the lifecycle coordinator detects the version transition
**Then** it persists Stop intent, requests every selected producer to drain through the normal finalization protocol, and reconstructs the result from durable acknowledgements, health, and gaps after restart
**And** it never depends on Popup, HUD, toolbar, or service-worker memory surviving.

**Given** every selected producer finalizes without a committed gap
**When** reconciliation completes
**Then** the session is `ready` and the update notice states what was preserved and where to find it
**And** the user can open Review through the ordinary confirmed projection.

**Given** any selected producer fails, times out, loses permission, or leaves a committed gap
**When** reconciliation completes
**Then** the session is `partial`, exact affected streams/ranges and preserved evidence are recorded, and one recovery or Review-partial action is offered
**And** healthy evidence is never discarded or described as failed.

**Given** duplicate update events, repeated startup, a second update, or interrupted finalization occurs
**When** lifecycle processing repeats
**Then** idempotency keys and compare-and-swap revisions perform finalization once and reject stale completions
**And** terminated producers, alarms, listeners, provisional handles, and obsolete migration/finalization records are cleaned safely.

**Given** ready, partial, recoverable, failure, Popup-closed, and worker-restart paths pass the Shared Definition of Done
**When** traceability is finalized
**Then** FR-29 and its assigned atomic leaves are complete with Story 4.4 as sole parent-FR owner
**And** later release stories consume this evidence without claiming it again.

### Story 4.5: Reproducible Dependency and License Assurance

As a release owner,
I want immutable dependencies and byte-identical unsigned builds with complete license evidence,
So that the recorder and Viewer can be audited and reproduced before signing.

**Acceptance Criteria:**

**Given** Epics 1 through 3 and Story 4.4 are complete
**When** the release build runs twice from the same commit, immutable lockfile, toolchain image, locale, and source-date epoch
**Then** the unsigned extension and Viewer payloads are byte-identical and their hashes, source commit, toolchain, lockfile, and build inputs are recorded
**And** signing or store wrapping begins only after comparison passes.

**Given** the dependency and asset inventory is generated
**When** license and vulnerability policy is evaluated
**Then** every runtime, build-generated, font, icon, and copied-source dependency has an exact version, allowlisted license, required notice, SBOM entry, and vulnerability disposition
**And** unknown, unlicensed, incompatible, mutable, or unjustified moderate-or-higher risk blocks the release evidence.

**Given** install, build, inventory, comparison, or evidence generation fails
**When** the release job exits
**Then** it returns non-zero, preserves diagnostic artifacts without secrets, and produces no signable candidate
**And** temporary build roots, caches outside the declared inputs, and partial packages are cleaned.

**Given** the Shared Definition of Done and current-run verification verdict pass
**When** this release evidence is recorded
**Then** it owns only reproducibility/dependency/license atomic evidence
**And** it verifies but does not re-own any functional or UX criterion from Epics 1 through 3.

### Story 4.6: Signed Compatible Recorder and Viewer Publication Set

As a report sender and recipient,
I want recorder and Viewer artifacts published as one signed compatibility set,
So that I can verify they describe mutually supported formats before use.

**Acceptance Criteria:**

**Given** Story 4.5 provides byte-identical unsigned artifacts
**When** the release manifest is generated and signed
**Then** it contains extension and Viewer versions, supported Archive/protocol/IndexedDB ranges, artifact/SBOM/license hashes, signature algorithm, source commit, build inputs, and verification result hashes
**And** all values are derived from the current release candidate rather than hand-edited metadata.

**Given** the offline verifier receives the Viewer ZIP, checksum, signed manifest, signature, and pinned verification key
**When** any inventory, checksum, signature, key, version, or compatibility relation is invalid
**Then** it exits non-zero and creates no runnable directory
**And** it materializes Viewer only after the full set validates.

**Given** the official HTTPS support publication is staged
**When** upload or observability fails
**Then** the public channel pointer remains unchanged, the prior compatible Viewer stays available, and partial new artifacts are not advertised
**And** temporary staging objects are cleaned or retained only as immutable diagnostic evidence.

**Given** signing, offline verification, compatibility, tamper, rotation-history, and network-denied tests pass the Shared Definition of Done
**When** traceability is finalized
**Then** this story owns only publication/provenance leaves
**And** it does not re-own FR-25, FR-26, FR-27, FR-29, or FR-34.

### Story 4.7: Truthful Chrome Web Store and Public Policy Evidence

As a tester and store reviewer,
I want the submitted listing, permissions, privacy statements, screenshots, and reviewer instructions to match the shipped product,
So that installation consent and store review are based on truthful evidence.

**Acceptance Criteria:**

**Given** Story 4.5 provides the final candidate and prior product criteria have sole owners
**When** store evidence is assembled
**Then** the listing, single-purpose statement, privacy policy, Limited Use statement, data-use fields, permission explanations, support/privacy URLs, publisher contact, icons, real-product screenshots, reviewer steps, source maps where required, and rollback notes are complete and public where required
**And** every claim is compared with the versioned Data Inventory, signed permission matrix, manifest, and observed network-denied runtime behavior.

**Given** a placeholder/private URL, stale screenshot, missing permission explanation, inconsistent data class, hidden egress, remote code/resource, unreviewable package, missing contact, or unsupported claim is detected
**When** the submission gate runs
**Then** submission is blocked with the exact mismatched evidence and owning correction path
**And** no field is auto-corrected by copying an unverified product claim.

**Given** policy or store requirements change while the candidate is staged
**When** the evidence version changes
**Then** stale evidence is invalidated, the candidate remains unpublished, and prior public artifacts stay unchanged
**And** temporary reviewer credentials, draft uploads, and local screenshots are cleaned according to the release record.

**Given** the policy/store matrix passes the Shared Definition of Done
**When** traceability is reported
**Then** this story verifies existing FR-30/FR-31 and product evidence by reference only and owns only store/manual release leaves
**And** no earlier atomic product criterion receives a second owner.

### Story 4.8: Atomic Publication and Recoverable Rollback

As a release owner,
I want publication to advance atomically and retain a verified rollback path,
So that recorder and Viewer users never receive incompatible or irrecoverable release halves.

**Acceptance Criteria:**

**Given** Stories 4.6 and 4.7 have valid signed artifacts and store evidence
**When** the durable publication state machine advances
**Then** it stages immutable recorder and Viewer artifacts, verifies their compatibility and public observability, and advances the channel pointer only after both sides are valid
**And** each transition carries an idempotency key and compare-and-swap revision.

**Given** store publication succeeds but Viewer publication fails, Viewer succeeds but store fails, a retry occurs, or the coordinator stops
**When** reconciliation runs
**Then** the public channel remains on the last mutually compatible set and retry resumes from durable staged state without duplicating publication
**And** users receive no mixed compatibility claim.

**Given** rollback is required
**When** the retained prior artifact is selected
**Then** its hashes, signatures, compatibility ranges, store availability, Viewer availability, and policy evidence are revalidated before reproducible resubmission
**And** rollback never rewrites evidence or silently discards sessions created by the newer schema.

**Given** publication completes, rolls back, or is abandoned
**When** cleanup runs
**Then** obsolete mutable staging state is removed while immutable audit, signing, compatibility, and rollback artifacts are retained
**And** keys, credentials, and endpoints remain outside source and distributable packages.

**Given** success, every partial order, retry, restart, rollback, and tamper path passes the Shared Definition of Done
**When** traceability is evaluated
**Then** this story owns publication/rollback state-machine evidence only
**And** it does not re-own any earlier feature acceptance criterion.

### Story 4.9: Clean-Environment Release Acceptance

As a product owner and release reviewer,
I want one evidence-backed verdict produced from an empty environment,
So that release completion is decided by the approved contract rather than optimistic suite summaries.

**Acceptance Criteria:**

**Given** Story 4.8 has staged a mutually compatible release set
**When** a clean clone installs from the immutable lockfile and runs `yarn verify:release`
**Then** every manifest gate runs in canonical order and the new current-run verdict contains matching commit, manifest, lockfile, toolchain, run ID, completion time, and every required artifact hash
**And** a pre-existing, hand-edited, stale, incomplete, warning-bearing, or mismatched verdict is rejected.

**Given** the packaged extension and Viewer are loaded into fresh profiles
**When** final acceptance journeys execute
**Then** the capture/export/import/update/rollback paths and required recorder OS, Viewer browser, accessibility, privacy/security, hostile-Archive, performance, offline, package, permission, reproducibility, public-artifact, reviewer, and compatibility matrices produce referenced evidence
**And** the release report points to each earlier atomic owner instead of claiming its criterion again.

**Given** any required identifier is Provisional, Deferred, Unverified, duplicate-owned, missing manual evidence, or associated with an unresolved critical/high finding
**When** final verdict aggregation runs
**Then** it exits non-zero, marks the release incomplete, and forbids publication or channel advancement
**And** it preserves bounded diagnostic evidence while cleaning profiles, downloads, object URLs, temporary Archives, workers, and secrets.

**Given** all Shared Definition of Done gates and signed manual records pass
**When** the final report is emitted
**Then** it reports zero newly owned parent FRs and confirms FR-25→3.2, FR-26→3.5, FR-27→3.6, FR-29→4.4, and FR-34→4.2 as the sole parent completion owners
**And** completion evidence is immutable, reproducible, and linked to the exact published artifacts.
