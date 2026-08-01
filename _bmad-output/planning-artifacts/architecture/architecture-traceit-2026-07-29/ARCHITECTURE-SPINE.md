---
name: Tracet
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: Ports-and-adapters with event-driven Manifest V3 runtimes
scope: Greenfield Tracet Chrome extension, local review workspace, archive contract, and standalone local Viewer
status: final
created: 2026-07-29
updated: 2026-07-31
binds:
  - "FR-1..FR-34"
  - "NFR-1..NFR-40"
  - "UX-01..UX-380"
  - "ARCH-*"
sources:
  - ../../RECREATION-PRD.md
  - ../../RECREATION-UX-DESIGN.md
  - ../../RECREATION-ARCHITECTURE.md
  - ../../RECREATION-PLAN.md
  - ../../sprint-change-proposal-2026-07-31.md
  - ../../prds/prd-traceit-2026-07-28/prd.md
  - ../../ux-designs/ux-traceit-2026-07-29/DESIGN.md
  - ../../ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md
  - ../../implementation-readiness-report-2026-07-31.md
companions:
  - .memlog.md
---

# Architecture Spine — Tracet

## Design Paradigm

Tracet is a **ports-and-adapters system split across event-driven Manifest V3 runtimes**. Pure domain and use-case code owns behavior. Chrome, IndexedDB, media, Archive, and UI code are adapters. Every runtime may disappear between messages; durable records and validated protocols are the coordination boundary.

The approved PRD, finalized `DESIGN.md` and `EXPERIENCE.md` spines, approved sprint change proposal, and `RECREATION-ARCHITECTURE.md` form one binding implementation contract. All 34 FRs, 40 NFRs, `UX-01..UX-380`, and `ARCH-*` bind. The approved OQ-1..OQ-9 values are decisions; only their named release evidence remains open.

```mermaid
flowchart LR
  UI["Popup · HUD · Workspace"] --> UC["Use cases"]
  VIEW["Standalone Viewer"] --> UC
  UC --> DOMAIN["Domain + ports"]
  CHROME["Chrome runtime adapters"] --> DOMAIN
  PERSIST["IndexedDB adapters"] --> DOMAIN
  ARCHIVE["Archive adapters"] --> DOMAIN
  DOMAIN --> NONE["No browser or framework dependencies"]
```

## Invariants & Rules

### AD-1 — Greenfield ports-and-adapters boundary [ADOPTED]

- **Binds:** all modules; ARCH-08, ARCH-73..ARCH-78, NFR-20
- **Prevents:** domain behavior being coupled to Chrome lifetime, DOM APIs, React state, or a prior implementation.
- **Rule:** `src/domain/**` imports no app, UI, use-case implementation, infrastructure, Chrome, DOM, React, Zustand, or adapter symbol. `src/use-cases/**` depends only on domain ports and protocol contracts. Infrastructure implements ports and never imports app/UI. Sibling app surfaces never import each other. Historical code, fixtures, and configuration are not inherited.

### AD-2 — Runtime contexts communicate only through validated contracts [ADOPTED]

- **Binds:** popup, service worker, content script, main world, offscreen recorder, workspace; ARCH-15, ARCH-27..ARCH-35
- **Prevents:** arbitrary messages, confused-deputy actions, and runtime-specific objects leaking across contexts.
- **Rule:** `src/protocol/contract.ts` is the single source-controlled owner of the exact envelope, payload discriminants, command/event catalog from `RECREATION-ARCHITECTURE.md` §7, runtime validators, and generated types used by every producer and handler. A handler validates protocol version, message type, source, destination, sender identity, session binding, and payload before side effects. The page bridge additionally validates origin, `window` source, and a per-session nonce in both directions. Content-script input is attacker-controlled.

### AD-3 — Durable repositories own product truth [ADOPTED]

- **Binds:** FR-3, FR-5..FR-10, FR-16..FR-19, FR-28..FR-29; ARCH-01..ARCH-03, ARCH-09..ARCH-14, ARCH-20
- **Prevents:** popup, service-worker, HUD, or framework memory becoming a conflicting source of truth.
- **Rule:** IndexedDB owns session lifecycle, tab/source binding, events, media chunks, stream health and gaps, review changes, consent evidence, diagnostics, deletion tombstones, migrations, and producer watermarks. `src/infrastructure/persistence/indexeddb/schema.ts` is the single owner of store names, keys, indexes, transaction groups, schema versions, and the forward-only migration graph; every repository and migration imports it and may not declare a parallel shape. Events and media chunks are immutable append-only records with stable IDs; correction occurs through new records or review projections, never replacement. `chrome.storage.local` owns non-evidence preferences and install-scoped notice acknowledgements only. React, Zustand, ports, timers, badges, and open views are projections or transport, never authoritative state.

