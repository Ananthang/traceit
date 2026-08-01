# Input Reconciliation — `RECREATION-PRD.md`

## Reconciliation scope

Compared:

- Authoritative input: `RECREATION-PRD.md`
- Assembled product contract: `prd.md`
- Downstream-detail preservation: `addendum.md`

Review dimensions: omission, stable-ID loss, acceptance-semantic drift, contradictions, lost qualitative intent, unsupported additions, and testability/traceability consequences.

## Gate verdict

**The assembled PRD preserves the authoritative functional core, but it is not ready to finalize.** All source `FR-*`, functional `AC-*`, `NFR-*`, `AC-RA-*`, success metrics, counter-metrics, and explicit non-goals are present. The blocking issue is not omission: it is that unresolved source questions have been converted into unconfirmed working defaults while parts of the new document describe them as “recorded decisions” or closed gaps. The production additions also introduce 42 new owned identifiers without a synchronized story/traceability assignment.

## 1. Preservation result

### 1.1 Stable identifier coverage

| Identifier family | Authoritative input | Assembled PRD | Source identifiers missing |
| --- | ---: | ---: | ---: |
| Functional requirements | `FR-1`–`FR-30` (30) | `FR-1`–`FR-34` (34) | 0 |
| Functional acceptance criteria | 186 | 208 | 0 |
| Non-functional requirements | `NFR-1`–`NFR-26` (26) | `NFR-1`–`NFR-34` (34) | 0 |
| Release acceptance criteria | `AC-RA-1.1`–`AC-RA-1.4` (4) | `AC-RA-1.1`–`AC-RA-2.8` (12) | 0 |
| Success metrics | `SM-1`–`SM-5` | `SM-1`–`SM-7` | 0 |
| Counter-metrics | `SM-C1`–`SM-C2` | `SM-C1`–`SM-C3` | 0 |
| Open-question IDs | `OQ-1`–`OQ-9` | `OQ-1`–`OQ-9` | 0 |

### 1.2 Acceptance-text preservation

- Every source functional acceptance row from `AC-1.1` through `AC-30.4` is present unchanged.
- Every source NFR row is present unchanged except `NFR-14`, whose surface list was expanded from popup/HUD/Library/Review/Viewer to also include the toolbar action/badge and Settings.
- `AC-RA-1.1` through `AC-RA-1.4` are present unchanged.
- `SM-1` through `SM-4`, `SM-C1`, and `SM-C2` are unchanged.
- `SM-5` retains its zero-critical-blocker target but expands the named surface set in parallel with `NFR-14`.

No authoritative acceptance consequence was silently deleted.

### 1.3 Narrative and scope preservation

The following source content is retained:

- product thesis and the local, portable, privacy-reviewed evidence outcome;
- prior-system evidence and all forbidden failure modes;
- primary/secondary users, jobs, and all three named journeys;
- original glossary and all six product principles;
- the full MVP in-scope list;
- every explicit non-goal;
- all original product decisions and their essential rationale;
- the mandatory RA-1 end-to-end journey;
- local-first, honest degradation, durability, mandatory privacy review, `.tracet` canonicality, and browser-neutral Viewer intent.

Qualitative intent was not lost. It was strengthened with a coherent “professional diagnostic instrument” tone: calm, exact, technical without being cryptic, honest about uncertainty, and protective without alarmism. The addendum preserves the stricter visual exclusions and the cross-surface interaction intent.

## 2. Critical and high reconciliation gaps

### [Critical] G-1 — Unresolved source questions are presented as closed decisions

The source establishes a hard rule: any requirement that depends on an unanswered question remains **unverified** until the answer is recorded as settled in the PRD. Only the capture-path portion of `OQ-7` was answered; concrete permissions remained open.

The assembled PRD replaces the source question table with nine `[ASSUMPTION]` defaults under “Recorded production decisions,” states that the defaults “close those gaps conservatively,” and later says the remaining gaps are evidence/configuration rather than unbounded product behavior. The same section also correctly says owner confirmation is still required before finalization.

This creates an internal semantic contradiction:

- **source rule:** unanswered means blocked and unverified;
- **current reality:** all nine entries are explicitly unconfirmed assumptions;
- **current framing:** decisions are recorded and gaps are closed for structural testability.

The original question wording, alternatives, and source blocking consequences are no longer present. In particular, the source’s explicit consequence for partial `OQ-7`—`FR-4` and `FR-15` unblocked, but `FR-30` and `NFR-23` still blocked pending S-009 after S-007—is lost.

