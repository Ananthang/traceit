# Reconciliation Review — Final UX Spines and Approved Sprint Change

**Reviewed:** 2026-07-31  
**Target:** `ARCHITECTURE-SPINE.md`  
**Inputs:** finalized `DESIGN.md`, finalized `EXPERIENCE.md`, approved `sprint-change-proposal-2026-07-31.md`  
**Intent:** identify source requirements that have not landed in the architecture spine; no spine edits were made by this review.

## Verdict

**BLOCKED FOR UPDATE.** The paradigm and most pre-existing runtime boundaries remain compatible, but the spine still describes the superseded 30-FR/26-NFR baseline. It conditionally reserves the exact production behavior that the approved sprint change and finalized UX now make binding. It also lacks several cross-surface ownership decisions needed to implement the permanent UX criteria without incompatible local state machines.

The update should preserve AD-1 through AD-16 and their stable IDs, amend their rules where noted, adopt AD-17 in place, and add only the new decisions whose ownership cannot safely be inferred from compliant code.

## Findings

### P0 — The architecture binds the rejected baseline

**Evidence**

- Spine frontmatter binds only `FR-1..FR-30` and `NFR-1..NFR-26`, with `FR-31..FR-34` and `NFR-27..NFR-40` conditional (`ARCHITECTURE-SPINE.md:11-18`).
- The paradigm text still calls the expanded PRD a conditional addendum and says its product policy is non-implementable (`ARCHITECTURE-SPINE.md:35`).
- AD-17 remains `[RELEASE-CONDITIONAL]` and says implementation is blocked (`ARCHITECTURE-SPINE.md:146-150`).
- The approved proposal explicitly binds the 34-FR/40-NFR baseline, approves OQ-1 through OQ-9, requires AD-17 to be adopted, and names the architecture update as the next execution step (`sprint-change-proposal-2026-07-31.md:137-158`, `:188-208`, `:277-296`).

**Required landing**

- Bind `FR-1..FR-34`, `NFR-1..NFR-40`, `UX-*`, and `ARCH-*` without conditional bindings.
- Replace the obsolete conditional-paradigm paragraph with the approved baseline.
- Change AD-17 to `[ADOPTED]`; retain ID and amend its Binds/Prevents/Rule instead of adding a replacement AD.
- Add `DESIGN.md`, `EXPERIENCE.md`, the approved PRD, and the approved sprint change proposal as authoritative sources. The current source list does not name either finalized UX spine or the approval record (`ARCHITECTURE-SPINE.md:19-24`).

### P0 — Approved OQ decisions remain deferred or weakened

The spine's Deferred table still treats expanded approval and OQ-1 through OQ-9 as unresolved (`ARCHITECTURE-SPINE.md:290-302`). The approval record fixes them (`sprint-change-proposal-2026-07-31.md:148-158`). This is not harmless stale prose: implementers could independently choose incompatible limits, permissions, archive support windows, release ownership, and Viewer distribution.

Required disposition:

| Approved decision | Current spine gap | Required architecture landing |
| --- | --- | --- |
| OQ-1 | AD-16 says Viewer distribution remains selected by OQ-1 | Signed static Viewer ZIP from the official HTTPS support site; offline/browser-neutral/Chrome-API-free verification is binding. |
| OQ-2 | Deferred and described as dependent on future plan repair | Provisional 60-minute/2-GiB limits are explicit seed values; Phase 0 benchmark must precede FR-10/recording-limit implementation. |
| OQ-3 | AD-9 still refers to an unsettled OQ-3 | Bodies off by default; same-origin text only; 256 KiB/body and 10 MiB/session; exclusions and point-of-use disclosure remain UX-owned. |
| OQ-4 | Mostly aligned in AD-9 but still listed as an open synchronization item | No application-level Archive encryption; plaintext risk disclosure binds Export. Remove it from Deferred. |
| OQ-5 | Deferred | Current plus two prior major Archive schemas for at least 24 months; bind AD-10/AD-11 verification and migration fixtures. |
| OQ-6 | Deferred | Audio off by default and explicit opt-in; bind media/capture policy. |
| OQ-7 | AD-12 refuses a final manifest split | Approved permissions are `storage`, `offscreen`, `activeTab`, `scripting`, and `tabCapture`, with no broad hosts, still subject to capability evidence. Preserve evidence as a release gate, not as authority to change the approved least-privilege set silently. |
| OQ-8 | Deferred | Ananthan owns publisher/privacy/support responsibilities; public artifacts and recovery controls remain release blockers. |
| OQ-9 | Deferred | Monthly planned releases and seven-day critical privacy/security fix target bind operational records. |