### AD-4 — Lifecycle mutations are transactional and idempotent [ADOPTED]

- **Binds:** FR-5..FR-10, FR-16..FR-18, FR-29; ARCH-21..ARCH-26, ARCH-39..ARCH-43
- **Prevents:** duplicated commands, stale writers, interrupted finalization, and impossible session states.
- **Rule:** the session state machine is the sole lifecycle authority; Capture Health is an orthogonal per-stream state plus roll-up, so degradation never replaces active lifecycle status. Lifecycle/entity commands carry idempotency keys and compare-and-swap `revision`; append-only evidence uses its stable compound identity. Start creates the session and selected stream-health records atomically only after current consent succeeds; Stop persists intent before producer notification; `ready` requires every selected stream to finalize or be declared unavailable before Start; `partial` requires a durable gap/failure. Manual and retention deletion use the same resumable tombstone workflow, never select active, processing, or recoverable sessions, and surface typed failures. `src/use-cases/projections/contract.ts` solely owns the exact runtime-validated `CurrentSession`, `SessionListItem`, `ReviewSession`, and `CaptureHealthSummary` discriminated unions; every producer and surface imports that contract.

### AD-5 — Evidence delivery is sequenced, acknowledged, and honestly lossy [ADOPTED]

- **Binds:** FR-7, FR-11..FR-18; ARCH-03..ARCH-05, ARCH-31..ARCH-35
- **Prevents:** silent loss, duplicate evidence, unbounded queues, and falsely complete sessions.
- **Rule:** each producer has a stable ID and increasing sequence. A repository acknowledgement advances only to the highest contiguous sequence atomically committed with every preceding record or explicit range gap. Producers retain all items above the last acknowledged contiguous watermark and delete them only after receiving that acknowledgement. Replaying an identical `(sessionId, producerId, sequence)` is an idempotent success; a different payload with that identity is an integrity failure. Retry queues are bounded. Overflow or unavailable streams create durable range-specific gap records and roll the session to partial/degraded semantics without discarding preserved evidence.

### AD-6 — One calibrated session time model orders every stream [ADOPTED]

- **Binds:** FR-11, FR-15, FR-20, FR-27; ARCH-36..ARCH-38
- **Prevents:** media, actions, console, and network evidence using incompatible clocks or unstable tie ordering.
- **Rule:** every record carries source epoch time, monotonic session offset, producer sequence, and calibration ID. Drift changes only future normalization. Equal offsets order lifecycle, marker/action, console, then network completion. Media chunk intervals are reconciled from the recorder clock to the session clock.

### AD-7 — The media runtime is capability-selected, durable, and memory-bounded [ADOPTED]

- **Binds:** FR-4, FR-10, FR-15..FR-19; NFR-4..NFR-5; ARCH-44..ARCH-46, ARCH-154..ARCH-156
- **Prevents:** full-session blobs in memory, binary messaging, and service-worker lifetime controlling recording durability.
- **Rule:** `SourceSelectionPort` exposes capability-tagged `active_tab` and `display_picker` paths and owns one attempt state machine keyed by immutable `attemptId` plus consent revision. For Chrome 116+ `active_tab`, the user's extension invocation selects the active tab; the consent action immediately requests one expiring `tabCapture` ID, and the offscreen document consumes it into an unbound `MediaStream` before expiry without starting `MediaRecorder`. For `display_picker`, the consent click calls extension-page `getDisplayMedia` synchronously before returning from the trusted task and holds its resulting stream unbound. `RecorderPort` receives the selected stream only after AD-9 authorizes attachment. The selected runtime alone then owns `MediaStream`/`MediaRecorder`, uses the same consent, clock, lifecycle, health, and chunk repository, persists short checksummed chunks directly to IndexedDB, and closes when no longer needed. Audio is off by default and requires explicit selection and consent. Phase 0 validates the provisional 60-minute and 2-GiB limits before FR-10 implementation; usage warnings fire once at 80% and 90%, and reaching either hard limit follows the normal durable Stop/finalize path with a typed limit reason. Messages carry metadata only; complete media, Base64, and numeric-array binaries never cross Chrome messaging. Backpressure is bounded and becomes an explicit warning or gap.

### AD-8 — Capture adapters are isolated, reversible, and policy-first [ADOPTED]

