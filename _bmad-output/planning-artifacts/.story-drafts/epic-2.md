# Epic 2: Tester Protects, Exports, and Manages Local Evidence

The Tester can understand evidence risk, apply reversible protection, export or safely retry a deterministic `.tracet`, manage local sessions and retention, and inspect privacy-safe diagnostics.

All stories depend on Epic 1. Within this epic the only allowed implementation dependencies are backward: `2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6`. Every story is complete only when it satisfies the shared Definition of Done required by the [global implementation contract](../epics.md#additional-requirements), including AD-15 and AD-20; those universal verification, quality, accessibility, security, and evidence gates are referenced rather than repeated below.

Parent-FR ownership is exclusive and exhaustive:

| Story | Sole parent-FR ownership | Atomic ownership |
| --- | --- | --- |
| 2.1 | FR-22 | AC-22.1 through AC-22.8 |
| 2.2 | FR-21, FR-23 | AC-21.1 through AC-21.6; AC-23.1 through AC-23.7 |
| 2.3 | FR-24 | AC-24.1 through AC-24.6 |
| 2.4 | FR-28 | AC-28.1 through AC-28.8 |
| 2.5 | FR-32 | AC-32.1 through AC-32.15 |
| 2.6 | FR-33 | AC-33.1 through AC-33.20 |

FR-21 and FR-23 intentionally share Story 2.2: an Archive cannot satisfy the required privacy gate before that gate exists, while a privacy-review story cannot satisfy manifest acknowledgement before the Archive exists. The combined vertical slice prevents both a forward dependency and an interim export bypass. Later stories may regression-test earlier criteria but do not re-own them.

### Story 2.1: Reversibly Protect Evidence in Review

As a Tester,
I want to exclude or redact sensitive evidence without modifying my original capture,
So that I can prepare a safer Report and still revise or undo my choices.

**Acceptance Criteria:**

**Given** a ready or partial Capture Session is open in Review
**When** the Tester excludes an individual event from the Report
**Then** that event is absent from the protected projection while remaining present in the immutable stored session
**And** the change is represented by a reversible review-change record. `[Owns: AC-22.1]`

**Given** an event contains a policy-permitted protectable field or value
**When** the Tester chooses `Redact value` and supplies an allowed replacement or redaction
**Then** the protected projection contains the replacement or redacted representation
**And** raw evidence is neither overwritten nor exposed by validation errors. `[Owns: AC-22.2]`

**Given** Review shows one or more Evidence Streams
**When** the Tester chooses `Exclude stream from report`
**Then** all records from that stream are excluded from the protected projection
**And** other streams and the source session are unchanged. `[Owns: AC-22.3]`

**Given** event, field/value, and stream protection changes exist
**When** Review saves, reloads, or reconstructs after a worker or page lifecycle interruption
**Then** IndexedDB persists ordered reversible change records under the canonical schema and Review reconstructs the same protected projection
**And** evidence records and media chunks remain immutable. `[Owns: AC-22.4, AC-22.5]`

**Given** one or more protection changes exist
**When** the Tester invokes `Undo last redaction`, undoes a chosen change, or confirms `Reset all redactions`
**Then** the corresponding projection change is reversed without changing raw evidence
**And** reset is cancel-safe and leaves the prior projection intact when cancelled. `[Owns: AC-22.6]`

**Given** the protected projection has exclusions or redactions
**When** Review renders an export preview or the Inspector performs any Copy action
**Then** both resolve through the same current protected-projection use case
**And** no UI, export-preparation, or copy path reads raw records as a fallback. `[Owns: AC-22.7, AC-22.8]`

**Given** a review-change record is malformed, stale, conflicts with the current revision, or cannot be persisted
**When** the operation is applied
**Then** it fails with a stable typed cause, retains the last confirmed projection and original evidence, and offers exactly one applicable retry or reload action
**And** it never reports the protection as saved.

**Given** the Tester uses keyboard-only navigation, 200% zoom, forced colors, reduced motion, or a supported screen reader
**When** entering redaction mode, operating `Redact value`, `Exclude event from report`, `Exclude stream from report`, Undo, Reset, Cancel, or closing a dialog
**Then** every action has the registered role/name, visible non-color focus, safe initial and return focus, and a deduplicated state announcement
**And** `Esc` exits redaction mode without silently undoing a change.

**Given** Review unmounts, a protection request is superseded, or a save fails
**When** cleanup runs
**Then** listeners, draft UI state, and in-flight resources are released
**And** only confirmed durable change records affect subsequent Copy, preview, or export behavior.

### Story 2.2: Confirm Privacy and Export a Self-Validating `.tracet`

As a Tester,
I want every Report to pass an explicit privacy summary and become a deterministic, integrity-described `.tracet`,
So that I know what I am releasing and can trust the produced file without depending on a future Viewer.

**Acceptance Criteria:**

**Given** Story 2.1 is complete and an exportable session is in Review
**When** the Tester starts `Export report` from any current entry point
**Then** the shared privacy-review operation presents `ExportReview` before any Archive bytes or download are produced
**And** the summary enumerates the included Evidence Streams. `[Owns: AC-21.1]`

**Given** the protected projection has policy warnings, redactions, exclusions, or Capture Health gaps
**When** the privacy summary is calculated
**Then** each outstanding sensitive-data warning names its stream and field class
**And** applied redactions and known capture gaps are listed from the same projection and health records. `[Owns: AC-21.2, AC-21.3]`

**Given** the privacy summary is visible
**When** the Tester has not selected `I have reviewed the privacy summary`, or an unresolved warning lacks its explicit acknowledgement
**Then** Archive production remains unavailable
**And** no alternate Review, Library, command, retry, or internal adapter path can bypass the same privacy-review operation. `[Owns: AC-21.4, AC-21.5]`

**Given** unresolved warnings remain and the Tester explicitly acknowledges them
**When** the privacy review is confirmed
**Then** an immutable, revision-bound privacy approval records the acknowledged warning identifiers and policy snapshot
**And** the resulting manifest records that acknowledgement without claiming the warnings were removed. `[Owns: AC-21.6]`

**Given** Archive feature code is about to be implemented
**When** the Phase 0 Archive spike record is checked
**Then** one maintained ZIP implementation is selected, license/vulnerability reviewed, pinned in the immutable lockfile, and proven to stream or remain within a measured memory bound for the 60-minute/2-GiB product limits
**And** absent or failing evidence blocks Archive feature code; whole-Archive buffering is not an unmeasured fallback.

**Given** a confirmed, revision-current privacy approval and protected projection
**When** the worker writes the `.tracet` through `src/infrastructure/archive/contract/`
**Then** the manifest declares Archive schema version and minimum Viewer version
**And** product, Archive, storage, and protocol versions remain independent values. `[Owns: AC-23.1]`

**Given** normalized entries are written
**When** the Archive is finalized
**Then** every entry has its declared size, compression metadata, checksum, and integrity algorithm identifier
**And** required normalized events and referenced media entries are present. `[Owns: AC-23.2, AC-23.5]`

**Given** the source session is ready, partial, degraded, or missing media
**When** its manifest is generated
**Then** it includes stream inventory, Capture Health, and every declared gap
**And** includes the privacy-policy snapshot, redaction count, and unresolved-warning count from the approved protected projection. `[Owns: AC-23.3, AC-23.4]`

**Given** a fixed session, fixed protected projection, fixed approval, and fixed Archive contract version
**When** the normalized JSON entries are exported repeatedly under the pinned serializer inputs
**Then** their bytes and ordering are stable
**And** the manifest contains product/Archive/storage/protocol versions, minimum Viewer version, stream inventory, health/gaps, privacy snapshot and counts, entry size/compression data, and integrity metadata. `[Owns: AC-23.6, AC-23.7]`

**Given** the temporary Archive has finalized but has not been offered for download
**When** the export-side validator independently reads the emitted entry table and manifest, validates required layout/schema/versions/sizes, recomputes every checksum, and compares protected-projection inventory and counts
**Then** download is enabled only after that self-validation succeeds
**And** validation uses the Archive contract directly, imports nothing into the product domain, renders no Archive content, and has no dependency on Epic 3 or the future Viewer.

**Given** privacy approval becomes stale, a source entry disappears, serialization fails, a checksum mismatches, the ZIP bound is exceeded, or self-validation fails
**When** export preparation stops
**Then** no `.tracet` is offered, the source session and protection changes remain intact, and the error names outcome, stable cause, preserved evidence, and one next action
**And** failure never falls back to raw evidence or a less-validated format.

**Given** ExportReview is used with keyboard, screen reader, 200% zoom, forced colors, or reduced motion
**When** focus enters, warnings are acknowledged, confirmation changes, or the surface closes
**Then** headings, stream/warning/redaction/gap lists, checkbox, plaintext disclosure, and actions have semantic names and deterministic focus/announcement behavior
**And** the pre-download copy states that `.tracet` is plaintext and protection depends on the chosen destination or storage.

**Given** export preparation completes, fails, is superseded, or Review unloads
**When** this story's preparation lifecycle ends
**Then** snapshot cursors, readers, worker requests, temporary writers, and object URLs owned by that attempt are closed or revoked
**And** no temporary Archive state becomes authoritative session evidence.

### Story 2.3: Complete, Cancel, and Retry Export Safely

As a Tester,
I want visible export progress with safe cancellation and retry,
So that a large Report never leaves me unsure whether my evidence or file is usable.

**Acceptance Criteria:**

**Given** Story 2.2 has accepted a current privacy approval
**When** Archive preparation begins
**Then** Review displays persistent staged progress for projection, entry writing, finalization, and self-validation
**And** indeterminate and determinate states never claim readiness early. `[Owns: AC-24.1]`

**Given** download has not yet been offered
**When** the Tester activates Cancel by pointer or keyboard
**Then** the active attempt receives an idempotent cancellation request and reaches a confirmed cancelled state
**And** no download is offered. `[Owns: AC-24.2]`

**Given** an attempt is cancelled, fails, loses its worker, or Review reloads mid-export
**When** lifecycle reconciliation runs
**Then** the source Capture Session, review changes, and confirmed privacy inputs remain intact and exportable
**And** a new attempt can be started without completing or reviving the stale attempt. `[Owns: AC-24.3]`

**Given** writing, finalization, or self-validation fails
**When** the failure is projected to Review
**Then** no partial or invalid file is presented as a Report
**And** the failure states the cause, preserved session data, and a single `Retry export` action. `[Owns: AC-24.4, AC-24.5]`

**Given** the Tester selects `Retry export`
**When** the prior privacy approval still matches the current session and protected-projection revisions
**Then** a fresh attempt starts from durable evidence and re-runs finalization and self-validation
**And** a stale approval routes back through ExportReview instead of being reused.

**Given** cancellation, failure, supersession, or successful delivery occurs
**When** terminal cleanup runs or is resumed after interruption
**Then** temporary delivery URLs are revoked, readers and writers are closed, incomplete output is removed, and attempt state reaches one idempotent terminal result
**And** the source Capture Session is never deleted. `[Owns: AC-24.6]`

**Given** export succeeds
**When** self-validation is complete
**Then** exactly one finalized `.tracet` download is offered with an unambiguous ready state
**And** later cleanup revokes its temporary delivery URL without changing the downloaded file or source session.

**Given** progress, cancellation, failure, retry, and completion are operated with keyboard or assistive technology
**When** the attempt changes stage or terminal state
**Then** controls retain logical focus, progress has an accessible name/value, announcements are deduplicated and correctly polite/assertive, and state is not conveyed by color or animation alone
**And** reduced motion and 200% reflow preserve every action.

### Story 2.4: Manage Sessions with Durable Deletion

As a Tester,
I want a truthful Session Library where I can reopen, rename, export, recover, or delete local captures,
So that I can manage evidence without hidden loss.

**Acceptance Criteria:**

**Given** Stories 2.1 through 2.3 are complete and local sessions exist
**When** `Session library` loads or reconstructs after a workspace/worker restart
**Then** each row shows status, date, duration, size, capture gaps, and export state from canonical projections
**And** loading, populated, storage-pressure, and resumable-deletion states do not hide pending evidence. `[Owns: AC-28.1]`

**Given** a readable session row
**When** the Tester opens it and later returns
**Then** Review opens that exact session
**And** the prior Library search/filter/focus context is restored. `[Owns: AC-28.2]`

**Given** a readable session row
**When** the Tester renames it with a valid title
**Then** the durable title and row update once under revision control
**And** invalid or failed input is retained with one corrective or retry action. `[Owns: AC-28.3]`

**Given** a session is exportable or has been exported before
**When** the Tester chooses export or re-export from `Session actions for {title}`
**Then** the flow enters the same ExportReview operation from Story 2.2 and the safe attempt lifecycle from Story 2.3
**And** Library has no direct Archive-producing bypass. `[Owns: AC-28.4]`

**Given** the Tester chooses `Delete session`
**When** the destructive confirmation opens
**Then** the alert dialog names the affected session and initially focuses `Cancel`
**And** it performs no deletion when cancelled. `[Owns: AC-28.5]`

**Given** deletion is confirmed for an eligible non-active, non-processing, non-recoverable session
**When** the common deletion use case runs
**Then** session, events, chunks, health, and review changes are removed in one transaction or a durable resumable tombstone records remaining work
**And** the row remains visible and is not announced deleted until durable completion. `[Owns: AC-28.6]`

**Given** a deletion is interrupted or cleanup fails
**When** Library reconciles now or after restart
**Then** the tombstoned row states what remains, exposes one `Retry deletion` action, and resumes idempotently without touching another session
**And** successful cleanup removes the row, updates storage use, and moves focus to the next actions control, previous actions control, or Library heading in that order.

**Given** no sessions exist after confirmed reconciliation
**When** Library renders
**Then** it states that there are no sessions and offers `Start recording`
**And** focus and keyboard order remain usable. `[Owns: AC-28.7]`

**Given** a session is corrupt or unreadable
**When** Library projects it
**Then** the row remains visible with `Recover` and `Delete` actions and a typed cause
**And** it is never silently omitted or treated as successfully deleted. `[Owns: AC-28.8]`

**Given** the Library is used at 768 px or wider, 200% zoom, forced colors, reduced motion, keyboard-only, or with a screen reader
**When** rows, overflow viewports, menus, dialogs, status changes, and focus restoration are exercised
**Then** the table remains semantically navigable, actions have exact row-specific names, state has text/non-color cues, and announcements occur once
**And** temporary menus, subscriptions, observers, and deletion handles are cleaned up on close or unmount.

### Story 2.5: Preview and Apply Local Retention

As a Tester,
I want to inspect storage and preview retention before explicitly enabling cleanup,
So that automatic deletion is transparent, selective, and recoverable.

**Acceptance Criteria:**

**Given** Story 2.4 is complete and Settings opens `Storage usage`
**When** storage projections load
**Then** Settings shows current Tracet storage use, the configured per-session budget, and largest sessions with Review/Delete routes
**And** Library storage pressure remains visible with a direct route here. `[Owns: AC-32.1, AC-32.7, AC-32.8]`

**Given** a new profile or one with no retained preference
**When** Settings initializes
**Then** `Automatically delete old sessions` is off and no cleanup is scheduled
**And** enabling it requires an explicit user opt-in. `[Owns: AC-32.2, AC-32.3]`

**Given** the Tester edits `Delete sessions older than (days)` and `Keep at least this many sessions`
**When** the rule is valid but not yet active
**Then** `Retention preview` states the exact rule and lists every currently affected session
**And** the preview excludes active, processing, and recoverable sessions. `[Owns: AC-32.4, AC-32.9, AC-32.11, AC-32.12, AC-32.13]`

**Given** the rule is invalid
**When** validation runs
**Then** entered values remain, `Retention rule is invalid` names each cause through its field, and enabling is blocked
**And** no candidate is deleted.

**Given** the Tester enables a valid previewed rule
**When** scheduled or immediate reconciliation selects candidates
**Then** policy re-evaluates eligibility against current durable lifecycle state before each deletion
**And** retention uses exactly the common transactional-or-tombstone deletion workflow introduced by Story 2.4. `[Owns: AC-32.15]`

**Given** manual deletion is invoked from Library or Settings
**When** deletion executes
**Then** it uses that same transactional-or-resumable-tombstone behavior
**And** it cannot route through a separate cleanup implementation. `[Owns: AC-32.6]`

**Given** a retention deletion leaves a tombstone or the worker/browser restarts
**When** the next alarm or startup reconciliation runs
**Then** cleanup resumes idempotently until complete and persistent stage progress remains visible
**And** no session disappears or is announced deleted before completion. `[Owns: AC-32.10]`

**Given** tombstone resumption fails
**When** reconciliation records the result
**Then** a typed recoverable failure persists with cause and preserved-session list
**And** `Retry retention cleanup` is the sole next action and never selects a different session. `[Owns: AC-32.14]`

**Given** automatic retention is enabled
**When** the Tester turns it off
**Then** future cleanup is disabled without deleting existing evidence or cancelling a deletion transaction already durably committed
**And** the resulting state is truthfully explained. `[Owns: AC-32.5]`

**Given** Settings retention is operated by keyboard, screen reader, forced colors, reduced motion, or at 200% zoom
**When** the switch, rule group, spinbuttons, preview, largest-session table, progress, failure, or retry states are used
**Then** exact roles/names, field errors, focus order, non-color cues, and deduplicated Settings announcements are preserved
**And** timers, alarms, observers, and repository cursors are closed or rescheduled idempotently when Settings unmounts or policy changes.

### Story 2.6: Inspect, Export, and Clear Privacy-Safe Diagnostics

As a Tester,
I want to inspect, download, and clear bounded local diagnostics separately from captured evidence,
So that I can seek support without silently disclosing my Report content or identity.

**Acceptance Criteria:**

**Given** Story 2.5 is complete and an operational event is eligible for diagnostics
**When** `src/policy/` sanitizes and stores it in the distinct diagnostics store
**Then** the record is bounded and limited to timestamp, product/schema versions, component, stable error/cause code, operation ID, retry count, duration, and bounded sanitized metadata
**And** stable error and cause codes are used. `[Owns: AC-33.1, AC-33.7, AC-33.11]`

**Given** any diagnostic record or metadata value crosses the policy boundary
**When** sanitization validates it
**Then** captured content, user-entered text, session title, tab title, host/origin, URL, permission tokens, and stable cross-session user/device identifiers are excluded before persistence
**And** an unknown or malformed field fails closed rather than being stored. `[Owns: AC-33.8, AC-33.16, AC-33.17, AC-33.18]`

**Given** diagnostics age or storage grows
**When** expiry and capacity reconciliation runs on write, startup, and the durable schedule
**Then** records older than seven days expire and oldest records are evicted before retained diagnostics exceed 10 MiB
**And** interruption resumes idempotently without touching captured-evidence stores. `[Owns: AC-33.9, AC-33.19]`

**Given** Settings is open
**When** version and support projections render
**Then** `Version information` exposes product, storage, protocol, Archive schema, and active privacy-policy versions
**And** `Tracet support` exposes the configured support contact and support URL. `[Owns: AC-33.4, AC-33.12, AC-33.13, AC-33.14, AC-33.15]`

**Given** the Tester activates `Review diagnostics`
**When** `Export diagnostics` opens
**Then** focus moves to its heading and `Diagnostic contents` lists every exact field and value that would be downloaded
**And** disclosure states the captured-evidence/user-text exclusions, seven-day expiry, and 10-MiB cap. `[Owns: AC-33.2]`

**Given** the inspected contents are accepted
**When** the Tester activates `Prepare diagnostics`
**Then** persistent staged progress prepares a bounded local bundle in a documented format distinct from `.tracet`
**And** `Download diagnostics` is disabled until that exact inspected bundle is ready. `[Owns: AC-33.3, AC-33.5]`

**Given** diagnostics are prepared and downloaded under a browser network observer
**When** the full inspect/prepare/download flow completes
**Then** no network request, beacon, upload, telemetry call, or remote resource occurs
**And** the ready local file contains no field or record absent from the inspected bundle. `[Owns: AC-33.6]`

**Given** diagnostic preparation fails, is cancelled, loses its worker, or Settings reloads
**When** lifecycle reconciliation runs
**Then** no partial bundle is offered, the error states cause and whether diagnostic data was preserved, and `Retry diagnostics` is the sole next action
**And** temporary writers, delivery URLs, snapshots, and worker resources are cleaned up or resumed idempotently.

**Given** retained diagnostics exist
**When** the Tester activates `Clear diagnostics`
**Then** an alert dialog named `Clear diagnostics` initially focuses `Cancel` and makes no change when cancelled
**And** confirmation deletes every retained diagnostic record before completion is shown. `[Owns: AC-33.10, AC-33.20]`

**Given** clearing is interrupted or fails
**When** Settings reconciles
**Then** remaining records are stated truthfully, a resumable failure exposes only `Retry clearing diagnostics`, and success is withheld until the store is empty
**And** successful clearing closes the dialog, moves focus to `Review diagnostics`, and renders the empty/minimal diagnostics state.

**Given** diagnostics workflows are used with keyboard, screen reader, forced colors, reduced motion, or at 200% zoom
**When** the dialog, contents list, progress, download, clear confirmation, failures, or close action are operated
**Then** exact registered names, safe initial/return focus, visible non-color state, and deduplicated Settings announcements are preserved
**And** closing `Export diagnostics` returns focus to `Review diagnostics`.
