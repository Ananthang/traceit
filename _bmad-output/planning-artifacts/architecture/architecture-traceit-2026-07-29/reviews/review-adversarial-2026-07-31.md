# Adversarial Divergence Review — Tracet Architecture Spine

**Review date:** 2026-07-31  
**Target:** `ARCHITECTURE-SPINE.md`  
**Lens:** Construct independently implemented units one level below the spine that obey every AD yet can still integrate incompatibly.  
**Verdict:** **FAIL — five load-bearing seams remain under-specified for independent implementation.** The overall ownership model is strong, but the spine still permits silent evidence loss, competing database definitions, projection drift, incomplete quality evidence, and incompatible recorder/viewer releases.

## Review method

For each candidate seam, this review constructed two plausible units, required both to obey all ADs literally, and asked whether their combined behavior is determined by the spine and its explicitly binding source contract. A finding survives only when both units can make different reasonable choices without violating a stated rule. Deferred decisions already carrying an owner, blocker, and safe resolution point were not reopened merely because they are undecided.

## Critical findings

### ADV-1 — The acknowledgement watermark has no cumulative/contiguous semantic

**Units constructed**

- **Unit A — content-script event producer:** emits sequences `10`, `11`, and `12`; sequence `11` is temporarily missing. It receives an acknowledgement containing watermark `12`, treats the watermark as cumulative, drops all queued records through `12`, and records no gap because its queue did not overflow.
- **Unit B — service-worker batch repository handler:** accepts `10` and `12`, rejects or postpones the out-of-order `11`, and persists `last committed sequence = 12` plus the acknowledgement watermark in the same transaction. It interprets the watermark as “highest sequence observed in the accepted batch,” not “highest contiguous durable sequence.”

**Why both comply**

AD-5 requires increasing producer sequences, transactional event commit plus acknowledgement watermark, duplicate rejection, bounded retry queues, and durable gaps on overflow or unavailable streams. AD-2 requires a validated payload, and the source catalog requires out-of-order contract tests, but neither defines the acknowledgement payload or whether a watermark is contiguous, cumulative, selective, or merely the highest observed value. `RECREATION-ARCHITECTURE.md` stores both “last committed sequence” and “last acknowledged batch” without defining their relationship. Both units can validate the same shape, pass an out-of-order test matching their own interpretation, and obey every stated invariant.

**Clash and impact**

The producer deletes sequence `11` from its retry queue while the repository never commits it. No overflow or unavailable-stream rule fires, so the session can finalize as complete despite silent evidence loss. This defeats AD-5's stated prevention claim and can invalidate an exported Archive.

**Required closure — tighten AD-5 / AD-2**

Fix one canonical acknowledgement model in `src/protocol/contract.ts`: acknowledgements identify the producer and batch, expose a **highest contiguous durably committed sequence** (or an explicit selective-ack range set), never advance across a missing sequence unless a durable gap covering it is committed in the same transaction, and define producer retry/queue-release behavior from that value. Require contract and suspension tests to prove the rule.

**Disposition:** Autofix in the spine before evidence-capture units are split.

## High findings

### ADV-2 — Multiple runtime repositories may declare incompatible IndexedDB schemas and upgrades

**Units constructed**

- **Unit A — offscreen `MediaRepository`:** opens `tracet-v2` through its own Dexie subclass and declares only `mediaChunks`, `streamHealth`, and the indexes it uses. Its upgrade callback adds a media checksum field.
- **Unit B — service-worker `SessionRepository`:** opens the same database/version through a separate Dexie subclass and declares `sessions`, `events`, `producerWatermarks`, and its own version chain. Its upgrade callback changes a session index.

**Why both comply**

AD-3 says IndexedDB owns product truth; AD-4 requires repository transactions; AD-7 explicitly permits the offscreen runtime to persist chunks directly; AD-11 requires migrations and previous-version tests. The structural seed names `persistence/indexeddb/migrations`, but no AD makes one database factory, complete schema registry, version chain, connection policy, or migration executor the sole owner. Each adapter can legitimately implement a domain port, test its own migration, and use the approved database/store names while still disagreeing on the complete Dexie schema for one numeric version.

**Clash and impact**

Runtime startup order can determine the active store/index definition. One context can fail to open, remove or omit an index assumed by another, or race an upgrade while capture is active. Direct offscreen chunk persistence and service-worker lifecycle finalization can then disagree about whether the database is usable, producing recoverable sessions or data loss.