- **Binds:** FR-11..FR-14, FR-17; ARCH-47..ARCH-57, ARCH-157..ARCH-161
- **Prevents:** permanent page mutation, self-capture, unrestricted serialization, and misleading coverage claims.
- **Rule:** console, fetch, XHR, action, and navigation adapters are injected only at point of use, snapshot and restore natives exactly, preserve arguments/results/errors/timing, exclude Tracet activity, and apply capture policy before emission. The HUD uses one closed Shadow DOM root with styles inside it. Restricted origins fail readiness before injection. Re-injection, SPA navigation, reload, and back/forward cache restoration are idempotent. On cross-origin navigation, tab video may continue but page evidence becomes degraded with a durable range gap until a new user gesture restores scoped access; broad host access is not silently substituted. Unsupported surfaces emit explicit unavailable/truncated classifications.

### AD-9 — Consent gates collection, while source acquisition preserves the trusted gesture [ADOPTED]

- **Binds:** FR-2, FR-12..FR-15, FR-20..FR-24, FR-30, FR-31; NFR-9..NFR-13, NFR-21..NFR-24; UX-186; ARCH-53..ARCH-64
- **Prevents:** a browser gesture expiring while consent persists, provisional source access becoming collection, credentials reaching storage, redaction being treated as a complete safety guarantee, and unreviewed evidence leaving the product.
- **Rule:** the versioned Data Inventory and disclosure policy authorize every collectable class. `Agree and choose source` first starts durable consent persistence and then, before its click handler returns and without awaiting storage, must invoke the capability-specific AD-7 source-selection operation. `SourceSelectionPort` is the sole owner of provisional capability state and accepts a completion only when `attemptId`, selected target, consent revision, and current coordinator revision still match. An acquired stream remains unbound capability state, not evidence: no Capture Session is created, no stream is attached to a session or recorder, no producer starts, and no evidence is collected or persisted until consent commits and source selection succeeds. Success transfers ownership exactly once; selection failure/cancel, consent failure, supersession, revision mismatch, popup unload/context loss, coordinator restart recovery, or 30 seconds after acquisition without authorized attachment stops every provisional track or invalidates the capability idempotently, persists no active session or evidence, and returns a typed blocked or Ready projection. Consent may remain durably recorded after picker cancellation. Missing policy or current durable consent otherwise fails closed before collection or evidence persistence. Authentication/cookie material, passwords, browser credentials, file inputs, unrestricted DOM text, and typed values without explicit opt-in are excluded before persistence. Network capture defaults to metadata; body capture is off by default and, when explicitly enabled, permits only same-origin textual `text/*`, JSON, XML, and URL-encoded content up to 256 KiB per body and 10 MiB per session. Multipart, binary, media, compressed, cross-origin, credential, and authentication-endpoint bodies are excluded before persistence. Captured fields carry privacy classifications. Review changes are reversible projections; reveal-original requires a deliberate policy-permitted action; Copy and Export read the same current protected projection. MVP has no application-level Archive encryption and must disclose plaintext export risk; changing that requires an upstream product and architecture amendment.

### AD-10 — The Archive is a hostile, versioned external API [ADOPTED]

- **Binds:** FR-23..FR-27; NFR-11, NFR-18; ARCH-07, ARCH-19, ARCH-30, ARCH-65..ARCH-72
- **Prevents:** path traversal, decompression bombs, checksum bypass, script injection, and Viewer/Review model drift.
- **Rule:** `src/infrastructure/archive/contract/` is the single owner of the generated JSON Schemas, required entry layout and manifest fields from `RECREATION-ARCHITECTURE.md` §13, normalized serializers, writer, reader, and version adapters. `.traceit` is canonical. A worker exports deterministically from the protected projection into a temporary target, streams entries or enforces a measured bounded fallback, and offers download only after finalization. Import validates hostile input in quarantined temporary state, incrementally parses events where possible, commits no trusted-domain record and renders nothing until validation succeeds, and cleans temporary state on failure. Viewer and Review share domain/components, while Viewer and its transitive bundle contain no Chrome API or executable Archive content.

### AD-11 — Platform, storage, protocol, and Archive versions evolve independently [ADOPTED]

- **Binds:** FR-25..FR-26, FR-29; ARCH-43, ARCH-162..ARCH-167
- **Prevents:** application releases forcing unrelated migrations and old code corrupting newer data.
- **Rule:** every session records extension, IndexedDB schema, message protocol, and Archive schema versions independently. Forward migrations have representative previous-version tests and preserve the prior data on failure. Older code detects a newer schema and refuses writes. Isolated Archive adapters explicitly support v1.0 and v1.1 and thereafter the current plus two prior major schemas for at least 24 months after supersession; synthetic signed golden fixtures are the executable support contract. Unsupported protocols and Archives fail before side effects.

### AD-12 — MV3 packaging is local-only, least-privilege, and reviewable [ADOPTED]

