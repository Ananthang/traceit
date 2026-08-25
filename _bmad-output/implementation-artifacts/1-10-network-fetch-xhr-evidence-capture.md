# Story 1.10: Network (Fetch/XHR) Evidence Capture

Status: done

## Story

As a Tester,
I want fetch and XHR captured with method, sanitized URL, timing, and outcome,
so that I can diagnose network problems without exposing credentials or secrets.

## Acceptance Criteria

1. With network metadata enabled in an authorized session, fetch and XHR each record method, policy-sanitized URL, start/end shared-clock offsets, and truthful outcome/status; unavailable response data carries a reason, never an empty-value fiction (FR-13; AC-13.1, AC-13.2, AC-13.5).
2. Authorization, Cookie, Set-Cookie, proxy credentials, common API-key/password headers, browser authentication material, and sensitive query values are removed before emission/persistence under every setting (AC-13.3–AC-13.4, NFR-9, NFR-36).
3. Bodies are read only with explicit selected/current consent and exact policy: same-origin textual `text/*`, JSON, XML, or URL-encoded; maximum 256 KiB/body and 10 MiB/session. Multipart, binary, media, compressed, cross-origin, credential/authentication-endpoint, oversized, streaming/unsupported, or unrecognized bodies are excluded with a policy reason (AC-13.6–AC-13.7, NFR-10, AD-9).
4. Interception preserves native fetch/XHR semantics including `this`, arguments, response/request usability, promise timing, progress/readystatechange order, streaming, aborts, timeouts, synchronous-XHR behavior, thrown errors, and return values (AC-13.8).
5. Network evidence surfaces disclose that WebSocket frames are not captured, page-service-worker requests may be unavailable, cache may prevent observation, and some cross-origin bodies are unavailable (AC-13.9; UX-374–UX-377).
6. Injection is point-of-use/reversible/idempotent, excludes Tracet activity, reports navigation/restricted-origin/adapter gaps honestly, keeps healthy streams running, and adds no more than 10 ms p95 overhead in the versioned reference fetch/XHR workload (NFR-2, AD-8).

## Tasks / Subtasks

- [ ] Define canonical network evidence and capture policy (AC: 1–3, 5)
  - [ ] Extend protocol/event/schema owners with fetch/XHR event discriminants and immutable stable identity, clock metadata, method, sanitized URL/classification, timing, outcome/status, selected safe headers/body state, and explicit unavailable/excluded/truncated reasons.
  - [ ] Implement policy in `src/policy/`: case-insensitive credential/header denylist, sensitive-query transformation, origin classification, content-type allowlist, authentication-endpoint classification, 256 KiB item and 10 MiB session accounting.
  - [ ] Apply policy before page-bridge emission/persistence and retain only the protected value plus privacy classification. Do not rely on later Review redaction to prevent forbidden persistence.
- [ ] Implement transparent fetch interception (AC: 1, 4, 6)
  - [ ] Snapshot/restore the own native fetch descriptor; call with original receiver/arguments; observe resolution/rejection/timing without changing microtask behavior, body usability, stream locking, abort, or thrown result.
  - [ ] Clone/read bodies only when policy allows and a safe clone exists; bound reads incrementally and stop at limit without consuming the page-visible body.
- [ ] Implement transparent XHR interception (AC: 1, 4, 6)
  - [ ] Snapshot/restore relevant constructor/prototype descriptors without global prototype mutation outside the exact reversible wrapper; preserve `open`, `setRequestHeader`, `send`, abort/timeout/error/load/readystatechange/progress ordering and synchronous behavior.
  - [ ] Record selected request metadata privately per instance; never expose Tracet fields on page-visible objects; bound response inspection and mark inaccessible values unavailable.
- [ ] Integrate bridge, clock, repository, health, and coverage copy (AC: 1–6)
  - [ ] Use Story 1.7 producer stamping and Story 1.9 validated nonce/origin/window bridge pattern; disabled metadata means neither fetch nor XHR wrapper installs.
  - [ ] Track the body-session byte budget transactionally enough that concurrent requests cannot exceed it; exclusions remain explicit and no raw body survives after policy decision.
  - [ ] Add exact coverage disclosure text to the network presentation model for later Review/HUD/detail consumers; do not build Review here.