**Required closure — tighten AD-3 / AD-11**

Name a single source-controlled IndexedDB schema/version registry and ordered migration chain as sole authority. Every runtime repository must obtain connections from the same factory/registry; no repository declares a partial schema or independently increments versions. Define upgrade coordination across open MV3 contexts, including `versionchange` handling, connection closure, capture/update behavior, and the sole runtime permitted to execute migrations.

**Disposition:** Autofix before repository adapters are implemented independently.

### ADV-3 — “Canonical projections” and UI capabilities are named but not owned as exact contracts

**Units constructed**

- **Unit A — service-worker query/projection adapter:** defines `CurrentSession.health` as a roll-up string, omits unavailable streams, represents absent values as `undefined`, and exposes a generic `canMutate` boolean in the shared capability object.
- **Unit B — Workspace/Viewer shared review UI:** expects `health` as a `CaptureHealthSummary` object with stream intervals, expects unavailable streams to be present, normalizes absent values to `null`, and interprets `canMutate` as permitting all review/export actions. The Viewer supplies `false` for recorder operations but accidentally supplies `true` to render a re-export path because re-export is not a separately named capability.

**Why both comply**

AD-4 names `CurrentSession`, `SessionListItem`, `ReviewSession`, and `CaptureHealthSummary` as canonical cross-surface projections, but does not locate a single schema owner or define their exact shapes, nullability, versioning, and derivation. AD-13 requires an explicit capability object, but does not name its owner, exact capability vocabulary, default-deny semantics, or build-time/runtime validation. The message catalog in the binding source does not include query commands or projection response payloads. Both units can use validated protocols, confirmed projections, explicit capabilities, and shared components while making incompatible choices.

**Clash and impact**

Surfaces can render a session as healthy while another renders it degraded, omit gap evidence, or expose a forbidden Viewer action. TypeScript cannot prevent this when separately built entry points own structurally similar local types, and a scan for `chrome.*` does not detect a generic mutation callback passed into Viewer components.

**Required closure — tighten AD-2 / AD-4 / AD-13**

Assign exact projection schemas and the capability contract to a single framework-free source-controlled module imported by query producers, protocol validators, and all surfaces. Fix projection derivation, absent-value representation, health roll-up rules, and versioning. Make capabilities a closed discriminated/default-deny set by operation (`capture`, `reviewChange`, `export`, `reExport`, etc.), require exhaustive handling, and include Viewer bundle/runtime tests showing no forbidden capability can be constructed or invoked.

**Disposition:** Autofix before service-worker queries and shared review components proceed in parallel.

### ADV-4 — Independent test projects can each report 100% while Sonar receives an incomplete LCOV universe

**Units constructed**

- **Unit A — extension Vitest project:** instruments extension runtime paths, reaches 100% in its configured universe, and writes `coverage/lcov.info`.
- **Unit B — Viewer/component Vitest project:** instruments Viewer/UI paths, also reaches 100%, and writes the same `coverage/lcov.info` later in the pipeline, replacing Unit A's report. Sonar scans the repository with the surviving Viewer-only LCOV file.

**Why both comply**

AD-15 requires 100% globally and per architectural path and prohibits production exclusions. AD-20 says Sonar consumes the “complete LCOV report” and local thresholds independently enforce 100%. Neither AD fixes the canonical executable-source manifest, coverage project partition, report paths, merge order, source-map normalization, nor a completeness check proving every production TS/TSX file appears in the merged report. Each project can honestly enforce 100% on its own configuration; Sonar can honestly ingest the one configured LCOV path.

**Clash and impact**

Green gates can omit entire runtime contexts. The Sonar quality gate's 100% metric becomes 100% of the last report rather than 100% of all executable production code, undermining AD-15 and AD-20 precisely when work is split into multiple Vite/Vitest entry points.

**Required closure — tighten AD-15 / AD-20**

Define one generated production-source inventory, one coverage owner, unique per-project raw report paths, deterministic merge/remap into a canonical LCOV file, and a blocking check that every inventoried executable TS/TSX path occurs with all four metrics before Sonar runs. Bind Sonar's path to that merged artifact and make missing/duplicate/unmapped source records fail locally and in CI.

**Disposition:** Autofix in the verification architecture during Phase 0 bootstrap.

### ADV-5 — Recorder and Viewer releases have no atomic compatibility/provenance contract

**Units constructed**

