# Reconciliation — RECREATION-ARCHITECTURE.md

## Scope

Input reconciled:

- `RECREATION-ARCHITECTURE.md` (authoritative for `ARCH-*`)

Compared with:

- `prds/prd-traceit-2026-07-28/prd.md`
- `prds/prd-traceit-2026-07-28/addendum.md`

This review checks whether product-relevant architecture intent remains visible and semantically intact. It does not require the PRD to duplicate implementation mechanics already owned by `ARCH-*`; it does flag cases where a summary changes the source meaning, omits a user/security/release outcome, or creates a conflicting downstream instruction.

## Gate verdict

**Reconciliation requires changes before finalization.** Most of the architecture’s core intent is preserved, but there are two direct conflicts and four material omissions/semantic weakenings. The highest-risk issue is update finalization: the PRD forces every update-interrupted session to `partial`, while the source requires normal finalization and truthful status based on actual gaps. The addendum also assigns Settings to the wrong persistence owner.

## Findings ordered by severity

### 1. High — Update/reload incorrectly forces `partial`

**Source contract**

- `ARCH-166`: an extension update or reload during an active session finalizes through the normal Stop path and records the reason.
- `ARCH-24`: `ready` is valid when every selected stream finalized or was declared unavailable before Start.
- `ARCH-25`: `partial` requires at least one recorded gap or stream failure.
- ADR-007: partial sessions are valid domain objects, but partial is not a synonym for “an interruption happened.”

**Current draft**

- `prd.md` AC-29.3 says an extension update/reload “terminates capture through the normal finalization path and marks the session `partial` with the reason recorded.”

**Conflict**

The first half follows `ARCH-166`; the mandatory `partial` outcome contradicts `ARCH-24` and `ARCH-25`. A clean normal finalization after an update can produce a complete session. Conversely, a session becomes `partial` only when finalization records a gap or stream failure.

**Impact**

- Users can be shown a false degradation warning when all selected evidence finalized.
- Status loses its domain meaning, weakening filters, success metrics, archive health, and downstream automation.
- A test written to AC-29.3 would be required to fail a valid architecture behavior.

**Required reconciliation**

Change AC-29.3’s outcome to: update/reload initiates the normal finalization path, records the update/reload reason, and derives `ready`, `partial`, or `recoverable` from the committed producer/gap state. Do not make update cause alone sufficient for `partial`.

### 2. High — Addendum assigns Settings to IndexedDB, contrary to state ownership

**Source contract**

- Architecture §5 assigns Capture defaults/preferences to the Settings repository in `chrome.storage.local`.
- `ARCH-167`: `chrome.storage.local` holds preferences only; captured evidence is never written there.
- Durable capture/session evidence belongs in IndexedDB.

**Current draft**

- `addendum.md` §4 states: “IndexedDB is the durable local store for sessions, events, chunks, Capture Health, **settings**, review changes, migrations, and resumable deletion.”

**Conflict**

The summary collapses two deliberately separate persistence boundaries and tells implementers that Settings belong in IndexedDB. The source is explicit: preferences belong in `chrome.storage.local`; evidence and authoritative session state belong in IndexedDB.

**Impact**

- Violates a binding state-ownership decision.
- Can cause preference synchronization/availability behavior to diverge from Chrome extension expectations.
- Makes `ARCH-167` and the addendum impossible to satisfy simultaneously.

**Required reconciliation**

Replace the addendum statement with two owners: IndexedDB for session/evidence/health/media/review/deletion records; `chrome.storage.local` for capture preferences and view/settings data only, within platform limits.

### 3. High — Runtime isolation is summarized too broadly; the host-origin non-persistence guarantee is absent

**Source contract**

- `ARCH-15`: the content bridge validates origin, source, nonce, and payload shape before accepting `postMessage`.
- `ARCH-17`: no Tracet data is persisted in the host page’s origin.
- `ARCH-27`–`ARCH-29`: every cross-context handler validates the envelope/payload before side effects; unknown versions/types, malformed, duplicate, and out-of-order cases receive contract coverage.
- `ARCH-159`: the bridge is nonce-authenticated in both directions.

