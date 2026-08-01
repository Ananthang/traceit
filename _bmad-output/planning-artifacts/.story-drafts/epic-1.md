## Epic 1: Tester Captures and Investigates a Trustworthy Local Session

The Tester can configure, consent to, select a source for, record, control, stop, recover, and locally investigate a durable synchronized Capture Session containing every enabled Evidence Stream.

### Story 1.1: Bootstrap the Verified Local Product Foundation

As a tester,
I want every Tracet surface to start from one verified local foundation,
So that later capture behavior is consistent, accessible, reviewable, and free of hidden runtime services.

**Acceptance Criteria:**

**Given** a clean repository with no inherited application code
**When** the bootstrap is installed and built
**Then** it contains the pinned Node, Yarn, TypeScript, React, Vite, Tailwind, Vitest, Playwright, Testing Library, and accessibility toolchain from the final Architecture Spine with one immutable lockfile and Corepack `packageManager` declaration
**And** it exposes independent Manifest V3 service-worker, Popup, HUD/content, Workspace, Settings, offscreen-recorder, and standalone Viewer build entries without sibling-surface imports.

**Given** the architecture dependency contract
**When** the source tree is inspected
**Then** ports-and-adapters boundaries, strict Google TypeScript settings, canonical MIT license/package metadata, local-only runtime assets, and the source-owned directory seed are present
**And** no product bundle contains remote code, analytics, a SonarQube endpoint, scanner credential, or runtime scanner dependency.

**Given** the approved visual and interaction foundation
**When** the bootstrap UI is generated
**Then** finalized light/dark/forced-colors tokens, local Inter and JetBrains Mono assets, the approved focus and operational-state grammar, and the first required shadcn primitives backed by Radix behavior are source-controlled under the project UI boundaries
**And** shadcn CLI 4.8.2 is bootstrap-only, generated components become project-owned source, Lucide React 1.27.0 is the sole React UI icon library, and Chrome package icons remain separate local brand assets.

**Given** the repository verification contract
**When** local and CI verification run from a clean checkout
**Then** `tools/verification/manifest.ts` enumerates the applicable production and verification inputs, emits a schema-validated verdict bound to the current commit, lockfile, toolchain, run, and evidence hashes, and makes deterministic local verification the sole merge/release authority
**And** unit, coverage, boundary, build, built-extension browser, real IndexedDB, worker-suspension, accessibility-smoke, trace retention, and clean-profile test layers are runnable without SonarQube.

**Given** bootstrap generation, install, build, or verification fails
**When** the failure is reported or the command is retried
**Then** the result names the incompatible pin, missing input, boundary violation, or failed evidence stage and exits non-zero without a success verdict
**And** generated output can be removed and regenerated without deleting source-owned assets, license files, the immutable lockfile, or retained failure evidence.

**Given** Story 1.1 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes without copying or weakening that contract in this story
**And** Story 1.1 claims no primary functional requirement; it supplies only the bounded foundation required by later Epic 1 stories.

### Story 1.2: Define the Validated Runtime Protocol

As a tester,
I want Tracet's extension contexts to exchange only validated commands and facts,
So that an invalid or hostile message cannot change my session.

**Acceptance Criteria:**

**Given** Story 1.1 is complete
**When** Story 1.2 begins
**Then** its implementation depends only on Story 1.1
**And** `src/protocol/contract.ts` is the sole owner of the versioned envelope, command/event discriminants, runtime validators, and generated types required by the current story.

**Given** a valid command or committed event crosses a runtime boundary
**When** a handler receives it
**Then** protocol version, message type, source, destination, sender identity, session binding, and payload are validated before any side effect
**And** page-bridge traffic additionally validates origin, `window` source, and the current per-session nonce.

**Given** a malformed, unknown-version, unknown-type, misrouted, spoofed, duplicated, or out-of-order message
**When** validation runs
**Then** it returns a stable typed error with explicit retryability and performs no persistence, permission, navigation, source, or lifecycle effect
**And** no unvalidated Chrome, DOM, `MediaStream`, or host-page value escapes into domain signatures.

