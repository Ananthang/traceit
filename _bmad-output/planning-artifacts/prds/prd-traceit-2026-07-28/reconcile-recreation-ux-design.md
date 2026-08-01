# Input Reconciliation — `RECREATION-UX-DESIGN.md`

## Reconciliation scope

Compared:

- Authoritative input: `RECREATION-UX-DESIGN.md`
- Assembled capability contract: `prd.md`
- Preserved downstream detail: `addendum.md`

The source owns `UX-*` interaction, visual, state, and accessibility criteria, the accessible-name/role/locator registry, and the assistive-technology announcement strings. The PRD appropriately does not take ownership of those identifiers. This review therefore distinguishes:

- product-level UX intent that belongs in the PRD;
- implementation/design detail that may remain authoritative by reference;
- new PRD behavior that requires the UX source to be extended before it is testable.

## Gate verdict

**The original product experience, tone, principal surfaces, failure states, and accessibility intent are substantially preserved, but the assembled contract is not UX-complete for its newly added production scope.** The critical gap is bidirectional: `prd.md` adds consent, retention, diagnostics, Settings, toolbar, first-run, update, and RA-2 interactions, while the owning UX registry and state/viewport matrix do not define all of those controls and states. Under the source’s own `UX-150` rule, the new `[UI]` acceptance criteria therefore cannot yet be tested legally.

## 1. What is preserved

### 1.1 Product experience and tone

The assembled PRD retains and strengthens the source’s defining character:

- professional diagnostic instrument;
- restrained, exact, and trustworthy under pressure;
- calm rather than playful;
- technical without being cryptic;
- dense where comparison matters, spacious around decisions;
- honest about missing evidence;
- protective without alarmist or congratulatory language;
- no gradients, glow, decorative blobs/cards, hero typography, or celebratory motion.

The original “evidence before decoration,” “honest degradation,” “privacy before export,” “local first,” and “one journey across surfaces” principles remain intact. There is no material tone loss.

### 1.2 Surface and workflow ownership

The assembled artifacts preserve:

- popup as preparation/active-session summary;
- HUD as compact capture control and never the owner of Start or Export;
- Session Library and Review as full-tab extension workspace;
- Review and Viewer sharing one investigation model;
- browser-neutral standalone Viewer with no Chrome APIs or runtime egress;
- explicit handling for partial, missing-video, corrupt, incompatible, storage-pressure, recovery, export-failure, and lifecycle-interruption states.

The PRD’s product-surface/state section captures the principal matrices for popup, HUD, Library, Review, Settings, Viewer, and first-run/update communication. The addendum preserves source ownership of exact roles, names, announcements, tokens, viewport rules, and theme matrices.

### 1.3 Accessibility direction

The assembled artifacts preserve:

- WCAG 2.2 AA;
- keyboard operation and visible focus;
- non-color state communication;
- assistive-technology announcements;
- forced-colors, reduced-motion, light/dark themes, and 200% zoom;
- movable/hideable HUD that does not trap focus or block the host page;
- browser-neutral Review/Viewer behavior;
- automated plus manual verification.

`NFR-14` and `SM-5` expand the source surface list to include the toolbar action/badge and Settings. This is a strengthening of scope, not a weakening, but it has traceability consequences described below.

## 2. Critical and high reconciliation gaps

### [Critical] UX-G1 — New `[UI]` acceptance criteria have no binding accessible-name/role contract

The source requires every `[UI]` acceptance criterion to be exercised through the roles and accessible names in its §20 registry (`UX-150`). The registry contains popup, HUD, Session Library, Review/Viewer, and Viewer import controls. It does not define the new controls introduced by:

- `FR-31`: disclosure, consent, data-class consent, and re-consent;
- `FR-32`: Settings storage/retention controls;
- `FR-33`: diagnostics preview/export and support/version information;
- `FR-34`: first-run and update communication;
- RA-2’s disclosure, deletion, re-consent, store-release, and expanded accessibility journey.

The source also has no Settings subsection in §20, despite Settings being named in `UX-56`.

Consequences:

- tests would have to invent names or selectors, which directly violates `UX-132`–`UX-135` and `UX-150`;
- the new UI cannot meet the PRD’s zero-unverified release gate;
- implementation teams can create incompatible consent/retention/diagnostics interactions while all current `UX-*` tests remain green.

**Required reconciliation:** extend the owning UX document with stable `UX-*` rules and §20 registry entries for every new control before treating `FR-31`–`FR-34` or RA-2 as implementable. Update the plan/story assignments and locator conformance checks at the same time.