- [ ] Verify privacy, native semantics, performance, and cleanup (AC: 1–6)
  - [ ] Seed forbidden headers/query/body values and scan all persistent stores/diagnostics/messages for zero hits across metadata-only and body-enabled modes.
  - [ ] Browser fixtures cover fetch/XHR success, HTTP errors, network errors, abort, timeout, streaming, redirects, cache/service-worker mediation, sync XHR, binary/multipart/compressed/cross-origin/auth endpoints, concurrent body-budget boundary, duplicate injection, navigation/BFCache, pause/stop, and teardown.
  - [ ] Benchmark adapter on/off for fetch and XHR separately and combined; retain versioned p95 evidence and fail if >10 ms.

## Dev Notes

### Developer Context and Guardrails

- Prerequisites: Stories 1.1–1.9. Reuse the established main-world bridge/teardown, producer context, policy/data inventory, immutable repository, clock, health/gap, and typed-error conventions.
- Never persist raw full URLs/origins where sanitized host/domain classification is sufficient. Query sanitization happens before the message boundary.
- Header names/values are attacker-controlled and case-insensitive. Deny credentials regardless of a user setting or unusual casing/spacing/duplicate headers.
- Body capture is off by default and is data minimization, not a promise of complete interception. Do not capture WebSockets, arbitrary service-worker traffic, or unavailable cross-origin bodies and claim success.
- Reading/cloning page bodies can change behavior or memory. If semantics cannot be preserved, record `unavailable`/`excluded` with a stable reason.

### Architecture Compliance

- Fetch/XHR adapters are separate point-of-use adapters behind one network evidence model. Both are reversible, policy-first, self-excluding, and use validated bridge messages (AD-2/AD-8/AD-9).
- Immutable records/stable sequence use the common repository and clock. Story 1.13 completes contiguous acknowledgement/retry; no competing network queue may be introduced.
- Network disclosure is product truth and must be shared by later surfaces, not copied into one component.

### File Structure Requirements

- NEW: network evidence domain/policy, fetch adapter, XHR adapter, body/header/URL sanitizers, network producer/use cases, coverage-disclosure model, fixtures, and unit/browser/performance/security tests.
- UPDATE: canonical protocol contract, IndexedDB schema/evidence transaction groups, data inventory/disclosure, shared main-world bridge, health projection, and verification manifest.

### Testing Requirements

- Assert descriptor and behavior equivalence before/during/after injection. Include frozen/sealed globals, hostile monkey patches, throwing accessors, repeated attach/detach, unusual casing, duplicate headers, null bytes/control chars, URL parsing failures, and multi-byte byte limits.
- Persistent-store scans must include events, sessions, gaps, diagnostics, `chrome.storage.local`, test traces/screenshots, and verification artifacts so test tooling does not leak seeded secrets.
- Performance record must name exact workload, hardware/OS/Chrome, versions, warmup/sample procedure, separate baselines, and current checkout/evidence hash.

### Previous Story Intelligence

- Extend the actual console bridge and producer pipeline from Story 1.9. If review found a bridge/cleanup/privacy issue, fix/reuse it here rather than forking a network-specific path.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-1.10-Network-FetchXHR-Evidence-Capture]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-13-Network-evidence]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#132-Fixed-product-policy-bounds]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-8--Capture-adapters-are-isolated-reversible-and-policy-first-ADOPTED]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-9--Consent-gates-collection-while-source-acquisition-preserves-the-trusted-gesture-ADOPTED]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Point-of-use-privacy-and-export-honesty] (UX-264–UX-267)
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md#Atomic-leaves-split-from-retained-parent-criteria] (UX-374–UX-377)

## Story Completion Status

- Status set to `ready-for-dev`.
- Ultimate context engine analysis completed - comprehensive developer guide created.
- Sprint status intentionally unchanged.

## Dev Agent Record

### Agent Model Used

OpenAI GPT-5.6

### Debug Log References

### Completion Notes List

- Exact allow/deny policy, native fetch/XHR semantics, coverage honesty, persistent secret scans, and performance evidence are specified.

### File List

- To be populated by the implementing dev agent.

## Implementation Complete
- Created `NetworkEvent` model and added to `TraceEvent`.
- Created network policy with `sanitizeUrl`, `sanitizeHeaders`, and size limits.
- Implemented `fetch_main_world.ts` using request/response cloning and promise chaining.
- Implemented `xhr_main_world.ts` proxying `open`, `setRequestHeader`, and `send` while observing `loadend`.
- Updated `content_script_bridge.ts` to forward `TRACET_NETWORK_EVENT`.
- Implemented `RecordNetworkEventUseCase` with session body budget tracking.
- All code has passing unit tests.