**Given** a sender, receiver, tab, or worker disappears during delivery
**When** the protocol operation settles or is retried
**Then** pending transport state is released, the durable domain state remains authoritative, and a repeated idempotent request can be handled safely
**And** no long-lived port becomes the only durability mechanism.

**Given** Story 1.2 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** Story 1.2 claims no primary FR ownership and no behavior from a future story.

### Story 1.3: Establish Durable Session Lifecycle Truth

As a tester,
I want one durable and conflict-safe session lifecycle,
So that duplicate commands or disappearing extension processes cannot create contradictory recording states.

**Acceptance Criteria:**

**Given** Stories 1.1 and 1.2 are complete
**When** Story 1.3 begins
**Then** it depends only on those completed stories
**And** it creates only the session, selected-stream health, consent-link, and projection records required for the lifecycle outcome, using `schema.ts` as the sole IndexedDB schema owner.

**Given** a lifecycle or entity command with an idempotency key and expected revision
**When** the state machine applies a legal transition
**Then** the repository commits the transition through compare-and-swap exactly once and exposes one runtime-validated current-session/health projection
**And** lifecycle status and orthogonal Capture Health cannot overwrite or contradict one another.

**Given** a stale revision, duplicate key, concurrent command, illegal transition, or interrupted transaction
**When** mutation is attempted
**Then** the operation returns a stable typed result with no partial record set and no component-local lifecycle truth
**And** retry reconstructs the result from durable state rather than assuming process memory survived.

**Given** the schema is opened after an upgrade, failed migration, or newer-schema downgrade attempt
**When** persistence initializes
**Then** forward migrations are tested and preserve prior data on failure, while older code refuses writes to a newer schema
**And** abandoned transactions, handles, and projections are closed or invalidated cleanly.

**Given** Story 1.3 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** Story 1.3 claims no primary FR; it completes the durable lifecycle and projection contract in its own scope.

### Story 1.4: Synchronize and Reliably Deliver Evidence

As a tester,
I want every evidence item to use one clock and retry safely,
So that later investigation remains ordered without silent loss or duplicates.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.3 are complete
**When** Story 1.4 begins
**Then** it depends only on those earlier stories
**And** its exact primary FR ownership is FR-11 and FR-17.

**Given** a producer emits evidence
**When** the record is normalized and appended
**Then** it carries source epoch time, monotonic session offset, producer identity, increasing sequence, and calibration identity
**And** equal offsets use the fixed lifecycle, Marker/action, console, then network-completion order without rewriting stored source timestamps.

**Given** a batch is committed
**When** acknowledgement advances
**Then** it advances only through the highest contiguous durable sequence, atomically with all preceding records or explicit range gaps
**And** producers retain unacknowledged items in a bounded queue and discard them only after the contiguous acknowledgement.

**Given** an identical replay, conflicting replay, queue overflow, missing range, interrupted write, or calibration change
**When** delivery resumes
**Then** identical replay is an idempotent success, conflicting identity is an integrity error, and loss is represented by a durable range-specific gap
**And** retry queues, transactions, and stale calibration resources are bounded and released without claiming complete evidence.

**Given** Story 1.4 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** only FR-11 and FR-17 receive primary Covered verdicts from this story.

### Story 1.5: Audit Chrome Capabilities, Permissions, and Capture Bounds

As a tester,
I want Tracet to prove browser support and permission necessity before capture,
So that unsupported or excessive access fails honestly before my evidence is at risk.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.4 are complete
**When** the bounded Phase 0 capability audit runs
**Then** it records the active-tab/offscreen and display-picker paths, exact minimum supported Chrome version, required versus optional permissions, denial and revocation behavior, and the user-gesture constraints for each path
**And** it records reproducible evidence for the provisional 60-minute and 2-GiB session bounds before dependent limit behavior is implemented.