- **Binds:** FR-29..FR-30; NFR-12..NFR-13, NFR-21..NFR-26; ARCH-136..ARCH-153, ARCH-168..ARCH-174
- **Prevents:** remote-code rejection, unnecessary data access, hidden egress, missed worker events, and unreproducible store packages.
- **Rule:** ship Manifest V3 with a capability-tested `minimum_chrome_version`; the preferred offscreen/tab-capture route in AD-7 is available only from Chrome 116, while the final product minimum depends on the proven fallback matrix. The approved maximum permission baseline is `storage`, `offscreen`, `activeTab`, `scripting`, and `tabCapture`, with no broad host permission; the signed capability audit may narrow it and must classify each retained permission as required or point-of-use optional with denial, revocation, justification, and Data Inventory evidence. Bundle every executable and runtime asset; prohibit runtime egress, `eval`, `Function`, remote imports, obfuscation, and undeclared files. Register service-worker listeners synchronously at module load, use alarms for durable scheduling beyond a worker event, and persist state instead of prolonging worker life. Package inventory, CSP, narrow web-accessible resources, 16/32/48/128-pixel package icons, permission justifications, data disclosures, object-URL revocation, and reproducibility are release gates.

### AD-13 — Product surfaces have exclusive workflow ownership [ADOPTED]

- **Binds:** FR-1..FR-34; UX-01..UX-380; ARCH-09..ARCH-20
- **Prevents:** duplicate commands, incompatible surface state machines, and divergent recipient investigation.
- **Rule:** Popup owns Prepare, disclosure, consent, and the trusted-gesture chain into source selection; HUD owns Capture; Workspace owns Library, Finalize, Review, Protect, and Export; Settings owns preferences, disclosure replay, retention preview/configuration, diagnostics inspect/export/clear, version/support, and notice history; the toolbar/action badge is a read-only current-session/health projection and starts no independent state machine. Viewer owns hostile-input validation states and read-only recipient investigation. Imported Reports are immutable; Viewer may create only ephemeral filter, selection, playback, original-file download, and protected-copy state and cannot redact, mutate, or re-export. `src/ui/capabilities/contract.ts` solely owns the runtime-validated recorder/Viewer capability discriminated union; shared components require it, default to no capability, and cannot inspect Chrome availability directly. Each surface renders the AD-4 confirmed projections through use cases. The finalized accessible-name, announcement, host-context, state, viewport, theme, assistive-technology, and Viewer capability matrices are executable contracts. WCAG 2.2 AA, keyboard equivalence, visible focus, semantic roles/names, non-color state cues, 200% zoom, forced colors, and reduced motion bind every applicable state.

### AD-14 — Google TypeScript style is the code floor [ADOPTED]

- **Binds:** all TypeScript and TSX; ARCH-79..ARCH-88
- **Prevents:** irrelevant style divergence, unsafe type escape hatches, and runtime trust being replaced by compile-time assertions.
- **Rule:** enforce the official Google TypeScript Style Guide plus Tracet's stricter settings: `strict`, `noImplicitAny`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noFallthroughCasesInSwitch`, and `noImplicitOverride`; no `any`, unchecked trust-boundary assertions, floating promises, `eval`, `Function`, prototype mutation, or swallowed exceptions; use ASCII Google naming including `snake_case` TypeScript/TSX filenames, type-only imports/exports, triple equality, `unknown` plus narrowing, stable error codes, and narrow justified suppressions. Introduce a shared abstraction only after three concrete uses.

### AD-15 — Verification evidence is part of the architecture [ADOPTED]

- **Binds:** every FR, NFR, AC, AC-NFR, SM, RA, UX, and ARCH identifier plus the story execution/verification system; ARCH-93..ARCH-174
- **Prevents:** mock-only browser confidence, untraced requirements, reduced thresholds, and build success being mistaken for release readiness.
- **Rule:** the atomic traceability universe is `AC-*`, `AC-NFR-*`, `UX-*`, `ARCH-*`, `SM-*`, and `RA-*`; parent `FR-*` and `NFR-*` verdicts derive from every owned atomic child, while `S-*` is sequencing metadata and never coverage. Every atomic identifier is exactly Covered, Manually verified, Provisional, Deferred, or Unverified. Provisional names `reVerifiedBy`, counts as uncovered at every gate, and cannot satisfy a dependent phase/release. Release requires zero Provisional, Deferred, or Unverified identifiers and zero unresolved critical/high findings. `tools/verification/bootstrap_exemption.json` may name only verification-orchestrator source; it expires automatically before the first non-verification production source is accepted and requires a complete self-verification backfill. Unit/component coverage is 100% statements, branches, functions, and lines for all executable production TypeScript/TSX, globally and per architectural path. E2E completeness is 100% passing Playwright trace coverage of every applicable `[UI]`/`[BROWSER]` AC, UX matrix cell, journey, Chrome command/lifecycle path, permission denial/revocation path, and Viewer browser target. Bundled Playwright Chromium provides deterministic development coverage; every applicable recorder release scenario also runs against the current branded stable Google Chrome channel on the supported OS matrix. Boundary lint, protocol contract, real IndexedDB, malicious Archive, accessibility, performance, permissions, egress, secrets, Viewer isolation, dependency/license, package, update, traceability, and clean-environment checks also block. Production exclusions, focused-suite evidence, skips, lowered thresholds, retry-only passes, manual-without-record, or unowned evidence are Unverified.

