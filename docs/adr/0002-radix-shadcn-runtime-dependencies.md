# ADR 0002: Radix/cva/clsx/tailwind-merge/cmdk runtime dependencies

Date: 2026-08-11

## Status

Accepted — Story 1.3 (Design Tokens and Primitive Scaffold).

## Context

Story 1.3 requires the shadcn CLI `4.8.2` to generate the approved 27-component
primitive inventory into `src/ui/primitives/` (AC-3). The shadcn CLI generates
source-owned components that depend at runtime on:

- `radix-ui` (umbrella package re-exporting all `@radix-ui/react-*` primitives)
- `class-variance-authority` (`cva` — variant composition)
- `clsx` (conditional class-name concatenation)
- `tailwind-merge` (Tailwind utility de-duplication)
- `cmdk` (Command primitive's `cmdk` runtime)

Additionally, the hand-authored `toast.tsx` (the shadcn CLI deprecated `toast`
in `new-york-v4`, but AC-3 lists it) consumes the `Toast` primitive, which the
umbrella package re-exports.

The primitives also declare Radix's enter/exit animation utilities
(`animate-in`, `fade-in-0`, `zoom-in-95`, `slide-in-from-*`). These are not core
Tailwind v4 utilities and require a stylesheet plugin to emit any CSS.

None of these packages are listed in the Architecture Spine Stack table. The
existing dependencies-beyond-the-spine process (ADR 0001) requires an ADR plus
compatibility, security, license, bundle, and reproducibility evidence before
the immutable lockfile is mutated.

## Decision

Add exact-pinned production dependencies:
`radix-ui@1.6.7`, `cmdk@1.1.1`, `class-variance-authority@0.7.1`,
`clsx@2.1.1`, `tailwind-merge@3.6.0`; plus the exact-pinned development
dependency `tw-animate-css@1.4.0` for the enter/exit utilities. The exact pins
are recorded in `package.json` and the immutable lockfile.

The individual `@radix-ui/react-*` packages are deliberately NOT declared as
direct dependencies. Every primitive imports from the `radix-ui` umbrella,
which pins and bundles those packages itself; declaring them again alongside it
risks resolving two copies of the same primitive — and therefore two React
contexts for it — while adding 18 entries to the distributed inventory that
never reach a bundle.

The CLI is bootstrap-only (AC-4): the generated components become reviewed
source-owned code in `src/ui/primitives/` with `radix-ui` umbrella imports.
The shadcn CLI is not retained as a runtime or build-time dependency;
`components.json` is a developer convenience for future regeneration only.

### Boundary enforcement

Two new boundary lint rules in `tools/verification/boundaries.mjs` confine the
primitive infrastructure:

- `PRIMITIVE_INFRA_BOUNDARY` — `radix-ui`, `@radix-ui/*`,
  `class-variance-authority`, `clsx`, `tailwind-merge`, `cmdk` are importable
  only from `src/ui/primitives/`. Composites and product surfaces consume this
  behavior through the owned primitives, never by importing Radix directly.
- `ICON_CATALOG_BOUNDARY` — `lucide-react` is importable only from
  `src/ui/icons/`. Primitives import structural icons (X, Check, ChevronDown,
  …) through re-exports in `src/ui/icons/index.ts`, and product surfaces
  consume icons through the shared catalog so decorative hiding and inherited
  accessible names are enforced at one owned seam.

### cn() ownership

The generated `cn()` helper lives at `src/ui/primitives/cn.ts` (not
`src/lib/utils`) so `clsx`/`tailwind-merge` are confined to the primitives
directory. The `@/lib/utils` path alias resolves here so unmodified shadcn
source imports work; no `src/lib` directory exists.

## Compatibility, security, license, and bundle evidence

- All six packages are MIT licensed; the existing
  `tools/verification/license_allowlist.json` and `THIRD_PARTY_NOTICES`
  regenerate on every `yarn generate:notices` run and the package scan gate
  rejects unlicensed/incompatible licenses.
- `radix-ui` is the official Radix primitives umbrella (MIT); it re-exports and
  pins the `@radix-ui/react-*` packages transitively, so the resolved versions
  stay exact through the lockfile without duplicate direct declarations.
- `tw-animate-css` `1.4.0` (MIT) is a stylesheet-only package consumed through
  `@import` in `tokens.css`; it contributes no JavaScript to any bundle.
- `cmdk` `1.1.1` is the runtime for the Command primitive (MIT; the shadcn
  `command.tsx` primitive consumes it).
- `class-variance-authority`, `clsx`, and `tailwind-merge` are the standard
  shadcn utility trio; MIT; used only by the owned cn seam and the variant
  system inside `src/ui/primitives/`.
- Bundle cost is acceptable: all are framework-free utility/primitive
  libraries that tree-shake to only the components a surface imports; none
  carries runtime network or remote-asset behavior.
- No new Chrome permission, remote URL, or heuristic is added; the existing
  remote-import / runtime-egress / source-map / secret gates continue to fail
  closed on any drift.

## Consequences

- The locked version matrix in the Architecture Spine Stack table (Node
  24.18.0 LTS, TypeScript 5.9.3, React/React DOM 19.2.8, Vite 8.1.5, Tailwind
  4.3.3, Vitest/Playwright, Zod, Dexie, Zustand) is unchanged; the
  Radix/cva/clsx/tailwind-merge/cmdk additions are recorded here as the
  authoritative reference for the spine.
- A subsequent spine revision may fold these pins into the Stack table
  directly; this ADR remains the migration record.
- The boundary linter fails closed on any layer outside `src/ui/primitives/`
  that imports Radix/cva/clsx/tailwind-merge/cmdk directly, including from a
  directory absent from the layer allowlist and including CommonJS `require`.
  The rules are covered by dedicated regression tests in
  `tests/bootstrap/quality_boundaries.test.mjs`, each verified to fail when the
  corresponding check is removed.
