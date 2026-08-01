# PRD Quality Review — Tracet

## Overall verdict

This is a substantive, unusually testable launch-grade PRD with a clear product thesis, load-bearing user journeys, explicit failure semantics, strong privacy/reliability posture, and a serious release contract. It is **adequate as a decision draft but not ready to become the final implementation baseline**: nine core decisions remain assumptions, the production additions are not yet owner-approved, and the authoritative implementation plan does not assign the new identifiers. The largest quality risk is therefore contract synchronization, not lack of detail.

## Decision-readiness — adequate

The product decisions are visible rather than buried. §12 names what Tracet is betting on—local-first evidence, mandatory review, partial sessions, `.tracet` canonicality, no cloud/integrations—and §12.1 acknowledges concrete launch risks. §13 exposes nine unresolved source questions, gives a proposed default for each, and correctly says none is closed until owner confirmation. That makes the document useful for an approval meeting.

It is not yet green-light ready. The open set contains foundational choices about packaging, session/storage limits, capture policy, encryption, compatibility, audio, permissions, publisher accountability, and release cadence. Several defaults state a value but not the evidence or trade-off that produced it, so a decision-maker can approve or reject them but cannot fully evaluate why those exact values beat alternatives.

### Findings

- **critical** Core product decisions remain unconfirmed (§13.1, §13.5) — All nine `OQ-*` entries are `[ASSUMPTION]`, and dependent work cannot be considered verified. These are not peripheral configuration choices; they determine privacy, permissions, packaging, performance, compatibility, and operational ownership. *Fix:* walk OQ-1 through OQ-9 with the owner, append each decision and rationale to the memlog, update the PRD wording from proposed to settled, and retain rejected-alternative rationale in the addendum.
- **medium** Exact defaults lack decision rationale (§13.1–§13.2) — Values such as 60 minutes/2 GiB, 256 KiB per body, two prior schemas/24 months, five permissions, monthly cadence, and a seven-day critical-fix target are precise but mostly unexplained. The risks table names consequences, not why these bounds are the right production trade. *Fix:* add one-line evidence/rationale per default, including what was rejected and the trigger for revisiting it.
- **medium** Publisher accountability is assigned before acceptance (§13.1 OQ-8) — The draft assigns Ananthan responsibility for the publisher account, privacy policy, support, listing, and monitoring while explicitly marking that assignment as an assumption. This is an external operational obligation, not just a product setting. *Fix:* use `TBD owner` until accepted, or record explicit acceptance and backup/recovery ownership in the memlog.

## Substance over theater — adequate

The core requirements are earned. Session durability, bounded media, synchronized evidence, hostile Archive parsing, privacy projections, update continuity, and extension lifecycle behavior are specific to this product. The NFRs usually carry numeric targets and named verification methods rather than generic “secure/reliable/scalable” language. Personas are minimal and directly drive UJ-1 through UJ-3.

The production-policy expansion is mostly substantive, but it creates overlapping requirements that make the document look more complete without always adding a distinct pass/fail consequence. Examples include remote-egress controls across `NFR-12`, `NFR-22`, `NFR-29`, and `NFR-31`; privacy disclosure across `NFR-24`, `NFR-27`, and `NFR-28`; package review/reproducibility across `NFR-25`, `NFR-30`, `NFR-34`, and `NFR-38`. The overlaps can cause duplicate or inconsistent trace evidence.

### Findings

- **medium** Production NFRs overlap enough to blur ownership (§9, `NFR-27`–`NFR-38`) — Several additions restate existing privacy, remote-resource, packaging, and release controls with broader bundles of assertions. This increases traceability surface without always defining a new user or risk outcome. *Fix:* consolidate each concern under one owning NFR with atomic ACs; move submission checklists and build-process mechanics to RA-2/addendum unless they add a distinct product guarantee.

## Strategic coherence — strong

The thesis is crisp: turn a hard-to-explain browser bug into a portable, privacy-reviewed evidence package a developer can investigate without reproducing the session. The feature groups form one coherent arc from readiness through capture, persistence, review, protection, export, and local investigation. The source failure modes explain why durability, honest degradation, privacy review, and Viewer isolation are central rather than incidental.

