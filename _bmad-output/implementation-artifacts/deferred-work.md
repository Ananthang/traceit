# Deferred Work

## Deferred from: code review of story-1.4 (2026-08-14)

- **Active/recoverable-session detection is unimplemented** — `recording_elsewhere`/`recovery_available` `ReadinessState` variants and their UI branches were removed from story 1.4's scope rather than built, since no probe exists for them. Deferred: the session-store contract from Stories 1.1–1.3 needs confirming before a probe can be written against it without guessing at an unstable API.

- **Evidence Streams checkboxes are a hardcoded interim default, not derived from real selection** — `src/app/popup/components/readiness_view.tsx:76-91` shows all three streams as permanently checked/disabled. Deferred: Story 1.5 owns evidence-stream configuration and hasn't landed, so there is no real preference data to bind to yet; the checkboxes are marked in-code as an explicit interim default until then.

## Deferred from: code review of story-1.1 (2026-08-01)

- **`release/compatibility_manifest.schema.json` not created** — The Architecture Spine Structural Seed lists this alongside `verification_verdict.schema.json`, and Dev Notes requires `release/*.schema.json` (plural). Only the verdict schema exists. Deferred: Story 1.2 owns the initial canonical contents of the contract skeletons.

- **`minimum_chrome_version: "116"` hard-asserted in the manifest** — `public/manifest.json:6` carries no provisional signal, and `tests/bootstrap/build_graph.test.mjs:51` pins the literal `'116'`. The cross-checked `release/phase_0_capability_result.json` does correctly mark the value provisional with `release_claim_authorized: false`, so the "do not invent a release claim" constraint is honoured. Deferred: Story 1.8 produces the real `tabCapture`/offscreen capability evidence that sets this number.

- **Forbidden-code and filename-style scanning covers `src` only** — `tools/verification/run_lint.mjs:5` passes `--root src`, while AD-14 binds all TypeScript and TSX. `tests/` uses `as unknown as HTMLElement` freely, and `tests/fixtures/boundaries/**` is additionally excluded from ESLint at `eslint.config.mjs:17`. Deferred: pre-existing scope decision; widening the root would first require the false-positive fixes in the patch list to land.

- **`requireRoot` throws at module scope with no catch** — `src/ui/components/bootstrap_surface.tsx:21-27`, called from all four surface entry points. A missing `#root` propagates `TRACET_ROOT_MISSING` out of module evaluation, rendering a blank surface with only a console error and no fallback UI. Deferred: the UI shell, error boundaries, and surface fallback behaviour are owned by Story 1.3 and later.

- **Extension package exposes the source tree layout** — `public/manifest.json:19` hardcodes `default_popup: "src/app/popup/index.html"`, and the build emits that path into `dist/extension/`. Deferred: cosmetic packaging concern with no security or acceptance impact.

## Deferred from: code review of story-1.2 (2026-08-01)

- **`RAW_MESSAGING` boundary rule cannot coexist with a real transport adapter.** `tools/verification/boundaries.mjs` matches only `chrome.runtime.onMessage`, `chrome.runtime.sendMessage`, `window.postMessage`, and `addEventListener('message', ...)`, applies them to every file in the scanned tree with no owner allowlist, and misses `chrome.runtime.connect`, `chrome.runtime.onConnect`, `chrome.tabs.sendMessage`, and `port.postMessage`. The story that introduces the actual cross-context transport must add a permitted-owner escape (e.g. `infrastructure/chrome`) and widen the pattern set, or the gate will block the only module allowed to own raw messaging. Deferred because story 1.2 ships no transport.

## Deferred from: code review of story 1.2 (2026-08-07)

- **`release/phase_0_capability_result.json` read with bare `JSON.parse(await readFile(...))`, no named error codes** — `tools/verification/run_release.mjs:133-135` reads the capability result without the `EXEMPTION_FILE_MISSING`/`EXEMPTION_FILE_NOT_JSON` wrapping its sibling `enforceBootstrapExemption` applies to `bootstrap_exemption.json`; a missing or malformed capability file throws an opaque `ENOENT`/`SyntaxError` rather than a named contract code. Pre-existing from Story 1.1, surfaced during the round-4 review of story 1.2.

## Deferred from: code review of story 1.3 (2026-08-13)

- **`AlertDialogAction`/`AlertDialogCancel` lose `twMerge` conflict resolution through Radix `Slot`** — `src/ui/primitives/alert_dialog.tsx:139-152`. `Button` computes `cn(buttonVariants({variant, size, className}))`, then Radix `Slot` concatenates `slotProps.className` and `childProps.className` with a plain join rather than `twMerge`. A caller's `className="bg-red-500"` lands as `"bg-primary … bg-red-500"` and wins by source order, not by the `cn` contract every other primitive documents; the `cn(className)` wrapper on lines 143/151 is a no-op that makes it look otherwise. Deferred: this is upstream shadcn `asChild` behavior shared by every Slot-based composite, not something story 1.3 introduced.

- **`data-slot` on Radix `Portal` is silently discarded, and `dialog-close` is ambiguous** — `src/ui/primitives/dialog.tsx:20,55`, `alert_dialog.tsx:15`, `sheet.tsx:17` set `data-slot="…-portal"` on components that render `createPortal` and emit no DOM node. Separately, `DialogContent` renders a raw `DialogPrimitive.Close` with `data-slot="dialog-close"` while the exported `DialogClose` uses the same value, so `querySelector('[data-slot="dialog-close"]')` is ambiguous once both are used. Deferred: cosmetic, inherited from the shadcn generator; worth cleaning when the dialog composites land.