**Required reconciliation:** preserve each original question and blocked-requirement mapping, place the proposed default beside it as `[ASSUMPTION]`, and keep the dependent identifiers formally unverified until owner confirmation is appended to the memlog and recorded as a settled answer. Do not call these “recorded production decisions” before that gate.

### [Critical] G-2 — New owned identifiers have no synchronized delivery/traceability contract

The assembled PRD adds:

- `FR-31`–`FR-34` with 22 acceptance criteria;
- `NFR-27`–`NFR-34`;
- `AC-RA-2.1`–`AC-RA-2.8`;
- `SM-6`, `SM-7`, and `SM-C3`.

These additions are coherent with the production/Chrome-store goal, but the source contract states that story sequencing and traceability are owned by `RECREATION-PLAN.md`, and completion requires every owned identifier to be claimed and verified. The existing plan predates these identifiers, so none has an authoritative `S-*` assignment or generated trace state.

This directly conflicts with new `NFR-34`/`AC-RA-2.8`, which require zero unverified owned identifiers. The PRD cannot satisfy its own release gate until the plan, traceability enumerator, and reviewer checklist recognize all new IDs.

**Required reconciliation:** either:

1. update the owning plan and its story catalog in the same product-contract change, with test layers and manual records for every new ID; or
2. move non-product restatements into the addendum and retain only product-level requirements that genuinely need new IDs.

Until then, the additions are product proposals, not an executable production contract.

### [High] G-3 — Addendum treats an unconfirmed encryption decision as binding

`prd.md` records `OQ-4` as `[ASSUMPTION]`: MVP has no Archive encryption and must disclose plaintext risk. `addendum.md` §5 states without qualification that MVP does not add encryption to local storage or `.tracet` Reports.

That turns an explicitly unconfirmed product decision into an implementation baseline. If the owner later answers `OQ-4` differently, the addendum will already conflict with the owning PRD.

**Required reconciliation:** mark the addendum statement as a working default dependent on `OQ-4`, or defer the mechanism until the owner confirms the decision. The same caution applies wherever an addendum mechanism is derived from an unconfirmed §13.1 assumption.

### [High] G-4 — Stable source identifiers were semantically expanded without downstream re-verification

`NFR-14` and `SM-5` now include the toolbar action/badge and Settings in addition to the source’s five surfaces. This is a reasonable production expansion and does not weaken accessibility. However, it changes the meaning of stable identifiers that the plan and existing traceability assignment understand under the old scope.

Any test titled `AC-NFR-14.1` that covers only the original five surfaces could still appear green while failing the expanded criterion. The source contract explicitly forbids satisfying a changed identifier through related or partial evidence.

**Required reconciliation:** update the owning test/story assignment and invalidate prior coverage for `AC-NFR-14.1` and `SM-5` until the two added surfaces are included. Alternatively, preserve `NFR-14` unchanged and assign the added surface requirement a new ID.

### [High] G-5 — Production/Google additions contain time-bound and externally sourced obligations not present in the authoritative PRD

`FR-31`–`FR-34`, `NFR-27`–`NFR-34`, and RA-2 introduce affirmative consent, data-inventory consistency, public Limited Use language, Chrome Web Store submission contents, supported platform matrices, policy monitoring, and an enforcement date of 2026-08-01.

These additions are directionally compatible with the source’s privacy/store requirements. They do not contradict the original MVP. But they materially expand the release contract and rely on external policy interpretation. The addendum lists official URLs, while the PRD itself does not attach source/version evidence to each newly owned obligation, and a mutable web policy may later invalidate fixed wording or dates.

**Required reconciliation:** retain the requirements only after:

- owner approval of the increased MVP/release scope;
- a dated primary-source record for each policy-derived requirement;
- an assigned policy owner and re-check trigger;
- story/traceability coverage per G-2.

The PRD should distinguish stable product commitments from release-checklist facts that may change independently.

## 3. Medium and low findings

### [Medium] G-6 — Original question rationale and uncertainty were compressed out

The source’s open-question table makes the decision surface explicit: Viewer packaging options, default limits, body types, encryption/key exchange, legacy corpus/duration, audio default/removal, permission split, store ownership, and compatibility cadence. The assembled assumptions index retains IDs but not the original questions or rationale.

This loses valuable review context and makes the selected defaults look more inevitable than they are. Restore the original question beside each proposed default, especially for encryption, compatibility, permissions, and publisher accountability.

### [Medium] G-7 — Publisher accountability is assigned to a named person without confirmation