- **Unit A — Chrome Web Store release pipeline:** publishes recorder `2.0`, Archive schema `4`, protocol `7`, with a complete extension package/license/quality record. Its Archive manifest sets a `minimumViewerVersion` chosen by the exporter team.
- **Unit B — support-site Viewer pipeline:** publishes a correctly signed Viewer ZIP `1.9` supporting Archive schemas `1..3`, with its own complete quality and license record. It rotates the “current” download independently of the Web Store rollout.

**Why both comply**

AD-11 deliberately versions platform, storage, protocol, and Archive independently and requires readers to support current plus two prior Archive majors. AD-16 distributes recorder and Viewer through separate channels and requires a signed/checksummed Viewer ZIP. AD-19 and AD-20 gate each distributable. No AD defines a single release manifest tying recorder artifact, Viewer artifact, Archive compatibility matrix, commit/lockfile, signatures/checksums, and verification records together, nor the publication order/rollback behavior across the two channels. “Current” is therefore local to each pipeline.

**Clash and impact**

Users can export a valid Archive that the official current Viewer cannot open. Rolling back one artifact may restore its own prior quality-approved build while breaking the other artifact's compatibility. A truthful `minimumViewerVersion` does not help if that version is not yet—or is no longer—the signed official download.

**Required closure — tighten AD-11 / AD-16**

Create one immutable release compatibility/provenance record owned by the release pipeline. It must bind recorder and Viewer artifact hashes/signatures, product and four independent schema/protocol versions, supported Archive read/write ranges, source commit and lockfile, evidence records, and distribution URLs. Release must test the exact signed pair, publish Viewer compatibility before recorder rollout, and block/coordinate rollback if the retained pair is incompatible.

**Disposition:** Discuss the publication authority and then add the invariant before the first release-candidate pipeline.

## Confirmed seams that did not become findings

- The exact required/optional permission split is unresolved, but it is explicitly Deferred with a Phase 0 owner, a blocking point before capture implementation, and a safe maximum baseline. That is controlled deferral, not silent divergence.
- The ZIP implementation is similarly Deferred with a bounded-memory/security spike and a no-assumption fallback rule.
- Surface workflow ownership, source-level UI primitives, licensing, and runtime egress boundaries are explicit enough to reject ordinary duplicate-owner implementations; the surviving UI issue is specifically the missing exact projection/capability contract.

## Gate summary

| Finding | Severity | Divergence class | Smallest binding change |
| --- | --- | --- | --- |
| ADV-1 | Critical | Evidence delivery / data integrity | Define contiguous or selective acknowledgement semantics |
| ADV-2 | High | Shared storage / migration owner | One complete IndexedDB schema and migration authority |
| ADV-3 | High | Shared-data shapes / UI permissions | One exact projection and default-deny capability contract |
| ADV-4 | High | Tests / CI quality | Canonical source inventory and deterministic LCOV merge |
| ADV-5 | High | Release / compatibility | Atomic recorder–Viewer release provenance record |

The spine should not be handed to independently operating implementation units until ADV-1 through ADV-4 are tightened. ADV-5 may be resolved during release-pipeline design, but must become binding before the first release candidate.

---

## Recheck after spine amendment — 2026-07-31

**Recheck verdict:** **CONDITIONAL PASS — all critical findings are closed; one high release-activation gap remains.** The amended spine now determines acknowledgement contiguity, IndexedDB schema ownership, projection/capability ownership, and complete LCOV aggregation strongly enough that independently built units cannot choose the previously conflicting interpretations. AD-21 fixes release compatibility and provenance content, but does not yet make the two public distribution-channel changes atomic or ordered.

### Closure verification