**Given** a candidate manifest permission
**When** it is compared with implemented call sites and the Data Inventory
**Then** every retained permission has one necessary capability, point-of-use behavior, revocation test, in-product explanation, and store justification
**And** unused permissions, broad host patterns, or permissions without evidence are rejected.

**Given** an API, permission, branded-Chrome scenario, offscreen capability, audio path, or reference workload is unavailable or fails
**When** the audit produces its verdict
**Then** the affected capability is marked unsupported or blocked with evidence and no speculative product minimum or permission list is emitted
**And** temporary profiles, streams, permissions, fixtures, and benchmark artifacts are cleaned while failure traces are retained.

**Given** Story 1.5 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** Story 1.5 claims no primary FR; it completes the capability, permission, and limit audit evidence in its own scope.

### Story 1.6: Persist Versioned Consent Policy and Evidence

As a tester,
I want my collection consent to be versioned and durable,
So that stale, missing, or installation-only consent cannot authorize evidence collection.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.5 are complete
**When** Story 1.6 begins
**Then** it depends only on those completed stories
**And** `src/policy/` owns the Data Inventory, disclosure version, per-class consent-validity rules, and only the minimal `consents` schema/repository needed now.

**Given** affirmative in-product consent for selected data classes
**When** consent persistence succeeds
**Then** the durable record includes policy version, selected classes, timestamp, and product version and can be checked independently of UI state
**And** pre-install consent, an unselected class, or an affected material policy change never counts as current collection consent.

**Given** policy is missing, a record is malformed or stale, persistence fails, policy changes during the write, or a selected class lacks consent
**When** authorization is evaluated
**Then** the result fails closed with a stable typed cause and retryability and creates no active session or evidence
**And** incomplete writes and stale consent projections are rolled back or invalidated without deleting unrelated valid consent.

**Given** Story 1.6 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** Story 1.6 claims no primary FR; it completes the versioned policy and durable-consent repository contract in its own scope.

### Story 1.7: Contain Storage Pressure with Durable Gap Journals

As a tester,
I want quota pressure to degrade only affected streams and preserve known loss,
So that storage exhaustion never silently destroys useful evidence.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.6 are complete
**When** Story 1.7 begins
**Then** it depends only on those earlier stories
**And** its exact primary FR ownership is FR-19.

**Given** readiness is computed before Start
**When** `StoragePressurePort` evaluates the configured storage policy
**Then** it reports current headroom and budget and preallocates fixed-size per-selected-stream gap journals plus one terminal slot before a session can activate
**And** automatic deletion remains off unless a prior explicit retention policy exists.

**Given** quota headroom falls through a warning threshold or a producer cannot append
**When** pressure handling runs
**Then** the policy emits one durable warning or opens an explicit range gap and stops only the saturated producer while healthy streams continue
**And** it never overwrites acknowledged evidence or reports the session complete while a gap remains.

**Given** preallocation, quota estimation, journal append, or cleanup fails
**When** the operation settles
**Then** Start is blocked or the affected producer becomes explicitly unavailable/degraded with one typed next action
**And** reserved slots, abandoned transactions, and temporary estimates are released without selecting active, processing, or recoverable sessions for deletion.

**Given** Story 1.7 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** only FR-19 receives its primary Covered verdict from this story.

### Story 1.8: Present Truthful Capture Readiness and Options

As a tester,
I want to understand the target, options, permissions, and blockers before Start,
So that I can configure capture and correct one real problem at a time.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.7 are complete
**When** Story 1.8 begins
**Then** it depends only on those stories
**And** its exact primary FR ownership is FR-1, FR-2, and FR-30.

**Given** the Popup computes readiness
**When** durable state and current capability probes settle
**Then** Ready displays sanitized target, permission status, storage headroom/budget, session title input, and every selected evidence stream in the registered order
**And** each video, audio, console, network metadata, network body, and action option is independently controllable or remains visible with its exact unavailable reason.