**Current draft**

- `prd.md` NFR-29 broadly requires validation of hostile page/cross-context input.
- `addendum.md` §5 says page-to-extension messages are authenticated and validated.
- Neither document states the `ARCH-17` product/security invariant that Tracet never stores its data in the visited site’s origin.
- Neither draft preserves the explicit “reject before any side effect” requirement or the full malformed/unknown/duplicate/out-of-order protocol contract as a release-relevant outcome.

**Semantic loss**

The draft preserves the idea of validation but loses the containment boundary that prevents captured evidence or extension metadata from entering page-controlled storage. It also permits an implementation to “validate” after mutating state, which is explicitly forbidden by the source.

**Impact**

- Host-page scripts could observe or tamper with Tracet data if an implementer uses page `localStorage`, page IndexedDB, DOM attributes, or another origin-owned persistence seam.
- Invalid messages could produce partial side effects before rejection.
- The generic NFR can pass without exercising several binding protocol failure classes.

**Required reconciliation**

Add an explicit product/security constraint: no Tracet session, evidence, health, privacy, or diagnostic data is persisted in the host page’s origin. Preserve “runtime validation before side effect” and require malformed, unknown-version/type, duplicate, and out-of-order contract cases to be covered. The exact envelope and bridge mechanics may remain in the addendum/source.

### 4. High — Archive minimum contract and malicious-import behavior are incomplete

**Source contract**

- Architecture §13 defines minimum manifest fields: archive/application/schema/viewer versions, creation/export times, stream inventory, Capture Health, privacy-policy snapshot, redaction and unresolved-warning counts, sizes/compression, and integrity/checksum references.
- `ARCH-30`: Archive contracts are generated as JSON Schema and validated against it.
- `ARCH-68`–`ARCH-72`: enforce compressed and uncompressed totals, entry count/depth/path/file rules and per-entry limits before extraction; reject executable content, invalid JSON, duplicate critical entries, checksum mismatch, unsupported versions, path traversal, and absolute paths with distinct error codes; parse events incrementally where possible; never execute, inject as HTML, or navigate to Archive-derived URLs.

**Current draft**

- FR-23 preserves schema/minimum-viewer version, checksums, Capture Health, privacy counts, normalized events, media, and deterministic normalized JSON.
- FR-25 preserves type/structure/limits/path/checksum/version validation and the prohibition on execution/markup injection.
- NFR-11 adds decompression-bomb coverage.

**Omissions / weakening**

- The Archive manifest requirements omit creation/export timestamps, application version, explicit stream inventory, privacy-policy snapshot, content sizes, and compression methods.
- Import rejects path attacks and unsafe rendering, but it does not explicitly reject executable entries or invalid JSON with distinct stable error codes.
- It does not preserve the rule that Archive-derived strings may not be used to construct a navigated URL.
- Incremental event parsing/bounded materialization is absent from the addendum despite the 4 GiB expanded assumption, which makes bounded import memory a production concern rather than a trivial mechanism.
- Generated JSON Schema validation is not preserved in the addendum.

**Impact**

- Reports can lose provenance and privacy-policy context needed for support, compatibility, and audit.
- An implementation can technically satisfy AC-25.6 by not executing an executable entry while still accepting and carrying it.
- A large but permitted Report can exhaust memory if all events are materialized.
- Rejection behavior can collapse into generic errors, contrary to the source’s stable-error model.

**Required reconciliation**

Preserve the full minimum manifest inventory at capability level or by an explicit authoritative reference. Add distinct invalid-JSON/executable-entry/Archive-URL-navigation rejection outcomes. Add bounded/incremental import to the NFR/addendum and retain generated-schema validation as the chosen mechanism.

### 5. Medium — Safe export delivery invariants are only partially preserved

**Source contract**

- `ARCH-63`: export is generated from the redacted projection inside a worker.
- `ARCH-64`: export streams entries where supported and uses a bounded fallback otherwise.
- `ARCH-65`: output is written to a temporary target and offered for download only after successful finalization.
- `ARCH-66`: export never mutates the source session.
- `ARCH-168`: local object URLs or downloads API are allowed; every created object URL is revoked.

