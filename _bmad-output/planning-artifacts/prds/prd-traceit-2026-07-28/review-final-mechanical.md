# Final Mechanical Gate — Tracet PRD

## Verdict

**Fail — no critical defects, two high in-document defects remain.** Identifier continuity, explicit reference resolution, assumption indexing, headline counts, and blocker disclosure are sound. The remaining blockers are acceptance-criterion structure/atomicity in the newly added NFR and security/privacy sections, and a stale downstream synchronization range that omits `NFR-39` and `NFR-40`.

Known external absences—owner approval, source-plan/UX amendments, public release artifacts, and benchmark profiles—remain explicitly blocked in Decision Status, §13.3/§13.5, §14.3–§14.5, and addendum §§10–11; they are not counted as defects in this gate.

## Remaining critical/high defects

### [High] NFR acceptance rows do not distinguish criterion from verification evidence

The §9 tables retain the five-column shape:

`ID | Requirement | AC | Class | Verification`

For `NFR-27` through `NFR-40`, additional `AC-NFR-*` rows were added with blank requirement cells and criterion-like prose placed in the **Verification** column. The result is mechanically ambiguous:

- some cells describe a required outcome, such as `AC-NFR-30.4` (“listing contains the approved public privacy URL”);
- some describe a review method, such as `AC-NFR-27.1` (“Recorded comparison…”);
- several umbrella `.1` rows aggregate the same dimensions that later rows split.

This means the new AC IDs do not consistently own an atomic criterion plus a separately prescribed verification method, despite §0.2 requiring one assertion and one traceable pass/fail result per AC.

Affected umbrella/compound rows include:

- `AC-NFR-27.1`
- `AC-NFR-28.1`
- `AC-NFR-29.1`
- `AC-NFR-30.1`
- `AC-NFR-31.1`
- `AC-NFR-32.1`
- `AC-NFR-33.1`
- `AC-NFR-34.1`
- `AC-NFR-35.1`
- `AC-NFR-37.1`
- `AC-NFR-38.1`
- `AC-NFR-40.1`

**Required fix:** change the NFR table schema to include both `Criterion` and `Verification`, populate an atomic criterion for every `AC-NFR-*`, and remove or narrow umbrella `.1` rows that merely aggregate their child criteria.

### [High] Addendum downstream synchronization omits the latest NFR range

`prd.md` consistently defines the production addition range as `NFR-27` through `NFR-40`, and `SM-7`, §13.5, §14.1, and §14.7 use that range. Addendum §10 still says:

> Update/release work: own FR-34, NFR-27 through NFR-38, SM-6 through SM-8, and RA-2.

This omits:

- `NFR-39` — byte-identical unsigned extension/Viewer builds and post-comparison signing;
- `NFR-40` — HTTPS Viewer distribution, checksum, detached manifest signature, and public key-rotation ownership.

Because §10 is the explicit handoff instruction for updating the authoritative plan, the stale range can leave both new requirements without story or verification ownership.

**Required fix:** change addendum §10 to `NFR-27 through NFR-40` and explicitly include Viewer distribution/signing ownership where release work is enumerated.

## Compound newly added AC audit

The large RA-2 aggregates and most FR-31–FR-34 criteria were successfully split. The following functional ACs still combine independently failing assertions or policy classes:

- `AC-24.6` — three lifecycle outcomes × URL revocation, writer closure, temporary-output cleanup, and source preservation.
- `AC-25.11` — compressed-size and expanded-size comparison.
- `AC-25.13` — HTML, script, CSS, executable URL, navigation, and privileged-command sinks.
- `AC-25.14` — executable content, active markup, forbidden type, and manifest-declared behavior.
- `AC-31.4` — four independently required consent-record fields.
- `AC-31.14` — eleven independently required Data Inventory fields.
- `AC-31.24` — observed collection and transmission behavior.
- `AC-31.31` — disclosure and permission information.
- `AC-33.7` — a multi-field diagnostics allowlist.
- `AC-33.8` — captured content and user-entered text.
- `AC-33.12` — storage, protocol, and Archive schema versions.
- `AC-33.16` — session title, tab title, host/origin, and URL.

These do not create a third separate gate finding; they are further instances of the first high defect. Split them only where each item can produce a distinct trace result; alternatively define and reference one versioned schema/policy whose validation itself is the single criterion.

## Mechanical summary

- **FR IDs:** 34, contiguous `FR-1`–`FR-34`; no duplicates.
- **Functional AC IDs:** 304; contiguous within every FR; no duplicates.
- **NFR IDs:** 40, contiguous `NFR-1`–`NFR-40`; no duplicates.
- **NFR AC IDs:** 88; contiguous within every NFR; no duplicates.
- **Release AC IDs:** 49 total; `AC-RA-1.1`–`1.4` and contiguous `AC-RA-2.1`–`2.45`; no duplicates.
- **Success IDs:** contiguous `SM-1`–`SM-8`, plus `SM-C1`–`SM-C3`.
- **Assumptions:** all nine inline `[ASSUMPTION]` entries OQ-1–OQ-9 round-trip through §13.4. The addendum encryption assumption corresponds to OQ-4.
- **Explicit AC references:** every literal `AC-*`, `AC-NFR-*`, and `AC-RA-*` reference in `prd.md`/`addendum.md` resolves to a defined ID.
- **Coverage counts/ranges:** §14.1 and §14.7 correctly report 34 FRs, 40 NFRs, 49 release ACs, and 8 success metrics.
- **Stale low-impact wording:** §13.1’s table header says “Recorded production decision” although the entries are proposed assumptions; §14.2 says “decisions closed by working defaults” although its text says they are not closed.
- **Metrics audit tail:** §14.4 omits `SM-8`; either add its measurement contract or state that it inherits the severity/tool/browser matrix defined for `SM-5` plus `NFR-35`.
- **Status:** PRD and addendum remain `draft`, consistent with the explicit approval and synchronization blockers.