### [Critical] UX-G2 — New surfaces and states are absent from the binding coverage matrix

The source §21 binding matrix covers:

- popup;
- HUD;
- Session Library;
- Review;
- Viewer.

The assembled PRD now makes the following additional surfaces/states production-gating:

- toolbar action/badge;
- Settings;
- first-run orientation;
- initial disclosure and affirmative-consent flow;
- data-class point-of-use disclosure;
- re-consent after a data-practice change;
- permission/data-practice/compatibility update messages;
- diagnostics preview/export;
- retention enabled/disabled/preview states.

`prd.md` §8.3 lists several of these narratively, and RA-2 requires accessibility across “every required surface/state/theme combination,” but the authoritative UX matrix has no cells, viewports, themes, or required tests for them.

**Required reconciliation:** expand UX §21 and `UX-136` coverage to include these surfaces/states, and add explicit theme/viewport requirements. Until that happens, `AC-NFR-14.1`, `AC-RA-2.1`, and `AC-RA-2.5` cannot be completely verified.

### [High] UX-G3 — Below-768 Viewer behavior lost the required download path

The source requires that below 768 px:

- the investigation workspace is not compressed;
- a readable unsupported-width explanation is shown;
- a **file-download path** is provided (`UX-117`, `UX-137`).

The assembled PRD says the product preserves the original local Report and provides a readable unsupported-layout explanation. The addendum repeats the explanation but not the download path.

This weakens a concrete recovery/action requirement into passive preservation. “Preserved” does not ensure the user can retrieve the file.

**Required reconciliation:** explicitly restore the download/save-original action in the PRD or addendum summary, while leaving exact names/roles in the UX source.

### [High] UX-G4 — Stable accessibility identifiers were expanded without resetting coverage

The source `NFR-14` and `SM-5` cover popup, HUD, Library, Review, and Viewer. The assembled PRD expands the same stable identifiers to include the toolbar action/badge and Settings.

The expansion is desirable, but any existing trace evidence for `AC-NFR-14.1` or `SM-5` may cover only the old surface set. A previously green result can therefore become falsely complete.

**Required reconciliation:** invalidate prior coverage for the changed identifiers and require re-verification over the expanded matrix. If preserving stable semantics is preferred, retain the original requirement and create new IDs for the added surfaces.

### [High] UX-G5 — Consent requirements conflict with the current Ready-state contract until UX is amended

The source Ready popup order is binding:

1. product/state header;
2. target summary;
3. session title;
4. capture options;
5. readiness issues when present;
6. primary Start;
7. Library link.

It also requires target/title/options/Start to fit without scrolling in 360 × 520 px (`UX-119`).

New `FR-31` requires pre-collection disclosure, affirmative consent, per-data-class disclosure, and re-consent. The current PRD does not state whether this is:

- an additional Ready-state region;
- a first-capture dialog;
- a Start-triggered modal;
- a separate preflight screen;
- or part of each option row.

Adding it naively can violate the fixed order, one-primary-action rule, no-scroll contract, non-blocking first-run orientation, or popup ownership.

**Required reconciliation:** define the consent interaction in the owning UX document, including when it appears, focus behavior, accessible names, relationship to Start, fit at 360 × 520, cancellation, re-entry, and data-class re-consent. Keep general orientation non-blocking and separate from consent required to begin collection.

## 3. Product-relevant UX constraints underrepresented in PRD/addendum

These remain binding through the referenced UX source, so they are not deleted. They are underrepresented in the consolidated artifact and could be missed by readers who use only `prd.md` plus `addendum.md`.

### [Medium] UX-G6 — Library discovery and storage actions

The source requires:

- search and status filters above the Library table (`UX-44`);
- a storage summary and direct route to retention Settings on the Library (`UX-47`).

`FR-28` covers listing and row actions, while new `FR-32` places storage details in Settings. Neither assembled artifact clearly preserves the Library-specific search/filter and storage-summary/link behaviors.

These are product capabilities, not merely styling. Add them to the PRD capability narrative or explicitly preserve them in the addendum.

### [Medium] UX-G7 — Investigation-control completeness

The source requires persistent direct controls for:

- Play/Pause;
- seek;
- elapsed/total time;
- previous/next event;
- speed;
- volume;
- full screen (`UX-50`);
- structured Inspector fields before raw payload (`UX-54`);
- privacy warnings reachable from both top-bar summary and affected Inspector fields (`UX-128`).