`OQ-8` assigns Ananthan responsibility for the publisher account, privacy policy, support channel, listing, and policy monitoring, while also marking the entry `[ASSUMPTION]`. This is external operational accountability, not merely a product default.

Keep the owner as `TBD` or explicitly unconfirmed until accepted. Finalization must not silently assign account custody, recovery duties, or policy-response obligations.

### [Medium] G-8 — “Signed static local bundle” is a selected packaging mechanism without a defined signing/distribution contract

The source deliberately left Viewer distribution open. The current decision chooses a “separately distributable, signed static local bundle,” but neither PRD nor addendum specifies what is signed, by whom, how a recipient verifies it, or how the bundle opens locally under browser file/origin constraints.

This is both an unconfirmed product choice and a technical mechanism. Keep the user outcome in the PRD—offline Viewer, no recorder install, no Chrome API—and move signing/distribution mechanics to architecture after `OQ-1` confirmation.

### [Low] G-9 — Historical evidence provenance was removed from frontmatter

The source frontmatter names the historical implementation as evidence-only input. The assembled frontmatter lists the four recreation documents and official Chrome sources but omits this provenance line, even though §2 retains the historical evidence.

Restore the provenance entry or clarify that it is transitively represented by `RECREATION-PRD.md`; otherwise the frontmatter and retained §2 evidence tell slightly different source stories.

## 4. New-content conflict scan

| New content | Source alignment | Conflict/reconciliation status |
| --- | --- | --- |
| Prominent disclosure and affirmative consent (`FR-31`) | Strengthens source privacy-before-export and permission transparency | No direct conflict; requires policy evidence, owner approval, and story coverage. |
| Retention controls (`FR-32`) | Aligns with `FR-19.3` prohibition on automatic deletion without prior opt-in | No direct conflict; new UI/logic scope must be assigned. |
| Sanitized diagnostics (`FR-33`) | Aligns with source privacy/security principles | No direct conflict; ensure “operational metadata” schema cannot absorb evidence fields. |
| First-run/update communication (`FR-34`) | Aligns with update continuity and permission transparency | No direct conflict; new acceptance ownership required. |
| No-encryption MVP default | Source leaves encryption open | Directly unresolved; addendum currently overstates it as settled. |
| Five-permission maximum/no broad hosts | Source leaves concrete list open but prefers minimum/optional permissions | Plausible working default, not settled; must remain blocked until capability spike/audit. |
| 60-minute/2-GiB and detailed fixed bounds | Source explicitly leaves defaults open | Useful test proposals, but not authoritative until confirmed and performance evidence resolves the source sequencing dependency. |
| Current-plus-two-major/24-month compatibility | Source leaves fixtures and support window open | New scope/cost commitment requiring approval and fixtures. |
| Monthly cadence/seven-day critical-fix target | Source leaves cadence open | Operational commitment requiring accountable owner and feasibility approval. |
| Offline/static Viewer and 768 px floor | Compatible with source’s standalone local Viewer and accessibility direction | Packaging/signing mechanics and exact viewport commitment require architecture/UX synchronization. |
| Zero-unverified production gate | Aligns with the plan’s completion definition | Cannot pass until every new ID is incorporated into plan/traceability. |

## 5. Lost-tone and qualitative-intent audit

No material qualitative intent was lost:

- “Evidence before decoration” remains intact.
- Durability, honest degradation, privacy before sharing, local-first operation, and one coherent journey remain central.
- The new experience/tone section successfully preserves and deepens the calm, exact, non-celebratory operational character.
- The addendum preserves the anti-fragmentation rule and accessibility modes.

One caution: the extensive store-policy and verification language now dominates the back half of the document. The core user promise—tester captures, protects, and hands a developer an investigable local report—should remain visibly primary so the PRD does not read principally as a compliance checklist.

## 6. Reconciliation disposition

| Category | Result |
| --- | --- |
| Authoritative FR/AC omission | None |
| Authoritative NFR omission | None |
| Release-scenario omission | None |
| Success metric/non-goal omission | None |
| Semantic drift requiring action | Open questions reframed as decisions; `NFR-14`/`SM-5` expansion |
| Internal contradiction | Encryption assumption in PRD versus settled mechanism in addendum |
| New scope needing authorization/traceability | `FR-31`–`FR-34`, `NFR-27`–`NFR-34`, RA-2, `SM-6`/`SM-7`/`SM-C3` |
| Lost qualitative intent | None material |
| Finalization recommendation | **Do not finalize until G-1 through G-4 are resolved; explicitly approve and trace G-5 additions.** |