**Given** a blocking probe, unsupported/restricted page, denied or revoked permission, unavailable policy, invalid title, stale result, or storage failure
**When** Ready renders
**Then** Start remains blocked only for a current blocking issue and each issue exposes exactly one registered corrective action with stable focus
**And** stale probes cannot replace a newer durable projection or falsely enable collection.

**Given** no stored preferences, a popup close/reopen, or settings hydration
**When** options are restored
**Then** network bodies and typed values default off, preferences remain non-evidence state, and no disabled adapter is installed
**And** subscriptions, pending probes, object URLs, and transient Popup state are cleaned on unmount without changing durable lifecycle truth.

**Given** Story 1.8 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** only FR-1, FR-2, and FR-30 receive primary Covered verdicts from this story.

### Story 1.9: Acquire a Provisional Source in the Trusted Task

As a tester,
I want source selection to preserve my browser gesture without starting collection,
So that consent can become durable without losing the browser-authorized source action.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.8 are complete
**When** Story 1.9 begins
**Then** it depends only on those earlier stories
**And** one immutable `SourceSelectionPort` attempt owns the capability-tagged `active_tab` or `display_picker` path.

**Given** a trusted `Agree and choose source` activation
**When** source acquisition begins
**Then** the active-tab path requests its one-use capability immediately or the display-picker path invokes `getDisplayMedia` immediately in the same task
**And** the result remains provisional capability state with no session creation, recorder attachment, producer start, or evidence persistence.

**Given** cancellation, denial, expiry, supersession, revision mismatch, popup/context loss, duplicate completion, or the 30-second post-acquisition deadline
**When** the attempt settles
**Then** it returns one stable typed outcome and disposes the stream ID or stops every provisional track exactly once
**And** no late callback can attach to a different attempt or create an active session.

**Given** Story 1.9 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** Story 1.9 claims no primary FR; it completes the provisional source-attempt contract in its own scope.

### Story 1.10: Record Bounded Checksummed Media

As a tester,
I want selected video and optional audio recorded in bounded durable chunks,
So that a long session cannot depend on one in-memory blob or a service-worker lifetime.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.9 are complete
**When** Story 1.10 begins
**Then** it depends only on those stories
**And** the active-tab offscreen recorder and capability-gated display-picker recorder implement one `RecorderPort` contract exercised through its isolated use-case and browser harness without exposing a partial product UI.

**Given** an authorized provisional source and selected media configuration
**When** recorder attachment is allowed by the coordinator
**Then** the selected runtime alone owns `MediaStream` and `MediaRecorder`, emits short checksummed chunks on the session clock, and persists them directly through the media repository
**And** audio is off by default and cannot attach without explicit selection and current class consent.

**Given** chunk write failure, recorder error, track end, backpressure, duplicate offscreen creation, terminated offscreen context, or source loss
**When** the adapter handles the condition
**Then** it reports a typed stream-health/gap outcome without moving complete media, Base64, or numeric-array binaries through Chrome messaging
**And** it stops tracks, releases audio contexts/object URLs, closes unused offscreen documents, and preserves every committed chunk.

**Given** Story 1.10 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** Story 1.10 claims no primary FR; it completes the bounded recorder and media-repository adapter contract in its own scope.

### Story 1.11: Consent and Start One Authorized Capture Session

As a tester,
I want to review collection, consent, choose a source, and start exactly one session,
So that no capture begins without my informed action and a durable authorization record.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.10 are complete
**When** Story 1.11 begins
**Then** it depends only on those completed stories
**And** its exact primary FR ownership is FR-4, FR-5, FR-15, and FR-31.

**Given** first capture, affected policy change, or a newly selected unconsented class
**When** the tester activates Start and reviews Consent
**Then** the full-Popup surface names every selected class, purpose, default, local persistence, sensitivity, export behavior, and applicable risk before exposing `Back` and `Agree and choose source`
**And** `Back` returns to Ready with no session, source, or evidence.