### P0 — Consent/source-picker sequencing has no architectural owner

The UX contract requires a non-obvious two-phase boundary: the consent command must invoke the browser picker synchronously in the same trusted activation task, while session creation and evidence collection wait for both durable consent and source confirmation. Persistence failure discards the selected source; picker cancellation may preserve already-persisted consent (`EXPERIENCE.md:481-484`, supported by UX-175..UX-200 at `:133-162`).

AD-4 currently says Start atomically creates the session (`ARCHITECTURE-SPINE.md:68-72`), and AD-17 only states that consent is durable (`:146-150`). Neither identifies who coordinates browser activation, consent persistence, source confirmation, cancellation, and session creation. Popup and persistence implementations could therefore choose incompatible await order or start collection too early.

**Required landing:** bind a Popup-owned prepare/consent use case that coordinates the browser source adapter and consent repository. Browser picker invocation occurs synchronously from the trusted gesture; session/evidence creation is gated on successful durable consent plus confirmed source; cancellation/failure outcomes follow the finalized UX. Clarify AD-4's `Start` atomicity so it begins only after this pre-session gate.

### P0 — Retention preview and deletion can diverge

The finalized UX requires preview and cleanup to use the same rule, excludes active/processing/recoverable sessions, retains rows until transactional deletion or resumable tombstone completion, and preserves pending items on failure (`EXPERIENCE.md:175-196`, `:341-359`). The spine mentions tombstones and Settings-owned retention configuration (`ARCHITECTURE-SPINE.md:72`, `:150`) but does not own candidate selection or make preview and execution share one policy.

**Required landing:** one retention policy/use case owns both candidate preview and cleanup selection from canonical repository projections; UI never reimplements eligibility. Cleanup reuses AD-4 idempotency/tombstones, and retention preferences remain separate from session truth. This may amend AD-4/AD-17 rather than create a parallel lifecycle AD.

### P0 — Durable announcement and notice ownership is missing

The UX fixes sole live-region emitters, canonical event keys `{event type}:{entity ID}:{durable revision}`, suppression after acknowledgement across hydration/non-owning surfaces, and once-per-version first-run/update notices (`EXPERIENCE.md:217-236`, `:287-331`, `:594-603`). AD-3 makes repositories authoritative but has no notice/announcement acknowledgement owner (`ARCHITECTURE-SPINE.md:62-66`); AD-13 only assigns surfaces broadly (`:122-126`). Independent Popup and Settings implementations could repeat, lose, or cross-announce transitions.

**Required landing:** define a durable notice/announcement acknowledgement projection and its repository owner. Popup is the sole consent/update emitter; Settings is the sole retention/diagnostics emitter; assertive failure alerts do not duplicate those statuses. Initial hydration suppresses acknowledged canonical keys; a new durable revision may emit once. First-run/update history is durable and versioned, with Popup presentation and Settings history ownership separated.

### P1 — Finalized surface ownership is only partially represented

AD-13 is directionally correct, especially its read-only toolbar and capability-gated Viewer, but it predates the permanent UX surface contract (`EXPERIENCE.md:36-60`). Amend it to make these ownership boundaries explicit:

- Popup owns full-popup Consent, first-run orientation, and inline update notice in addition to Prepare.
- Settings owns persistent `Product notices`, storage/retention, diagnostics, version/support, permission explanations, theme/accessibility preferences, and privacy-policy replay.
- One browser-neutral `WorkspaceShell` is shared by Library, Review, and Settings (`EXPERIENCE.md:110`); sibling feature modules still do not import each other.
- Toolbar remains a projection that only opens Popup and supports exactly the UX-owned lifecycle/health states (`EXPERIENCE.md:164-173`).
- Viewer keeps the explicit capability object and omits prohibited controls completely, rather than rendering disabled/empty slots (`EXPERIENCE.md:238-250`, `:421-438`).
- Below 768 CSS px, Viewer owns both the explanation state and a complete read-only single-column investigation path; it may offer download of the unchanged valid original Report. This original-file action must be distinguished from prohibited Archive export/re-export.

### P1 — Viewer import state needs an explicit untrusted-original boundary

