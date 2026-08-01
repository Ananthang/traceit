# Story 3.2: Current and Legacy Archive Compatibility

Status: ready-for-dev

## Story

As a Developer,
I want the Viewer to open both the current and older-but-supported `.traceit` schema versions,
so that an Archive exported from an older Tracet version still opens correctly.

## Acceptance Criteria

1. **Given** a hostile-input-validated `.traceit` at schema v1.0 or v1.1, **when** it is opened, **then** an isolated adapter for the detected version validates and normalizes it into the current read-only domain model without mutating the source. (FR-26, AC-26.1..AC-26.2)
2. **Given** the current Archive major and its two previous majors, **when** any is opened within 24 months after supersession, **then** the registered isolated adapter renders it correctly and the supported-range ledger makes that claim explicit. v1.0 and v1.1 remain explicit baseline cases. (FR-26, AD-11)
3. **Given** a legacy field or capability does not exist, **when** normalization/rendering occurs, **then** it is represented as `unavailable` with source format and limitations disclosed; it is never silently invented, defaulted, or allowed to leak a legacy shape beyond the adapter boundary. (AC-26.3..AC-26.5)
4. **Given** an unsupported, unknown, or malformed schema version, **when** it is opened, **then** validation fails before side effects or rendering with `ARCHIVE_UNSUPPORTED_VERSION`, the detected version and supported range, exact `Report version is not supported` UI, unchanged-original statement, and only `Choose another report`—never best-effort partial rendering. (FR-26, NFR-18, NFR-37, UX-342, UX-347, UX-378..UX-379)
5. **Given** any supported adapter, **when** compatibility verification runs, **then** it passes its synthetic signed golden fixture and cross-browser Viewer contract; unsigned, altered, missing-provenance, or mismatched fixtures cannot establish support. (AD-11, AD-15, AD-16)

## Tasks / Subtasks

- [ ] Define one adapter registry and normalization boundary (AC: 1-4)
  - [ ] Extend `src/infrastructure/archive/contract/` with exact supported versions/ranges and a discriminated adapter result.
  - [ ] Register current, v1.0, and v1.1 adapters by exact version; do not use fallthrough/default guessing.
  - [ ] Parse each legacy shape as `unknown`, validate it inside its adapter, and emit only current domain types plus explicit unavailable-capability metadata.
  - [ ] Keep the current adapter under `current/` and legacy adapters under `legacy/v1_0/`, `legacy/v1_1/`, or the exact established convention; Viewer/Review never imports legacy types.
- [ ] Implement compatibility disclosure (AC: 2-4)
  - [ ] Expose source format, normalized target model version, support-until record, and unavailable fields/capabilities in the validated Report projection.
  - [ ] Reuse `OperationalState` for unsupported versions and shared read-only state treatment for legacy/unavailable capabilities.
  - [ ] Ensure unavailable fields do not become empty false data and do not alter timeline geometry.
- [ ] Create the signed fixture/support contract (AC: 5)
  - [ ] Add deterministic synthetic golden Archives for v1.0, v1.1, current, and each supported major with detached fixture metadata/signature/checksum/provenance.
  - [ ] Cover representative media, every Evidence Stream, gaps, protections, markers, missing legacy fields, edge values, and rejected unknown versions.
  - [ ] Add a versioned 24-month support ledger tied to Archive release/supersession dates; expiration changes require an explicit release decision, not a silent code deletion.
- [ ] Verify isolation and fidelity (AC: 1-5)
  - [ ] Contract tests assert exact normalized snapshots, source immutability, explicit unavailable values, and zero legacy type imports outside adapters.
  - [ ] Mutation and checksum tests prove altered/unsigned fixtures do not count as golden evidence.
  - [ ] Playwright opens every golden fixture in Chromium, Firefox, and WebKit/Safari-class targets and verifies the legacy disclosure, accessible names, read-only capabilities, and no network/Chrome API.
  - [ ] Register all owned identifiers/evidence in `tools/verification/manifest.ts` and keep absent matrix cells Unverified.

## Dev Notes

### Developer Context and Scope

