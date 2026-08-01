# ADR-0001: Dependencies beyond the Architecture Spine Stack table

- **Status:** Accepted
- **Date:** 2026-08-01
- **Story:** 1.1 — Repository, Toolchain, and MV3 Bootstrap
- **Decided by:** Ananthan (code review of Story 1.1)

## Context

The Architecture Spine Stack table pins the authoritative toolchain, and Story
1.1's task text requires "every remaining Architecture Spine pin exactly". A
newer package release is not authorization to upgrade, and substitution
requires an ADR plus compatibility, security, license, bundle, and
reproducibility evidence.

The Story 1.1 bootstrap installs several packages that the Stack table does not
name. A code review of the story flagged them as unrecorded deviations. They
are legitimate, but they were undocumented, which is the actual defect.

## Decision

The following dependencies are adopted in addition to the Stack table. All are
pinned exactly, with no range specifiers, and are recorded in the immutable
lockfile.

### Runtime dependencies (shipped)

| Package                               | Version | Rationale                                                                                                                                                                          |
| ------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@fontsource-variable/inter`          | 5.3.0   | AD-12 forbids any remotely loaded font. The Spine names Inter as the UI typeface but does not pin a delivery mechanism; `@fontsource` provides the woff2 files for local bundling. |
| `@fontsource-variable/jetbrains-mono` | 5.3.0   | Same rationale for the monospace typeface used in evidence and code surfaces.                                                                                                      |

License obligations for both are OFL-1.1, with the full texts bundled into
each distributable under `licenses/` and recorded in `THIRD_PARTY_NOTICES`.

### Development dependencies (not shipped)

| Package                | Version | Rationale                                                                                                                                                                                                                      |
| ---------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@testing-library/dom` | 10.4.1  | Peer dependency of `@testing-library/react`, which the Spine does pin. Pinned explicitly rather than left to resolution so the lockfile is reproducible.                                                                       |
| `playwright-core`      | 1.62.1  | Peer of `@playwright/test`. Pinned to the same version to prevent a split browser-protocol version across the Playwright layers.                                                                                               |
| `jsdom`                | 27.1.0  | The Spine pins the Testing Library stack but named no DOM environment, leaving those packages installed but unusable. The unit layer needs a DOM to render components; the other Vitest layers stay on the `node` environment. |
| `@types/jsdom`         | 27.0.0  | Types for the above, pinned exactly (Yarn's default caret range was replaced).                                                                                                                                                 |

## Consequences

- These packages are subject to the same substitution rule as the Stack table:
  a newer release is not authorization to upgrade.
- `jsdom` is confined to the `unit` Vitest project via
  `environmentByProject` in `vitest.config.ts`. Introducing it to another
  layer is a new decision, not an implementation detail.
- The two `@fontsource-variable` packages are the only additions that reach the
  shipped artifact, so they are the only two that affect
  `THIRD_PARTY_NOTICES`, which is generated at production scope.

## Alternatives considered

- **`happy-dom` instead of `jsdom`.** Faster, but with a less complete DOM and
  weaker accessibility-tree fidelity, which the AC-2 accessibility layer
  depends on.
- **Keeping the `renderToStaticMarkup` + `vi.stubGlobal('document', …)`
  workaround.** Rejected: it made the pinned Testing Library stack dead weight
  and produced coverage without exercising a real render path.
- **Self-hosting the font files directly in `assets/`.** Rejected: it loses the
  upstream license text and version provenance that `@fontsource` carries.
