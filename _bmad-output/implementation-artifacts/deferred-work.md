# Deferred Work

## Deferred from: code review of story-1.1 (2026-08-01)

- **`release/compatibility_manifest.schema.json` not created** — The Architecture Spine Structural Seed lists this alongside `verification_verdict.schema.json`, and Dev Notes requires `release/*.schema.json` (plural). Only the verdict schema exists. Deferred: Story 1.2 owns the initial canonical contents of the contract skeletons.

- **`minimum_chrome_version: "116"` hard-asserted in the manifest** — `public/manifest.json:6` carries no provisional signal, and `tests/bootstrap/build_graph.test.mjs:51` pins the literal `'116'`. The cross-checked `release/phase_0_capability_result.json` does correctly mark the value provisional with `release_claim_authorized: false`, so the "do not invent a release claim" constraint is honoured. Deferred: Story 1.8 produces the real `tabCapture`/offscreen capability evidence that sets this number.

- **Forbidden-code and filename-style scanning covers `src` only** — `tools/verification/run_lint.mjs:5` passes `--root src`, while AD-14 binds all TypeScript and TSX. `tests/` uses `as unknown as HTMLElement` freely, and `tests/fixtures/boundaries/**` is additionally excluded from ESLint at `eslint.config.mjs:17`. Deferred: pre-existing scope decision; widening the root would first require the false-positive fixes in the patch list to land.

- **`requireRoot` throws at module scope with no catch** — `src/ui/components/bootstrap_surface.tsx:21-27`, called from all four surface entry points. A missing `#root` propagates `TRACET_ROOT_MISSING` out of module evaluation, rendering a blank surface with only a console error and no fallback UI. Deferred: the UI shell, error boundaries, and surface fallback behaviour are owned by Story 1.3 and later.

- **Extension package exposes the source tree layout** — `public/manifest.json:19` hardcodes `default_popup: "src/app/popup/index.html"`, and the build emits that path into `dist/extension/`. Deferred: cosmetic packaging concern with no security or acceptance impact.