### AD-16 — Operations are package and policy operations, not cloud infrastructure [ADOPTED]

- **Binds:** MVP deployment, environments, release, support, and rollback
- **Prevents:** builders introducing servers or telemetry and teams assuming an instant rollback or undefined release environment.
- **Rule:** development uses an unpacked local extension and local Viewer; verification uses deterministic fixtures plus packaged release candidates in clean isolated profiles. Production deploys the recorder only through the Chrome Web Store and the Viewer as a signed static ZIP from the official HTTPS support site with fail-closed signature/checksum verification and a documented signing-key recovery process. Recorder evidence covers current supported Chrome on Windows 11, current and previous macOS, and Ubuntu 22.04/24.04 LTS; Viewer evidence covers current and two previous stable Chromium, Firefox, and WebKit/Safari-class releases. Exact rolling version entries are release records, and absent entries are Unverified. Ananthan owns publisher, privacy, support, listing, signing, and policy-monitoring records. Planned releases are monthly; the target for a critical privacy or security fix is seven days, with the actual response recorded. No product backend, account, sync, upload, remote configuration, runtime telemetry, or runtime SonarQube connection exists. Rollback is a reproducible resubmission of a retained prior artifact. Policy, privacy, publisher, support, signing, and reviewer records are manual release dependencies.

### AD-17 — Production privacy capabilities have fixed ownership [ADOPTED]

- **Binds:** FR-31..FR-34 and NFR-27..NFR-40; Chrome Web Store disclosure and user-data policy
- **Prevents:** consent, Data Inventory, retention, diagnostics, or update communication acquiring incompatible owners or bypassing collection policy.
- **Rule:** `src/policy/` owns the versioned Data Inventory, disclosure, consent-validity, retention-selection, diagnostic-sanitization, and notice-applicability rules. IndexedDB `consents` owns affirmative consent evidence and invalidation; retention and manual deletion share session tombstones; diagnostics use a distinct seven-day/10-MiB bounded store and a local non-`.traceit` format containing only the approved operational schema, never captured content, origins/URLs, typed text, permission tokens, or stable cross-session identity. Settings owns the corresponding review, preview, clear/export, and history workflows. Capture of a data class fails closed unless its current policy version and consent are durably proven. First-run/update notices are version-keyed, preserve product access, state evidence impact, and remain reachable after dismissal.

### AD-18 — One source-owned UI system serves every surface [ADOPTED]

- **Binds:** every React surface; finalized `DESIGN.md` and `EXPERIENCE.md`; UX-01..UX-380
- **Prevents:** surface-specific component libraries, divergent interaction semantics, inaccessible icon controls, and design-token drift.
- **Rule:** Vite builds React/TypeScript entry points that consume project-owned Tailwind CSS variables and source-owned shadcn components using Radix behavior. `src/ui/primitives/` contains the reviewed shadcn-derived primitives; `src/ui/components/` contains Tracet composites; neither owns product state. Lucide React is the sole general UI icon family through `src/ui/icons/`; imports are named and tree-shaken, decorative icons are accessibility-hidden, control icons inherit the registered accessible name, and state always includes text plus the required non-color cue. Native media, file, form, and accessibility controls take precedence where they provide stronger semantics. Chrome package icons are separate local brand assets.

### AD-19 — The distributable is MIT and carries its dependency obligations [ADOPTED]

- **Binds:** repository, npm/package metadata, extension package, Viewer ZIP, third-party assets, release evidence
- **Prevents:** conflicting license declarations, missing notices, or incompatible code/assets entering a distributable.
- **Rule:** the repository root contains the canonical MIT `LICENSE`, every published package declares SPDX `MIT`, and generated release evidence includes an exact dependency/license inventory plus `THIRD_PARTY_NOTICES`. Runtime, build-generated, font, icon, and copied-source licenses must be allowlisted and their notice obligations preserved; unknown, unlicensed, or incompatible dependencies block merge and release. SonarQube and other CI-only infrastructure are not bundled and do not change the Tracet package license.

