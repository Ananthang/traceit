# Story 3.1: Hostile Archive Validation Before Rendering

Status: ready-for-dev

## Story

As a Developer,
I want the Viewer to fully validate a `.traceit` file before rendering anything,
so that opening an untrusted or corrupted Archive can never compromise my machine or silently show wrong data.

## Acceptance Criteria

1. **Given** a `.traceit` file is opened in the Viewer, **when** validation runs, **then** file type and ZIP structure are checked before extraction; bounded central-directory/manifest metadata is read first; required entries, schema support, declared and observed limits, normalized names, and checksums all pass before any domain object or Report content is rendered. (FR-25, AC-25.1..AC-25.5, AC-25.10..AC-25.11, AC-25.17..AC-25.23)
2. **Given** an Archive contains traversal, an absolute path, a symlink/hard-link/device entry, duplicate or normalization-colliding critical entries, excessive path depth/count/size/ratio, or observed decompression overrun, **when** quarantine validation runs, **then** it aborts before trusted materialization with a stable specific typed error, cleans temporary state, and leaves the original unchanged. (AC-25.2..AC-25.4, AC-25.14..AC-25.32, NFR-11, NFR-37, AD-10)
3. **Given** imported strings or Report fields resemble HTML, script, CSS, executable URLs, navigation targets, or privileged commands, **when** parsed or displayed, **then** they are either rejected where forbidden or rendered strictly as inert text; Archive input is never evaluated, injected as markup, navigated to, or executed. (AC-25.6, AC-25.12..AC-25.16, NFR-11)
4. **Given** validation is large, fails, or succeeds, **when** the Viewer presents state, **then** it shows stage progress and renders no Report before success; rejection uses exactly one registered OperationalState: `Report version is not supported`, `Report is corrupt`, `Report contains an unsafe entry`, `Report checksum failed`, or `Report exceeds the supported size limit`, names the cause and unchanged-original availability, and offers only `Choose another report`. No warning coexists with a success claim. (AC-25.7..AC-25.9, UX-342..UX-347, UX-378..UX-379, NFR-33)

## Tasks / Subtasks

- [ ] Define the quarantine import use case and typed outcomes (AC: 1, 2, 3)
  - [ ] Extend the sole Archive contract owner under `src/infrastructure/archive/contract/`; do not define Viewer-local Archive shapes.
  - [ ] Parse boundary input as `unknown`; validate file signature/ZIP structure and bounded metadata before decompression.
  - [ ] Enforce fixed policy bounds: 2 GiB compressed, 4 GiB expanded, 512 MiB per entry, 20,000 entries, eight path segments, and 20:1 declared or observed expansion ratio.
  - [ ] Reject absolute/traversal paths, links/devices, forbidden types/content, duplicate critical entries, and names colliding after normalization.
  - [ ] Stream or incrementally parse events and check observed byte counts while decompressing; never allocate from an untrusted declaration.
  - [ ] Verify every required entry and checksum before constructing the validated current-domain Report.
- [ ] Isolate untrusted work and cleanup (AC: 1, 2)
  - [ ] Add a Viewer-safe quarantine adapter/worker that commits no IndexedDB product record and exposes no partially parsed model.
  - [ ] Ensure cancellation/failure closes readers and deletes temporary state; preserve the user-selected original file for the registered recovery/download rules.
- [ ] Implement the Viewer import state projection (AC: 4)
  - [ ] Add idle, validating-by-stage, exact rejection, and ready states in `src/app/viewer/` through a use case; components receive projections, not parser objects.
  - [ ] Reuse `OperationalState`, `Progress`, and source-owned primitives; map stable error codes to the exact accessible rejection headings and sole action.
  - [ ] Keep focus on the initiating file control or `Choose another report`; never render hidden Report content during validation.
- [ ] Prove inert rendering and Viewer isolation (AC: 3)
  - [ ] Render imported values through React text nodes/structured fields only; ban `dangerouslySetInnerHTML`, URL construction from Report content, eval/string compilation, and Archive-driven commands.
  - [ ] Assert Viewer and transitive imports contain no `chrome.` API and make no network request.
- [ ] Add exhaustive verification evidence (AC: 1-4)
  - [ ] Contract fixtures: valid current Archive plus corrupt ZIP/JSON, unsupported schema, missing entry, checksum mismatch, executable/active markup, traversal, absolute path, link/device, duplicate/colliding name, and every declared/observed limit boundary.
  - [ ] Unit/property tests assert stable error codes, no domain object before full success, bounded allocations, cleanup, and inert string handling.
  - [ ] Viewer Playwright tests assert stage progress, exact accessible names/action count/focus, no partial render, offline operation, and the required theme/forced-colors/reduced-motion/keyboard/200%-zoom/axe axes.
  - [ ] Prefix test titles with owned `AC-*`, `AC-NFR-*`, `UX-*`, and `ARCH-*` identifiers and register evidence in the verification manifest.

## Dev Notes

### Developer Context and Scope

