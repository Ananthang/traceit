# Story 2.3: Deterministic `.traceit` Archive Export

Status: ready-for-dev

<!-- Ultimate context engine analysis completed - comprehensive developer guide created. -->

## Story

As a Tester,
I want to export one self-describing `.traceit` file,
so that I have a single portable artifact that fully represents my reviewed, protected session.

## Acceptance Criteria

1. Given the Tester confirms the current Export Review from Story 2.2, when export runs, then exactly one canonical `.traceit` ZIP-format Archive is generated from that immutable reviewed/protected snapshot; raw evidence and an unreviewed `sessionId` are never accepted by the writer. This owns FR-23 and AC-21.5.
2. Given a reviewed snapshot, when the Archive is assembled, then its required layout contains `manifest.json`, `session.json`, normalized `events.ndjson`, `health.json`, referenced media entries under `media/`, and `checksums.json` (plus only contract-allowed attachments), and the manifest declares all fields required by AC-23.1–AC-23.5 and AC-23.7.
3. Given the same canonical reviewed snapshot and writer/toolchain versions, when exported twice, then normalized JSON, entry order, path names, metadata, checksums, compression settings, timestamps, and final Archive bytes are deterministic. Runtime wall-clock values, locale, filesystem order, random IDs, and platform ZIP metadata cannot enter canonical output.
4. Given the writer assembles an Archive, when it processes events and media, then it streams entries or uses a Phase 0 measured bounded fallback; peak temporary memory is bounded independently of session duration and it never builds one whole-Archive buffer.
5. Given Archive output is finalized, when integrity is evaluated, then every entry checksum, integrity algorithm, declared size/compression, stream inventory, Capture Health/gaps, privacy-policy snapshot, warning/redaction counts, and referenced media entry agree with the protected snapshot and generated JSON Schemas.
6. Given application, storage, protocol, and Archive versions, when the manifest is produced, then they are independent explicit values; unsupported/unknown values fail with a typed error rather than being inferred from the extension version.
7. Given the Phase 0 bounded-memory/security ZIP ADR, exact dependency pin, license/vulnerability evidence, and golden fixture are absent, when implementation begins, then this story is blocked and records the missing prerequisite; the developer must not select or add a ZIP library ad hoc.

## Tasks / Subtasks

- [ ] Verify Archive implementation prerequisites before feature code (AC: 4, 7)
  - [ ] Locate the Phase 0 ZIP ADR/spike, exact immutable-lockfile pin, security/license review, streaming/bounded fallback measurements, and deterministic golden fixture.
  - [ ] Confirm the selected implementation is packaged locally, adds no runtime egress/code fetch, supports cancellation/cleanup needed by Story 2.4, and is compatible with the pinned Node/Vite/browser floor.
  - [ ] Stop as blocked if any prerequisite is missing; do not substitute a familiar ZIP package or whole-buffer fallback.
- [ ] Finalize the sole Archive contract owner (AC: 2, 5, 6)
  - [ ] Extend `src/infrastructure/archive/contract/` with generated JSON Schemas, required paths, manifest/session/health/checksum types, validators, canonical serialization rules, and independent version constants.
  - [ ] Define the exact current Archive schema and minimum Viewer version; do not implement future Viewer parsing or legacy adapters here.
  - [ ] Validate the reviewed snapshot and every emitted entry before output; reject forbidden names, duplicates, unsupported values, and reference/checksum mismatch.
- [ ] Implement deterministic bounded export (AC: 1–6)
  - [ ] Add a worker-backed Archive writer adapter behind a domain/use-case port; maintain fixed entry ordering and normalized UTF-8/newline/number/key serialization.
  - [ ] Normalize ZIP metadata (timestamps, permissions, platform fields, comments, compression options) and derive `exportedAt` from the durable reviewed export snapshot—not the runtime clock—so identical input remains identical.
  - [ ] Stream `events.ndjson` and media from repository/protected-snapshot readers with bounded in-flight data; never pass complete media/Base64/numeric arrays across messages.
  - [ ] Produce checksums while streaming and verify the completed temporary Archive against its own contract before marking it deliverable.
- [ ] Create fixtures and complete verification (AC: 1–7)
  - [ ] Add synthetic current-version golden Archives with no real user data or seeded secrets and record fixture provenance.
  - [ ] Test two exports across clean processes/orderings/locales produce identical bytes and per-entry hashes.
  - [ ] Test empty optional streams, partial sessions/gaps, large event/media fixtures, Unicode, invalid versions, schema mismatch, checksum/reference mismatch, ZIP writer failure, and bounded-memory ceiling.
  - [ ] Update canonical verification/traceability manifests and retain 100% unit/contract/adapter code coverage per path.

## Dev Notes

### Developer Context and Guardrails