### AD-20 — One deterministic verification verdict governs merge and release [ADOPTED]

- **Binds:** pull requests, main branch, release candidates, all executable TypeScript/TSX
- **Prevents:** coverage drift, incomplete source accounting, stale evidence reuse, tool-dependent release verdicts, and analysis infrastructure entering product runtime.
- **Rule:** `tools/verification/manifest.ts` is the single owner of executable production sources, permitted non-production exclusions, required Vitest projects, blocking gate IDs, and required evidence outputs. `yarn verify:release` is the sole authoritative merge/release command. It removes any prior verdict, runs every manifest gate, merges LCOV, rejects missing, duplicated, excluded-without-policy, or unrecognized production files, and emits one schema-validated `release/verification_verdict.json` containing the manifest hash, source commit, lockfile and toolchain digests, unique run ID, completion time, and hash of every gate artifact. Branch and release automation accepts only a complete verdict whose bindings match the current checkout and current run. Local Vitest thresholds enforce 100% statements/branches/functions/lines, and AD-15's lint, type, contract, security, browser, accessibility, package, and traceability gates remain blocking. External scanner output is non-authoritative developer feedback: no scanner configuration, execution, result, availability, or triage is required merge/release evidence. A confirmed issue blocks through the ordinary AD-15 repository-finding process independently of how it was discovered. No external analysis dependency or result enters source, bundles, fixtures, Archives, or runtime configuration.

### AD-21 — Releases share one signed compatibility and provenance contract [ADOPTED]

- **Binds:** Chrome Web Store package, Viewer ZIP, Archive compatibility, update/rollback, NFR-38..NFR-40, RA-2
- **Prevents:** independently built recorder and Viewer artifacts claiming incompatible formats, unverifiable signatures, or irreproducible provenance.
- **Rule:** two clean builds with the same source commit, immutable lockfile, toolchain image, locale, and source-date epoch must produce byte-identical unsigned extension and Viewer payloads; signing and Chrome store wrapping occur only after that comparison passes. The resulting detached signed manifest contains extension and Viewer versions; supported Archive, protocol, and IndexedDB schema ranges; SHA-256 artifact/SBOM/license hashes; signature algorithm; source commit; build inputs; and verification results. The public HTTPS Viewer page publishes the ZIP, SHA-256, detached manifest/signature, pinned public verification key, and Ananthan-owned custodian/rotation history. The offline verifier accepts those files as explicit inputs, exits non-zero and creates no runnable directory on any inventory/checksum/signature/version mismatch, and materializes the Viewer only after full validation. A durable release-publication state machine stages immutable artifacts, verifies every declared range plus compatibility with the previously public counterpart, and advances the public channel pointer only after the Web Store and support-site artifacts are both observable and valid; previous compatible Viewer artifacts remain available for support and rollback.

### AD-22 — Storage pressure has one policy owner and degrades only affected streams [ADOPTED]

- **Binds:** FR-19; AC-19.1..AC-19.5
- **Prevents:** inconsistent quota thresholds, hidden automatic deletion, failed writes being reported as persisted, and one stream's quota failure terminating healthy streams.
- **Rule:** `StoragePressurePort` supplies normalized usage, quota, and confidence; `src/policy/storage_pressure/` solely owns preflight and periodic evaluation thresholds plus the versioned user-selected response policy. Before Start, the session transaction allocates a fixed-size quota-gap journal for every selected stream; evidence writes cannot consume it, ordinary slots merge adjacent missing ranges without growing, and one terminal slot is reserved from ordinary use. Inability to allocate the journal blocks Start. If non-adjacent failures exhaust ordinary slots, the repository writes an open-ended terminal gap from the current failed sequence and stops only that producer before any later evidence attempt. The coordinator evaluates headroom before Start and on the policy-owned cadence, while repositories return typed per-write quota outcomes. Pressure creates one durable warning projection with the largest sessions and Settings route. No automatic deletion occurs without a previously persisted explicit opt-in; any deletion uses AD-4 tombstones. A failed write records its exact missing range in a reserved slot, marks only that stream degraded, and leaves healthy streams running unless an independently satisfied AD-7 hard limit requires the normal Stop path.

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Types, components, files | `UpperCamelCase` for types and React components; `lowerCamelCase` for values/functions; `CONSTANT_CASE` for global constants; Google-style `snake_case.ts` and `snake_case.tsx` filenames |
| IDs | Opaque stable string IDs generated once; domain entities use `sessionId`, `streamId`, `producerId`, `messageId`, `changeId`; AD/FR/AC/UX/ARCH identifiers are never renumbered |
| Protocol | Exact names and fields come only from `src/protocol/contract.ts`; commands are imperative, events are committed facts, and the unions are distinct |
| Time | Epoch milliseconds for interchange/audit, monotonic session offsets for synchronization, deterministic tie order from AD-6 |
| Results and errors | `Result<T>`-style typed outcomes; stable uppercase error codes, retryability, sanitized details; user copy maps from codes and is never parsed back |
| Trust boundaries | Parse to `unknown`, validate once at ingress, pass typed values internally; render text as text, never injected HTML |
| Data mutation | Repository transaction or domain reducer only; evidence is append-only; UI effects synchronize adapters and never form a second state machine |
| Logging | Local sanitized diagnostics only; never captured evidence, secrets, raw payloads, or remote telemetry |
| Configuration | Build-time package configuration plus local user preferences; no remote configuration or hidden feature path |
| UI composition | shadcn-derived source lives only in `ui/primitives`; Tracet composites live in `ui/components`; icons enter only through the shared Lucide catalog; finalized design tokens and registries are authoritative |
| Dependencies and licensing | One immutable lockfile; exact versions; root MIT license; generated third-party inventory/notices; new dependency requires boundary fit, bundle cost, license, vulnerability, remote-code, and maintenance review |
| Tests | Identifier-prefixed titles; roles and accessible names from the UX registry; 100% unit code coverage and 100% applicable E2E trace coverage; no CSS-structure selectors, arbitrary sleeps, `.only`, unexplained skips, or production coverage exclusions |
| Quality analysis | `yarn verify:release` and its current-run-bound schema-validated verdict are the sole merge/release authority; external scanner output is non-authoritative developer feedback |