The MVP is a problem-solving/platform hybrid, and its non-goals protect that logic: no accounts, cloud, collaboration, integrations, AI diagnosis, monetization, unsupported browsers, or compliance claims. `SM-1` through `SM-5` validate actionability, recovery, privacy, investigation speed, and accessibility; the three counter-metrics prevent optimizing data volume, duration, or permissions at the expense of the thesis.

### Findings

- **low** Release-gate pass rates are labeled as product success metrics (§10, `SM-7`–`SM-8`) — Store readiness and added-surface accessibility are important gates, but “100% of release candidates pass” and “zero blockers” measure compliance with the delivery contract more than product success. *Fix:* keep them as release gates under RA-2/NFRs and reserve `SM-*` for user/product outcomes, or label the section “Success metrics and release health metrics.”

## Done-ness clarity — adequate

Done-ness is one of the document’s strongest areas. Every FR has explicit acceptance consequences and a verification class. Performance, synchronization, privacy, accessibility, storage, import safety, and lifecycle behavior carry thresholds or fixture requirements. §14 honestly lists the conditions still needed for reproducible evidence rather than pretending all criteria are presently executable.

However, the PRD declares every AC atomic in §0.2 while several newer criteria bundle many independently failing assertions. Some requirements also depend on undefined policy terms or reference artifacts. Engineers can understand the intended release outcome, but traceability cannot truthfully produce one pass/fail result per bundled criterion.

### Findings

- **high** New criteria violate the PRD’s own atomicity rule (§0.2; `AC-31.7`, `AC-RA-2.3`, `AC-RA-2.5`, `AC-RA-2.6`, `AC-NFR-29.1`, `AC-NFR-34.1`, `AC-NFR-38.1`) — Each criterion combines multiple artifacts, surfaces, threat classes, or gates that can half-pass. A single green result would conceal which assertion failed or was never exercised. *Fix:* split each into one assertion per AC with its own verification class and trace row; let RA-2 aggregate the atomic results.
- **high** Release-grade verification still lacks mandatory inputs (§13.3, §14.3–§14.5) — The minimum Chrome version, OS/browser matrix, reference hardware/workloads, memory ceiling, forbidden-secret corpus, accessibility rubric, usability protocol, public privacy/support artifacts, and store reviewer packet remain absent. The PRD correctly calls them blockers, so “done” is not yet executable. *Fix:* assign owners and due gates to every item, create versioned artifacts, and cross-reference them from the affected ACs before final status.
- **medium** Material privacy change is not operationally defined (`AC-31.6`) — “Material privacy-practice change” decides when prior consent is invalidated but has no taxonomy or versioning rule in the PRD. Two implementations could disagree and both claim compliance. *Fix:* define material change classes in the versioned Data Inventory policy—new data class, broader purpose, wider sharing/egress, longer retention, new permission, or weaker protection—and test each re-consent trigger.

## Scope honesty — adequate

The PRD is candid about scope. §8.2 has a strong non-goals list, assumptions are tagged and indexed, §13.3 identifies release blockers, and §13.5 explicitly says the Google/production additions require approval. There is no attempt to hide the lack of accounts, cloud, integrations, localization, enterprise administration, or non-Chrome recorder support.

For launch stakes, the open-item density remains a blocker rather than a harmless draft detail. The document currently has two possible baselines: the original 30-FR/26-NFR contract and the proposed 34-FR/38-NFR production expansion. The distinction is disclosed, but implementation cannot begin safely until the owner selects the actual baseline.

### Findings

- **high** The MVP baseline itself is not yet approved (§13.5; addendum §10) — `FR-31`–`FR-34`, `NFR-27`–`NFR-38`, `SM-6`–`SM-8`, and RA-2 are marked as production additions requiring explicit approval. Until approval, scope estimates, architecture, UX, story ownership, and release gates have two competing contracts. *Fix:* approve, amend, or reject the additions as one explicit scope decision; then update all owning documents and remove “proposed” status consistently.

## Downstream usability — thin

The original contract is highly extractable: glossary terms are stable, FR/NFR/AC IDs are contiguous, the three UJs have named protagonists, feature sections stand alone, verification classes are explicit, and the addendum separates product behavior from implementation mechanics. UX and architecture can source the core product requirements cleanly.

The production delta is not yet downstream-ready. `RECREATION-PLAN.md` still owns only the original identifier baseline, and the addendum’s UX delta is explicitly temporary until permanent `UX-*` identifiers are added. That means story creation and traceability cannot lawfully claim the new product scope even though the PRD counts it as textually complete.

