# Story 4.4: Store Listing, Policy Records, and Staged Publication

Status: ready-for-dev

## Story

As an implementation and release team,
I want truthful store metadata, complete policy records, and staged recorder/Viewer publication,
so that release is compliant, verifiable, and recoverable.

## Acceptance Criteria

1. **AC-NFR-30.1 through 30.8:** The release record validates truthful title/summary/description/category/claims, current real-product screenshots, required icons, public privacy/support URLs, signed permission explanations, reviewer steps, and tested publisher contact details.
2. **AC-NFR-13.1 / AC-NFR-23.1:** Manifest permissions equal the implemented, capability-audited minimum and every retained permission has consistent in-product and store justification; no future-proof permission is accepted.
3. **AC-NFR-28.1 through 28.4:** The public accessible privacy policy accurately covers collection, use, sharing, retention, deletion, local-only handling, and the required Limited Use statement.
4. **AC-NFR-40.1 through 40.4:** The approved Viewer ZIP is published over HTTPS with its SHA-256 checksum, detached signed release manifest/signature, and publicly owned verification-key/rotation history.
5. **AC-NFR-40.5 through 40.8:** The approved offline verifier accepts the downloaded Viewer ZIP, detached manifest, signature, and pinned public key as explicit inputs; checksum, signature, version, or inventory mismatch exits non-zero and creates no runnable directory, while only complete validation materializes a Viewer without network access.
6. **AD-21:** Durable staged publication verifies both channels and their compatibility before advancing the public channel pointer; prior compatible Viewer/recorder artifacts and rollback provenance remain available throughout.
7. Placeholder/private URLs, stale screenshots, inconsistent disclosures, missing reviewer paths, unpublished checksums/signatures, an invalid offline-verification result, or an unobservable channel block publication.

## Tasks / Subtasks

- [ ] Define schema-validated release/listing/policy records (AC: 1-5, 7)
  - [ ] Record store metadata, screenshots/icons with hashes, privacy/support/publisher URLs and checks, signed permission matrix, disclosure inventory, reviewer steps, contact test, Viewer distribution inputs, and ownership/approval timestamps.
  - [ ] Cross-check records against package inventory, Data Inventory, manifest permissions, and observed runtime capture; fail inconsistencies.
- [ ] Implement the fail-closed offline Viewer verifier (AC: 5)
  - [ ] Extend the browser-neutral package seam from Story 3.4; verify manifest schema/signature, pinned-key identity, ZIP checksum, complete file inventory/hashes, and declared Viewer/Archive compatibility before extracting into a new temporary directory.
  - [ ] Delete failed temporary material, return a stable typed non-zero failure, never execute/render unverified files, and prove the command works with network denied.
- [ ] Implement staged publication state machine (AC: 4-7)
  - [ ] Persist immutable stage/verification/publish observations for recorder and Viewer; make retries idempotent and revision-bound.
  - [ ] Require the Story 4.3 signed compatibility/provenance manifest and previously public counterpart compatibility before pointer advancement.
  - [ ] Retain prior artifacts/checksums/manifests/signatures and documented rollback inputs; never delete rollback capability during staging.
- [ ] Produce manual verification protocols (AC: 1-4)
  - [ ] Provide dated, scoped sign-off checklists for truthful listing/screenshots, accessible public policy/support pages, permission explanations, reviewer steps, contact details, and key custody/rotation.
  - [ ] Keep production URLs, publisher identity, signing custody, and external publication explicit owner-supplied release evidence—no fabricated placeholder satisfies the gate.
  - [ ] Record scope, release/commit, operator, date, observed public URL/value, and outcome for every `[MANUAL]` criterion; a schema-valid but unsigned, stale, or unreachable record remains Unverified.
- [ ] Verify negative and interrupted paths (AC: 1-7)
  - [ ] Simulate stale/missing/inconsistent records, partial channel publication, unavailable observation, incompatible counterpart, and restart at every stage; assert no public advancement.

## Dev Notes

### Developer Context and Guardrails

- This story does not authorize publishing to external services during implementation. It creates the product-owned records, validators, evidence, and staged workflow; actual Web Store/support-site mutations require the release owner's explicit authority.
- Chrome's current policy requires accurate privacy disclosure for local-only user-data handling, affirmative informed consent, minimum necessary permissions, changed-practice disclosure, and Limited Use consistency. PRD/architecture acceptance criteria remain the binding contract.
- No application backend, upload, analytics, crash reporting, remote configuration, or runtime policy fetch may be introduced to simplify publication.
- Release copy must match actual packaged behavior. Marketing claims and screenshots cannot be generated from planned/unimplemented states.
- Build on Story 3.4's browser-neutral Viewer packaging, but implement the signed-input offline verifier here; a raw local development ZIP is not a verified public Viewer.
- Staging never mutates a public pointer until both channels are observable and compatible. A Web Store dashboard success state alone is not publication evidence; retry resumes from immutable stage records and cannot overwrite the last-known-good release.
- **Ownership:** this story owns `AC-NFR-13.1`, `AC-NFR-23.1`, `AC-NFR-28.1`–`28.4`, `AC-NFR-30.1`–`30.8`, and the complete `AC-NFR-40.1`–`40.8` publication-and-verification contract.

### Project Structure Notes

- Expected areas: release schemas/records, `tools/verification/`, store/package evidence, privacy/support publication artifacts, signed permission/Data Inventory records, staged-publication repositories/tools, and negative/integration tests.
- Public static Viewer delivery is release tooling/output, not a runtime dependency of the offline Viewer.

### Testing Requirements

- Automate every machine-checkable consistency/inventory/hash/schema rule; preserve `[MANUAL]` items as dated signed records rather than pretending they are automated.
- Bind evidence to `AC-NFR-13.1`, `AC-NFR-23.1`, `AC-NFR-28.*`, `AC-NFR-30.*`, and `AC-NFR-40.1-40.8`.

### Latest Technical Information

- Chrome Web Store's official 2026 policy update is enforced from 2026-08-01. Official guidance continues to require an accurate public privacy policy for local-only handling, affirmative informed consent, Limited Use compliance, and the narrowest permissions needed.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 4.4]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — NFR-13, NFR-23, NFR-28, NFR-30, NFR-40, RA-2]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-12, AD-16, AD-17, AD-21]
- [Source: Chrome Web Store Program Policies — https://developer.chrome.com/docs/webstore/program-policies/policies]
- [Source: Chrome Web Store 2026 policy update — https://developer.chrome.com/blog/cws-policy-updates-2026]

## Story Completion Status

Ultimate context engine analysis completed - comprehensive developer guide created.

## Dev Agent Record

### Agent Model Used

Not yet implemented.

### Debug Log References

None — story creation only.

### Completion Notes List

- Implementation and owner-supplied production publication evidence pending.

### File List

- To be completed by the dev agent.
