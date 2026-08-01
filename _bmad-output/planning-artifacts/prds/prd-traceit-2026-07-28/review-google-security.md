# Chrome, Privacy, and Security Reviewer Gate

## Verdict

**BLOCK — not ready for PRD finalization or Chrome Web Store submission.**

The draft has a strong local-first and defense-in-depth posture, correctly recognizes the **2026-08-01** enforcement date, and makes release evidence a real gate. However, it does not yet prove the pre-install disclosure/consent behavior stated by the Google research digest, its data inventory is missing mandatory policy dimensions, the permission model is still a proposed list rather than a least-privilege decision, and the final public/store artifacts do not exist. Several internal hardening choices are also placed under “Google/Chrome” headings without consistently distinguishing Store mandates from project-specific stricter requirements.

Finding counts:

- Critical: 1
- High: 4
- Medium: 4
- Low: 2
- Total: 11

## Critical findings

### C-1 — The consent flow is post-install, while the cited policy baseline requires a separately evidenced pre-install disclosure/consent path

**Location**

- `prd.md` FR-31, especially AC-31.1–AC-31.3
- `prd.md` NFR-27
- `addendum.md` §11.1

**Evidence**

The research digest §2 states that the consolidated policy requires prominent disclosure of collected data and its use, plus affirmative and informed consent, **before installation**. It separately says later data-practice changes must be prominently disclosed and that the 2026-07-01 update applies prominent disclosure to all collection from **2026-08-01**.

The draft defines:

- disclosure “before the first capture”;
- consent that blocks Capture rather than installation;
- a first-capture popup step opened after the extension has already been installed;
- AC-31.3 explicitly says installation alone is not consent.

NFR-27 then claims compliance with the entire 2026-08-01 baseline, but its verification compares artifacts without a criterion that proves the pre-install user experience.

**Why this blocks**

The in-product step is a good pre-collection safeguard, but it does not by itself satisfy a requirement stated as pre-install. The draft currently conflates two gates:

1. Store/pre-install disclosure and informed consent.
2. In-product, point-of-collection confirmation of the selected data classes.

The extension cannot invent Store UI, so the exact compliant interpretation must be resolved against the live Store policy and submission workflow. The PRD must not assume that the Chrome install action automatically provides sufficient affirmative consent without a recorded policy decision.

**Required fix**

- Split FR-31 into explicit **pre-install Store disclosure/consent** and **pre-collection in-product consent** contracts.
- Require the Store listing/privacy surface shown before install to name all collected data classes, purposes, local persistence, export behavior, and risk.
- Record what specific Store action constitutes affirmative informed consent under the current policy; if the Store platform cannot provide that contract, escalate for policy/legal clarification before submission.
- Keep the in-product “Agree and choose source” step as an additional capture-time control.
- Add release evidence that captures the actual pre-install Store page and install flow, not only the installed extension.

## High findings

### H-1 — The Data Inventory is not complete enough to prove mandatory privacy consistency or Limited Use

**Location**

- `prd.md` Glossary, “Data Inventory”
- `prd.md` AC-31.7
- `prd.md` NFR-21, NFR-24, NFR-27, NFR-28
- `prd.md` SM-6 and AC-RA-2.4

**Evidence**

The research digest requires a data inventory covering capture, local persistence, export, deletion, transmission, third parties, retention, and human access. The mandatory policy synthesis also requires:

- strict necessity for the disclosed single purpose;
- accurate collection, use, and sharing disclosures;
- every receiving party;
- constrained use/transfer and human access;
- modern cryptography for any product transmission.

The PRD’s Data Inventory definition includes data class, purpose, default, permission, persistence, export, retention, disclosure, and verification. It omits explicit fields for:

- necessity to the single purpose;
- transmission path and protocol;
- third-party/recipient categories;
- human access;
- sharing/transfer basis;
- encryption in transit;
- deletion trigger and completion evidence.

NFR-28 mentions sharing in the privacy policy, but AC-31.7 and SM-6 make the narrower inventory the comparison source of truth. A release can therefore appear internally consistent while omitting a mandatory policy dimension everywhere.

**Why this matters**

“Local-only” does not remove user data from Store policy. Reports and diagnostics are explicitly exported, and a recipient investigates a Report. Even if Tracet itself never uploads, the policy and inventory must clearly distinguish:

- no automatic/product transmission;
- local file creation;
- user-directed sharing outside Tracet;
- no Tracet/third-party human access;
- any user-initiated navigation to support/privacy pages.

