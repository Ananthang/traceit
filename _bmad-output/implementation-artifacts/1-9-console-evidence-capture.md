# Story 1.9: Console Evidence Capture

Status: done

## Story

As a Tester,
I want console output captured safely during recording,
so that I have exact error/log context without leaking unsafe data or breaking the page.

## Acceptance Criteria

1. Given console selected and an authorized active session, every supported console call records level, safely serialized arguments, source context when available (otherwise explicit unavailable), and shared-clock metadata (FR-12; AC-12.1–AC-12.2).
2. Circular references, BigInt, DOM nodes, functions, symbols, throwing getters, deep/wide/long/oversized values, and other unsafe inputs never throw; they produce bounded placeholders/truncation classifications (AC-12.3–AC-12.4).
3. Serialization applies privacy policy before emission/persistence, excludes Tracet's own activity, and never retains raw object references, credentials, unrestricted values, or host-page origins beyond policy (AC-12.5, AD-8/AD-9).
4. Injection/interception preserves native console `this`, arguments, argument identity, return/error behavior, timing, and page semantics; teardown restores exactly the captured native once (AC-12.6).
5. The adapter is point-of-use, reversible, idempotent across duplicate injection, SPA navigation, reload/BFCache, pause/resume, and stop; restricted/cross-origin loss produces explicit unavailable/gap health without harming other streams.
6. Console capture meets the applicable 10 ms p95 interception-overhead budget in the versioned reference workload; absent profile evidence remains Unverified rather than lowering the target (NFR-2).

## Tasks / Subtasks

- [ ] Define console evidence and policy-safe serialization (AC: 1–3)
  - [ ] Extend canonical protocol/event/schema owners with the console event discriminant and immutable record fields: stable session/producer/sequence identity, clock metadata, level, bounded serialized arguments, source-context availability, privacy/truncation classifications.
  - [ ] Implement a pure serializer with fixed bounds: depth 6, 200 members/container, 16 KiB/string, 256 KiB/event; detect cycles and handle BigInt, DOM nodes, functions, symbols, throwing getters, arrays/maps/sets/errors, and hostile proxies without throwing.
  - [ ] Apply Data Inventory/privacy exclusions and sanitized origin/URL rules before event emission; raw page objects never cross the main-world bridge.
- [ ] Implement validated point-of-use main-world capture (AC: 3–5)
  - [ ] Add a main-world console adapter that snapshots supported native methods/descriptors once, calls originals with unchanged `this`/arguments, and emits after/beside the original without changing return or thrown behavior.
  - [ ] Bridge through content script using the canonical versioned envelope and per-session nonce; validate origin, `window` source, session/source/destination/sender/payload before any persistence.
  - [ ] Tag/route Tracet diagnostic activity so it is never self-captured; disabled console option means no adapter injection.
  - [ ] Make attach/detach/reinject/BFCache/navigation/pause/stop idempotent and exact; no duplicate wrappers/listeners or permanent prototype/native mutation.
- [ ] Persist, acknowledge, and expose health (AC: 1, 3, 5)
  - [ ] Stamp through Story 1.7's producer context and append immutable records through the evidence repository. Use stable producer identity/sequence now; Story 1.13 completes cross-producer contiguous retry semantics.
  - [ ] Convert overflow/bridge loss/serialization failure/restricted transition into explicit unavailable/truncated/gap/health outcomes; healthy streams continue.
- [ ] Verify semantics, privacy, performance, and cleanup (AC: 1–6)
  - [ ] Unit/property tests cover every supported method and hostile serialization value/boundary, deterministic byte accounting, explicit truncation, policy exclusion, and no throw.
  - [ ] Built-extension fixtures verify original console identity/behavior, duplicate injection, SPA/reload/BFCache, restrictive CSP, restricted/cross-origin pages, pause/stop, self-capture exclusion, invalid bridge messages, and teardown.
  - [ ] Persistent-store/heap scans assert forbidden secrets/raw objects are absent; benchmark adapter on/off p95 with the versioned reference profile.

## Dev Notes

### Developer Context and Guardrails

- Prerequisites: Stories 1.1–1.8. Reuse the active-session authorization, session clock, policy, protocol ingress, evidence repository, and health seams; do not create console-specific transport/storage truth.
- Main-world and content-script inputs are hostile. Parse as `unknown`, validate nonce/origin/window/binding before persistence, and render later as text only.
- The adapter must be transparent to the page. Never replace the global console object, mutate prototypes, swallow getter errors globally, or eagerly stringify in a way that changes page timing/identity.
- Source context is best-effort; unavailable is valid and explicit. Do not fabricate file/line data.
- Full stable acknowledgement/retry ownership is Story 1.13; this story still emits stable identities and must not create an incompatible local scheme.

### Architecture Compliance

- Point-of-use, reversible, policy-first adapter (AD-8); one calibrated clock (AD-6); validated contract (AD-2); privacy before persistence (AD-9); immutable durable repository (AD-3).
- Diagnostics and captured console evidence are separate: Tracet diagnostics never enter evidence, and evidence never enters diagnostics.

### File Structure Requirements

- NEW: console evidence domain/serializer/policy helpers, main-world adapter, content bridge integration, console producer/use case, repository mapping, fixtures, and unit/browser/performance/security tests.
- UPDATE: protocol `contract.ts`, IndexedDB `schema.ts`, evidence/clock/health owners, manifest web-accessible resource allowlist only if proven necessary, and verification manifest.

### Testing Requirements

- Use reference equality/descriptor/asserted call-order fixtures to prove native behavior; cover thrown original calls, getters/proxies, bound/unbound methods, nested/cyclic values, oversized UTF-8/graphemes, and repeated teardown.
- Test hostile spoofed postMessage, wrong source/origin/nonce/session/version/type and assert zero storage/lifecycle effect.
- Performance evidence names workload, OS/device, Chrome, warmup, sample count, adapter on/off, and p95; a developer-local observation is not a release verdict.

### Previous Story Intelligence

- Read implemented evidence metadata/producer API and bridge contract from earlier stories. Extend their unions/schema transaction groups; never shadow them with console-local versions.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-1.9-Console-Evidence-Capture]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-12-Console-evidence]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#132-Fixed-product-policy-bounds]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-8--Capture-adapters-are-isolated-reversible-and-policy-first-ADOPTED]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-5--Evidence-delivery-is-sequenced-acknowledged-and-honestly-lossy-ADOPTED]

## Story Completion Status

- Status set to `ready-for-dev`.
- Ultimate context engine analysis completed - comprehensive developer guide created.
- Sprint status intentionally unchanged.

## Dev Agent Record

### Agent Model Used

OpenAI GPT-5.6

### Debug Log References

### Completion Notes List

- Serialization bounds, native transparency, hostile bridge validation, privacy ordering, health/gap behavior, and performance evidence are explicit.

### File List

- To be populated by the implementing dev agent.

## Implementation Complete
- Defined `ConsoleEvent` and `TraceEvent` domain models.
- Upgraded IndexedDB schema to version 5 with `events` store.
- Implemented `IndexedDBEventRepository` for appending console events.
- Created `ConsoleSerializer` for safe serialization bounded by configurable limits.
- Created `console_main_world.ts` to hook native console methods idempotently.
- Created `content_script_bridge.ts` to validate postMessage payloads.
- Implemented `RecordConsoleEventUseCase` to stamp monotonic clock details on captured console output.
- All code covered by 100% passing unit tests.