- Depends on Story 3.1's fully successful hostile validation and quarantine. Adapter dispatch occurs only after the outer ZIP/entry/integrity/limit checks needed to select a schema safely; no adapter can bypass quarantine.
- Depends on Story 2.3's canonical writer and fixtures. Reuse the current serializer/model as the normalization target; do not create a Viewer-specific parallel Report model.
- v1.0 and v1.1 are explicit product commitments even if their shapes are seeded as synthetic contracts. Thereafter support is current plus two prior Archive majors for at least 24 months after each is superseded.
- The repository is greenfield at context-creation time. Before implementation, read the actual Story 3.1/2.3 files and follow their names and result conventions.
- Out of scope: new filtering/playback tools (3.3), responsive/offline packaging (3.4), database migration (4.1), and changing the Archive format.

### Architecture and Anti-Reinvention Guardrails

- Only `src/infrastructure/archive/contract/` owns the Archive API. Only isolated `current/` and `legacy/` adapters know version-specific wire shapes. The rest of the product sees the current browser-neutral domain model.
- Extension, IndexedDB, protocol, and Archive versions are independent. Never compare an Archive schema to `package.json` version or storage schema.
- Never “repair” or write back a legacy Archive. Preserve its bytes and report missing fields as unavailable. Do not convert into IndexedDB or persist imported evidence.
- Adapter selection is an exhaustive discriminated lookup. Unknown/unsupported values are stable typed failures before UI/domain effects; no default adapter and no structural duck-typing across versions.
- Shared Review/Viewer components receive the capability contract and normalized projection. Viewer remains immutable: no redact, mutation, re-export, Settings, or Chrome actions.

### Planned File Ownership

- UPDATE after inspection: Story 3.1's Archive registry/reader and Viewer projection, `src/ui/capabilities/contract.ts`, `tools/verification/manifest.ts`.
- NEW if the established tree does not already supply them: version adapter modules under `src/infrastructure/archive/legacy/`, a compatibility registry/ledger under `src/infrastructure/archive/contract/`, and signed fixtures plus provenance under `tests/fixtures/archives/golden/`.
- Keep fixture verification tooling under `tools/verification/`; do not place signatures/keys in runtime source or accept network-fetched verification material.

### Testing Requirements

- Each adapter needs validation, normalization, fidelity, absent-field, immutability, unsupported-version, and malformed-input tests. Golden snapshot alone is insufficient.
- Fixture signatures prove test provenance/identity; Story 4.3 owns release artifact signing. Do not confuse the two or ship test fixture secrets/material.
- Cross-browser evidence is Viewer-only. Chrome extension E2E is not a Firefox/WebKit requirement. Current and two previous stable version entries are release records; missing cells stay Unverified.
- Run the shared Definition of Done, full malicious corpus regression from 3.1, 100% production-path coverage, archive contracts, Viewer browser/accessibility/offline/isolation gates, traceability, build, and `yarn verify:release`.

### Latest Technical Information

- Preserve the exact architecture pins and lockfile. Compatibility is about Tracet Archive schemas, not opportunistic dependency upgrades.
- Continue to obey Chrome MV3 self-contained-code rules for the extension build and the product-wide stronger no-remote-resource invariant for Viewer; golden adapters and schemas must be bundled.

### Project Structure Notes

- Intended dependency flow: `archive bytes -> Story 3.1 quarantine -> exact version adapter -> current domain Report -> capability-bound shared UI`.
- The archived recreation architecture's filename-extension spelling and old stack versions are superseded. Use `.traceit` and the final architecture spine.
- Git intelligence at context creation contains only the initial repository commit and no implementation conventions beyond the approved architecture; inspect completed prerequisite stories for the live pattern.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 3.2 and Epic 3 dependencies]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-26, AC-26.1..AC-26.5, NFR-18, §13 OQ-5]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-10, AD-11, AD-13, AD-15, AD-16]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — Legacy supersession, capability matrix, Viewer rejection registry]
- [Source: `_bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-ARCHITECTURE.md` — ARCH-68..ARCH-72, test/golden layer; subordinate where not contradicted]
- [Chrome MV3 requirements](https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements)

## Dev Agent Record

### Agent Model Used

GPT-5.6 Codex

### Debug Log References

- Context creation only; implementation has not started.

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.
- Story file validated against the create-story quality checklist; status is `ready-for-dev`.

### File List

- `_bmad-output/implementation-artifacts/3-2-current-and-legacy-archive-compatibility.md`