**Required fix**

Expand the inventory schema and AC-31.7 comparison to include: single-purpose necessity, source, collection mode, persistence location, retention, deletion, export, transmission, transport protection, recipient/third-party category, human-access policy, sharing basis, permission, disclosure location/version, and verification evidence. Add a release assertion that every data class is either necessary to the single purpose or absent from the product.

### H-2 — Permission compliance remains an assumption, and the draft blurs least privilege with an arbitrary five-permission/no-broad-host rule

**Location**

- `prd.md` FR-30
- `prd.md` NFR-23
- `prd.md` AC-RA-2.2
- `prd.md` §12.1 permission risk
- `prd.md` OQ-7 and §14.2
- `addendum.md` §9 and §10

**Evidence**

The research digest §3 says:

- required and optional permissions must be the narrowest set needed by features that exist;
- where two permissions work, use the less powerful;
- unused/future permissions are forbidden;
- broad host access receives extra scrutiny but is not categorically prohibited;
- `activeTab` is an alternative where the use case permits;
- optional point-of-use permissions are officially recommended, not a substitute for least privilege.

The draft proposes `storage`, `offscreen`, `activeTab`, `scripting`, and `tabCapture` as a five-permission “capability baseline” and calls all five “required” in the addendum, while also saying Phase 0 may narrow it. It does not yet show:

- feature-to-permission call-site mapping;
- why each permission must be required rather than optional;
- the exact host-pattern/resource exposure;
- offscreen reason/justification;
- denial and revocation behavior per permission;
- whether local download delivery needs another capability;
- whether the capture fallback changes the permission set.

AC-RA-2.2’s absolute “no broad host pattern” and the five-permission maximum are stronger project choices, not universal Store mandates. Count is not a substitute for privilege analysis.

**Why this blocks**

The research digest explicitly lists the permission set as unresolved. A proposed list cannot support NFR-23’s compliance claim or Store permission justifications.

**Required fix**

Create the binding permission matrix before PRD finalization:

`feature → API call → permission/host pattern → required or optional → user gesture → data accessible → denial/revocation behavior → Store justification → verification`

Then:

- remove every permission with no exercised call site;
- make a permission optional when the core job survives without it;
- label “no broad hosts” and the five-permission ceiling as internal stricter policy, not Google mandates;
- update the disclosure and data inventory if the capture fallback changes access.

### H-3 — Final privacy, publisher, and reviewer artifacts remain absent, so the draft cannot pass its own release gate

**Location**

- `prd.md` NFR-28 and NFR-30
- `prd.md` AC-RA-2.4 and AC-RA-2.7
- `prd.md` OQ-8 and §13.3 item 1
- `prd.md` §14.3
- `addendum.md` §9

**Evidence**

The research digest requires a current privacy policy, Dashboard privacy fields, Limited Use statement on an extension-owned website, accurate listing, working contact/support, and complete reviewer instructions/credentials when needed.

The PRD correctly names these artifacts but explicitly leaves unresolved:

- public privacy-policy URL;
- Limited Use URL;
- support URL/email;
- publisher account;
- 2FA/recovery custodians;
- reviewer contact;
- final data inventory.

OQ-8 assigns a proposed owner, but it remains `[ASSUMPTION]`.

**Why this blocks**

This is not a structural PRD flaw—the draft honestly identifies the gap—but it is a hard reviewer-gate blocker. NFR-28, NFR-30, SM-6/SM-7, and RA-2 cannot be verified against placeholders.

**Required fix**

Do not change status to `final` until the owner confirms OQ-8 and the PRD binds exact artifact owners and acceptance locations. Do not submit until the actual public pages, Dashboard declarations, listing, reviewer packet, and publisher controls are populated and signed against the release candidate’s observed behavior.

### H-4 — Malicious Archive rules do not unequivocally reject all source-mandated classes or require distinct stable errors

**Location**

- `prd.md` AC-25.3–AC-25.10
- `prd.md` NFR-11 and NFR-37
- `addendum.md` §§5 and 7

**Evidence**

The extracted architecture/privacy/security contract requires executable content, invalid JSON, checksum mismatch, unsupported version, absolute/path-traversal paths, duplicate critical entries, and size/structure attacks to be **rejected with distinct error codes**. It also requires incremental parsing where supported and prohibits Archive values from becoming navigated URLs.