**Given** the tester activates `Agree and choose source`
**When** consent persistence and capability-specific source selection run concurrently in the trusted task
**Then** session/health creation and recorder attachment occur atomically only after the exact consent record commits and source confirmation succeeds
**And** the resulting session records immutable selected configuration and is the sole active session in the browser profile.

**Given** persistence failure, stale policy, picker cancellation, permission denial, provisional-source disposal, duplicate Start, active session elsewhere, context loss, or attachment failure
**When** Start settles
**Then** it creates no second or partially active session, collects no evidence before authorization, and exposes the registered typed Ready/Consent outcome with one next action
**And** provisional tracks/capabilities, partial health records, pending announcements, and attempt resources are disposed while successfully persisted consent may remain after source cancellation.

**Given** consent commits and Start succeeds
**When** the canonical transition is announced or the Popup rehydrates
**Then** each event/revision announcement occurs once, initial hydration does not repeat it, and the Popup renders only the durable active projection
**And** selected video and explicitly selected audio begin bounded chunk persistence through Story 1.10's verified adapter.

**Given** Story 1.11 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** only FR-4, FR-5, FR-15, and FR-31 receive primary Covered verdicts from this story.

### Story 1.12: Capture Privacy-Filtered Console Evidence

As a tester,
I want console output captured with useful context but without unsafe serialization,
So that developers can inspect failures without Tracet corrupting the page or persisting forbidden values.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.11 are complete
**When** Story 1.12 begins
**Then** it depends only on those stories
**And** its exact primary FR ownership is FR-12.

**Given** console capture is selected for an active authorized session
**When** supported console methods are called
**Then** the adapter preserves native `this`, arguments, result/error behavior, and timing while emitting level, safely serialized arguments, source context when available, and synchronized timestamp
**And** capture policy, depth/item/string/byte bounds, secret exclusions, and explicit truncation classifications apply before emission.

**Given** repeated injection, SPA navigation, BFCache restoration, hostile values, getters, cycles, oversized data, bridge traffic, pause, or stop
**When** the adapter processes or tears down
**Then** it emits no Tracet self-activity, duplicates, raw credentials, or unrestricted values and reports unavailable/truncated/gap state honestly
**And** it restores every wrapped native exactly once and releases listeners, queues, and page-bridge state without affecting healthy streams.

**Given** Story 1.12 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** only FR-12 receives its primary Covered verdict from this story.

### Story 1.13: Capture Privacy-Filtered Fetch and XHR Evidence

As a tester,
I want network failures captured with bounded, sanitized details,
So that developers can diagnose requests without storing credentials or unrestricted bodies.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.12 are complete
**When** Story 1.13 begins
**Then** it depends only on completed earlier stories
**And** its exact primary FR ownership is FR-13.

**Given** fetch or XHR occurs in an authorized active session
**When** network metadata capture is enabled
**Then** method, policy-sanitized URL, timing, outcome/status, and approved headers are emitted on the common clock without changing request/response behavior
**And** authentication/cookie/proxy/API-key material is excluded before persistence.

**Given** body capture is explicitly selected and currently consented
**When** a body is considered
**Then** only same-origin textual `text/*`, JSON, XML, or URL-encoded content within 256 KiB per body and 10 MiB per session is read
**And** multipart, binary, media, compressed, cross-origin, credential, authentication-endpoint, oversized, or unrecognized bodies are excluded with exact classifications.

**Given** rejection, abort, timeout, streaming response, malformed headers, repeated injection, navigation, pause, stop, or adapter failure
**When** the network operation settles or the adapter cleans up
**Then** the page-visible result/timing remains unchanged, capture records the truthful available outcome or durable gap, and healthy streams continue
**And** native fetch/XHR behavior, listeners, body readers, buffers, and policy counters are restored or released without retaining raw payloads.

