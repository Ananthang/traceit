# Google/Chrome Policy and Security Recheck

## Revised verdict

**BLOCK — materially improved; no critical specification finding remains, but three high blockers remain.**

The revised PRD now separates pre-install Store disclosure/installation consent from in-product pre-collection consent, expands the Data Inventory, and identifies the proposed permission set as an internal assumption rather than a Google mandate. Those changes resolve or downgrade three of the prior top findings. Submission and PRD finalization remain blocked by the uncompleted permission audit, absent public/store release artifacts, and ambiguous hostile-Archive rejection contract.

Current critical/high counts:

- Critical: 0
- High: 3

## Prior critical/high finding disposition

| Prior finding | Disposition | Current severity |
| --- | --- | --- |
| C-1 Pre-install vs in-product consent | Resolved at requirements level; external Store-flow evidence remains part of H-3 | None |
| H-1 Incomplete Data Inventory | Substantially resolved; minor transport/disclosure schema precision remains | Medium |
| H-2 Permission compliance assumed | Improved labeling, but capability audit/matrix is still absent | High |
| H-3 Public privacy/publisher/reviewer artifacts absent | Unchanged external blocker | High |
| H-4 Malicious Archive rejection ambiguous | Unchanged in the critical wording | High |

## Resolved — pre-install and in-product consent are now separate gates

**Evidence**

- `prd.md` AC-31.11 requires the pre-install Store listing and linked policy to disclose every default and optional collectible data class and its purpose.
- AC-31.15 requires affirmative informed installation consent after that disclosure and permission information are available.
- AC-31.3 separately blocks capture until an in-product consent action; it explicitly says installation consent does not authorize evidence collection.
- AC-31.10 requires re-disclosure and re-consent before affected collection resumes after a material practice change.
- AC-31.12–AC-31.13 cover persistence failure and decline/exit without collection.
- `addendum.md` §8 explicitly states that neither the pre-install nor pre-collection gate substitutes for the other.

**Conclusion**

The specification gap is closed. Actual compliance still requires a recorded live Chrome Web Store flow showing what action constitutes installation consent; that evidence is correctly unavailable until the Store artifacts exist and is tracked under H-3 rather than remaining a critical design omission.

## Downgraded — Data Inventory now covers the material policy dimensions

**Evidence**

- The `prd.md` glossary now includes necessity, purpose, defaults, permission, persistence, transmission, recipients, export, retention, deletion, third parties, human access, disclosure, and verification.
- AC-31.14 makes most of those fields atomic per data class.
- AC-31.7 binds the inventory to Store privacy fields, policy, listing, consent, permissions, and observed runtime behavior.

**Remaining medium precision**

AC-31.14 does not repeat transport protection, export, disclosure location/version, or verification evidence even though some appear in the glossary. Since MVP asserts no product transmission, transport should still be an explicit `none/not applicable` field rather than an omission. This is no longer a high blocker because the source-of-truth definition and cross-artifact comparison are present.

## Remaining high findings

### H-1 — The least-privilege permission decision is still not complete

**Location**

- `prd.md` OQ-7, FR-30, NFR-23, AC-RA-2.9–AC-RA-2.10, §14.2
- `addendum.md` §§9–10

**Improvement confirmed**

OQ-7 now correctly labels the five-permission/no-broad-host posture as **Tracet's internal baseline, not a Google-mandated permission list**. AC-RA-2.9 also requires the shipped manifest to match a signed capability audit.

**Why it remains high**

The signed capability audit does not yet exist. The drafts still do not contain the binding feature-to-permission matrix proving:

- each actual API call;
- required versus optional status;
- host/resource patterns;
- accessible data;
- user gesture;
- denial/revocation behavior;
- fallback-path effect;
- Store justification.

The addendum still calls all five permissions required “subject to Phase 0,” so necessity remains proposed rather than decided.

**Fix**

Complete and owner-sign the capability matrix, then replace OQ-7 with the audited result and update the manifest/listing/data inventory contracts. Remove any permission without an implemented and verified call site.

### H-2 — Public privacy, publisher, and reviewer artifacts are still absent

**Location**

- `prd.md` OQ-8 and §13.3 item 1
- `prd.md` NFR-28, NFR-30, AC-RA-2.4, AC-RA-2.7
- `prd.md` §14.3 and §14.5
- `addendum.md` §9

**Why it remains high**

The current drafts still explicitly lack:

- public privacy-policy and Limited Use URLs;
- support URL/email;
- confirmed publisher account and owner;
- 2FA/recovery custodians;
- reviewer contact;
- final versioned Data Inventory;
- populated Store listing, Privacy practices declarations, and reviewer packet.

OQ-8 remains `[ASSUMPTION]`. The PRD correctly blocks submission, but the reviewer cannot verify its compliance claims against missing artifacts.

**Fix**

Confirm the owner; populate the actual public/store artifacts; capture the pre-install listing/permission/installation flow; and sign the cross-artifact comparison against the release candidate. Until then, NFR-27–NFR-30, SM-6/SM-7, and RA-2 remain unverified.

### H-3 — Hostile Archive rules still say executable content is “validated,” not unequivocally rejected

**Location**

- `prd.md` AC-25.3–AC-25.10
- `prd.md` NFR-11 and NFR-37

**Why it remains high**

AC-25.9 still lists executable content and JSON shape as things “validated before domain objects are created.” It does not explicitly require:

- executable entries to be rejected;
- invalid JSON/schema payloads to be rejected;
- distinct stable error codes for each malicious/invalid class;
- bounded/incremental event parsing and a measurable import-memory ceiling.

AC-25.6 prevents execution, and AC-25.10 prevents Archive values from becoming navigation/commands, but an implementation can satisfy those while accepting and carrying an executable entry or fully materializing a multi-gigabyte allowed Archive.

**Fix**

Add atomic rejection criteria and stable error codes for executable content and invalid JSON/schema; require zero domain-object construction before preflight succeeds; require incremental/bounded import with a declared peak-memory ceiling.

## Final disposition

- Former critical consent issue: **resolved**.
- Data Inventory issue: **downgraded to medium**.
- Remaining high blockers: **permission audit, real release artifacts, hostile-Archive rejection**.
- The documents should remain `status: draft` until all three high findings are resolved.