The current draft improves URL/HTML/command isolation and lists executable content and JSON shape in AC-25.9, but says only that these are “validated.” It does not explicitly say:

- executable entries are rejected, rather than ignored/carried;
- invalid JSON is rejected with a stable distinct code;
- every attack class has its own stable error outcome;
- event data is parsed incrementally or under a measurable bounded-memory ceiling.

The assumed expanded limit is 4 GiB, which makes bounded import memory a security availability requirement.

**Why this matters**

A validator can technically “validate” that executable content exists without rejecting it. Generic failure codes weaken incident diagnosis and test coverage. Full materialization of an allowed multi-gigabyte archive can cause denial of service without violating the current AC wording.

**Required fix**

Add atomic criteria for:

- rejection of executable content;
- rejection of invalid JSON/schema payloads;
- distinct stable error codes for each rejection class;
- zero domain object creation before all preflight checks pass;
- incremental event parsing and a declared peak-memory ceiling;
- no Archive-derived navigation under any rendering path.

## Medium findings

### M-1 — Mandatory, recommended, and internal-hardening requirements are not consistently labeled

**Location**

- `prd.md` definition of “Google standard application”
- `prd.md` NFR-22, NFR-25, AC-RA-2.2
- `prd.md` §12 decisions and §13.3 publisher controls
- `addendum.md` §8 “Mandatory baselines”

**Evidence**

The research digest explicitly separates:

- **Mandatory:** single purpose, privacy policy/disclosures/consent, minimum permissions, MV3, packaged executable logic, no obfuscation, truthful/complete listing and functional item.
- **Recommended:** point-of-use optional permissions, publisher security-key/least role, explicit extra-restrictive CSP, accessibility guidance, cross-version/OS testing, and listing-quality recommendations.
- **Internal stricter choices:** no remote fonts/images/styles, no broad host pattern, WCAG 2.2 AA, offline/no-egress, zero unverified IDs, five-permission ceiling.

The draft often makes recommended/internal controls binding—which is valid—but places them under “Google/Chrome” and “Mandatory baselines” without a per-control status. NFR-25’s “source maps available to the reviewer where required” is not supported as a general Store mandate by the research digest. Google permits minification but forbids obfuscation; the draft should not imply source maps are routinely required.

**Risk**

Public or internal reviewers can mistake project policy for Google policy, making compliance claims misleading and future policy maintenance harder.

**Required fix**

Add a provenance/status column to every Google-derived release requirement:

- `CWS mandatory`
- `browser-enforced`
- `Google recommended`
- `Tracet stricter policy`

Keep stricter controls binding, but describe them as Tracet choices. Replace the source-map claim with a precise reviewability requirement; treat source maps as a separate secured reviewer artifact only when actually requested or required.

### M-2 — The Store package/submission contract omits several mandatory mechanical checks

**Location**

- `prd.md` NFR-25, NFR-30
- `prd.md` AC-RA-2.2, AC-RA-2.3, AC-RA-2.7
- `addendum.md` §7

**Evidence**

The research digest §5 requires:

- valid submission ZIP;
- `manifest.json` at ZIP root;
- incremented manifest version;
- complete Store Listing, Privacy, and Distribution configuration;
- reviewer instructions and credentials/special setup when needed.

The draft covers manifest contents, packaged-asset scans, screenshots, privacy/support URLs, permission explanations, reviewer steps, and rollback. It does not explicitly gate:

- ZIP structure/root manifest;
- monotonic/incremented release version;
- Distribution configuration;
- exercise credentials or special setup where applicable.

**Required fix**

Add these items to RA-2 or the referenced generated submission checklist. Keep optional credentials conditional, but require an explicit “not required” decision rather than omission.

### M-3 — CSP requirements are qualitative rather than a deterministic manifest contract

**Location**

- `prd.md` NFR-29 and AC-RA-2.3
- `addendum.md` §5

**Evidence**

The research digest states Chrome’s enforced minimum extension-page CSP and clarifies that omitting `wasm-unsafe-eval` when WebAssembly is unnecessary is a valid stricter posture. The architecture source requires an explicit self-only script/object posture with no unsafe evaluation.

The draft says “restrictive CSP” and bans `eval`, string compilation, hidden interpreters, obfuscation, and remote executable logic, but it does not state the exact accepted directives or how WebAssembly is treated.

**Risk**

Different implementations can satisfy the prose with different CSPs, and the manifest audit lacks a deterministic expected value.

**Required fix**