**Current draft**

- FR-22 and FR-24 correctly preserve protected projection, source-session immutability, staged progress, cancellation, retry, and the rule that no partial file is presented as a Report.
- The addendum does not preserve worker isolation, streamed/bounded export memory, temporary-target semantics, or object-URL revocation.

**Semantic gap**

The user-visible success rule is mostly intact, but resource and temporary-artifact cleanup can be lost. A 2 GiB session/Report assumption makes bounded export and URL revocation production-significant.

**Impact**

- Large export can violate the architecture’s bounded-resource guarantee.
- Unrevoked object URLs retain blobs and memory longer than intended.
- An implementation can expose a partially written download target before finalization while still claiming that a failed file was not “presented as a Report.”

**Required reconciliation**

Add to the addendum: export runs outside the interactive UI path, streams where supported, uses a declared bounded fallback, writes to a temporary target, offers the download only after finalization, and revokes every local object URL.

### 6. Medium — Supply-chain and package release gates are weakened

**Source contract**

- `ARCH-112`: no moderate-or-higher advisory ships without a recorded, time-boxed exception.
- `ARCH-113`: every dependency license is on an approved allowlist.
- `ARCH-119`: per-entry bundle-size budgets are enforced.
- `ARCH-120`: golden Archives/fixtures contain no real user data and record provenance.
- `ARCH-142`: package contains no tests, fixtures, mocks, source files, or dev-only artifacts; shipped inventory is asserted.
- `ARCH-172`: release emits the complete store-submission checklist.

**Current draft**

- The addendum preserves vulnerability review, license allowlisting, package inspection, secret scanning, reproducibility, and listing/reviewer artifacts.
- `prd.md` NFR-34 blocks unresolved critical/high privacy, security, accessibility, data-loss, and store-policy findings.
- RA-2.3 rejects unapproved packaged assets.

**Weakening**

- “Vulnerability review” drops the source’s moderate-or-higher threshold and the requirement that any exception be recorded and time-boxed.
- The critical/high release wording can be read as allowing an unresolved moderate dependency advisory without the architecture’s exception.
- Per-entry bundle-size budgets are absent.
- Synthetic/golden fixtures are required but the “no real user data + recorded provenance” gate is absent.
- Package inventory exclusions are generalized to “unapproved asset”; tests, mocks, fixtures, source, and dev-only files are not explicitly prohibited.

**Impact**

- Release governance can pass a dependency or fixture that the authoritative architecture would block.
- Store package reviewability and privacy can drift despite the broader release language.

**Required reconciliation**

Preserve the exact moderate-or-higher threshold and time-boxed exception rule, fixture provenance/no-real-data gate, explicit production-package exclusions, and per-entry bundle-size budgets in the addendum/release checklist.

### 7. Medium — Network coverage disclosure is testable but underspecified

**Source contract**

Architecture §4.5 explicitly states that fetch/XHR instrumentation is not full browser network capture and identifies unavailable classes: WebSocket frames, page service-worker-owned requests, cache behavior, and some cross-origin bodies.

**Current draft**

- AC-13.9 says only that “coverage limits are disclosed in the product where network evidence is presented.”

**Semantic weakening**

The criterion can pass with vague or incomplete copy. The named limitations are part of the product’s honesty contract, not merely implementation rationale.

**Impact**

Users may interpret “network metadata” as comprehensive browser traffic evidence and make incorrect debugging/security conclusions.

**Required reconciliation**

Either enumerate the known unsupported classes in the PRD or require disclosure generated from a versioned capture-coverage inventory that includes at least the architecture’s four named limits.

### 8. Medium — `ready` and `partial` status invariants are not fully stated

**Source contract**

- `ARCH-24`: `ready` requires that every selected stream finalized or was declared unavailable before Start.
- `ARCH-25`: `partial` requires at least one recorded gap or stream failure.

**Current draft**

- AC-9.3 requires pending chunks/events to drain before `ready`.
- AC-9.4 requires undrained evidence to become a gap and `partial`.
- AC-18.3 prevents Recovery from producing `ready` without finalizing expected streams.
- NFR-8 says useful partial capture is preserved.