**Given** Story 1.13 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** only FR-13 receives its primary Covered verdict from this story.

### Story 1.14: Capture Safe Actions, Navigation, and Markers

As a tester,
I want meaningful interactions and navigation aligned with my session,
So that a developer can reconstruct what happened without receiving passwords or unrestricted typed content.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.13 are complete
**When** Story 1.14 begins
**Then** it depends only on those completed stories
**And** its exact primary FR ownership is FR-14.

**Given** action capture is selected for an authorized active session
**When** meaningful click, submit, scroll milestone, navigation, or Marker events occur
**Then** bounded semantic target/context data and synchronized timestamps are emitted with stable identity and deterministic order
**And** scroll throttling, self-capture exclusion, field classification, and policy apply before emission.

**Given** a password, file input, browser credential, unrestricted DOM text, typed value without explicit opt-in, closed shadow content, cross-origin content, or unsupported target
**When** action serialization is attempted
**Then** forbidden content is never persisted and the event is excluded, sanitized, truncated, or unavailable with an explicit classification
**And** capture does not block, reorder, duplicate, or cancel the host-page interaction.

**Given** reinjection, SPA route change, back/forward cache restore, pause, stop, page teardown, or listener failure
**When** the adapter lifecycle changes
**Then** listeners remain idempotent, navigation loss produces an explicit gap where required, and Markers already committed remain durable
**And** every listener, observer, timer, and bridge hook is removed or re-established exactly once without touching unrelated streams.

**Given** Story 1.14 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** only FR-14 receives its primary Covered verdict from this story.

### Story 1.15: Control Capture and Understand Stream Health

As a tester,
I want one accessible HUD for elapsed time, pause, resume, Markers, and health,
So that I can control capture while understanding exactly which evidence remains trustworthy.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.14 are complete
**When** Story 1.15 begins
**Then** it depends only on those earlier stories
**And** its exact primary FR ownership is FR-6, FR-7, and FR-8.

**Given** an authorized active session
**When** the HUD is injected
**Then** one closed Shadow DOM `RecorderControlBar` shows elapsed active time, Pause, Add Marker, Stop handoff, and overall/per-stream Capture Health from durable projections
**And** host CSS/CSP, extreme z-index, transformed roots, writing inheritance, or keyboard handlers cannot alter its semantics or trap host-page interaction.

**Given** the tester activates Pause or Resume
**When** the idempotent command is committed
**Then** every enabled media and telemetry producer halts or resumes on the same session timeline, paused time is excluded from elapsed active time, and repeated/stale commands do not fork state
**And** the HUD announces the confirmed durable transition once rather than optimistically inventing state.

**Given** one producer fails, permission is revoked, a page becomes restricted/cross-origin, or a command cannot complete
**When** health rolls up
**Then** only affected capabilities become unavailable/degraded, healthy streams continue, gaps and preserved evidence are named, and exactly one applicable action is offered
**And** no success state or color-only cue hides a warning.

**Given** HUD hide/move/restore, navigation, reinjection, pause, session end, or tab teardown
**When** the HUD lifecycle changes
**Then** focus returns predictably, movement has keyboard equivalence, and no duplicate HUD/listener/announcement remains
**And** injected nodes, observers, shortcuts, timers, and Shadow DOM resources are removed without mutating the host page permanently.

**Given** Story 1.15 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** only FR-6, FR-7, and FR-8 receive primary Covered verdicts from this story.

### Story 1.16: Stop Safely, Enforce Limits, and Enter Review

As a tester,
I want Stop and safety limits to finalize through one durable path,
So that my session opens for Review with complete or explicitly partial evidence.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.15 are complete
**When** Story 1.16 begins
**Then** it depends only on those stories
**And** its exact primary FR ownership is FR-9 and FR-10.

**Given** the tester activates Stop
**When** finalization begins
**Then** Stop intent is persisted before producer notification, the UI shows a non-success finalizing state, and each selected producer finalizes or records an unavailable/failure gap
**And** status becomes `ready` only when every selected stream completes without a committed gap and becomes `partial` when any selected stream has one.