Declare the exact extension-page CSP, including script and object sources, and explicitly state whether WebAssembly is absent. Require a build failure for `unsafe-eval`, `unsafe-inline`, unapproved sources, or unexpected WebAssembly capability.

### M-4 — Supply-chain coverage still omits fixture privacy and bundle-size controls

**Location**

- `prd.md` NFR-38
- `prd.md` AC-RA-2.3
- `addendum.md` §7

**Evidence**

The draft now correctly preserves immutable lockfile, license allowlisting, moderate-or-higher vulnerability exceptions, provenance, secret/endpoint scans, and reproducibility.

The extracted architecture/security contract additionally requires:

- no real user data in fixtures/golden Archives;
- recorded fixture provenance;
- declared per-entry bundle-size budgets;
- no tests, fixtures, mocks, source, or development-only content in the shipped package.

The addendum’s generic “provenance” and “packaged-asset allowlist” can be satisfied without these exact privacy/package conditions.

**Required fix**

Add explicit gates for synthetic-only fixture data with per-fixture provenance, per-entry bundle budgets, and a denylist/allowlist assertion that excludes tests, fixtures, mocks, source, maps unless separately authorized, and dev-only artifacts from the Store ZIP.

## Low findings

### L-1 — Absolute “no remote resource/no egress” wording should distinguish runtime dependency from deliberate navigation

**Location**

- `prd.md` NFR-22 and NFR-31
- `prd.md` AC-33.4 and NFR-28
- `addendum.md` §§5 and 8

**Evidence**

Tracet must expose public privacy and support URLs. The project also adopts a stricter rule that runtime assets and application behavior do not depend on network access.

The current wording can be read to prohibit even a deliberate user navigation to the public privacy/support page, while those pages are required release artifacts.

**Required fix**

Clarify:

- extension and Viewer load no remote runtime resources and transmit no session/diagnostic data;
- a deliberate user action may open the public policy/support page in a separate browser tab;
- such navigation carries no captured data, session identifiers, sensitive query values, or automatic upload.

### L-2 — “Signed static local bundle” is an undefined security claim

**Location**

- `prd.md` §8.5, OQ-1, §14.2
- `addendum.md` §9

**Evidence**

The Viewer is described as a “signed static local bundle,” but the draft does not define signer identity, signature format, verification point, trust anchor, failure behavior, update mechanism, or whether “signed” merely means release checksums.

**Risk**

“Signed” can create false assurance for recipients if nothing verifies the signature before execution.

**Required fix**

Either define the full signing and verification contract or remove “signed” and use the actual assurance claim, such as “release checksummed and reproducible.”

## Strong controls already present

The reviewer found these areas materially strong and aligned:

- The draft uses the correct **2026-08-01** enforcement date and treats the July 2026 change as the production baseline.
- It correctly states that local-only collection still requires privacy disclosure.
- Store privacy fields, privacy policy, listing, consent, permissions, data inventory, and observed behavior must agree.
- Data minimization happens before persistence; credential classes, passwords, file inputs, full DOM text, and unsafe body classes are excluded or opt-in.
- Export requires privacy review and uses a protected projection; plaintext Archive risk is not disguised as encryption.
- No analytics, crash upload, remote configuration, cloud sync, third-party SDK egress, or automatic support upload exists in MVP.
- MV3, packaged executable logic, no string compilation/obfuscation, narrow web-accessible resources, hostile message validation, and validation-before-side-effect are release-gated.
- Permissions have denial/revocation behavior, no unused/future permission is allowed, and Store justifications are required.
- Diagnostics are separate, previewable, local-only, and exclude captured evidence/raw URLs.
- Archive-derived content cannot become HTML, script, CSS, executable URL, navigation target, or privileged command.
- Dependency review now includes moderate-or-higher advisory exceptions that are owned, justified, and time-boxed.
- Store listing, real-product screenshots, privacy/support URLs, publisher contact, permission explanations, reviewer steps, reproducible artifacts, and zero-unverified identifiers are release gates.

## Required disposition

1. Resolve C-1 against the live Store policy before changing the PRD to `final`.
2. Complete H-1 and H-2 in Phase 0; they define what is collected and what permissions are justified.
3. Keep submission blocked until H-3’s actual public/store artifacts exist.
4. Fix H-4 and M-2–M-4 before implementation stories are considered ready.
5. Apply M-1 so “Google mandatory,” “Google recommended,” and “Tracet stricter” claims cannot be confused in reviews or public documentation.