## Stack

These are mutually supported bootstrap pins verified on 2026-07-31. Phase 0 must prove the complete build/lint/test/plugin set and commit one exact lockfile before feature code; any substitution requires an ADR and the same compatibility/security/license/bundle checks.

| Name | Version |
| --- | --- |
| Chrome Extensions | Manifest V3; numeric minimum fixed by S-007 capability evidence |
| Node.js | 24.18.0 LTS |
| TypeScript | 5.9.3 |
| React / React DOM | 19.2.8 |
| Vite | 8.1.5 |
| shadcn CLI | 4.8.2; bootstrap only, generated components become source-owned |
| Lucide React | 1.27.0 |
| Tailwind CSS | 4.3.3 |
| Zustand | 5.0.14 |
| Dexie | 4.4.4 |
| Zod | 4.4.3 |
| Vite React plugin | `@vitejs/plugin-react` 6.0.4 |
| Tailwind Vite plugin | `@tailwindcss/vite` 4.3.3 |
| Vitest / coverage-v8 | 4.1.10 / 4.1.10 |
| Playwright | 1.62.1 |
| React Testing Library | 16.3.2 |
| Testing Library jest-dom / user-event | 6.9.1 / 14.6.1 |
| fake-indexeddb | 6.2.5 |
| axe Playwright | 4.12.1 |
| ESLint | 10.8.0 |
| typescript-eslint parser/plugin | 8.65.0 |
| Prettier | 3.9.6 |
| Package manager | Yarn 4.17.1 via Corepack; exact release committed in `packageManager` |
| Tracet package license | MIT |
| ZIP implementation | Exact maintained implementation selected by Phase 0 bounded-memory/security spike |

## Structural Seed

```text
LICENSE
THIRD_PARTY_NOTICES
package.json
tools/
  verification/
    manifest.ts
    bootstrap_exemption.json
src/
  app/
    popup/
    hud/
    workspace/
    viewer/
    settings/
    toolbar/
  use-cases/
    projections/contract.ts
    session/
    evidence/
    review/
    archive/
  domain/
    session/
    evidence/
    review/
    privacy/
    ports/
  protocol/
    contract.ts
    envelopes/
    commands/
    events/
    validation/
  infrastructure/
    chrome/
      coordinator/
      offscreen-recorder/
      content-bridge/
      main-world/
    persistence/
      indexeddb/
        schema.ts
      migrations/
    archive/
      contract/
      current/
      legacy/
    diagnostics/
  policy/
    data_inventory/
    disclosure/
    consent/
    retention/
    diagnostics/
    notices/
  ui/
    capabilities/contract.ts
    primitives/
    components/
    icons/
    tokens/generated/
tests/
  unit/
  contracts/
  repository/
  browser/
  e2e/
  accessibility/
  performance/
  fixtures/
  builders/
release/
  compatibility_manifest.schema.json
  verification_verdict.schema.json
  verification_verdict.json
```