**Given** active duration or storage growth reaches configured warning thresholds
**When** usage reaches 80% or 90%
**Then** each threshold warns once with current usage, limit, preserved evidence, and next action
**And** reaching either hard bound invokes the same durable Stop/finalize path with a stable typed limit reason.

**Given** duplicate Stop, producer timeout, recorder failure, storage pressure, worker interruption, context loss, or finalization transaction failure
**When** finalization retries
**Then** idempotency prevents duplicate records, committed evidence remains preserved, incomplete work remains recoverable, and no false Review-ready state appears
**And** media tracks, adapters, queues, source capabilities, offscreen documents, and timers close only after their durable outcome is recorded or explicitly gapped.

**Given** finalization reaches a durable terminal result
**When** navigation occurs
**Then** the Workspace opens the local Review operational shell for that exact session and initial focus lands on the Review heading
**And** the HUD and active toolbar projection stop without deleting the finalized session.

**Given** Story 1.16 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** only FR-9 and FR-10 receive primary Covered verdicts from this story.

### Story 1.17: Reconstruct Capture After Popup and Worker Loss

As a tester,
I want active capture to survive Popup closure and service-worker suspension,
So that extension process lifetime cannot silently erase or contradict my session.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.16 are complete
**When** Story 1.17 begins
**Then** it depends only on those earlier stories
**And** its exact primary FR ownership is FR-16.

**Given** the Popup closes or the service worker is deterministically terminated during recording, pause, degradation, or finalization
**When** the Popup/worker starts again
**Then** listeners are registered synchronously and current session, elapsed time, selected streams, lifecycle, health, acknowledgements, and pending intent are reconstructed from durable repositories
**And** the Popup, toolbar, and HUD converge on the same revision without a keepalive port or module-level truth.

**Given** an offscreen recorder still exists, was terminated, or reports a state that conflicts with storage
**When** recovery reconciliation runs
**Then** the durable session and repository acknowledgements decide the next idempotent command, preserving or explicitly gapping evidence
**And** duplicate contexts, stale ports, expired capabilities, and orphaned listeners are closed without stopping a healthy authoritative recorder.

**Given** restart occurs during a transaction, unacknowledged delivery, source loss, or limit-triggered Stop
**When** processing resumes
**Then** acknowledged records are never duplicated or lost and ambiguous intervals become durable gaps rather than success assumptions
**And** retry resources remain bounded and are released after convergence.

**Given** Story 1.17 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** only FR-16 receives its primary Covered verdict from this story.

### Story 1.18: Recover or Resolve an Interrupted Session

As a tester,
I want clear choices for a session that did not finalize cleanly,
So that I can recover useful evidence, review an honest partial result, or delete it safely.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.17 are complete
**When** Story 1.18 begins
**Then** it depends only on those completed stories
**And** its exact primary FR ownership is FR-18.

**Given** startup finds a nonterminal session with no healthy authoritative runtime
**When** recovery classification runs
**Then** it derives the exact preserved evidence, missing ranges, selected-stream outcomes, and legal next transitions from durable records
**And** the Popup exposes only applicable `Recover session`, `Review partial session`, or `Delete session` actions.

**Given** Recover is selected and the source/runtime can be restored safely
**When** recovery commits
**Then** it resumes through the existing lifecycle revision and acknowledgement watermarks without duplicate evidence
**And** any unverifiable interruption interval is recorded as a gap before healthy capture continues.

**Given** Review Partial or Delete is selected, recovery is impossible, or a recovery attempt fails
**When** the action settles
**Then** Review Partial finalizes with explicit gaps, while Delete uses the resumable tombstone path and never removes an active or still-recoverable session accidentally
**And** failed cleanup preserves the row, names pending data, and exposes one retry action without a false success announcement.