### Findings

- **critical** New identifiers have no authoritative story or traceability ownership (§13.5; addendum §10) — The plan remains on the original 30-FR/26-NFR contract, while the PRD now owns 34 FRs and 38 NFRs plus RA-2 and new SMs. The zero-unverified gate is impossible until the plan enumerates and assigns them. *Fix:* update the plan’s phases, story catalog, traceability registry, provisional/re-verification rules, and release report schema before any implementation story begins.
- **high** Added UI behavior has only a temporary UX contract (addendum §11) — Consent, retention, diagnostics, toolbar, update, and narrow-Viewer behavior have provisional names/states but no permanent `UX-*` identifiers in the owning UX document. The addendum correctly says implementation must wait. *Fix:* amend `RECREATION-UX-DESIGN.md` with permanent atomic UX IDs, accessible-name registry entries, announcement strings, and surface/state/viewport/theme matrix rows, then assign stories/tests.

## Shape fit — adequate

The overall shape fits a chain-top, multi-stakeholder developer product with meaningful UX and high privacy/reliability stakes. Three named journeys are enough to carry tester, developer, and recovery contexts without persona theater. Capability groups, cross-cutting NFRs, explicit non-goals, and a release scenario are appropriate for a production Chrome extension plus standalone Viewer.

The document is nonetheless carrying some downstream release-management weight in the main PRD. Supply-chain mechanics, store-packet inventory, reproducible builds, policy monitoring, and verification-report completion are legitimate launch concerns, but repeated placement across NFRs, RA-2, §12.1, §13.3, §14, and the addendum makes the product contract harder to scan and risks treating process compliance as product capability.

### Findings

- **medium** Release mechanics are repeated across too many PRD layers (§9, §11 RA-2, §12.1, §13.3, §14, addendum §§7–10) — The repetition obscures the Essential Spine and increases drift risk between NFRs, release ACs, audit notes, and the addendum. *Fix:* keep product-level guarantees in NFRs, aggregate release pass/fail in RA-2, and move command/checklist/evidence mechanics to the addendum and plan with one-way references.

## Mechanical notes

- **ID continuity:** `FR-1`–`FR-34`, `NFR-1`–`NFR-38`, `SM-1`–`SM-8`, `SM-C1`–`SM-C3`, and `AC-RA-1.1`–`AC-RA-2.8` are contiguous with no visible duplicate IDs.
- **FR/AC integrity:** source functional ACs remain present; new FRs have ACs. Several new ACs are compound despite §0.2’s atomicity rule.
- **Assumptions Index roundtrip:** OQ-1 through OQ-9 appear inline in §13.1 and in §13.4. The addendum’s encryption `[ASSUMPTION]` corresponds to OQ-4. The §13.1 table column still says “Recorded production decision,” which conflicts mechanically with the section title and text saying “Proposed production defaults.”
- **Contradictory audit heading:** §14.2 is titled “Source decisions closed by working defaults,” but its first sentence says the defaults are proposed and must be confirmed. Rename it to “Source questions with proposed working defaults.”
- **Metrics audit omission:** §14.4 lists `SM-1` through `SM-7` and counter-metrics but omits `SM-8`, while §14.7 counts eight metrics.
- **Manual-verification inventory:** §14.6 names manual criteria through `NFR-34`/RA-2 but does not mention whether any newer `NFR-35`–`NFR-38` criterion requires a manual companion; `NFR-35` explicitly calls for automated and manual accessibility evidence.
- **UJ protagonist naming:** UJ-1 and UJ-3 use Maya; UJ-2 uses Dev. All carry context inline and drive requirements.
- **Glossary:** core domain nouns are stable. “Archive,” “Report,” “Viewer,” “Capture Session,” “Evidence Stream,” “Capture Health,” “Review,” and “Diagnostics” remain distinguishable.
- **Cross-reference dependency:** the PRD/addendum intentionally rely on the three `RECREATION-*` owner documents. The handoff must include them; otherwise exact `UX-*`, `ARCH-*`, and `S-*` contracts are unresolved references.
- **Status consistency:** both `prd.md` and `addendum.md` remain `draft`, which is correct while assumptions and owner approvals are unresolved.