- `.traceit` is the canonical extension and the file itself is a ZIP container—not a ZIP wrapping a second custom file. Archived documents use an older `.tracet` spelling; the final PRD/epics `.traceit` name wins.
- `src/infrastructure/archive/contract/` is the sole contract owner. Do not place schema constants in UI, use-case, Viewer, or ZIP-adapter modules.
- Input is Story 2.2's immutable reviewed snapshot/fingerprint. Exporting by re-querying mutable/raw session state would create a time-of-check/time-of-use privacy defect.
- Canonical determinism includes the ZIP container, not merely object key sorting. Avoid wall-clock timestamps, nondeterministic compression settings, filesystem enumeration, and platform-dependent permissions.
- `exportedAt` is required by the supporting Archive contract. Bind it durably to the confirmed reviewed snapshot; a retry of that snapshot reuses it. If product semantics require a new export-attempt audit time, retain that outside canonical Archive bytes.
- Story 2.4 owns user progress/cancellation/download delivery. This story must expose writer progress/cancellation hooks and cleanup primitives but should not duplicate the UI state machine.

### Archive Contract Minimum

- Manifest: `archiveFormat`, Archive schema version, minimum Viewer version, creation/export snapshot timestamps, extension/product version, storage schema version, protocol version, stream inventory, Capture Health and durable gaps, privacy-policy snapshot/version, redaction count, unresolved-warning count and acknowledgements, entry paths/sizes/compression, integrity algorithm, and checksum reference.
- Content: protected session metadata, normalized protected events, health/gap summary, and only referenced included media. Excluded events/streams/fields and original redacted values must be absent from every entry and checksum input.
- Integrity: use the algorithm fixed by the Archive contract/Phase 0 decision; do not invent or silently change it in this story.
- Self-validation before delivery is required even though hostile import belongs to Epic 3.

### Architecture Compliance

- Domain/use-case code defines the writer port and canonical inputs; the selected ZIP implementation is an infrastructure adapter.
- Cross-context worker messages use `src/protocol/contract.ts`, validated before effects, and carry metadata/chunks under bounded transfer—not whole media or whole Archive buffers.
- Preserve AD-1, AD-10, AD-11, AD-14, AD-15, AD-19, and the dependency review rules. No remote code/assets, dynamic import from a URL, backend, upload, telemetry, or new format.
- Use exact stack pins. The architecture's selected ZIP dependency is the only permitted exception once its Phase 0 ADR and immutable-lockfile evidence exist.

### Expected File Work

No implementation source existed at story-authoring time. Inspect completed prerequisites before editing. Expected scope:

- UPDATE `src/infrastructure/archive/contract/`, `src/protocol/contract.ts`, `src/infrastructure/persistence/indexeddb/schema.ts` only if a required durable export-snapshot field is not already modeled, and `tools/verification/manifest.ts`.
- NEW/EXTEND `src/domain/ports/` Archive writer interfaces, `src/use-cases/archive/`, and `src/infrastructure/archive/current/` writer/serializer/checksum adapter files using snake_case.
- NEW synthetic fixtures and builders in `tests/fixtures/`, plus unit/contract/repository/performance tests.
- Do not add Viewer/import/legacy code (Epic 3) or delivery UI (Story 2.4).

### Testing Requirements

- Golden round-trip at this stage means contract self-validation, not trusting an Epic 3 reader. Validate schemas/checksum graph independently.
- Compare complete Archive bytes across shuffled repository read order, two clean processes, locale/timezone differences, and retry of the same reviewed snapshot.
- Instrument maximum in-flight bytes on the Phase 0 maximum-profile fixture; a successful result without the declared memory evidence is unverified.
- Scan generated fixtures/Archives for forbidden secret patterns and excluded protected values.
- Assert writer cancellation/failure produces no deliverable artifact and never mutates the source; Story 2.4 adds end-user behavior around these hooks.

### Previous Story Intelligence

- Story 2.2 supplies the sole valid export input, including projection fingerprint, privacy review, warning acknowledgements, gaps, and versions. Reject stale or fabricated inputs.
- No implementation history existed when authored; inspect completed Stories 1.2, 1.7, 1.12, 1.13, 1.19, 2.1, and 2.2 plus their review feedback before work.

### Latest Technical Information

- Preserve Node 24.18.0 LTS and Vite 8.1.5. Official Vite 8 documentation requires Node 20.19+ or 22.12+, so the architecture pin remains compatible.
- Chrome Manifest V3 requires executable code to ship in the reviewed package. The ZIP implementation, schemas, workers, and checksum logic must all be locally bundled.
- Do not assume a browser ZIP API or choose a dependency based on current popularity; the final architecture explicitly delegates this decision to measured Phase 0 evidence.

### Project Structure Notes

- The archived Archive layout and ARCH-63–ARCH-67 remain supporting detail because AD-10 points to that contract; final spines/PRD override spelling or scope conflicts.
- A generated schema may be emitted as an artifact, but its source-controlled owner remains `src/infrastructure/archive/contract/`.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-2.3-Deterministic-traceit-Archive-Export]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-23-Versioned-export]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-10--The-Archive-is-a-hostile-versioned-external-API]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#Deferred-and-Open-Questions]
- [Supporting source: _bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-ARCHITECTURE.md#Archive-Contract]
- [Supporting source: _bmad-output/planning-artifacts/RECREATION-PLAN.md#Story-5.1-Deterministic-Protected-Archive-Export-S-501]
- [Vite 8 official guide](https://v8.vite.dev/guide/)
- [Chrome Manifest V3 packaged-code requirement](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)

## Dev Agent Record

### Agent Model Used

OpenAI Codex (GPT-5)

### Debug Log References

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.

### File List

- _bmad-output/implementation-artifacts/2-3-deterministic-traceit-archive-export.md
