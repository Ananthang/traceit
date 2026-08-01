# Story 3.4: Viewer Packaging and Responsive Investigation

Status: ready-for-dev

## Story

As a Developer,
I want the Viewer to work as a standalone, offline, browser-neutral bundle at any reasonable window size,
so that I can investigate a Report without installing the recorder extension or resizing my browser just right.

## Acceptance Criteria

1. **Given** the Viewer build is opened locally with networking denied and Chrome extension APIs absent, **when** a Developer imports and investigates a Report, **then** the standalone bundle works fully offline using only the read-only Viewer capability set and contains no recorder-only control, Chrome API, runtime endpoint, remote asset, analytics, configuration, crash upload, or third-party SDK egress. (FR-27, NFR-22, NFR-31, AD-13, AD-16)
2. **Given** the top-level layout viewport is 768 CSS px or wider, **when** the Viewer renders at 768, 1100, 1280, or 1440 widths and 100%/200% zoom, **then** the full investigation layout, contained scrolling, media/timeline/Evidence/Inspector, keyboard flow, and read-only capabilities remain usable without two-dimensional page scrolling. (NFR-32, UX-DR11, UX-286, UX-318..UX-319)
3. **Given** the viewport is below 768 CSS px, **when** Viewer renders, **then** it does not compress the wide workspace; it shows region `Viewer requires a wider window` with the minimum-width cause and `Open accessible investigation view`, whose single-column layout preserves the complete read-only capability set at 767 and 375 px, 100% and 200% zoom. (UX-259, UX-263, UX-286..UX-288, UX-358)
4. **Given** a valid unchanged original exists below 768 px, **when** the explanation renders, **then** keyboard-operable `Download original Report` downloads the unchanged original; if import failed/invalid, the action is omitted and static text `Original Report is unavailable: {cause}` remains visible. (NFR-32, UX-260..UX-262)
5. **Given** resize or zoom changes layout mode, **when** the current control remains available, **then** focus remains on it; otherwise focus moves to the Viewer workspace heading. Timeline geometry and Viewer capability omissions remain stable across modes. (UX-258, UX-288)
6. **Given** release verification, **when** the Viewer matrix runs, **then** current and two previous stable Chromium, Firefox, and WebKit/Safari-class records cover import, investigation, hostile/legacy states, responsive modes, universal accessibility axes, offline operation, and package isolation; every absent version/cell is Unverified rather than assumed passing. (AD-15, AD-16, UX-DR16)

## Tasks / Subtasks

- [ ] Produce the standalone browser-neutral entry and package (AC: 1, 6)
  - [ ] Complete the independent Vite Viewer entry with no dependency on extension manifests, Chrome APIs, sibling app surfaces, or recorder-only adapters.
  - [ ] Bundle every font/icon/style/schema/worker/WASM asset locally; block remote URLs/endpoints, dynamic remote imports, eval/string compilation, analytics/config/crash/SDK egress.
  - [ ] Generate an approved file inventory and readable source-map/reviewer package behavior; keep tests, fixtures, source, mocks, and dev-only files out of distributable output.
  - [ ] Add static and runtime `verify:viewer-isolation`, `verify:egress`, package inventory, license, vulnerability, and offline checks.
- [ ] Implement deterministic responsive mode projection (AC: 2-5)
  - [ ] Select mode solely from current layout viewport CSS pixels; never infer zoom via DPR, screen size, or history.
  - [ ] At ≥1440 use persistent Inspector; 1100–1439 use the final UX responsive Inspector treatment; 768–1099 use its narrow supported treatment and named contained scrolling.
  - [ ] Below 768 render the exact explanation, valid-original conditional download, unavailable reason, and accessible single-column investigation action/state.
  - [ ] Preserve focus across resize/zoom and keep timeline geometry/capability contract unchanged.
- [ ] Complete accessible single-column investigation (AC: 3-5)
  - [ ] Provide playback, filtering, selection, Inspector, and protected copy in reading order; omit every prohibited Viewer action with no empty layout slots.
  - [ ] Keep the original Report byte-identical on download; revoke any object URL after use and never reserialize it.
  - [ ] Ensure named contained scrolling, keyboard operation, visible focus, WCAG 2.2 AA, forced colors, reduced motion, and screen-reader semantics.
- [ ] Execute and record the Viewer matrix (AC: 1-6)
  - [ ] Run ready/legacy/invalid/empty-filter states at 1440/1280/1100/768 and below-width/accessibility states at 767/375, open already zoomed and zoom after open.
  - [ ] Cover light/dark/forced-colors, reduced motion, keyboard-only, 200% zoom, supported screen-reader protocol, axe, network denied, and Chrome APIs absent.
  - [ ] Run pinned Chromium/Firefox/WebKit Playwright projects and record exact rolling browser versions; supplement Safari-class manual evidence where required.
  - [ ] Register current-run hashes/evidence in the verification manifest; never convert missing Safari/AT/manual evidence into an automated assumption.

