# Currency and Source-Architecture Review

**Artifact reviewed:** `ARCHITECTURE-SPINE.md`  
**Binding source reconciled:** `RECREATION-ARCHITECTURE.md`  
**Review date:** 2026-07-29  
**Lens:** named-technology currency and compatibility; Chrome Manifest V3/offscreen/`tabCapture` reality check; preservation of load-bearing source decisions  
**Verdict:** **CHANGES REQUIRED before finalization.** The Chrome recorder shape is viable and most individual package versions are current, but the selected lint/type stack is not mutually supported, the Google-style rule contradicts its own convention, and several adopted source decisions were reopened or reduced to non-enforceable `Binds` metadata.

## Finding 1 — Critical: the selected TypeScript/ESLint enforcement stack is not currently supported

**Spine:** lines 123–127 and 157–179.

The spine adopts Google TypeScript style as an enforceable floor, makes lint blocking, and selects TypeScript `7.0.2` with ESLint `10.8.0`. The individual versions are current, but the architecture does not select a TypeScript parser/plugin. More importantly, the current official `typescript-eslint` compatibility page supports ESLint `^10.0.0` but TypeScript only `>=4.8.4 <6.1.0`. TypeScript `7.0.2` is therefore outside its supported range. A Phase 0 compatibility statement does not make the already-adopted code-floor rule enforceable.

This blocks AD-14 and the TypeScript-facing parts of AD-15: vanilla ESLint does not parse TypeScript syntax without a parser, while the standard current parser explicitly does not support the selected compiler.

**Required resolution:** do not finalize all three as adopted simultaneously. Either:

1. select a currently supported TypeScript version and pin a compatible `typescript-eslint` release;
2. select and reality-check another maintained ESLint parser/rule stack that supports TypeScript 7 and the required boundary/style rules; or
3. defer TypeScript 7 rather than presenting it as the bootstrap candidate.

Then record the exact parser/plugin versions in the stack and verify the full lint configuration in the Phase 0 spike.

Evidence:

- [typescript-eslint supported dependency versions](https://typescript-eslint.io/users/dependency-versions/)
- [TypeScript 7.0.2 package](https://www.npmjs.com/package/typescript)
- [ESLint package](https://www.npmjs.com/package/eslint)

## Finding 2 — High: AD-14 claims Google Style while the spine prescribes a conflicting file convention

**Spine:** lines 123–127 and 141–146.

The official Google TypeScript Style Guide says TypeScript file names are `snake_case`. The spine says “enforce the official Google TypeScript Style Guide” but then requires lower-kebab-case files and component files matching their exported `UpperCamelCase` component. That is an override, not a stricter form of the same rule. Two builders could reasonably choose different conventions depending on which sentence they obey.

**Required resolution:** choose one:

- follow Google Style and use `snake_case`; or
- state explicitly that Tracet adopts Google TypeScript style **except for file naming**, then make the Tracet convention authoritative and lintable.

The stronger Tracet bans on `any` and unchecked trust-boundary assertions are compatible as explicit project restrictions; the file-name rule is the direct contradiction.

Evidence:

- [Official Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html)

## Finding 3 — High: the offscreen/`tabCapture` path is viable, but key platform facts are unnecessarily open

**Spine:** lines 81–85, 111–115, 157–164, and OQ-7 at line 272.

The core design is reality-checked: Chrome officially documents the service-worker `chrome.tabCapture.getMediaStreamId()` → offscreen document → `getUserMedia()` path beginning in **Chrome 116**, using offscreen reason `USER_MEDIA`. The offscreen document is allowed only `chrome.runtime` among extension APIs, but it can use DOM/web APIs such as `MediaRecorder` and IndexedDB; metadata-only runtime messaging plus direct chunk persistence is therefore a valid shape.

However, OQ-7 defers facts the official API contract already fixes:

- this path has a minimum of Chrome 116;
- the manifest needs `tabCapture` and `offscreen`;
- point-of-use main/isolated-world injection needs `scripting` plus `activeTab` or host access;
- the stream ID is single-use and expires after a few seconds, so the invariant must create/confirm the offscreen document first and consume the ID immediately;
- the offscreen reason for the `tabCapture` path is `USER_MEDIA` (`DISPLAY_MEDIA` is for the separate `getDisplayMedia()` path).

The final manifest can still await a browser spike, but the architecture should bind these known floors rather than leave them as assumptions.

There is also an unresolved cross-origin navigation seam. Official `tabCapture` continues across page navigation, while `activeTab` host access is revoked on cross-origin navigation. The recorder could therefore keep video while action/network adapters can no longer be re-injected. The spine must settle one honest behavior: persist a range-specific evidence gap, request scoped host access through an allowed user flow, or end/degrade the capture. OQ-7 currently does not name this divergence.

Evidence:

- [Chrome screen-capture guide: service worker to offscreen recording from Chrome 116](https://developer.chrome.com/docs/extensions/how-to/web-platform/screen-capture)
- [`chrome.tabCapture` API and stream-ID restrictions](https://developer.chrome.com/docs/extensions/reference/api/tabCapture)
- [`chrome.offscreen` API, permissions, one-document limit, and reasons](https://developer.chrome.com/docs/extensions/reference/api/offscreen)
- [`chrome.scripting` permissions](https://developer.chrome.com/docs/extensions/reference/api/scripting)
- [`activeTab` lifetime and cross-origin revocation](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)

## Finding 4 — High: adopted source decisions were reopened or made ambiguous

The spine frontmatter says it binds all `ARCH-*`, but a `Binds` range is not an executable Rule. The following source decisions can still be implemented incompatibly from the spine alone:

### Lifecycle model

`RECREATION-ARCHITECTURE.md` ARCH-23 says `degraded` is a health overlay and persisted lifecycle may remain `recording`; ARCH-24 and ARCH-25 define exact `ready` and `partial` predicates. AD-4/AD-5 instead say “partial/degraded semantics” without preserving the two-axis model or terminal predicates. This recreates the source document's very divergence point: one implementation can persist `degraded` as lifecycle state while another stores `status=recording, health=degraded`.

### MVP encryption

The source makes a decision: MVP relies on browser/OS profile protection and data minimization; it does not add application-level encryption with a same-profile key. Spine OQ-4 reopens “MVP Archive encryption and any key-exchange model.” That is not inheritance of an adopted source decision. Preserve the source decision for MVP and defer encryption to a post-MVP product/architecture change, unless the upstream architecture is intentionally amended.

### Immutable evidence

AD-3 claims to bind ARCH-03, but its Rule only assigns repository ownership. It never says events and media chunks are immutable append-only records with stable IDs. Stable producer/sequence identity in AD-5 prevents duplicates but does not prevent mutation or replacement.

**Required resolution:** add enforceable wording for the two-axis lifecycle model and terminal predicates; restore the settled no-application-encryption MVP decision; explicitly preserve append-only evidence immutability.

## Finding 5 — High: the source's bounded Archive processing contract did not survive distillation

**Spine:** AD-9/AD-10, lines 93–103.

The source deliberately prevents large evidence Archives from recreating the same unbounded-memory failure as media capture. Its load-bearing rules include:

- export in a worker from the protected projection (ARCH-63);
- streaming entries, or a bounded fallback (ARCH-64);
- publishing/downloading only after successful temporary finalization (ARCH-65);
- incremental event parsing where the format permits (ARCH-70).

AD-9/AD-10 require deterministic protected export and bounded import sizes, but do not require worker isolation or memory-bounded export/import processing. An implementation can comply with the spine while fully materializing a large Archive or `events.ndjson` in the workspace thread.

**Required resolution:** bind bounded working memory for both export and import, keep export off the UI thread, and require successful temporary finalization before delivery. Exact ZIP library selection may remain a Phase 0 spike.

## Source reconciliation by load-bearing area

The table below accounts for the source architecture at the level where independent builders could diverge. “Delegated” means the spine relies on the source's detailed documented scope; that is acceptable only if the source remains normative and shipped to every downstream builder.

| Source area / IDs | Result | Reconciliation note |
| --- | --- | --- |
| Greenfield/failure constraints; ARCH-01..02, 08..17, 19..22 | Preserved | AD-1, AD-3, AD-4, AD-13 preserve ownership, durable truth, no historical inheritance, and UI projection rules. |
| Append-only evidence; ARCH-03 | **Missing** | Repository ownership and unique sequence do not forbid updates/replacement. |
| Command/event distinction; ARCH-04 | Preserved | Protocol convention uses distinct imperative command and committed-fact event unions. |
| Stream failure honesty; ARCH-05 | Partial | Gap records are preserved, but degraded health vs lifecycle state is ambiguous. |
| Privacy-at-capture and Archive external API; ARCH-06..07 | Preserved | AD-9/AD-10 carry the core boundary. |
| Closed Shadow DOM; ARCH-18, 160 | **Missing** | AD-8 claims the range but never requires a closed shadow root or the strict-CSP fixture behavior. |
| Lifecycle predicates; ARCH-23..26 | Partial | CAS/idempotency/testing survive; exact degraded/ready/partial semantics do not. |
| Protocol validation; ARCH-27..35 | Mostly preserved | Runtime validation, unknown-version rejection, sequence/ack/gaps survive. Generated JSON Schema for Archive contracts (ARCH-30) is named only in `Binds`, not the Rule. |
| Time model; ARCH-36..38 | Preserved | AD-6 is faithful. |
| Repository transactions; ARCH-39..43 | Preserved | AD-4/AD-11 cover start, stop, finalization, deletion recovery, and migrations. |
| Bounded media; ARCH-44..46 | Preserved | AD-7 is faithful and Chrome-fit. |
| Adapter integrity; ARCH-47..52 | Preserved | AD-8 is faithful. |
| Capture privacy; ARCH-53..57 | Partial | Credential/body opt-in/classification survive. Metadata-only network default (ARCH-54), query denylist + user rules (ARCH-55), and explicit same-origin body rule (ARCH-56) are not all enforceable in the Rule. |
| Review privacy and at-rest decision; ARCH-58..62 | Partial / conflict | Reversible projections and warnings survive; deliberate raw-value reveal policy is omitted; OQ-4 reopens the settled MVP encryption decision. |
| Archive; ARCH-63..72 | Partial | Hostile validation, deterministic output, checksums, legacy isolation, and no executable content survive. Worker/bounded export, temporary finalization, and incremental import do not. |
| Dependency boundaries; ARCH-73..78 | Partial | Domain/infrastructure/app boundaries survive. The independent `src/protocol/**` import boundary (ARCH-74) and no-generic-`utils` rule (ARCH-77) are not stated. |
| Code standards; ARCH-79..88 | Partial | Most type-safety rules survive. “Abstract only after three concrete uses” (ARCH-82) and exact browser-type prohibition in domain signatures (ARCH-80) are not explicit; file naming contradicts Google Style. |
| Error/diagnostics; ARCH-89..92 | Partial | Stable errors and sanitized local logs survive. The diagnostic schema and separately exportable diagnostics do not. |
| Test architecture and release gates; ARCH-93..135 | Delegated | AD-15 expressly makes the source's “documented scope” blocking. Preserve the source as normative; otherwise exact per-path thresholds, test matrix, retry/artifact rules, and canonical commands disappear. |
| MV3 package/CSP/assets; ARCH-136..143 | Partial | Local-only bundle and package gates survive. Exact CSP, narrow `web_accessible_resources`, approved inventory, and icon sizes are delegated rather than restated. |
| Permissions; ARCH-144..149 | Partial / open | Least privilege survives, but the known `tabCapture`/`offscreen`/`scripting`/`activeTab` floor and cross-origin behavior need settlement. |
| Worker/offscreen lifecycle; ARCH-150..156 | Mostly preserved | Top-level listeners, durable state, normal termination, one idempotent offscreen host survive. Long scheduling via `alarms` is not explicit. |
| Injection/content behavior; ARCH-157..161 | Partial | Point-of-use injection, nonce bridge, and reinjection survive. Restricted-origin readiness classification and closed-shadow/CSP behavior do not. |
| Versions/update continuity; ARCH-162..167 | Mostly preserved | Independent versions/migration refusal survive. Update/reload during an active session finalizing through normal Stop is not explicit. |
| Delivery/release; ARCH-168..174 | Partial | No upload, reproducibility, retained rollback artifact, store gates survive. Object-URL revocation and one user-message/i18n layer are not explicit. |

## Named-version audit

Checked against official project/package sources on 2026-07-29.

| Selection | Currency result | Fit result |
| --- | --- | --- |
| Node.js 24.18.0 | Current LTS | Fits Vite/ESLint engine floors. [Node release table](https://nodejs.org/en/about/previous-releases) |
| TypeScript 7.0.2 | Current stable | **Not supported by current typescript-eslint; critical compatibility gap.** |
| React / React DOM 19.2.8 | Current stable | No architecture-specific incompatibility found. [React](https://www.npmjs.com/package/react) / [React DOM](https://www.npmjs.com/package/react-dom) |
| Vite 8.1.5 | Current stable | Node 24 fit is sound; MV3 package shape still requires the declared multi-entry/package spike. [Vite package](https://www.npmjs.com/package/vite) |
| Tailwind CSS 4.3.3 | Current stable | No version issue found. [Tailwind package](https://www.npmjs.com/package/tailwindcss) |
| Zustand 5.0.14 | Current stable | Its non-authoritative UI-only role is coherent. [Zustand package](https://www.npmjs.com/package/zustand) |
| Dexie 4.4.4 | Current stable | Browser IndexedDB adapter role is coherent; transactional behavior still needs repository tests. [Dexie package](https://www.npmjs.com/package/dexie) |
| Zod 4.4.3 | Current stable | Suitable candidate for JSON ingress validation; generated JSON Schema expectations need an explicit tested path. [Zod package](https://www.npmjs.com/package/zod) |
| Playwright 1.62.0 | Current release | Official Playwright guidance matches persistent bundled Chromium for MV3 extension testing. [Playwright package](https://www.npmjs.com/package/%40playwright/test) and [extension testing guide](https://playwright.dev/docs/chrome-extensions) |
| React Testing Library 16.3.2 | Current stable | No version issue found. [Package](https://www.npmjs.com/package/%40testing-library/react) |
| `@axe-core/playwright` 4.12.1 | Current stable | No version issue found. [Package](https://www.npmjs.com/package/%40axe-core/playwright) |
| ESLint 10.8.0 | Current stable | Engine fits Node 24; TypeScript parser compatibility is the blocker. |
| Prettier 3.9.6 | Current stable | No version issue found. [Package](https://www.npmjs.com/package/prettier) |
| Yarn Berry | **Unpinned** | The spine correctly requires an exact `packageManager`, but it cannot call the complete stack exact/current until a release is selected. Current Yarn installation guidance uses Corepack installed separately; Node 24 remains compatible. [Yarn installation](https://yarnpkg.com/getting-started/install) |
| ZIP implementation / unit runner | Intentionally unselected | Acceptable only as explicit Phase 0 decisions; the spine must not be finalized as an executable exact stack before those spikes settle them. |

## Confirmed strengths

- The service-worker/offscreen media ownership model matches current Chrome guidance.
- Durable IndexedDB truth instead of service-worker globals matches Chrome's documented worker lifecycle.
- Synchronous top-level event registration matches Chrome's worker-event guidance.
- Playwright persistent bundled Chromium is the current official extension-test path.
- The numbered versions other than the TypeScript lint-tooling compatibility seam are current as of the review date.

## Gate recommendation

Do not mark the spine `final` until Findings 1–5 are resolved in the spine/memlog. At minimum, compatibility must be proven for the full TypeScript lint stack, OQ-7 must be split into known Chrome requirements versus genuine product decisions, and the source decisions identified as missing/conflicting must either become Rules or be explicitly delegated to a normative companion without claiming the spine alone is the build substrate.

## Recheck — 2026-07-29

**Verdict: PASS. No critical or high currency/architecture findings remain from this review.**

- The stack now pins TypeScript 5.9.3, typescript-eslint 8.65.0, and ESLint 10.8.0. TypeScript 5.9 is inside typescript-eslint's documented `>=4.8.4 <6.1.0` range, ESLint 10 is inside its documented ESLint range, and Node 24 satisfies both tools.
- AD-14 and the consistency convention now agree on Google-style `snake_case.ts` / `snake_case.tsx` filenames.
- AD-7/AD-12 now bind the official recorder facts: Chrome 116+ preferred path, `USER_MEDIA`, single-use expiring `tabCapture` ID consumed immediately, the core permission floor, and an explicit durable-gap response when cross-origin navigation revokes scoped page access.
- AD-3/AD-4/AD-9 now preserve append-only immutable evidence, orthogonal degraded health with exact `ready`/`partial` predicates, and the settled MVP no-application-encryption decision.
- AD-10 now requires worker-based deterministic export, a temporary target, streaming or measured bounded fallback, incremental import parsing, quarantine, and no trusted commit/render before validation.

The prior findings above remain as review history; this Recheck supersedes their gate verdict for the current `ARCHITECTURE-SPINE.md`.

## Final OQ-7 regression recheck — 2026-07-29

**Verdict: PASS. No critical or high regression remains.**

AD-7 still accurately binds the official Chrome capability facts: the preferred service-worker `tabCapture` stream-ID to `USER_MEDIA` offscreen-document route is Chrome 116+, the ID is single-use/short-lived and consumed immediately, and the offscreen runtime owns the media stream. AD-12 now correctly distinguishes those API facts from product governance: it requires the permission audit to account for `offscreen`, `tabCapture`, `scripting`, and scoped page access, but explicitly forbids treating that analysis as the adopted final manifest until S-007/S-009 evidence and the OQ-7 product decision are recorded. The capability-tested product minimum likewise remains open because the approved fallback matrix may set a different floor. OQ-7 names the product owner, evidence, blocked requirements, and no-assumption behavior.