- This is the first Epic 3 story and depends on Story 2.3's finalized deterministic `.traceit` writer, Archive contract, bounded ZIP choice, checksums, and exported fixtures. Do not implement a second ZIP layout or infer one from the archived recreation document; the current contract generated by Story 2.3 is authoritative.
- Reuse Story 1.2's protocol/verification skeleton, Story 1.3's UI primitives/tokens, and Epic 2's protected export projection. The Viewer consumes an immutable portable artifact and must not write it into recorder storage.
- The repository is greenfield at context-creation time. Every path below is planned from the architecture seed; inspect the actual earlier-story files before editing and extend their names/contracts instead of creating parallels.
- In scope: hostile boundary validation, quarantine, exact import state UI, malicious fixtures, and evidence. Out of scope: legacy normalization (Story 3.2), investigation controls (3.3), distribution packaging/responsive layout (3.4), or release publication (Epic 4).

### Architecture Compliance

- `src/infrastructure/archive/contract/` is the single owner of schemas, manifest/entry layout, normalized serializers/readers, limits, checksums, and error mapping (AD-10). `src/app/viewer/` may orchestrate and render projections only.
- Domain remains browser/React/DOM/ZIP-free; archive infrastructure implements domain ports. Viewer and its transitive bundle contain no Chrome API. Do not add a generic `utils` folder.
- Use `Result<T>`-style typed outcomes with stable uppercase codes. Extend the canonical error catalog when necessary; expected mappings include `ARCHIVE_UNSUPPORTED_VERSION`, `ARCHIVE_INTEGRITY_FAILED`, `ARCHIVE_LIMIT_EXCEEDED`, and `ARCHIVE_STRUCTURE_INVALID`.
- Input is hostile until the entire pipeline succeeds. No side effect, trusted-domain object, runnable directory, markup render, URL navigation, or command is allowed before validation.
- Preserve exact `snake_case.ts[x]` filenames, type-only imports/exports, strict compiler settings, no `any`, unchecked trust-boundary assertions, floating promises, swallowed errors, or suppressions without narrow justification.

### Planned File Ownership

- UPDATE after inspection: `src/infrastructure/archive/contract/**`, `src/app/viewer/**`, `src/ui/components/operational_state.tsx`, `tools/verification/manifest.ts`, and the build/test manifests created by earlier stories.
- NEW only if absent and consistent with existing naming: `src/use-cases/archive/validate_archive.ts`, `src/infrastructure/archive/current/archive_reader.ts`, `src/infrastructure/archive/current/quarantine.ts`, and focused tests under `tests/contracts/`, `tests/unit/`, `tests/e2e/`, `tests/accessibility/`, and `tests/fixtures/archives/malicious/`.
- Never modify immutable evidence, exported golden fixtures, or the original selected file as part of validation. Fixture provenance must prove synthetic/no real user data.

### Testing and Completion Guardrails

- NFR-11 malicious-corpus coverage is required, not a happy-path parser unit test. Test both declared metadata and streaming observed overruns at exact boundary, boundary+1, and malformed/overflow values.
- Verify rejection occurs before extraction/materialization and that allocations remain inside a versioned memory ceiling. A mock ZIP facade alone is insufficient; include the real Phase 0-selected ZIP implementation.
- Every rejection must expose exactly one next action and state cause/original availability; no toast-only failures. Tests use registered roles/names, never CSS selectors or arbitrary sleeps.
- Run the shared Definition of Done: format/lint/type-check, complete 100% unit coverage globally and per production path, contracts, malicious Archives, Viewer browser/UI/accessibility matrices, offline/egress, Viewer isolation, build, trace, and `yarn verify:release`. Missing evidence stays Unverified.

### Latest Technical Information

- Preserve the architecture pins and immutable Yarn lockfile. Node 24.18.0 LTS satisfies Vite 8's documented Node floor; dependency movement requires an ADR plus compatibility, security, license, bundle, and reproducibility evidence.
- Chrome's current MV3 rules require extension logic to be self-contained and reviewable. Although the standalone Viewer is browser-neutral, Tracet applies the stricter no-remote-resource/no-runtime-egress invariant to it too.
- Treat the project policy bounds above as canonical even if a ZIP library has looser defaults; configure and test Tracet's limits explicitly.

### Project Structure Notes

- The planned split is `app/viewer -> use-cases/archive -> domain ports <- infrastructure/archive`. Shared UI is capability-injected; parser/ZIP objects never enter components.
- Archived recreation docs contain a superseded filename-extension spelling. The final epics, PRD, and architecture spine use `.traceit` and win; do not revive the historical spelling.
- Git intelligence at context creation contains only the initial repository commit and no production source, library, or test pattern to inherit; architecture and completed prerequisite stories therefore govern implementation.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Epic 3 and Story 3.1]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-25, NFR-3, NFR-11, NFR-32..NFR-37, §13.2]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-1, AD-10, AD-13..AD-16, Structural Seed]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — UX-342..UX-347, UX-378..UX-379, Viewer registry/matrix, Flow 2]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md` — OperationalState and shared visual system]
- [Source: `_bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-ARCHITECTURE.md` — §13 Import rules, §17 test architecture; subordinate where not contradicted]
- [Chrome MV3 requirements](https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements)
- [WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/)

## Dev Agent Record

### Agent Model Used

GPT-5.6 Codex

### Debug Log References

- Context creation only; implementation has not started.

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.
- Story file validated against the create-story quality checklist; status is `ready-for-dev`.

### File List

- `_bmad-output/implementation-artifacts/3-1-hostile-archive-validation-before-rendering.md`