**Given** Story 1.18 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** only FR-18 receives its primary Covered verdict from this story.

### Story 1.19: Investigate Playback and Evidence in Local Review

As a tester,
I want synchronized playback, timeline, evidence filters, and structured inspection,
So that I can understand what happened before deciding how to protect or export it.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.18 are complete
**When** Story 1.19 begins
**Then** it depends only on those earlier stories
**And** it adds no primary FR ownership; it owns only the atomic Review identifiers assigned to playback, timeline, filtering, evidence-grid, and Inspector behavior.

**Given** a finalized or partial local session opens in Review
**When** media and evidence projections load
**Then** a native video element, one PlaybackControlBar, fixed-geometry synchronized timeline, health/gap lanes, filter controls, accessible Evidence grid, and structured Inspector render from the canonical read model
**And** selection, seeking, playback, filtering, and common-clock tie ordering remain consistent without reading raw persistence shapes in UI components.

**Given** 10,000 events, filtering, virtualization, keyboard navigation, viewport mode changes, 200% zoom, forced colors, or reduced motion
**When** the tester investigates
**Then** the grid remains one tab stop with stable logical selection/counts, timeline geometry remains fixed, contained regions own necessary scrolling, and focus remains on the active control or Review heading
**And** Copy reads the current protected projection baseline rather than raw records.

**Given** missing/corrupt media, an unavailable stream, committed gap, read failure, stale selection, or empty filter result
**When** Review renders the condition
**Then** preserved evidence remains usable, the outcome/cause/gap/next action are stated, and no complete or safe claim is shown incorrectly
**And** media object URLs, workers, observers, virtualized rows, and subscriptions are released on session change or unmount without mutating evidence.

**Given** Story 1.19 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes
**And** every atomic Review identifier assigned to this story becomes Covered without claiming FR-20 or relying on later completion evidence.

### Story 1.20: Edit Session Context and Markers in Review

As a tester,
I want to name the session, add context, and refine Markers in local Review,
So that the complete investigation accurately identifies the reproduced problem.

**Acceptance Criteria:**

**Given** Stories 1.1 through 1.19 are complete
**When** Story 1.20 begins
**Then** it depends only on those completed stories
**And** its exact primary FR ownership is FR-3 and FR-20.

**Given** the tester enters or changes a pre-capture title, Review title, or optional short context
**When** the edit is validated and saved
**Then** whitespace is trimmed, the approved grapheme limit and control-character policy are enforced, an untitled session uses its deterministic start-time name, and the durable projection updates without losing the session
**And** invalid input preserves the user's edit, names the cause, and does not overwrite the last valid value.

**Given** the tester adds or edits a Marker in Review
**When** the Marker command commits
**Then** it uses the common session clock, stable identity, revision conflict detection, and deterministic timeline ordering and immediately updates the timeline/evidence projection
**And** repeated, stale, out-of-range, or conflicting edits return a typed result without duplicate or partial Marker state.

**Given** title/context/Marker persistence is interrupted, Review changes session, or the Workspace closes
**When** cleanup and rehydration occur
**Then** committed edits reconstruct from durable state, unsaved invalid edits are not mistaken for saved data, and logical focus returns to the edited control or registered alert
**And** pending transactions, debounced work, subscriptions, and temporary editor state are canceled without altering media or evidence records.

**Given** the tester completes playback, seeking, filtering, inspection, title/context editing, and Marker editing for a finalized or partial session
**When** the local Review outcome is evaluated
**Then** every FR-20 capability is available through the source-owned accessible Workspace and every gap/unavailable stream remains explicit
**And** no protection, export, Library, retention, diagnostics, Viewer, or update feature from a future epic is required for this local investigation to function.

**Given** Story 1.20 is ready for completion
**When** the Shared Completion Contract is evaluated
**Then** every applicable global gate passes with zero provisional or future-owned completion evidence
**And** only FR-3 and FR-20 receive primary Covered verdicts from this story.