**Gap**

The draft does not give one global definition of the two statuses. It does not explicitly constrain pre-Start unavailable stream handling or forbid `partial` without an actual committed gap/failure. The AC-29.3 conflict demonstrates the consequence of this omission.

**Required reconciliation**

Add global status invariants matching `ARCH-24` and `ARCH-25`, referenced by every Stop, limit, recovery, update, and external-stream-end path.

### 9. Low — Legacy compatibility wording can weaken a release gate

**Source contract**

- `ARCH-130`: legacy fixtures open through isolated adapters with documented fidelity.
- `ARCH-71`: legacy shapes do not escape the isolated boundary.

**Current draft**

- FR-26 says v1.0/v1.1 are supported “where technically possible.”
- The ACs preserve isolated normalization, non-mutation, unavailable-field disclosure, and no legacy shapes outside the boundary.
- OQ-5 strengthens this with a current-plus-two-major/24-month assumption and signed fixtures.

**Risk**

“Where technically possible” is an undefined escape hatch that can contradict the zero-unverified production target. The ACs and OQ-5 are stronger, so the phrase creates ambiguity rather than a present behavioral loss.

**Required reconciliation**

Remove the escape-hatch wording or define a documented compatibility matrix with exact fidelity and explicit unsupported outcomes.

## New draft content that does not contradict the architecture

The following draft additions are not source conflicts, but remain assumptions/product-policy additions and should not be represented as architecture-derived facts:

- “Google standard application” is scoped to testable Chrome/MV3/Store concerns rather than Material Design.
- Affirmative consent, versioned data inventory, public privacy/limited-use/support artifacts, and 2026 Store-policy release evidence.
- Viewer distribution as a separately signed local static bundle.
- Fixed 60-minute/2-GiB session limits and warning thresholds.
- Body allowlist and 256 KiB/10 MiB bounds.
- Plaintext Archive risk disclosure.
- Current plus two prior Archive majors for 24 months.
- Audio off by default.
- Five-permission maximum baseline.
- Monthly release cadence and seven-day target for critical fixes.
- Numeric serialization, storage-pressure, redaction, Archive, and Viewer-performance defaults.

None directly violates an `ARCH-*` rule if implemented as written. They must remain visibly owner-confirmed assumptions because the architecture does not supply those values.

## Architecture intent successfully preserved

The draft preserves the following product-significant architecture outcomes well:

- Greenfield build; prior implementation is evidence only.
- One durable session source of truth; popup/worker/UI state is non-authoritative.
- Independent evidence-stream health, explicit gap records, idempotent commands, stable event identity, transactional acknowledgement, and interrupted-session recovery.
- Common calibrated session clock, deterministic equal-offset ordering, and no rewriting of source timestamps.
- Bounded incremental media storage; no whole-session media message.
- Native console/fetch/XHR behavior preservation, serialization limits, capture-time privacy exclusions, and explicit unavailable/excluded values.
- Reversible protected projection; copy/preview/export use the same protected data.
- Transactional or tombstoned deletion.
- Versioned `.tracet`, checksums, health/privacy summaries, safe failure, and source-session preservation.
- Isolated legacy normalization and Viewer independence from Chrome APIs.
- Forward storage migration, failed-migration preservation, downgrade refusal, independent version numbers.
- Minimum/point-of-use permissions, no unused permission, restrictive CSP, no remote runtime resource/egress, offline operation.
- WCAG/product-state outcomes by reference to the UX source.
- Zero-unverified production release gate, reproducible builds, retained rollback artifacts, and Chrome Web Store submission evidence.

## Recommended disposition

1. **Autofix before reviewer pass:** findings 1 and 2; both are direct source conflicts.
2. **Autofix before polish:** findings 3 and 4; both preserve security/portability guarantees that are currently too broad to test faithfully.
3. **Addendum/release-checklist fixes:** findings 5 and 6.
4. **Clarify before final status:** findings 7–9.

Until findings 1–4 are resolved, the draft should remain `status: draft`.