AD-10 correctly quarantines hostile Archive input and commits no trusted record before validation (`ARCHITECTURE-SPINE.md:104-108`). The final UX additionally requires deterministic rejection classes, one next action, an explicit statement of unchanged-original availability, and below-width download only for a valid unchanged original (`EXPERIENCE.md:342-380`, `:621-638`).

**Required landing:** the Viewer import adapter owns the selected original as untrusted ephemeral input, the validator owns a typed rejection taxonomy, and neither becomes domain/report truth until validation succeeds. Cleanup of derived quarantine state must not be confused with mutating the user-selected original. Re-downloading an unchanged valid original is a file pass-through capability, not Viewer export.

### P1 — Diagnostics lifecycle is underspecified

AD-17 reserves a bounded, separate diagnostic store and local format, which is compatible. The finalized UX adds exact lifecycle semantics: local/network-free preparation distinct from `.tracet`, inspect-before-download, seven-day/10 MiB limits, durable clear, resumable failure, preservation reporting, and a no-captured-content/user-entered-text contract (`EXPERIENCE.md:198-215`, `:332-359`).

**Required landing:** a diagnostics use case owns inspect/prepare/download/clear, a distinct repository owns bounded diagnostic records, and a versioned local diagnostics serializer owns the non-Archive format. Preparation and clear are idempotent, staged operations; the UI renders their canonical progress/result projection. Data Inventory policy filters diagnostics before persistence, not just at export.

### P1 — Component, icon, and token ownership is absent from the stack

The visual spine makes a deliberate consistency decision: source-owned `shadcn/ui` primitives on Radix behavior, project-owned CSS variables generated from `DESIGN.md`, Tailwind, Lucide for familiar icons, and native media/file/accessibility controls when behavior is superior. It forbids a second component system and screen-specific primitive replacement (`DESIGN.md:162`; `EXPERIENCE.md:30`, `:77-125`). The architecture stack includes Tailwind but omits shadcn/Radix/Lucide, and its structural seed has only generic `ui/components` and `ui/tokens` (`ARCHITECTURE-SPINE.md:168-239`).

**Required landing:** amend the existing UI/component rule or add one AD that binds:

- `ui/primitives` owns the project-controlled shadcn source; Radix behavior is preserved;
- `ui/components` owns product composites such as `WorkspaceShell`, `ReviewWorkspace`, `OperationalState`, and the registered shared controls;
- `ui/tokens` is generated from or validated against `DESIGN.md` CSS variables and is the only semantic token source;
- Lucide is the familiar-icon set, bundled locally; native controls take precedence where the UX says so;
- no second primitive/component system, surface-local fork, remote icon/font/style asset, or icon-only accessible name.

Exact package versions remain stack seed and must be pinned after current compatibility/license verification; the architectural decision is ownership and exclusivity, not a copied component catalog.

### P1 — UX accessibility verification is bound too generally

AD-13 and AD-15 already bind WCAG 2.2 AA and identifier-based evidence (`ARCHITECTURE-SPINE.md:126`, `:134-138`). Keep those decisions, but tighten the verification convention so the finalized contract cannot be weakened:

- `UX-01..UX-380` is one permanent identifier universe (`EXPERIENCE.md:18`, `:777`).
- The State/Viewport/Theme/Test Matrix is a required cross-product; a missing cell is Unverified (`EXPERIENCE.md:640-663`).
- Locator tests use role plus exact accessible name; CSS-structure selectors and arbitrary waits are forbidden. `data-testid` is forbidden except for an explicit registry exception (`EXPERIENCE.md:511-514`, `:605-618`).
- Capability tests assert both presence of allowed commands and absence of prohibited Viewer commands.
- Toolbar manual evidence uses the recorded OS/Chrome/AT schema; an empty slot is Unverified (`EXPERIENCE.md:453-465`).
- HUD isolation evidence covers every Host-Context Matrix fixture (`EXPERIENCE.md:440-451`).

These constraints should be referenced, not copied wholesale. Detailed ARIA roles, names, focus moves, viewports, and exact announcement strings remain owned by `EXPERIENCE.md`.

### P1 — Locally bundled visual assets and licenses need a release owner

The design contract requires locally bundled fonts and assets, with font licenses recorded and no remote runtime asset requests (`DESIGN.md:198-206`, `:285`). AD-12 broadly bundles runtime assets and AD-15 includes dependency/license checks, but the UI asset provenance is not named.

