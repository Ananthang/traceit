# Story 1.2: Protocol, Persistence, and Verification Contract Skeletons

Status: ready-for-dev

## Story

As an implementation team,
I want the canonical cross-context protocol, persistence schema, and release-verification skeletons established before feature code,
so that every later story extends one authoritative contract instead of inventing ad hoc messaging or storage.

## Acceptance Criteria

1. `src/protocol/contract.ts` is the sole owner of versioned envelopes, command/event/discriminant catalogs, validators, and generated protocol types, including validation seams for sender, source, destination, version, binding, origin, `window` source, and nonce (AD-2).
2. Every cross-context message is constructed and parsed through that contract; no competing message shape exists.
3. `src/infrastructure/persistence/indexeddb/schema.ts` solely owns IndexedDB stores, keys, indexes, transaction groups, versions, and forward-migration scaffolding; evidence is modeled immutable and only preferences/notices use `chrome.storage.local` (AD-3).
4. Later stories add only their needed concrete stores to that registry; this story does not pre-create speculative consent, session, event, diagnostic, or tombstone capabilities.
5. `tools/verification/manifest.ts` and `yarn verify:release` are the sole merge/release authority with a schema-validated verdict and verifier-source-only bootstrap exemption (AD-15/AD-20).
6. No feature code can merge without passing the scaffolded current-run verification gate, including while its tightly scoped bootstrap exemption exists.

## Tasks / Subtasks

- [ ] Establish the canonical protocol contract (AC: 1, 2)
  - [ ] Define a versioned envelope and distinct command/event unions in `src/protocol/contract.ts`; re-export generated types from this owner only.
  - [ ] Parse boundary data as `unknown` and provide stable `Result<T>` errors for malformed/unknown versions or types, routing/source/destination mismatch, sender/session binding failure, and page-bridge origin/`window`/nonce failure.
  - [ ] Add narrow protocol folders for envelopes, commands, events, and validation that remain subordinate to the contract owner; no Chrome/DOM/runtime objects enter domain signatures.
  - [ ] Prove validation happens before every mocked write, permission request, navigation, source, or lifecycle side effect.
- [ ] Establish the IndexedDB schema registry and adapter seams (AC: 3, 4)
  - [ ] Define database/schema version types, store/index/transaction descriptors, upgrade ordering, and downgrade-write refusal in `schema.ts` without inventing feature stores.
  - [ ] Define immutable append-only evidence and repository transaction conventions plus a dedicated preferences/notices adapter for `chrome.storage.local`.
  - [ ] Test initialization, empty upgrades, interrupted/failed migrations, newer-schema detection, transaction abort, and connection cleanup with real IndexedDB semantics through `fake-indexeddb` only where a browser is not required.
- [ ] Complete deterministic verification ownership (AC: 5, 6)
  - [ ] Extend Story 1.1's manifest to account for every executable production path, test project, allowed non-production exclusion, blocking gate, and evidence output.
  - [ ] Validate `release/verification_verdict.json` against its JSON Schema and bind it to current source, lockfile, toolchain, run, manifest, and artifact hashes.
  - [ ] Make the bootstrap exemption automatically expire before the first non-verification production source; backfill verifier self-coverage before expiry.
  - [ ] Add failure tests for stale, missing, duplicated, unrecognized, excluded-without-policy, and mismatched evidence.

## Dev Notes

### Developer Context and Guardrails

- Story 1.1 is the sole prerequisite. Read its implemented configs and verification files completely before extending them.
- This story creates contract **skeletons**, but skeleton does not mean unchecked placeholder: ingress validation, stable errors, schema ownership, and verdict binding must be executable and tested.
- Do not model future feature payloads/stores prematurely. Extension points may be empty discriminated registries; the first owning story adds the concrete member/store and its tests.
- Message, IndexedDB, Archive, and application versions are independent. Archive code is out of scope here.

### Architecture Compliance

- Validate before side effects; content-script/page input is attacker-controlled. Compile-time types do not replace runtime validation.
- Commands are imperative requests; events are committed facts. Unknown versions/types fail closed with stable uppercase codes and retryability.
- IndexedDB is durable product authority. React/Zustand/component state, worker globals, timers, badges, and open views are projections only.
- Evidence mutations are append-only; corrections are later records/projections, never in-place replacement.
- Every database definition imports `schema.ts`; every runtime context imports protocol shapes from `contract.ts`. Add boundary lint to make violations impossible.

### Library / Framework Requirements

- Use pinned Zod `4.4.3` for runtime validation and Dexie `4.4.4` only as an adapter implementation detail; neither may leak into domain types.
- Use pinned Vitest `4.1.10`, `fake-indexeddb` `6.2.5`, and Playwright `1.62.1`. Preserve Story 1.1's exact lockfile.

### File Structure Requirements

- NEW: `src/protocol/contract.ts`, subordinate `src/protocol/{envelopes,commands,events,validation}/`, `src/infrastructure/persistence/indexeddb/schema.ts`, migration/repository contract seams, contract/repository tests, release verdict schema, and verification-manifest tests.
- UPDATE: Story 1.1 build/lint/verification configs and only their documented extension points. Do not replace them with tool defaults.

### Testing Requirements

- Contract property/fixture tests must cover every valid discriminant and malformed, extra, missing, unknown-version, spoofed, misbound, wrong-window/origin/nonce case, asserting zero side effects.
- Persistence tests must cover atomic abort, connection close, failed upgrade preservation, downgrade refusal, immutable record policy, and separation of IndexedDB evidence from `chrome.storage.local` preferences/notices.
- Verification tests must prove stale prior verdicts are deleted/rejected and only a complete current-run verdict passes.

### Previous Story Intelligence

- No implemented Story 1.1 file existed when this context was authored. At implementation time, treat its actual configs, paths, package scripts, and review feedback as binding; reconcile rather than recreate.

### Project Structure Notes

- Repository is greenfield at story creation. The paths above are Architecture Spine owners, not permission to add parallel convenience schemas/contracts elsewhere.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2-Protocol-Persistence-and-Verification-Contract-Skeletons]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-2--Runtime-contexts-communicate-only-through-validated-contracts-ADOPTED]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-3--Durable-repositories-own-product-truth-ADOPTED]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-15--Verification-evidence-is-part-of-the-architecture-ADOPTED]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-20--One-deterministic-verification-verdict-governs-merge-and-release-ADOPTED]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#02-Acceptance-criterion-rules]

## Story Completion Status

- Status set to `ready-for-dev`.
- Ultimate context engine analysis completed - comprehensive developer guide created.
- Sprint status intentionally unchanged; the orchestration run updates it centrally.

## Dev Agent Record

### Agent Model Used

OpenAI GPT-5.6

### Debug Log References

### Completion Notes List

- Canonical ownership, anti-duplication rules, and executable failure paths are explicit.

### File List

- To be populated by the implementing dev agent.