| Original finding | Recheck | Evidence in amended spine |
| --- | --- | --- |
| ADV-1 — acknowledgement semantics | **Closed** | AD-5 now permits acknowledgement only through the highest contiguous sequence committed with all preceding evidence or explicit gaps; producers retain all later records, identical replay is idempotent, and payload mismatch is an integrity failure. The former `10, 12`/missing-`11` construction cannot acknowledge `12` without a durable gap for `11`. |
| ADV-2 — IndexedDB schema/migration ownership | **Closed** | AD-3 makes `src/infrastructure/persistence/indexeddb/schema.ts` the sole owner of store names, keys, indexes, transaction groups, schema versions, and the forward-only migration graph. Repositories and migrations must import it and cannot declare parallel shapes. The former independent partial-Dexie-schema construction violates the amended AD. |
| ADV-3 — projections and UI capabilities | **Closed** | AD-4 assigns the exact runtime-validated projection unions exclusively to `src/use-cases/projections/contract.ts`. AD-13 assigns the runtime-validated recorder/Viewer capability union exclusively to `src/ui/capabilities/contract.ts`, requires shared components to consume it, and defaults to no capability. Separately defined local shapes or permissive generic booleans now violate the amended ADs. |
| ADV-4 — incomplete LCOV | **Closed** | AD-20 requires a root orchestrator to enumerate every executable production TS/TSX file and required Vitest project, merge project LCOV, and reject missing, duplicate, or unrecognized production paths. Sonar may consume only this validated merged artifact. The former last-writer-wins LCOV construction cannot pass. |
| ADV-5 — release compatibility/provenance | **Partially closed** | AD-21 now binds artifact versions, schema ranges, hashes, signatures, source/tool provenance, clean-build results, and compatibility tests in one signed manifest. It closes incompatible claims and unverifiable provenance, but not staggered public activation across the Chrome Web Store and support site. |

### Remaining high finding

#### ADV-5R — A valid signed release pair can still be exposed non-atomically

**Units reconstructed**

- **Unit A — Chrome Web Store pipeline:** builds and signs the AD-21 manifest for extension `2.0` + Viewer `2.0`, validates all declared ranges, and submits/publishes the extension while Viewer `1.9` is still the public support-site download.
- **Unit B — Viewer support-site pipeline:** validates the same manifest and publishes Viewer `2.0` later, or fails after the extension rollout has begun.

**Why both still comply**

AD-21 makes store submission and support-site publication fail closed when the signed manifest, checksum, ranges, or provenance do not validate. Both pipelines possess a valid manifest and valid local artifacts, so each passes when invoked. The rule does not require the Viewer artifact and its signed manifest to be publicly retrievable and verified before recorder activation; it does not name an activation coordinator; and it does not prescribe abort/rollback behavior when only one channel changes. Chrome Web Store rollout and a static support-site publication cannot be literally atomic, so their safe order is a load-bearing architectural decision.

**Impact**

During the staggered window, the public recorder can generate an Archive requiring Viewer `2.0` while the official download remains `1.9`. The release's compatibility claim is internally correct, yet the deployed product pair is incompatible.

**Required closure — tighten AD-21**

Make one release coordinator own activation. The signed manifest must carry immutable public artifact URLs (or equivalent release identifiers) and channel state. Publish and independently verify the Viewer artifact plus manifest first; only then authorize recorder rollout. If recorder activation fails, retaining the newer backward-compatible Viewer is safe; if Viewer verification or availability fails, recorder submission/rollout remains blocked. Rollback must resolve and validate a complete retained compatible pair before changing either public pointer.

**Disposition:** Autofix before the first release-candidate pipeline. No critical implementation blocker remains.

---

## Final recheck after ADV-5R amendment — 2026-07-31

**Final verdict:** **PASS — no critical or high adversarial divergence findings remain.**

### ADV-5R closure verification

The amended AD-21 closes the non-atomic exposure construction with four binding invariants:

1. A **durable release-publication state machine** owns staging and activation, so the Web Store and support-site pipelines cannot independently define “current.”
2. It verifies every declared range and **compatibility with the previously public counterpart**, preventing a staged recorder or Viewer from invalidating the artifact users already have.
3. The **public channel pointer advances only after both Web Store and support-site artifacts are observable and valid**, so a locally valid manifest or one successful upload cannot expose a partially published release as current.
4. **Previous compatible Viewer artifacts remain available** for support and rollback, preserving a reachable reader while rollout or recorder resubmission is pending.

The former adversarial pair—Web Store pipeline exposing recorder `2.0` while Viewer `1.9` remains the only official download—can no longer obey AD-21: compatibility with Viewer `1.9` must pass, both new public artifacts must be observed and validated, and the shared pointer must remain on the prior compatible pair until those conditions hold. A failed support-site upload or Web Store rollout therefore leaves staged immutable artifacts but does not advance public release state.

### Final finding status

| Finding | Final status |
| --- | --- |
| ADV-1 — acknowledgement contiguity | Closed |
| ADV-2 — single IndexedDB schema/migration owner | Closed |
| ADV-3 — canonical projection/capability contracts | Closed |
| ADV-4 — complete merged LCOV universe | Closed |
| ADV-5 / ADV-5R — atomic release compatibility, provenance, and activation | Closed |

**Remaining critical findings:** 0  
**Remaining high findings:** 0