**Required landing:** make the package inventory/license gate cover fonts, Lucide/icon assets, shadcn/Radix packages or vendored source, CSS, images, and generated tokens. Runtime network denial must be exercised for every surface, including the standalone Viewer. This complements—not replaces—the repository's project MIT license decision.

### P2 — Source-owned UX detail should not balloon the spine

The following are binding but do not need additional architecture decisions because independently built units can converge by following the finalized UX source and its registry:

- exact colors, typography, radii, spacing, shadows, and forced-color mappings;
- exact accessible names, roles, copy, focus destinations, and announcement text;
- detailed component visual treatments;
- complete state/view/theme test rows;
- individual UX-175..UX-380 atomic leaves.

The architecture should name `DESIGN.md` as sole visual owner and `EXPERIENCE.md` as interaction/accessibility/locator owner, then let AD-13/AD-15 enforce them. Restating the catalog would create a second source of truth.

## Compatibility Assessment

The following existing calls remain suitable and should be preserved:

| Existing decision | Reconciliation result |
| --- | --- |
| AD-1 ports-and-adapters | Compatible; new policy, retention, diagnostics, notice, and UI modules must follow it. |
| AD-2 validated runtime contracts | Compatible; add message variants only where cross-runtime state requires them. |
| AD-3 durable repositories | Compatible but must include consent, diagnostic, notice/announcement acknowledgement, and policy-version truth. |
| AD-4 transactional/idempotent lifecycle | Compatible; extend to retention and diagnostics; clarify pre-session consent/source gating. |
| AD-8 closed Shadow DOM and hostile-host isolation | Fully aligned with UX Host-Context Matrix. |
| AD-9 privacy before persistence/export | Compatible; replace OQ-3 indirection with approved limits and Data Inventory policy. |
| AD-10 hostile Archive / Viewer isolation | Compatible; add rejection taxonomy and untrusted original-file ownership. |
| AD-12 MV3 local-only / least privilege | Compatible; bind approved permission baseline, signed Viewer distribution, and local UI assets. |
| AD-13 exclusive surface ownership | Compatible foundation; expand Popup/Settings/Viewer and shared-shell boundaries. |
| AD-14 Google TypeScript style | No conflict. |
| AD-15 verification evidence | Compatible; explicitly bind finalized matrix/registry semantics and permanent UX universe. |
| AD-16 package/policy operations | Compatible; replace unresolved OQ release/distribution language with approved decisions. |
| AD-17 reserved production privacy ownership | Architecturally compatible; adopt and expand it in place. |

## Structural Seed Gaps

The current seed already has `policy/data_inventory`, `policy/disclosure`, and `infrastructure/diagnostics`, but it does not show several now-binding ownership seams. Minimal seed additions or map entries should make these discoverable without prescribing a full tree:

- policy/consent use case and repository port;
- retention policy/use case sharing preview and execution;
- diagnostics use cases plus distinct serializer/repository;
- notice/update history and announcement acknowledgement repository;
- `ui/primitives`, `ui/components`, and `ui/tokens` ownership;
- Popup Consent and notice regions as Popup modes, not sibling apps;
- Viewer import quarantine/original-file adapter and rejection taxonomy;
- signed Viewer package/distribution verification.

## Reconciliation Pass Conditions

The UX/sprint-change reconciliation is complete when all are true:

1. No conditional binding or Deferred entry contradicts the approved 34-FR/40-NFR baseline or OQ-1..OQ-9.
2. AD-17 is adopted in place and every newly binding persistence/policy boundary has one owner.
3. Consent/source-picker ordering, retention preview/cleanup, diagnostics lifecycle, notice/announcement acknowledgement, and Viewer original-file handling cannot be implemented by competing state machines.
4. shadcn/Radix, project tokens, Tailwind, Lucide, native-control precedence, and the no-second-system rule have an architecture owner.
5. `DESIGN.md` and `EXPERIENCE.md` are authoritative source companions, while detailed UX rules remain there rather than being duplicated.
6. AD-15 makes every `UX-01..UX-380` criterion and every applicable matrix cell release-blocking unless covered or explicitly/manual-verified with the required record.
7. The signed offline Viewer distribution, exact permission baseline, body/audio defaults, Archive compatibility window, release ownership, and release/security cadence match the approved proposal.