## Dev Notes

### Developer Context and Scope

- Depends on Stories 3.1–3.3 for safe validated normalized Reports and complete read-only investigation. This story packages and makes that capability responsive; it must not recreate parser, adapters, timeline, filters, or copy logic.
- This completes Epic 3 functional independence: no future Epic 4 work is required for a local development bundle to work. Epic 4 later owns signed public distribution/provenance/publication.
- The repository is greenfield at context-creation time. Inspect actual earlier-story build entries and components before editing and preserve their names/behavior.
- Do not add recorder controls to make the Viewer “consistent.” Consistency is shared investigation geometry plus deliberate capability omission.

### Architecture and Packaging Guardrails

- `src/app/viewer/` is an independent Vite entry. Its complete transitive dependency graph must be browser-neutral and Chrome-free; it may share domain/use-cases/UI through explicit capability contracts, never import `app/workspace` or extension adapters.
- Runtime is fully local/offline. No hosted origin, account, backend, fetch-to-support-site, external font/icon/style/schema, remote config, telemetry, upload, or update-time request.
- Product source stays readable/reviewable. Build package contains only approved runtime assets and declared local workers; all licenses/third-party notices are included as required.
- At this story stage, a local standalone ZIP/build artifact is sufficient. Story 4.3/4.4 owns reproducible signed provenance and HTTPS publication; do not fabricate public URLs or signing custody.

### Planned File Ownership

- UPDATE after inspection: independent Viewer Vite/build configuration, `src/app/viewer/**`, shared `WorkspaceShell`/`ReviewWorkspace`, `src/ui/capabilities/contract.ts`, local asset manifests, verification manifest/package scripts, Playwright projects.
- NEW only where established structure lacks it: responsive Viewer mode/use-case, unsupported-width and single-column components under Viewer/shared UI as appropriate, Viewer package inventory, and focused e2e/accessibility/offline/isolation tests.
- Never put product state into responsive components; mode is a projection of current viewport plus validated Report/original availability.

### UX Guardrails

- Below 768 is not simply “unsupported”: always expose `Open accessible investigation view`, and if a valid original exists expose `Download original Report`. The single-column path carries the complete Viewer capability set.
- The wide workspace is supported at exactly 768. Test both 767 and 768. At 200% use the current CSS layout viewport; no zoom sniffing.
- Focus preservation is behavioral acceptance, including media controls, Evidence active row, filters, Inspector action, the accessible-view action, and fallback heading.
- Keep design tokens/local typography and exact quiet diagnostic grammar. No duplicate mobile design system, cards, icon family, remote asset, or celebratory state.

### Testing and Completion Guardrails

- Browser-neutral claim requires actual Chromium, Firefox, and WebKit/Safari-class evidence. Playwright WebKit is useful evidence but does not authorize silently claiming every Safari release; use the exact release matrix record.
- Run tests with network denied and assert no request attempts—not merely successful offline loading from cache. Inspect emitted bundles for `chrome.` and undeclared endpoints.
- Test every responsive state at boundary and zoom transitions. Missing matrix/version/manual cells remain Unverified and therefore block release under AD-15/NFR-34.
- Run the shared Definition of Done plus complete Epic 3 malicious/current/legacy/investigation regression suites, package inventory, Viewer isolation, offline, accessibility, performance, trace, reproducibility-ready build, and `yarn verify:release`.

### Latest Technical Information

- Preserve the exact Vite 8.1.5/React 19.2.8/Playwright 1.62.1 pins. Node 24.18.0 satisfies Vite's Node requirement; lockfile changes require deliberate review.
- Chrome MV3's self-contained-code rule reinforces the extension package constraint; Tracet deliberately applies an even stricter no-remote-resource/no-egress contract to the separate Viewer.
- Git intelligence at context creation contains only the initial repository commit; build and responsive conventions must come from completed Stories 1.1/1.3/3.1–3.3 and the final architecture/UX spines.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 3.4, UX-DR10..UX-DR11, UX-DR16]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-27, NFR-22, NFR-31..NFR-35, OQ-1]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-10, AD-13, AD-15, AD-16, AD-18, Structural Seed]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/EXPERIENCE.md` — responsive rules/matrix, UX-255..UX-263, UX-286..UX-288, UX-318..UX-319, UX-358, Flow 2]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md` — layout, shared visual system, ReviewWorkspace]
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

- `_bmad-output/implementation-artifacts/3-4-viewer-packaging-and-responsive-investigation.md`
