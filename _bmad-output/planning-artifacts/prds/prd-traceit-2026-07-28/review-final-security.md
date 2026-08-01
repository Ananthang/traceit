# Final Chrome, Privacy, and Security Gate

**Review date:** 2026-07-28  
**Scope:** Current `prd.md` and `addendum.md` only  
**External blockers excluded:** Missing final public artifacts and product-owner approval

## Verdict

**IN-DOCUMENT GATE: BLOCK — 0 critical defects, 2 high defects.**

The consent sequence, Data Inventory, permission matrix, hostile-Archive limits, diagnostics privacy, reproducible-build requirement, and Google-mandatory versus Tracet-internal permission labeling contain no remaining critical or high defect. The two remaining high defects are both in the separately distributed Viewer contract.

## Remaining Critical Defects

None.

## Remaining High Defects

### HIGH-1 — Viewer signing is published but not specified as a recipient-verifiable security control

**Evidence**

- `prd.md` §8.5 calls the Viewer a “signed static local bundle.”
- `NFR-40` requires a detached signed release manifest, a published verification key, and documented rotation history.
- `AC-NFR-40.1` performs a release-time manual check, while `AC-NFR-40.2` through `AC-NFR-40.4` only require publication of the checksum, manifest, and key information.

**Defect**

The contract does not require or define verification by the person or system consuming the Viewer. It does not identify a signature scheme and canonical signed-manifest format, bind the Viewer filename/version/hash to the signed content, define a trusted-key identifier or bootstrap path, specify revoked/rotated-key handling, provide an approved verification mechanism, or require fail-closed behavior when the signature, checksum, or key cannot be verified. Publishing a detached signature therefore does not make the “signed Viewer” claim an enforceable recipient-side security property.

**Required closure**

Add normative requirements and acceptance tests for the complete verification path: canonical signed payload, supported signature algorithm, artifact/version/hash binding, trusted-key distribution and key identifiers, rotation/revocation behavior, an approved verifier or exact verification procedure, and explicit refusal/warning behavior for missing, invalid, unknown-key, revoked-key, mismatched-hash, and downgrade cases.

### HIGH-2 — Distribution scope contradicts the required Viewer delivery path

**Evidence**

- `prd.md` §8.2 declares “Distribution outside the Chrome Web Store” an explicit MVP non-goal.
- `prd.md` §8.5, `NFR-40`, and `OQ-1` require the Viewer to be separately distributed as a static ZIP from an HTTPS support/distribution page.
- `addendum.md` §9 repeats that separately distributed Viewer default.

**Defect**

The non-goal is unqualified, so it excludes the same off-Store distribution path that the Viewer requirements mandate. This prevents a release reviewer from determining whether the Viewer ZIP, its signing workflow, support page, and recipient verification path are required production scope or prohibited MVP scope.

**Required closure**

Qualify the non-goal as applying only to distribution or sideloading of the **Recorder extension**, and explicitly state that the separately distributed Viewer and its integrity/signature verification controls are in MVP scope.

## Gate Coverage

- **Consent sequence:** Clear separation of pre-install disclosure/install consent from in-product, data-class-specific consent before first collection; persistence failure and declined consent fail closed.
- **Data Inventory:** Versioned source of truth covers necessity, purpose, defaults, permission, persistence, transmission, recipients, export, retention, deletion, third parties, human access, disclosure, and verification.
- **Permission matrix:** Required/optional state, owning FR, data class, Chrome API, gesture, fallback, denial/revocation behavior, Store justification, and in-product explanation are release-gated; the five-permission baseline is correctly labeled Tracet-internal rather than Google-mandated.
- **Hostile Archive:** Fixed aggregate, per-entry, count, path-depth, and expansion-ratio bounds plus traversal, link, special-file, collision, type, executable-content, and streaming-allocation defenses are specified.
- **Diagnostics privacy:** Exact bounded field set, sensitive-field exclusions, local-only delivery, inspection before sharing, expiry, cap, eviction, and deletion behavior are specified.
- **Reproducibility:** Byte-identical unsigned Recorder and Viewer payloads are required before signing or Store wrapping.
- **Mandatory versus internal labeling:** The PRD explicitly distinguishes Google/Chrome policy baselines from the Tracet-internal permission baseline and stricter product security choices; no critical/high mislabeling remains.