The PRD preserves “persistent playback controls,” investigation, copy, and privacy summary at a higher level, but the addendum does not retain this product-relevant control inventory or dual warning entry points.

This is acceptable only if `RECREATION-UX-DESIGN.md` always travels with the handoff. If the assembled PRD/addendum is expected to be self-sufficient, these details should be restored to the addendum.

### [Medium] UX-G8 — Viewer success transition and captions/transcript disclosure

The source requires:

- successful import opens the workspace immediately with no celebratory confirmation screen (`UX-07`, `UX-131`);
- absence of captions or transcript tracks is disclosed rather than silently omitted (`UX-109`).

The current tone section rejects celebratory treatments generally, but neither artifact explicitly preserves the immediate import transition or the captions/transcript disclosure. Both affect user expectation and accessible investigation.

### [Medium] UX-G9 — Capture-problem route and shortcut policy

The source requires:

- HUD More menu includes `Report a capture problem` (`UX-43`);
- extension action shortcut is user-configurable and never overrides a browser-reserved binding (`UX-95`).

New `FR-33` creates sanitized diagnostics/support capability, but the assembled artifacts do not clearly connect it to the in-capture HUD route. Shortcut behavior is omitted entirely from their product-level summary.

## 4. New-content conflict scan

| New assembled content | Source relationship | Reconciliation result |
| --- | --- | --- |
| Disclosure/affirmative consent | Compatible with privacy-first intent, but not represented in popup states/order/registry | Requires new UX IDs, registry entries, and coverage cells. |
| Retention controls | Compatible with `UX-47`/`UX-56` and source prohibition on hidden deletion | Settings and preview/opt-in states need exact UX contract. |
| Diagnostics/support | Compatible with `UX-43` and `UX-56` | Must define HUD route, Settings controls, preview, and export names/states. |
| First-run/update communication | Broadly compatible with `UX-171`, `UX-173`, `UX-174` | Must preserve source rule that orientation is non-blocking; consent may block capture but not basic product access. |
| Toolbar action/badge in accessibility scope | Compatible with `UX-160`–`UX-162` | Needs state/theme coverage and re-verification after `NFR-14`/`SM-5` expansion. |
| Signed static Viewer | Compatible with local/browser-neutral Viewer outcome | Signing/distribution is an unconfirmed mechanism; do not let it override UX-07/UX-117/UX-131 behavior. |
| RA-2 accessibility across all required states | Strengthens source | Currently impossible to prove because new surfaces/states are missing from UX §20–§21. |
| 768 px support floor | Matches source | Download-path consequence below the floor was weakened and must be restored. |

No new content directly contradicts the source’s calm tone, no-account posture, offline behavior, surface ownership, or anti-decoration rules.

## 5. Accessibility and state-intent audit

### Preserved

- state never color-only;
- keyboard alternatives to hover, drag, and shortcuts;
- focus visibility and return;
- no live-update focus movement;
- virtualized-list semantics;
- forced-colors and reduced-motion;
- exact failure copy structure;
- no false success while warnings/gaps remain;
- hostile-host-page HUD isolation;
- restricted-page explanations;
- update/recovery disclosure.

### At risk through summarization

- exact announcement strings in UX §22;
- accessible names/roles in §20;
- 375 px Viewer download action;
- exact popup/HUD geometry and control stability;
- responsive Inspector behavior at 1100 and 768 widths;
- table row-count/sort/filter semantics;
- absence-of-caption disclosure;
- the no-intermediate-success Viewer transition.

The addendum correctly says the UX source remains authoritative. These items are therefore not lost if the source stays in the required document set. They are lost if `prd.md` and `addendum.md` are handed off alone.

## 6. Reconciliation disposition

| Category | Result |
| --- | --- |
| Core journey and surface ownership | Preserved |
| Product tone/visual intent | Preserved and strengthened |
| Original failure/recovery state intent | Preserved |
| Accessibility intent | Preserved, with expanded but untraced surface scope |
| Exact `UX-*` criteria | Preserved by reference, not reproduced |
| Critical missing integration | New PRD UI requirements lack UX registry and coverage-matrix ownership |
| Semantic weakening | Below-768 Viewer download path |
| Product-relevant omissions from consolidated summaries | Library discovery/storage actions; control inventory; import transition; caption disclosure; capture-problem route; shortcut policy |
| Finalization recommendation | **Do not finalize until UX-G1 through UX-G5 are resolved.** |