```mermaid
flowchart LR
  POP["Popup"] --> SW["MV3 service worker"]
  HUD["Content script + HUD"] <--> SW
  MAIN["Main-world adapters"] <--> HUD
  SW --> REC{"RecorderPort capability"}
  REC --> OFF["Offscreen Recorder Host"]
  REC --> FALL["Extension-page display-media fallback"]
  SW <--> DB[("IndexedDB")]
  OFF --> DB
  FALL --> DB
  WORK["Library + Review"] <--> DB
  WORK --> EXP["Archive export"]
  EXP --> FILE[".traceit"]
  FILE --> VIEW["Standalone Viewer"]
```

```mermaid
erDiagram
  SESSION ||--o{ EVENT : contains
  SESSION ||--o{ MEDIA_CHUNK : contains
  SESSION ||--o{ STREAM_HEALTH : reports
  SESSION ||--o{ REVIEW_CHANGE : projects
  SESSION ||--o{ PRODUCER_WATERMARK : acknowledges
  CONSENT ||--o{ SESSION : authorizes
  DIAGNOSTIC }o--|| POLICY_VERSION : sanitizes
```

## Capability → Architecture Map

| Capability / Area | Lives in | Governed by |
| --- | --- | --- |
| Prepare, readiness, source selection | `app/popup`, session use cases, Chrome capability adapter | AD-2, AD-3, AD-12, AD-13 |
| Capture lifecycle and controls | session domain/use cases, coordinator, HUD | AD-3, AD-4, AD-13 |
| Evidence capture and health | evidence domain, capture adapters, content bridge | AD-2, AD-5, AD-6, AD-8, AD-9 |
| Media capture | offscreen recorder, media repository | AD-6, AD-7, AD-9 |
| Recovery and updates | session domain, repositories, migrations | AD-3, AD-4, AD-5, AD-11 |
| Storage pressure and quota response | `StoragePressurePort`, storage-pressure policy, repositories, warning projection | AD-3, AD-4, AD-7, AD-22 |
| Library and Review | workspace app, review use cases, shared UI | AD-3, AD-6, AD-9, AD-13 |
| Privacy and redaction | privacy domain, review projection, export use case | AD-9, AD-10 |
| Export and import | current/legacy Archive adapters | AD-9, AD-10, AD-11 |
| Recipient investigation | Viewer app plus shared review domain/components | AD-10, AD-13, AD-16 |
| Chrome Web Store delivery | manifest/package verification and release records | AD-12, AD-15, AD-16, AD-19, AD-20 |
| Disclosure, consent, retention, diagnostics, update communication | policy modules, consent/diagnostic stores, Settings | AD-3, AD-4, AD-9, AD-13, AD-17 |
| Shared visual and interaction system | shadcn-derived primitives, Tracet composites, tokens, Lucide catalog | AD-13, AD-18 |
| Code quality and licensing | Deterministic verification orchestrator, Vitest/Playwright suites, repository finding register, license inventory | AD-14, AD-15, AD-19, AD-20 |
| Release compatibility and provenance | signed release manifest, clean-build comparison, artifact/SBOM hashes | AD-11, AD-16, AD-19, AD-21 |

## Deferred and Open Questions

| Item | Decision owner / record | Blocks | Latest safe resolution / no-assumption behavior |
| --- | --- | --- | --- |
| Numeric minimum Chrome version and required/optional permission split | Phase 0 capability audit; signed permission matrix | Final manifest and store listing | Before capture implementation; start from the AD-12 maximum set and only narrow it |
| Viewer distribution URL, signature, and signing-key recovery | Ananthan; release evidence | Viewer production distribution | Before the first release candidate; local unsigned development bundles remain non-production |
| Public privacy/support/publisher artifacts | Ananthan; RA-2 release record | Chrome Web Store submission | Before submission; no placeholder or private URL satisfies the gate |
| Exact rolling OS/browser/assistive-technology matrix | Release owner; versioned compatibility record | Compatibility claims | Before each release candidate; absent cells are Unverified |
| Performance profiles, privacy/security corpora, and accessibility manual protocol | Named verification owners | NFR and RA-2 verdicts | Before the dependent benchmark/security/accessibility gate; absence is Unverified |
| ZIP implementation and bounded-memory evidence | Phase 0 archive spike and ADR | Archive implementation | Before archive feature code; no whole-archive buffering fallback without a measured bound |

- Exact patch pins beyond the verified stack, media playback adapter, and deterministic fixture versions are Phase 0 seeds committed in the immutable lockfile or named verification records.
- Accounts, cloud storage, sync, uploads, integrations, remote configuration, telemetry, mobile, non-Chrome recorder support, enterprise policy, monetization, AI analysis, and collaborative review are outside MVP. Introducing one requires a product-contract and architecture update.
