# Epic 1 — Verification & Idiot-Proof Fix Plan

**Date:** 2026-08-25
**Purpose:** This document answers two questions about `epic-1-code-review-2026-08-24.md`:
1. Which of its 141 findings are *actually* fixed in the current working tree?
2. What issues and gaps remain in Epic 1?

It is written as an **execution spec for an AI coding agent (Gemini)**. Every unresolved item below contains the exact file, the exact current code, the exact replacement code, why it matters, and the exact command to verify it. No item requires reading any other document.

**Method:** 6 parallel fresh-context subagents re-verified every finding by reading the *current* code (never trusting the 2026-08-24 doc's stale claims), plus one dedicated end-to-end wiring audit. All build gates were run for ground truth.

---

## 1. Ground truth — build gate status (measured 2026-08-25)

Every gate was executed, not inferred.

| Gate | Command | Result |
|---|---|---|
| Build | `yarn build` | ✅ **passes** (exit 0) |
| Typecheck | `yarn typecheck` | ❌ **2 errors** (both TS6133 unused-variable) |
| Unit tests | `yarn test` | ⚠️ **542 passed, 0 failed, 1 skipped** — assertions green, but see §1.2 |
| Coverage gate | (part of `yarn test`) | ❌ **189 threshold failures across 55 source files** — this is why `yarn test` exits 1 |
| Lint | `yarn lint` | ❌ **893 errors across 53 files** |
| Playwright e2e | `yarn test:e2e` | ✅ **16/16 passed** (4.7s, 7 spec files) — but see §1.3 |

### 1.1 Verbatim typecheck errors

```
src/infrastructure/persistence/indexeddb/event_repository.ts(56,10): error TS6133: 'errorName' is declared but its value is never read.
tests/unit/use-cases/session/pause_resume.test.ts(3,1): error TS6133: 'SessionClockUseCase' is declared but its value is never read.
```

Both are trivial deletions. Fix these first — see Phase 0.

### 1.2 Unit tests: 542/543 pass, but "100% pass" is not yet true

**No unit test fails.** Two things still block a clean claim:

**(a) One test is skipped, and it is a hollow stub.** `tests/unit/use-cases/evidence/clock_performance.test.ts`:

```ts
import { describe, test, expect } from 'vitest';

describe('Clock Performance (AC-11.4)', () => {
  test.skip('maintains <= 100ms p95 action-to-timeline alignment', () => {
    // PROVISIONAL: Unverified until the named reference fixture/device/browser record exists.
    // Do not lower or omit the target.
    expect(true).toBe(true);
  });
});
```

Un-skipping this changes nothing — it asserts `true === true`. **AC-11.4 (≤100ms p95 action-to-timeline alignment) has zero verification.** This is the same neutered-test pattern that finding 2-14 flagged in the anti-drift suite. It must be written as a real measurement against the named reference fixture, not merely re-enabled. See work order **T-1** below.

**(b) The coverage gate is genuinely failing.** `vitest.config.ts:57-65` sets `perFile: true` with `statements/branches/functions/lines: 100`. That is a per-file 100% requirement, so a single uncovered file fails the gate — no global average can hide it. **189 threshold breaches across 55 files.** Worst offenders:

```
src/use-cases/session/get_capture_state.ts        18.18% lines,  0%     branches
src/use-cases/consent/manage_consent.ts           17.6%  lines,  0%     branches
src/infrastructure/chrome/adapters/chrome_recorder_adapter.ts   0% lines/functions/statements/branches
src/domain/evidence/events/network.ts              0%    lines
src/policy/consent/index.ts                        0%    (measured directly)
src/infrastructure/persistence/indexeddb/consent_repository.ts  10% lines
src/use-cases/session/startup_reconciliation.ts   39.65% lines, 30.3%  branches
src/use-cases/session/reconstruct_session.ts      41.66% lines, 19.23% branches
src/use-cases/session/start_capture.ts            55.73% lines, 50%    branches
src/use-cases/session/health_tracker.ts           62.72% lines, 59.64% branches
src/use-cases/session/check_limits.ts             67.24% lines, 68.18% branches
```

Full list of all 55 failing files is reproducible with `yarn test 2>&1 | grep "does not meet global threshold"`.

**"100% unit test pass" therefore means three things, all required:**
1. 0 failing tests — ✅ already true
2. 0 skipped tests, with the un-skipped test carrying a real assertion — ❌ blocked on T-1
3. Coverage gate green (`yarn test` exits 0) — ❌ 189 breaches

### 1.3 Playwright passes — but it does not test Epic 1

`yarn test:e2e` is green: **16 passed, 0 failed**. Do not read that as validation of Epic 1.

All 16 tests belong to Stories 1.1–1.4 (foundation) only:

| Project | Spec | Tests | Story scope |
|---|---|---|---|
| e2e | `tests/e2e/viewer_bootstrap.spec.ts` | 1 | AC-2 standalone Viewer opens |
| accessibility | `tests/accessibility/foundation_preferences.spec.ts` | 7 | dark canvas, reduced motion, forced colors, 200% zoom, font fallback |
| accessibility | `tests/accessibility/viewer_accessibility.spec.ts` | 1 | AC-4 viewer a11y violations |
| performance | `tests/performance/viewer_performance.spec.ts` | 1 | AC-4 deterministic local perf evidence |
| browser-lifecycle | `tests/browser_lifecycle/indexeddb_contract.spec.ts` | 4 | ARCH-43 AD-3/AD-11 schema upgrade/versionchange |
| browser-lifecycle | `tests/browser_lifecycle/worker_bootstrap.spec.ts` | 1 | AC-2 worker registers synchronously |
| fixture-build | `tests/fixture_build/package_fixture.spec.ts` | 1 | AC-4 packaged manifest present |

**There is not one e2e test for Stories 1.5 through 1.22.** Verified by grep: no spec exercises consent, source selection, start/pause/resume/stop capture, console/network/action/media evidence, the HUD, capture health, safety limits, storage pressure, session reconstruction, startup recovery, or the review workspace. (Three specs match those keywords incidentally — an IndexedDB store literally named `evidence`, and "review maps" meaning sourcemaps — not feature coverage.)

**This is the root reason the wiring breaks in §2 went undetected.** W-1 (no `content_scripts` in the manifest) and W-2 (`COORDINATE_START_CAPTURE` unhandled) would be caught by the very first honest end-to-end capture test. The suite is green because it never loads the extension and never presses Start.

**Playwright cannot currently catch these**, structurally: `playwright.config.ts` has no `chromium` project launched with `--load-extension`, and its `webServer` serves `dist/` over `http://127.0.0.1:4173` as a plain web page. An MV3 extension needs a persistent context with the unpacked extension loaded. See work order **T-2** below.

---

## 1.4 New work orders from this gate audit

### T-1 — AC-11.4 clock-alignment test is a skipped stub asserting `true === true`

- **Status:** OPEN
- **Severity:** medium
- **Requires human decision:** yes — you must name the reference fixture, device, and browser record the ≤100ms p95 target is measured against. The existing comment says the target is unverifiable until that record exists. Do not lower or drop the 100ms target.
- **File:** `tests/unit/use-cases/evidence/clock_performance.test.ts`
- **Current code (lines 1-9):**
```ts
import { describe, test, expect } from 'vitest';

describe('Clock Performance (AC-11.4)', () => {
  test.skip('maintains <= 100ms p95 action-to-timeline alignment', () => {
    // PROVISIONAL: Unverified until the named reference fixture/device/browser record exists.
    // Do not lower or omit the target.
    expect(true).toBe(true);
  });
});
```
- **What is wrong:** The test is skipped *and* vacuous. Removing `.skip` yields a passing test that measures nothing. The suite reports "1 skipped", which is the only thing standing between the current state and a literal 100% pass, and closing it by deletion or by un-skipping would both be dishonest.
- **Why it matters:** AC-11.4 is an acceptance criterion of Story 1.7 (synchronized session clock). It currently has no verification of any kind. The whole evidence-ordering guarantee rests on this bound.
- **Exact fix:** Replace the file with a real measurement. It must (1) generate N≥1000 synthetic action-to-timeline alignments through `SessionClockUseCase` using a deterministic fake `ClockPort`, (2) compute the p95 delta, (3) assert `p95 <= 100`. Skeleton — fill the fixture constants from the decision above:
```ts
import { describe, test, expect } from 'vitest';
import { SessionClockUseCase } from '../../../../src/use-cases/evidence/session_clock';

const SAMPLE_COUNT = 1000;
const P95_BUDGET_MS = 100;

describe('Clock Performance (AC-11.4)', () => {
  test('maintains <= 100ms p95 action-to-timeline alignment', () => {
    const deltas: number[] = [];
    // TODO(fixture): construct SessionClockUseCase with the named reference
    // ClockPort fixture, drive SAMPLE_COUNT stamps, and push
    // |stampedOffset - expectedOffset| into deltas.
    deltas.sort((a, b) => a - b);
    const p95 = deltas[Math.floor(deltas.length * 0.95)];
    expect(p95).toBeLessThanOrEqual(P95_BUDGET_MS);
  });
});
```
- **Do NOT touch:** Do not delete the test file to make the skip count zero. Do not relax `P95_BUDGET_MS` above 100.
- **Verification:** `yarn test` → `Tests  543 passed | 0 skipped`.

### T-2 — Playwright has zero coverage of Stories 1.5–1.22 and cannot load the extension

- **Status:** OPEN (new)
- **Severity:** high
- **Requires human decision:** no
- **File:** `playwright.config.ts`
- **Current code (lines 1-30):**
```ts
import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    {name: 'e2e', testMatch: 'e2e/**/*.spec.ts'},
    {name: 'accessibility', testMatch: 'accessibility/**/*.spec.ts'},
    {name: 'performance', testMatch: 'performance/**/*.spec.ts'},
    {
      name: 'browser-lifecycle',
      testMatch: 'browser_lifecycle/**/*.spec.ts',
    },
    {name: 'fixture-build', testMatch: 'fixture_build/**/*.spec.ts'},
  ],
  webServer: {
    command: 'node tools/build/serve_dist.mjs',
    url: 'http://127.0.0.1:4173/health',
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
```
- **What is wrong:** Every project drives a plain page at `http://127.0.0.1:4173`. No project launches Chromium with the unpacked extension loaded, so no test can open the popup, inject a content script, reach the service worker, or exercise any capture flow. There is no `capture/**` or `extension/**` project.
- **Why it matters:** This is why the suite is green while the extension does not function. W-1, W-2, W-4, W-9, W-10 and W-12 are all first-press failures that any real capture test would catch immediately. Without this project, fixing the wiring cannot be *proven* fixed, and the same class of break will regress silently.
- **Exact fix:** Add a sixth project that loads the built extension in a persistent context. Insert into the `projects` array, after the `fixture-build` entry:
```ts
    {
      name: 'extension-capture',
      testMatch: 'extension/**/*.spec.ts',
      use: {
        // launched per-test via chromium.launchPersistentContext; see fixture below
        headless: false,
      },
    },
```
Then create `tests/extension/fixtures.ts` with the full contents:
```ts
import { test as base, chromium, type BrowserContext } from '@playwright/test';
import path from 'node:path';

const EXTENSION_PATH = path.resolve(process.cwd(), 'dist/extension');

export const test = base.extend<{
  context: BrowserContext;
  extensionId: string;
}>({
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext('', {
      headless: false,
      args: [
        `--disable-extensions-except=${EXTENSION_PATH}`,
        `--load-extension=${EXTENSION_PATH}`,
      ],
    });
    await use(context);
    await context.close();
  },
  extensionId: async ({ context }, use) => {
    let [worker] = context.serviceWorkers();
    if (!worker) worker = await context.waitForEvent('serviceworker');
    const extensionId = worker.url().split('/')[2];
    await use(extensionId!);
  },
});

export const expect = test.expect;
```
Confirm `EXTENSION_PATH` matches the real output directory of `yarn build:extension` before use; adjust if the build emits elsewhere.

Then add one smoke spec per pipeline. Minimum set to consider Epic 1 e2e-covered — create `tests/extension/capture_smoke.spec.ts`:
```ts
import { test, expect } from './fixtures';

test('AC-1.8 consent → source selection → start capture reaches the service worker', async ({ context, extensionId }) => {
  const popup = await context.newPage();
  await popup.goto(`chrome-extension://${extensionId}/assets/popup.html`);
  // affirm consent, press Start, assert the SW created an active session
});

test('AC-1.9 console evidence from a real page is persisted', async ({ context, extensionId }) => {
  // start capture, open a page, emit console.log, assert an event row lands in IndexedDB
});

test('AC-1.10 network evidence from a real fetch is persisted', async ({ context, extensionId }) => {
  // start capture, trigger fetch(), assert a network event row lands in IndexedDB
});

test('AC-1.14 HUD is injected and its elapsed timer ticks', async ({ context, extensionId }) => {
  // start capture, assert the HUD element exists in the page and elapsed advances
});

test('AC-1.17 stop finalizes the session and opens Review with real data', async ({ context, extensionId }) => {
  // stop, assert terminal status persisted and the review workspace renders the session title
});
```
- **Do NOT touch:** Leave the five existing projects and the `webServer` block exactly as they are — the foundation tests depend on the static server and must keep passing.
- **Verification:** `yarn test:e2e` → all existing 16 still pass **plus** the new `extension-capture` project passes. Before the §4 Phase 1 wiring fixes land, these new tests are *expected to fail* — that is the point: they are the proof harness for Phase 1.

---

## 2. Headline verdict

**The 2026-08-24 findings were largely fixed: 96 of 141 (68%) are now fully RESOLVED, up from the doc's own claim of 86.** All 10 "critical regressions" (R-1 … R-10) from that doc are resolved.

**But Epic 1 is still not shippable, for a reason the original review under-weighted: the extension is not wired together at the Chrome-platform level.** Business logic is now largely correct and unit-tested; it is simply never reached at runtime.

Three independent breaks, each individually fatal:

- **W-1 — `public/manifest.json` declares no `content_scripts` at all.** The HUD content script and all four main-world evidence adapters (console, fetch, xhr, interaction) are compiled by Vite but never injected into any page. Those four adapter modules have **zero importers anywhere in `src/`**.
- **W-2 — `COORDINATE_START_CAPTURE` is sent by the popup but has no handler branch in `service_worker.ts`.** `StartCaptureUseCase` is never constructed outside its own file. Clicking "Start recording" closes the popup and does nothing else.
- **W-10 / N5-2 — `src/app/workspace/main.tsx` never mounts `ReviewWorkspace`.** It renders a static "Tracet bootstrap is ready." placeholder regardless of the `#/review/:sessionId` hash, so every ReviewWorkspace fix (5-28/29/30/31/32/33) is unreachable in production.

Every capture pipeline is therefore **BROKEN** end-to-end:

| Pipeline | Verdict |
|---|---|
| Console evidence | BROKEN — main-world injection (W-1) + bridge never started (W-4) |
| Network evidence | BROKEN — main-world injection (W-1) + bridge never started (W-4) |
| User actions / navigation | BROKEN — main-world injection (W-1) + bridge never started (W-4) |
| Media / offscreen recorder | BROKEN — capture never starts (W-2), recorder adapter never constructed (W-3) |
| HUD (both directions) | BROKEN — HUD never injected (W-1) |
| Lifecycle (start/pause/resume/stop/limits) | BROKEN — start unhandled (W-2), no periodic limits alarm (W-5) |
| Startup recovery | BROKEN — `StartupReconciliationUseCase` never invoked (W-9 / N5-1) |
| Review workspace | BROKEN — entry point never mounts it (W-10 / N5-2) |

**Why the test suite did not catch any of this:** 542 unit tests pass and 16 Playwright tests pass, but every Playwright test targets Stories 1.1–1.4 foundation only, and none of them loads the extension or presses Start. There is zero e2e coverage of Stories 1.5–1.22. See §1.3.

---

## 3. Rollup by chunk

| Chunk | Findings | RESOLVED | PARTIAL | OPEN | New this pass |
|---|---|---|---|---|---|
| 1 — Foundation (1-1…1-3) | 12 | 11 | 0 | 1 | 1 (N1-1) |
| 2 — Readiness/Config/Consent (1-4…1-6) | 23 (+4 R) | 19 | 4 | 4 | 1 (N2-1) |
| 3 — Clock/Console/Network (1-7…1-10) | 36 (+3 R) | 29 | 8 | 2 | 4 (N3-1…N3-4) |
| 4 — Actions/Media/IDs/HUD/Health (1-11…1-15) | 25 (+3 R) | 22 | 5 | 1 | 3 (N4-1…N4-3) |
| 5 — Pause/Stop/Limits/Storage/Recovery/Review (1-16…1-22) | 45 | 26 | 11 | 8 | 4 (N5-1…N5-4) |
| Wiring audit (cross-cutting, new) | — | — | — | 12 | 12 (W-1…W-12) |
| Test/gate audit (cross-cutting, new) | — | — | — | 2 | 2 (T-1, T-2) |
| **Total** | **141 + 10 R** | **≈107** | **28** | **30** | **27** |

**All 10 critical regressions R-1 … R-10 from the prior doc are RESOLVED.** Specifically verified: `ChromeClockPort` exists and `SessionClockUseCase` is constructed with 2 args (R-1); `recordInteractionUseCase` is wired into `MessageHandler` (R-2); `hud_commands.ts:218` stamps `'marker'` (R-3); `AddMarkerUseCase` receives the 4th arg (R-4); `consent_view.tsx` imports the correct disclosure exports (R-5); `handleConsentAgree` accepts and saves affirmed classes (R-6); `getCurrentOffset`/`getCurrentEpoch` exist (R-7); the duplicate `StorageEstimateResult` is gone (R-8); amber utilities replaced with `text-warning` tokens (R-9); `SanitizedHeader` imported from the domain module (R-10).

---

## 4. Fix order — do these in this exact sequence

Later phases are pointless before earlier ones: you cannot test capture until capture starts.

### Phase 0 — unblock the gates (minutes)
| Step | Item | Where |
|---|---|---|
| 0.1 | Delete unused `errorName` helper | N5-4 (§ Chunk 5) |
| 0.2 | Delete unused `SessionClockUseCase` import in test | typecheck error #2 above — `tests/unit/use-cases/session/pause_resume.test.ts:3` |
| 0.3 | Delete ~120 stray one-off patch scripts left at repo root | § 5 below |

Gate: `yarn typecheck` → 0 errors. (`yarn build` and `yarn test:e2e` already pass and must stay passing.)

### Phase 1 — make the extension actually run (this is the whole ballgame)
| Step | Item |
|---|---|
| 1.1 | **W-1** — add `content_scripts` to `public/manifest.json`; inject HUD + main-world adapters |
| 1.2 | **W-2** — add `COORDINATE_START_CAPTURE` branch to `service_worker.ts`; construct `StartCaptureUseCase` |
| 1.3 | **W-4** — start the `content_script_bridge` listener |
| 1.4 | **W-3** — construct `ChromeRecorderAdapter` and inject it |
| 1.5 | **W-11** — add `alarms` + `desktopCapture` permissions to the manifest |
| 1.6 | **W-12** — wire the popup Stop button to the real stop command |
| 1.7 | **W-10 / N5-2** — mount `ReviewWorkspace` from `src/app/workspace/main.tsx` |
| 1.8 | **W-9 / N5-1** — invoke `StartupReconciliationUseCase` from `chrome.runtime.onStartup`/`onInstalled` |
| 1.9 | **W-5** — create the periodic limits alarm + `chrome.alarms.onAlarm` handler; construct `CheckLimitsUseCase` |
| 1.10 | **W-6** — construct `HealthTracker` in production wiring |
| 1.11 | **W-7** — handle `MEDIA_STREAM_ENDED` |
| 1.12 | **T-2** — add the Playwright `extension-capture` project (§1.4). Write it *first* if you prefer: the tests failing is the proof that 1.1–1.11 are still broken, and turning green is the proof they are fixed. |

Gate: `yarn test:e2e` → the existing 16 still pass **and** the new `extension-capture` specs pass. Manual confirmation: load the unpacked extension, start a capture, confirm console/network/action events land in IndexedDB and the HUD timer ticks.

### Phase 2 — high-severity correctness (post-wiring)
`N3-1` (evidence silently dropped during pause, no gap record) · `N3-2` (localhost bypass defeats the cross-origin body-capture gate) · `3-5`/`5-24` (health projection still hardcoded healthy) · `3-7`/`N3-3` (HUD elapsed timer is dead code) · `5-1` (Stop idempotency misses `stopping`/`partial`/`ready`/`deleting`) · `5-39` (out-of-order watermark never advances) · `5-43` (pause/resume CAS bypassed by callers) · `N2-1` (`debugger` permission unrequestable → permission gate inert for 4 of 6 evidence classes) · `4-1` (typed-value consent gate unreachable — no call site passes the policy).

### Phase 3 — remaining PARTIAL/OPEN items
Everything else in the per-chunk sections, worked high → medium → low.

### Phase 4 — all gates green (definition of done)

| Step | Item | Target |
|---|---|---|
| 4.1 | Systemic lint fix — type the Chrome message payloads instead of `any`. One root cause kills most of the 893 errors (`no-unsafe-member-access` 354, `no-explicit-any` 201, `no-unsafe-assignment` 146). Start with `xhr_main_world.ts` (71), `review/index.tsx` (68), `message_handler.ts` (65). | `yarn lint` → 0 errors |
| 4.2 | **T-1** — write the real AC-11.4 clock-alignment measurement | `yarn test` → 0 skipped |
| 4.3 | Close the 189 coverage breaches across 55 files. Note `vitest.config.ts:57-65` uses `perFile: true` at 100% — every production file must be fully covered, there is no averaging. Worst first: `chrome_recorder_adapter.ts` (0%), `policy/consent/index.ts` (0%), `domain/evidence/events/network.ts` (0%), `consent_repository.ts` (10%), `manage_consent.ts` (17.6%), `get_capture_state.ts` (18.18%). | `yarn test` → exit 0 |

**Epic 1 is done when all six of these are simultaneously true:**

```
yarn build         → exit 0     (already ✅)
yarn typecheck     → 0 errors   (2 to fix — Phase 0)
yarn lint          → 0 errors   (893 to fix — 4.1)
yarn test          → exit 0, 543 passed, 0 skipped, coverage gate green  (4.2 + 4.3)
yarn test:e2e      → 16 existing + extension-capture project all pass    (1.12 / T-2)
yarn verify:release → exit 0
```

Do not report Epic 1 complete on `yarn test` showing "542 passed" alone — that command currently exits 1, and the suite never loads the extension.

---

## 5. Repo hygiene — stray files left by the previous fix run

The working tree root is polluted with **~120 untracked one-off scripts** from the prior automated fix session: `fix_*.py` (≈60), `patch_*.py`/`patch_*.cjs`, `update_*.py`, `mark_done*.py`, `append_*.py`, `agent_*_findings.json`, `findings_*.json`, `clusters.json`, `test_capture.js`, `scratch_patch.js`.

`patch_boundaries.cjs` is currently **being linted and contributes a lint error**.

**Fix (verify the list before running — this deletes files):**
```bash
cd /Users/ananthan/Projects/extenstion/traceit
git status --porcelain | grep '^??' | grep -E '(fix_|patch_|update_|mark_done|append_|agent_[0-9]|findings|clusters\.json|test_capture\.js|scratch_patch\.js)'
```
Review that output, then delete those paths. **Do not delete anything under `src/`, `tests/`, or `_bmad-output/`** — many legitimate new source files are also untracked.

---

## 6. Items requiring a human decision (do not let the AI guess)

These need Ananthan's call before implementation:

| ID | Decision |
|---|---|
| 4-13 | Media blob + metadata atomicity — accept eventual reconciliation, or restructure to a single IndexedDB transaction? |
| 3-12 | Network body budget — persist to IndexedDB (schema change) or accept in-memory best-effort? |
| 5-27 | Should a `not_started` stream be reported as healthy, degraded, or a distinct state? |
| 5-40 | Warning thresholds (0.8/0.9) — source from the Phase 0 record, or accept them as code constants? |
| N5-3 | Phase 0 `signature` is never cryptographically verified (only a `status: 'verified'` string is checked). Implement real verification, or formally accept? |
| 2-13 | Consent retry idempotency — dedupe key and semantics for a re-issued source-selection attempt. |
| 2-10 | `SourceSelectionPort` needs a `dispose`/`cancel` seam — define its contract. |
| 5-37 | Three divergent `SessionRepository` interfaces — pick the canonical one. |
| T-1 | AC-11.4 ≤100ms p95 clock alignment — name the reference fixture, device, and browser record the measurement runs against. The target itself must not be lowered. |

---

## 7. How to use the rest of this document

Sections 8–13 are the detailed per-area findings. Each non-resolved item is a self-contained work order with this structure:

- **Status / Severity / Requires human decision**
- **File** — exact repo-relative path
- **Current code (lines X-Y)** — verbatim, copy this to locate the site
- **What is wrong** — mechanical explanation
- **Why it matters** — consequence + AC violated
- **Exact fix** — verbatim replacement code
- **Do NOT touch** — collateral warnings
- **Verification** — exact command + expected result

Line numbers were accurate at 2026-08-25. If a line number drifts, locate by the verbatim `Current code` block, which is unique.

⚠️ **Do the wiring section (§13) first regardless of where you start** — the other fixes are unobservable until the extension runs.

---

# 8. Chunk 1 — Foundation (Stories 1-1, 1-2, 1-3)

## Status table

| ID | Title (short) | Status | Evidence file:line |
|---|---|---|---|
| 1-1 | release_authorized dead conjunct | RESOLVED | tools/verification/run_release.mjs:156-158 |
| 1-2 | Indirect eval bypasses FORBIDDEN_CODE | OPEN | tools/verification/boundaries.mjs:249 |
| 1-3 | Template-literal dynamic imports bypass scan | RESOLVED | tools/verification/boundaries.mjs:662 |
| 1-4 | assertHeaderFieldCodes one-directional | RESOLVED | src/protocol/validation/validate_message.ts:45-60 |
| 1-5 | validate_current_verdict.mjs unguarded JSON.parse | RESOLVED | tools/verification/validate_current_verdict.mjs:29-33 |
| 1-6 | loadEvidenceByPath unguarded JSON.parse | RESOLVED | tools/verification/verdict.mjs:48-52 |
| 1-7 | package_scan.mjs bare JSON.parse of capability file | RESOLVED | tools/verification/package_scan.mjs:206-217 |
| 1-8 | pngDimensions crashes on truncated PNG | RESOLVED | tools/verification/package_scan.mjs:157-160 |
| 1-9 | extractReferences misses srcset | RESOLVED | tools/verification/package_scan.mjs:78-91 |
| 1-10 | PopoverContent no aria-labelledby wiring | RESOLVED | src/ui/primitives/popover.tsx:6-28, 82-92 |
| 1-11 | Forced-colors data-status selectors dead | RESOLVED | src/ui/tokens/generated/tokens.css:280-297 |
| 1-12 | assertHeaderFieldCodes reverse-drift gap | RESOLVED | src/protocol/validation/validate_message.ts:45-60 |
| N1-1 | UNMAPPED_HEADER_KEYS duplicated (canonical export unused) | NEW | src/protocol/envelopes/envelope.ts:81-83, src/protocol/validation/validate_message.ts:45 |

Summary: 10 RESOLVED, 1 OPEN (1-2), 0 PARTIAL, 0 OBSOLETE, 1 NEW finding (N1-1). This matches the doc's own Verification Report rollup for Chunk 1 (12 findings, 11 resolved, 1 still open = 1-2), with one additional new gap found during this pass (N1-1; the doc's tail summary mentions it only in passing as "UNMAPPED_HEADER_KEYS defined in two places (drift)" without full detail — spelled out below).

---

### 1-2 — Indirect eval `(0, eval)(...)` bypasses the FORBIDDEN_CODE eval check

- **Status:** OPEN
- **Severity:** low
- **Requires human decision:** no
- **File:** `tools/verification/boundaries.mjs`
- **Current code (line 249):**
```js
    [/(?<![$\w])eval\s*[.\]]?(?:\s*\(|\s*\]\s*\()/gu, 'eval'],
```
- **What is wrong:** The regex was tightened from the original `\beval\s*\(` to `/(?<![$\w])eval\s*[.\]]?(?:\s*\(|\s*\]\s*\()/gu`, but this still requires `eval` to be immediately followed (after at most one `.` or `]`) by an opening paren or `[` +`(`. It does not match any of the classic indirect-eval evasion forms. Verified directly with node:
  - `eval(payload)` → matches (true)
  - `(0, eval)(payload)` → does NOT match (false)
  - `(window.eval)(payload)` → does NOT match (false)
  - `eval.call(null, payload)` → does NOT match (false)
  - `window["eval"](payload)` → does NOT match (false)

  In all four bypass forms, the token `eval` is followed by `)`, `.`, or nothing (end of the parenthesized group) before the actual call syntax appears elsewhere in the string, so the lookahead-free regex never sees `eval` directly adjacent to a call.
- **Why it matters:** `boundaries.mjs` is documented (see the finding's own doc entry, `## 1-2` in the code-review) as "the only AD-1 enforcer for the boundary lint gate" — its purpose is to reject dynamic code execution as a static gate independent of ESLint. Since ESLint's `no-eval` only covers `.ts`/`.tsx` files (per the original finding), and since this construct is exactly the kind of evasion a hostile or sloppy module would use, the gate's claim to catch forbidden dynamic-eval code remains materially overstated. A module using `(0, eval)(userControlledString)` passes the boundary gate cleanly.
- **Exact fix:** Replace the eval pattern with one that flags the bare identifier `eval` wherever it appears as a whole word, rather than requiring it be immediately adjacent to a call. This closes all four known bypass forms (`(0, eval)(...)`, `(window.eval)(...)`, `eval.call(...)`, `window["eval"](...)`) at the cost of also flagging any other bare reference to the identifier `eval`, which is an acceptable false-positive rate for a security-critical static gate (no legitimate module should reference the identifier `eval` at all). In `tools/verification/boundaries.mjs`, replace line 249:
```js
    [/(?<![$\w])eval\s*[.\]]?(?:\s*\(|\s*\]\s*\()/gu, 'eval'],
```
  with:
```js
    [/\beval\b/gu, 'eval'],
```
  Verify with node before landing — all five must print `true` (use a fresh non-global regex literal per call, or reset `lastIndex`, since a shared global-flag regex's `lastIndex` state carries over between `.test()` calls in a loop and produces false negatives):
```js
['eval(payload)', '(0, eval)(payload)', '(window.eval)(payload)', 'eval.call(null, payload)', 'window["eval"](payload)']
  .forEach(t => console.log(t, /\beval\b/u.test(t)));
```
  Note the deployed pattern in `boundaries.mjs` keeps the `g` flag (required for `matchAll` elsewhere in the file's pattern table) — that is fine for `matchAll`/`replaceAll` usage but do not reuse the same regex object across multiple ad-hoc `.test()` calls when verifying by hand.
- **Do NOT touch:** The other entries in the same forbidden-code pattern array (`Function(`, `setTimeout(string, ...)`, etc. — whatever else lives alongside line 249) and the `stripCommentsAndStrings` masking step that runs before this regex is applied; only the `eval` pattern entry itself changes.
- **Verification:** Run the node snippet above directly (`node -e '...'`) and confirm all 5 cases print `true`. Then run `yarn verify:boundaries` (or whatever npm script invokes `tools/verification/boundaries.mjs`) against a scratch file containing `(0, eval)("1")` and confirm a `FORBIDDEN_CODE` finding is emitted for it, and that the existing boundary test suite (if any, e.g. `tests/**/boundaries*.test.*`) still passes with no new false positives on legitimate code (search the codebase for any legitimate use of the substring `eval` as an identifier fragment, e.g. `evaluate`, `evaluation` — the `\b` word boundary already excludes these since `\beval\b` requires `eval` to be a whole word, not a prefix).

---

### N1-1 — `UNMAPPED_HEADER_KEYS` is defined twice; the canonical exported copy is dead and the drift guard uses an unrelated local shadow

- **Status:** NEW
- **Severity:** low
- **Requires human decision:** no
- **File:** `src/protocol/envelopes/envelope.ts` and `src/protocol/validation/validate_message.ts`
- **Current code — envelope.ts (lines 80-83):**
```ts
export const UNMAPPED_HEADER_KEYS: ReadonlySet<string> = new Set([
  'discriminant',
]);
```
- **Current code — validate_message.ts (line 45, plus usage at line 58):**
```ts
const UNMAPPED_HEADER_KEYS: ReadonlySet<string> = new Set(['discriminant']);
```
```ts
    if (!UNMAPPED_HEADER_KEYS.has(key) && codes[key] === undefined) {
      throw new Error(`HEADER_FIELD_CODE_MISSING:${key}`);
    }
```
- **What is wrong:** `envelope.ts` exports a public, presumably-canonical `UNMAPPED_HEADER_KEYS` constant (grep confirms it is not imported or referenced anywhere else in `src/`, i.e. it is dead code). `validate_message.ts` — which is the actual consumer of this concept, inside `assertHeaderFieldCodes` — does NOT import that export; it independently redeclares a same-named, currently-identical local constant. The two are only coincidentally in sync today. There is no compile-time or test-time mechanism forcing them to stay identical.
- **Why it matters:** This is precisely the "drift" failure mode the surrounding code (1-4/1-12) was written to prevent — the whole point of `HEADER_KEYS`/`ENVELOPE_KEYS` being "derived, never hand-maintained" (per the comment at envelope.ts:78-79) is undermined by `UNMAPPED_HEADER_KEYS` being hand-maintained in two places. If a future header field is added to `EnvelopeHeaderSchema` that should also be exempt from field-code mapping (the way `discriminant` is today), a developer who edits the exported, more-discoverable `envelope.ts` copy (the one that looks canonical, sitting next to `HEADER_KEYS`/`ENVELOPE_KEYS`) will see no effect: `assertHeaderFieldCodes` still uses its own private local `Set`, so `HEADER_FIELD_CODE_MISSING` will fire spuriously, or — worse, if someone "fixes" the false failure by editing the wrong file's semantics — the two sets could silently diverge in the other direction. This is a maintainability/drift-risk bug in the exact code path the review chunk is about (protocol envelope validation, AD-2/AC-3), not a functional regression today.
- **Exact fix:** Delete the duplicate local declaration in `validate_message.ts` and import the canonical one from `envelope.ts` instead.

  In `src/protocol/validation/validate_message.ts`, change the import block (currently starting `import {\n  ENVELOPE_KEYS,\n  HEADER_KEYS,\n  ...` around line 3) to add `UNMAPPED_HEADER_KEYS` to the named imports from `'../envelopes/envelope'`:
```ts
import {
  ENVELOPE_KEYS,
  HEADER_KEYS,
  MAX_PAYLOAD_BYTES,
  MAX_PAYLOAD_DEPTH,
  MAX_PAYLOAD_NODES,
  UNMAPPED_HEADER_KEYS,
  type BridgeEvidence,
  type Context,
  type Result,
  type ResultCode,
  type TrustedEvidence,
  type ValidatedCommand,
  type ValidatedEvent,
  type ValidatedMessage,
  EnvelopeHeaderSchema,
  fail,
  isLegalRoute,
  isPageBridge,
  ok,
} from '../envelopes/envelope';
```
  Then delete the local redeclaration at line 45:
```ts
const UNMAPPED_HEADER_KEYS: ReadonlySet<string> = new Set(['discriminant']);
```
  (Remove this line entirely — the comment immediately above it, "`discriminant` is deliberately unmapped: ...", should stay, since it documents the *policy*, not the *storage location*.)

  No change is needed to the usage at line 58 (`if (!UNMAPPED_HEADER_KEYS.has(key) && ...)`) — it now resolves to the imported binding automatically.
- **Do NOT touch:** `envelope.ts`'s `UNMAPPED_HEADER_KEYS` export itself, `HEADER_KEYS`, `ENVELOPE_KEYS`, or `FIELD_CODE` — only the duplicate declaration and the import list in `validate_message.ts` change.
- **Verification:** `yarn typecheck` → 0 new errors (the import is a straightforward named-export addition, already exported from `envelope.ts`). Run the existing test `AD-2 every non-discriminant header key maps to a specific result code` and `AD-2 the field/code map never drifts from the header schema` in `tests/contracts/protocol_contract.test.ts` (lines ~175-208) — both must still pass unchanged, since behavior is identical, only the source of the constant changed. Optionally `grep -n "UNMAPPED_HEADER_KEYS" src/protocol/validation/validate_message.ts` should show exactly one occurrence of the identifier as a *usage* (line ~58ish after the edit) and zero as a `const` declaration.

---

# 9. Chunk 2 — Readiness / Configuration / Consent (Stories 1-4, 1-5, 1-6)


Verified against current uncommitted working tree (not the 2026-08-24 doc's claims). `yarn typecheck` confirmed to emit exactly 2 TS6133 errors, both outside this chunk (`event_repository.ts`, `pause_resume.test.ts`).

## Status table

| ID | Title (short) | Status | Evidence file:line |
|---|---|---|---|
| 2-1 | IndexedDB repos call openDatabase() with no args | RESOLVED | src/infrastructure/persistence/indexeddb/consent_repository.ts:8-13; calibration_repository.ts:9-16 |
| 2-2 | StoragePressurePort contract regressed | RESOLVED | src/domain/ports/storage_pressure_port.ts:1-15; src/infrastructure/chrome/probes/storage_adapter.ts:1-51 |
| 2-3 | checkReadinessUseCase invoked with no requiredPermissions | RESOLVED | src/app/popup/popup_root.tsx:47-59,81 |
| 2-4 | Readiness does not re-evaluate on preference/storage changes | PARTIAL | src/app/popup/popup_root.tsx:101-104 (pref fixed); no storage subscription anywhere |
| 2-5 | ConsentView single accept-all button, no per-class switches | RESOLVED | src/app/popup/components/consent_view.tsx:31-40,87-101 |
| 2-6 | No UI/disclosure for typedValues; networkBodies no point-of-use disclosure | PARTIAL | src/app/popup/components/readiness_view.tsx:197-222; typedValues absent from src/policy/data_inventory/index.ts |
| 2-7 | ConsentRecord omits productVersion | RESOLVED | src/policy/consent/index.ts:8; src/use-cases/consent/manage_consent.ts:15-24,47 |
| 2-8 | evaluateCurrentConsent invalidates ALL classes on any bump | RESOLVED | src/policy/consent/index.ts:15-29,49-58 |
| 2-9 | Back/decline does not return focus to Start recording | RESOLVED | src/app/popup/popup_root.tsx:122-130,216-220 |
| 2-10 | Provisional capability not disposed on consent-persistence failure | OPEN | src/domain/ports/source_selection_port.ts:24-30 (no dispose/cancel method) |
| 2-11 | policy_unavailable error path dead / mis-wired | OPEN | src/app/popup/popup_root.tsx:70,186-193 (nothing ever sets 'policy_unavailable') |
| 2-12 | Dummy sourceSelectionPort contradicts contract | RESOLVED | src/infrastructure/chrome/chrome_source_selection.ts:1-35; popup_root.tsx:34 |
| 2-13 | Consent retry re-issues 2nd source-selection attempt, no dedupe | OPEN | src/app/popup/popup_root.tsx:152-193 |
| 2-14 | Anti-drift test neutered; active_capture_view ships raw colors | RESOLVED | tests/unit/ui/anti_drift.test.ts:92,105,122; src/app/popup/components/active_capture_view.tsx |
| 2-15 | active_capture_view unused React import / non-type imports / unused health | RESOLVED | src/app/popup/components/active_capture_view.tsx:1,24-41 |
| 2-16 | Unused/dead imports across the chunk | RESOLVED | consent_view.tsx, readiness_view.tsx, manage_configuration.ts, consent_repository.ts, configuration_port.ts all clean (0 TS6133 in these files) |
| 2-17 | popup_root dead var / async onClick / floating promises | RESOLVED | src/app/popup/popup_root.tsx:76,107,132-134 |
| 2-18 | Settings route missing / Library not wired | PARTIAL | src/app/popup/popup_root.tsx:195-199,229-239 (Library wired, Settings never passed) |
| 2-19 | Coverage gate fails for chunk files | OPEN | measured: policy/consent/index.ts 0%, manage_consent.ts 17.6%, consent_repository.ts 10%, popup_root.tsx 73.2%/55.5% funcs, disclosure/index.ts 77.7%, chrome_storage_configuration_adapter.ts 87.9% branches |
| 2-20 | Story 1.6 file inconsistent status | RESOLVED | _bmad-output/implementation-artifacts/1-6-tester-gives-informed-consent-before-any-capture.md:3,22-40,85 |
| 2-21 | saveConsent uses Date.now() as revision, collisions | PARTIAL | src/use-cases/consent/manage_consent.ts:27-31 (own revision fixed) vs src/policy/consent/index.ts:64 (still returns record.timestamp) |
| 2-22 | src/policy/disclosure/ missing, disclosure inlined in UI | RESOLVED | src/policy/disclosure/index.ts:1-85; consent_view.tsx:3-7,78 |
| 2-23 | probeCurrentTab called twice per check | RESOLVED | src/app/popup/popup_root.tsx:83-98; check_readiness.ts:60-70 |
| R-5 | ConsentView imports non-existent disclosure exports | RESOLVED | src/app/popup/components/consent_view.tsx:3-7 |
| R-6 | handleConsentAgree ignores affirmed-classes argument | RESOLVED | src/app/popup/popup_root.tsx:152-163; consent_view.tsx:35-40 |
| R-8 | Two divergent StorageEstimateResult types | RESOLVED | src/use-cases/readiness/check_readiness.ts:3 (imports canonical type, no local redefinition) |
| R-9 | Anti-drift gate fails — amber utilities | RESOLVED | consent_view.tsx:109; readiness_view.tsx:213 (now `text-warning`/`bg-warning/10`/`border-warning/30`, no `amber`) |
| N2-1 | DATA_INVENTORY permission 'debugger' never requestable/checked | NEW | src/policy/data_inventory/index.ts:48,59,70,81; src/infrastructure/chrome/probes/readiness_adapter.ts:19-25; public/manifest.json:7-13 |

---

### 2-4 — Readiness does not re-evaluate on storage-pressure changes

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** no
- **File:** `src/app/popup/popup_root.tsx` (subscription wiring); `src/domain/ports/storage_pressure_port.ts` (port contract)
- **Current code (popup_root.tsx lines 101-104):**
```ts
  useEffect(() => {
    runCheck();
    return checkReadinessUseCase.subscribe(runCheck);
  }, [preferences]);
```
`checkReadinessUseCase.subscribe` only delegates to `readinessPort.subscribeToChanges`, which (in `src/infrastructure/chrome/probes/readiness_adapter.ts:81-114`) only listens to `chrome.permissions.onAdded/onRemoved` and `chrome.tabs.onActivated/onUpdated`. `StoragePressurePort` (storage_pressure_port.ts:12-15) has no `subscribeToChanges` method at all.
- **What is wrong:** The preference-triggered re-check part of the original finding IS now fixed (the effect re-runs `runCheck()` whenever `preferences` changes). But there is still no mechanism to detect storage headroom dropping below the threshold while the popup stays open — no `subscribeToChanges` on `StoragePressurePort`, and nothing polls or listens for storage pressure changes.
- **Why it matters:** AC-1.4 requires readiness to re-evaluate on storage state changes. If storage crosses the unsafe-headroom threshold while the popup is open (e.g. another tab writes evidence concurrently), the Start button stays enabled/disabled based on stale storage data until the user closes and reopens the popup.
- **Exact fix:** Add `subscribeToChanges?(callback: () => void): () => void;` to `StoragePressurePort` in `src/domain/ports/storage_pressure_port.ts`:
```ts
export interface StoragePressurePort {
  probeStorage?(): Promise<StorageEstimateResult>;
  getEstimate?(): Promise<StorageEstimate>;
  subscribeToChanges?(callback: () => void): () => void;
}
```
Implement it in `src/infrastructure/chrome/probes/storage_adapter.ts` using a poll interval (no native storage-pressure change event exists in the platform):
```ts
  subscribeToChanges(callback: () => void): () => void {
    const intervalId = setInterval(() => { callback(); }, 15000);
    return () => clearInterval(intervalId);
  }
```
Wire it in `src/app/popup/popup_root.tsx` inside the same effect that mounts `checkReadinessUseCase.subscribe`:
```ts
  useEffect(() => {
    runCheck();
    const unsubReadiness = checkReadinessUseCase.subscribe(runCheck);
    const unsubStorage = storagePort.subscribeToChanges?.(runCheck);
    return () => {
      unsubReadiness();
      unsubStorage?.();
    };
  }, [preferences]);
```
- **Do NOT touch:** `checkReadinessUseCase.subscribe` itself, or the permissions/tabs listeners in `readiness_adapter.ts` — those are correct and unrelated.
- **Verification:** `yarn typecheck` → 0 new errors. Add/inspect a test asserting `storagePort.subscribeToChanges` callback is registered on mount and unregistered on unmount (mock `setInterval`/`clearInterval`).

---

### 2-6 — typedValues has a UI control but is absent from the DataClass/consent/disclosure pipeline

- **Status:** PARTIAL
- **Severity:** high
- **Requires human decision:** no
- **File:** `src/policy/data_inventory/index.ts`; `src/policy/disclosure/index.ts`; `src/app/popup/popup_root.tsx`
- **Current code (data_inventory/index.ts lines 1-20):**
```ts
export type DataClass = 
  | 'video'
  | 'audio'
  | 'console'
  | 'networkMetadata'
  | 'networkBodies'
  | 'userActions';

export interface DataInventoryEntry {
  dataClass: DataClass;
  purpose: string;
  defaultState: 'on' | 'off';
  permissions: string[];
  persistence: string;
  transmission: string;
  retention: string;
  thirdParty: string;
  humanAccess: string;
}
```
`typedValues` does not appear anywhere in `DataClass`, `DATA_INVENTORY`, or `src/policy/disclosure/index.ts` (`CLASS_TITLES`, `CLASS_SENSITIVITY_NOTICES`, `HIGH_RISK_DATA_CLASSES` — all keyed by `DataClass`, none include it). Meanwhile `src/app/popup/popup_root.tsx:36-45`:
```ts
function getRequestedClasses(prefs: CapturePreferences): DataClass[] {
  const classes: DataClass[] = [];
  if (prefs.video) classes.push('video');
  if (prefs.audio) classes.push('audio');
  if (prefs.console) classes.push('console');
  if (prefs.networkMetadata) classes.push('networkMetadata');
  if (prefs.networkBodies) classes.push('networkBodies');
  if (prefs.userActions) classes.push('userActions');
  return classes;
}
```
never adds `'typedValues'` even when `prefs.typedValues` is `true`.
- **What is wrong:** `readiness_view.tsx` now renders a "Capture typed values" Switch (readiness_view.tsx:197-204) and a point-of-use disclosure paragraph (readiness_view.tsx:212-222) bound to `preferences.typedValues`, so the *UI* half of 2-6 is fixed. But `typedValues` was never added as a `DataClass`. This means: (1) `getRequestedClasses` never includes it, so `ConsentView` never lists it as a class requiring consent; (2) `manageConsentUseCase.checkConsent`/`saveConsent` never see it, so a `ConsentRecord.dataClasses` never contains `'typedValues'`; (3) `getRequiredPermissions` never derives any permission requirement for it.
- **Why it matters:** A user can flip "Capture typed values" on entirely outside the consent flow — the exact accept-all/no-consent-bypass failure mode AC-31.2 exists to prevent, now reproduced for the single highest-risk class (raw keystrokes/form input) via omission rather than a missing switch. This also means Story 1.6's "every independently configurable high-risk class" requirement is unmet for `typedValues` specifically.
- **Exact fix:** Add `'typedValues'` to `DataClass` in `src/policy/data_inventory/index.ts`:
```ts
export type DataClass = 
  | 'video'
  | 'audio'
  | 'console'
  | 'networkMetadata'
  | 'networkBodies'
  | 'userActions'
  | 'typedValues';
```
Add a `DATA_INVENTORY.typedValues` entry (same file, inside the `DATA_INVENTORY` object, after the `userActions` entry):
```ts
  typedValues: {
    dataClass: 'typedValues',
    purpose: 'Captures raw values typed into form fields to reproduce exact user input during bug reproduction.',
    defaultState: 'off',
    permissions: ['debugger'],
    persistence: 'Local IndexedDB',
    transmission: 'No automatic transmission. Exported manually by user.',
    retention: 'Until manually deleted or session limits reached.',
    thirdParty: 'None',
    humanAccess: 'Viewable locally in Review and exported Archive.'
  }
```
In `src/policy/disclosure/index.ts`, add to `CLASS_TITLES` (line 37-44):
```ts
const CLASS_TITLES: Record<DataClass, string> = {
  video: 'Video Recording',
  audio: 'Audio Recording',
  console: 'Console Logs',
  networkMetadata: 'Network Metadata',
  networkBodies: 'Network Request/Response Bodies',
  userActions: 'User Interaction Actions',
  typedValues: 'Typed Form Values',
};
```
and to `CLASS_SENSITIVITY_NOTICES` (line 46-51):
```ts
const CLASS_SENSITIVITY_NOTICES: Partial<Record<DataClass, string>> = {
  video: 'May record passwords, private chats, or confidential content visible on the screen.',
  audio: 'May record background conversations and confidential speech.',
  networkBodies: 'May contain API keys, session tokens, passwords, and personal information in request/response payloads.',
  userActions: 'May record typed keystrokes, form submissions, and navigational history.',
  typedValues: 'May capture raw passwords, credit card numbers, and other sensitive text as it is typed.',
};
```
(`HIGH_RISK_DATA_CLASSES` in the same file is derived from `CLASS_SENSITIVITY_NOTICES` keys, so `typedValues` is automatically included there — no change needed to that line.)
In `src/app/popup/popup_root.tsx`, update `getRequestedClasses` (lines 36-45):
```ts
function getRequestedClasses(prefs: CapturePreferences): DataClass[] {
  const classes: DataClass[] = [];
  if (prefs.video) classes.push('video');
  if (prefs.audio) classes.push('audio');
  if (prefs.console) classes.push('console');
  if (prefs.networkMetadata) classes.push('networkMetadata');
  if (prefs.networkBodies) classes.push('networkBodies');
  if (prefs.userActions) classes.push('userActions');
  if (prefs.typedValues) classes.push('typedValues');
  return classes;
}
```
- **Do NOT touch:** `readiness_view.tsx`'s existing typedValues Switch/disclosure block (already correct) or `CapturePreferences.typedValues` in `src/domain/configuration/model.ts` (already exists and is consumed correctly by `manage_configuration.ts`'s dependency-disable rules).
- **Verification:** `yarn typecheck` → 0 new errors. Manually/in a test: set `preferences.typedValues = true`, call `getRequestedClasses`, assert result includes `'typedValues'`; render `ConsentView` with `requestedClasses=['typedValues']` and assert it renders a switch (since it is now in `HIGH_RISK_DATA_CLASSES`) gating the Agree button.

---

### 2-10 — Provisional capability not disposed on consent-persistence failure

- **Status:** OPEN
- **Severity:** high
- **Requires human decision:** no — the fix direction was already specified in the original finding and story 1.6 task list (claims `[x]` but is not implemented)
- **File:** `src/domain/ports/source_selection_port.ts`, `src/app/popup/popup_root.tsx`
- **Current code (source_selection_port.ts lines 24-30):**
```ts
export interface SourceSelectionPort {
  /**
   * Invokes the browser's source selection.
   * Must be called synchronously within a user activation handler.
   */
  requestSourceSelection(request: SourceSelectionRequest): Promise<SourceSelectionResult>;
}
```
**Current code (popup_root.tsx lines 152-184):**
```ts
  const handleConsentAgree = (affirmedClasses?: DataClass[]) => {
    const requested = affirmedClasses ?? getRequestedClasses(preferences);
    if (requested.length === 0) {
      setConsentError('persistence_failed');
      return;
    }
    const attemptId = crypto.randomUUID();
    setIsSavingConsent(true);
    setConsentError(null);

    // Start persistence and get revision synchronously
    const { revision, persist } = manageConsentUseCase.saveConsent(requested);

    // Invoke source selection synchronously
    void sourceSelectionPort.requestSourceSelection({
      attemptId,
      sourceType: 'display_picker',
      consentRevision: revision,
      coordinatorRevision: 1
    });

    persist
      .then(() => {
        const key = `Data collection consent saved:${attemptId}:${revision}`;
        console.log(key);
        window.close();
      })
      .catch((err) => {
        console.error(err);
        setConsentError('persistence_failed');
        setIsSavingConsent(false);
      });
  };
```
- **What is wrong:** `SourceSelectionPort` still has exactly one method (`requestSourceSelection`); there is no `dispose`/`cancel` seam. The `.catch` block on `persist` failure only sets UI state (`consentError`, `isSavingConsent`) — it never calls anything to cancel/dispose the in-flight `attemptId` that was already dispatched to `sourceSelectionPort.requestSourceSelection` a few lines above.
- **Why it matters:** AD-9 requires the provisional capability (an in-flight picker/tabCapture attempt) to be disposed when consent persistence fails, so a stale attempt can't later be silently authorized against a session that never got valid consent. Right now, if `persist` rejects, the source-selection attempt (e.g. the OS picker) is left running with no way to cancel it from this code path — if the user completes the picker after the error is shown, the picker's `SUCCESS` result has nothing checking that the corresponding consent was actually saved.
- **Exact fix:** Add an optional `disposeAttempt` method to the port in `src/domain/ports/source_selection_port.ts`:
```ts
export interface SourceSelectionPort {
  /**
   * Invokes the browser's source selection.
   * Must be called synchronously within a user activation handler.
   */
  requestSourceSelection(request: SourceSelectionRequest): Promise<SourceSelectionResult>;

  /**
   * Disposes/cancels a provisional capability attempt that must not be
   * authorized (e.g. because consent persistence failed, was superseded,
   * or the caller context was lost). Idempotent: safe to call on an
   * attempt that has already completed or been disposed.
   */
  disposeAttempt(attemptId: string): void;
}
```
Implement it in `src/infrastructure/chrome/chrome_source_selection.ts` (add as a class method; minimal implementation marks the attempt as disposed so any late `notifyCoordinator` call for that id is a no-op — exact mechanism depends on how `notifyCoordinator` currently keys attempts, but at minimum):
```ts
  private disposedAttempts = new Set<string>();

  disposeAttempt(attemptId: string): void {
    this.disposedAttempts.add(attemptId);
  }
```
(and check `this.disposedAttempts.has(request.attemptId)` before calling `notifyCoordinator` inside `requestSourceSelection`, returning `{ outcome: 'CANCELLED' }` if disposed).
In `src/app/popup/popup_root.tsx`, call it in the `persist.catch`:
```ts
    persist
      .then(() => {
        const key = `Data collection consent saved:${attemptId}:${revision}`;
        console.log(key);
        window.close();
      })
      .catch((err) => {
        console.error(err);
        sourceSelectionPort.disposeAttempt(attemptId);
        setConsentError('persistence_failed');
        setIsSavingConsent(false);
      });
```
- **Do NOT touch:** the synchronous-invocation ordering (persist started before `requestSourceSelection`, both before `await`) — that ordering is intentional per Story 1.6 and must be preserved.
- **Verification:** Add a unit test in `tests/unit/app/popup/popup_root.test.tsx` that makes `manageConsentUseCase.saveConsent`'s `persist` promise reject, and asserts a mock `sourceSelectionPort.disposeAttempt` was called with the same `attemptId` passed to `requestSourceSelection`. `yarn typecheck` → 0 new errors.

---

### 2-11 — policy_unavailable error path is still dead

- **Status:** OPEN
- **Severity:** medium
- **Requires human decision:** yes — whether to (a) implement a real policy-load step that can fail, or (b) remove the `policy_unavailable` branch/UI entirely until such a step exists
- **File:** `src/app/popup/popup_root.tsx`
- **Current code (lines 70, 186-193):**
```ts
  const [consentError, setConsentError] = useState<'policy_unavailable' | 'persistence_failed' | null>(null);
```
```ts
  const handleRetryConsent = () => {
    if (consentError === 'policy_unavailable') {
      setConsentError(null);
      runCheck();
    } else {
      handleConsentAgree();
    }
  };
```
- **What is wrong:** `grep -rn "policy_unavailable" src/` shows the literal string only in the `useState` type annotation and in `ConsentView`'s rendering/`consent_view.tsx` copy — nothing anywhere ever calls `setConsentError('policy_unavailable')`. The `handleRetryConsent` branch that would reload policy on retry (`runCheck()`) is now correctly *not* aliased to `handleConsentAgree` (that part of the original finding, "retry actually retries consent save", is fixed), but the branch is unreachable dead code since the error state it checks is never produced. `DATA_INVENTORY` is a static hardcoded object with no load step that can fail, exactly as the original finding said.
- **Why it matters:** AC-31.12/AC-31.27 require an actual, working "missing policy blocks capture, states cause, offers retry" flow. The current code presents a misleading illusion of correctness (import fixed, retry no longer double-saves) but the feature itself still cannot ever activate — a real policy-load failure (e.g. corrupted `DATA_INVENTORY` import, or a future async policy source) has no path to surface to the user at all.
- **Exact fix (requires the human decision above):** If deferring, remove the dead branch and its UI: delete the `'policy_unavailable'` variant from `consentError`'s type and from `ConsentViewProps.error`, and delete the `if (consentError === 'policy_unavailable')` branch in `handleRetryConsent`, along with the corresponding `error === 'policy_unavailable'` JSX branch in `consent_view.tsx`. If implementing, wrap policy access behind an explicit async loader that `handleStartRecording`/`handleConsentAgree` await before rendering `ConsentView`, e.g. in `popup_root.tsx`:
```ts
  const handleStartRecording = () => {
    if (isConsentCurrent) {
      const attemptId = crypto.randomUUID();
      void sourceSelectionPort.requestSourceSelection({
        attemptId,
        sourceType: 'display_picker',
        consentRevision,
        coordinatorRevision: 1
      });
      window.close();
    } else {
      try {
        // policyLoader() would be a real async/sync boundary once policy is not a static import
        void DATA_INVENTORY; // placeholder for real load-and-validate step
        setActiveView('consent');
      } catch {
        setConsentError('policy_unavailable');
        setActiveView('consent');
      }
    }
  };
```
Given `DATA_INVENTORY` is currently a static, always-present object literal, the pragmatic fix under current architecture is the deferral (remove the dead branch) — flag this to a human because it changes user-facing error copy/behavior.
- **Do NOT touch:** the `persistence_failed` branch/UI — that path is real and working.
- **Verification:** If removed: `yarn typecheck` → 0 new errors; `consent_view.test.tsx` updated to drop the `policy_unavailable` test case, all tests pass. If implemented: add a test that forces the policy loader to throw and asserts `consentError === 'policy_unavailable'` and the "Retry data collection policy" button reloads without touching `saveConsent`.

---

### 2-13 — Consent retry re-issues a second source-selection attempt with no idempotency/de-dupe

- **Status:** OPEN
- **Severity:** medium
- **Requires human decision:** yes — (a) cancel prior attempt before issuing new one, or (b) reuse prior attemptId and make saveConsent idempotent on it
- **File:** `src/app/popup/popup_root.tsx`
- **Current code (lines 152-193):**
```ts
  const handleConsentAgree = (affirmedClasses?: DataClass[]) => {
    const requested = affirmedClasses ?? getRequestedClasses(preferences);
    if (requested.length === 0) {
      setConsentError('persistence_failed');
      return;
    }
    const attemptId = crypto.randomUUID();
    setIsSavingConsent(true);
    setConsentError(null);

    const { revision, persist } = manageConsentUseCase.saveConsent(requested);

    void sourceSelectionPort.requestSourceSelection({
      attemptId,
      sourceType: 'display_picker',
      consentRevision: revision,
      coordinatorRevision: 1
    });

    persist
      .then(() => { /* ... */ })
      .catch((err) => {
        console.error(err);
        setConsentError('persistence_failed');
        setIsSavingConsent(false);
      });
  };

  const handleRetryConsent = () => {
    if (consentError === 'policy_unavailable') {
      setConsentError(null);
      runCheck();
    } else {
      handleConsentAgree();
    }
  };
```
- **What is wrong:** `handleRetryConsent`'s else-branch calls `handleConsentAgree()` again with no `affirmedClasses` argument (losing the user's exact prior per-class selections — it falls back to `getRequestedClasses(preferences)`, dropping the granular affirmation from the first attempt), and unconditionally generates a fresh `crypto.randomUUID()` `attemptId`, calls `manageConsentUseCase.saveConsent` again (a second immutable `ConsentRecord` in IndexedDB even though the first `saveConsent` call may or may not have actually failed at the DB layer — only the promise rejected in this render), and calls `sourceSelectionPort.requestSourceSelection` again — while the first attempt's picker may still be live (no `disposeAttempt`, see 2-10).
- **Why it matters:** AD-9 requires idempotent disposal on duplicate/late completion. Two live source-selection attempts and two consent records for one logical user action can race: if the user completes the *first* (stale) picker after retrying, `notifyCoordinator` may authorize capture bound to an attempt whose UI-visible flow already moved on, and the retry's own affirmed high-risk classes are silently discarded in favor of the full un-gated `getRequestedClasses(preferences)` set — re-introducing the R-6 bug specifically on the retry path.
- **Exact fix:** Track the last affirmed classes and prior attemptId in component state, and make retry reuse both:
```ts
  const [lastAffirmedClasses, setLastAffirmedClasses] = useState<DataClass[] | null>(null);
  const lastAttemptId = useRef<string | null>(null);

  const handleConsentAgree = (affirmedClasses?: DataClass[]) => {
    const requested = affirmedClasses ?? lastAffirmedClasses ?? getRequestedClasses(preferences);
    if (requested.length === 0) {
      setConsentError('persistence_failed');
      return;
    }
    setLastAffirmedClasses(requested);

    if (lastAttemptId.current) {
      sourceSelectionPort.disposeAttempt(lastAttemptId.current);
    }
    const attemptId = crypto.randomUUID();
    lastAttemptId.current = attemptId;
    setIsSavingConsent(true);
    setConsentError(null);

    const { revision, persist } = manageConsentUseCase.saveConsent(requested);

    void sourceSelectionPort.requestSourceSelection({
      attemptId,
      sourceType: 'display_picker',
      consentRevision: revision,
      coordinatorRevision: 1
    });

    persist
      .then(() => {
        const key = `Data collection consent saved:${attemptId}:${revision}`;
        console.log(key);
        window.close();
      })
      .catch((err) => {
        console.error(err);
        sourceSelectionPort.disposeAttempt(attemptId);
        setConsentError('persistence_failed');
        setIsSavingConsent(false);
      });
  };
```
This depends on `disposeAttempt` from the 2-10 fix landing first.
- **Do NOT touch:** the synchronous ordering (persist started before `requestSourceSelection`) — preserve exactly.
- **Verification:** Add a unit test: call `handleConsentAgree(['video'])`, force `persist` to reject, call `handleRetryConsent()`, assert `sourceSelectionPort.disposeAttempt` was called with the first `attemptId` before the second `requestSourceSelection` call, and assert the second `requestSourceSelection` call's implied class set still reflects `['video']` (not the full `getRequestedClasses(preferences)`).

---

### 2-18 — Settings route missing

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** yes — whether Settings is in scope for this story or explicitly deferred (per the original fix's alternative)
- **File:** `src/app/popup/popup_root.tsx`, `src/app/popup/components/readiness_view.tsx`
- **Current code (popup_root.tsx lines 229-239):**
```ts
  return (
    <ReadinessView 
      initialState={readiness} 
      target={target} 
      storage={storage} 
      preferences={preferences}
      onPreferenceChange={handlePreferenceChange}
      onStartRecording={handleStartRecording}
      onOpenLibrary={handleOpenLibrary}
      onRequestPermissions={(perms) => readinessPort.requestPermissions(perms)}
    />
  );
```
`ReadinessView` (readiness_view.tsx:89-90,290-298) already accepts and conditionally renders an `onOpenSettings` prop:
```ts
  onOpenSettings,
  onRequestPermissions,
}: ReadinessViewProps) {
```
```tsx
          {onOpenSettings && (
            <Button
              variant="ghost"
              className="w-full h-8"
              onClick={onOpenSettings}
            >
              Open settings
            </Button>
          )}
```
- **What is wrong:** `onOpenLibrary` is now correctly wired (`handleOpenLibrary` opens `chrome.tabs.create` to the workspace, resolving that half of 2-18), but `popup_root.tsx` never passes `onOpenSettings` to `<ReadinessView>`, so the conditional Settings button never renders at all — it's not a dead button, it's an absent one.
- **Why it matters:** AC-1.4/AC-1.5 require secondary Library/Settings routes to remain reachable, including on unsupported/restricted pages. Settings is currently unreachable from the popup under any state.
- **Exact fix (pending the human decision on scope):** If in scope now, add a settings route/page URL and wire it the same way as Library:
```ts
  const handleOpenSettings = () => {
    if (typeof chrome !== 'undefined' && chrome.tabs?.create) {
      void chrome.tabs.create({ url: chrome.runtime.getURL('src/app/settings/index.html') });
    }
  };
```
and pass `onOpenSettings={handleOpenSettings}` alongside `onOpenLibrary={handleOpenLibrary}` in the `<ReadinessView>` JSX. If deferred, remove the `onOpenSettings` prop and its conditional render from `readiness_view.tsx` and record the deferral explicitly in the Story 1.6/1.4 file rather than leaving an unreachable optional prop.
- **Do NOT touch:** `handleOpenLibrary` / the `onOpenLibrary` wiring — already correct.
- **Verification:** If wired: `yarn typecheck` → 0 new errors; a rendered-DOM test asserts an "Open settings" button exists and calling it invokes `chrome.tabs.create` with the expected URL.

---

### 2-19 — Coverage gate fails for chunk files

- **Status:** OPEN
- **Severity:** high
- **Requires human decision:** no
- **File:** `src/policy/consent/index.ts`, `src/use-cases/consent/manage_consent.ts`, `src/infrastructure/persistence/indexeddb/consent_repository.ts`, `src/policy/disclosure/index.ts`, `src/app/popup/popup_root.tsx`, `src/infrastructure/preferences/chrome_storage_configuration_adapter.ts`
- **Current code:** N/A (absence of tests, not a code defect) — measured via `npx vitest run --coverage`:
```
src/policy/consent/index.ts                        0% lines / 0% funcs / 0% branches
src/use-cases/consent/manage_consent.ts             17.64% lines / 20% funcs / 0% branches
src/infrastructure/persistence/indexeddb/consent_repository.ts   10% lines / 33.33% funcs
src/policy/disclosure/index.ts                      77.77% lines / 50% funcs / 66.66% branches
src/app/popup/popup_root.tsx                        73.22% lines / 55.55% funcs / 52.38% branches
src/app/popup/components/consent_view.tsx           93.75% lines / 95.23% stmts (100% funcs/branches)
src/infrastructure/preferences/chrome_storage_configuration_adapter.ts   87.87% branches
```
`find tests -iname "*consent*"` returns only `tests/unit/app/popup/components/consent_view.test.tsx` — there is no `tests/unit/policy/consent/`, no `tests/unit/use-cases/consent/`, and no test file for `IndexedDBConsentRepository` at all.
- **What is wrong:** `evaluateCurrentConsent` (the function implementing AC-31.6/AC-31.17-31.25 per-class invalidation logic verified as RESOLVED above under 2-8) has zero test coverage — its correctness is unverified by the test suite despite being architecturally correct on inspection. `ManageConsentUseCase.checkConsent`/`saveConsent` and `IndexedDBConsentRepository` are almost entirely untested. `popup_root.tsx` is missing coverage on `handleConsentAgree`'s failure/retry branches and the `captureState` branch.
- **Why it matters:** AC-1.6/Story 1.6's testing task explicitly requires "Unit/repository tests cover policy availability, exact record fields, affected-only invalidation, concurrent/stale revision, transaction abort, install-consent rejection, and zero evidence/session side effects" — none of this exists. `npm run test`'s 100% global coverage gate fails, blocking CI/release per the repo's own gate.
- **Exact fix:** Create `/Users/ananthan/Projects/extenstion/traceit/tests/unit/policy/consent/evaluate_current_consent.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { evaluateCurrentConsent, getAffectedDataClasses } from '../../../../src/policy/consent';
import { CURRENT_POLICY_VERSION, type DataClass } from '../../../../src/policy/data_inventory';

describe('evaluateCurrentConsent', () => {
  it('requires reconsent with no prior record', () => {
    const result = evaluateCurrentConsent(undefined, ['video', 'audio']);
    expect(result).toEqual({
      isCurrent: false,
      missingClasses: ['video', 'audio'],
      requiresReconsent: true,
      revision: 0,
    });
  });

  it('is current when all requested classes are consented at current policy version', () => {
    const record = {
      id: 'r1',
      policyVersion: CURRENT_POLICY_VERSION,
      dataClasses: ['video', 'audio'] as DataClass[],
      timestamp: 1000,
      productVersion: '1.0.0',
    };
    const result = evaluateCurrentConsent(record, ['video']);
    expect(result.isCurrent).toBe(true);
    expect(result.missingClasses).toEqual([]);
    expect(result.requiresReconsent).toBe(false);
  });

  it('flags missing classes not present in the record', () => {
    const record = {
      id: 'r1',
      policyVersion: CURRENT_POLICY_VERSION,
      dataClasses: ['video'] as DataClass[],
      timestamp: 1000,
      productVersion: '1.0.0',
    };
    const result = evaluateCurrentConsent(record, ['video', 'audio']);
    expect(result.missingClasses).toEqual(['audio']);
    expect(result.isCurrent).toBe(false);
  });

  it('invalidates only affected classes on an outdated policy version', () => {
    const record = {
      id: 'r1',
      policyVersion: 0,
      dataClasses: ['video', 'audio'] as DataClass[],
      timestamp: 1000,
      productVersion: '1.0.0',
    };
    const result = evaluateCurrentConsent(record, ['video', 'audio']);
    // Version 1's policyChanges table lists all classes as affected, so both are missing.
    expect(result.missingClasses.sort()).toEqual(['audio', 'video']);
  });
});

describe('getAffectedDataClasses', () => {
  it('returns empty when fromVersion >= toVersion', () => {
    expect(getAffectedDataClasses(2, 1)).toEqual([]);
    expect(getAffectedDataClasses(1, 1)).toEqual([]);
  });
});
```
Create `/Users/ananthan/Projects/extenstion/traceit/tests/unit/use-cases/consent/manage_consent.test.ts`:
```ts
import { describe, it, expect, vi } from 'vitest';
import { ManageConsentUseCase } from '../../../../src/use-cases/consent/manage_consent';
import type { ConsentRecord } from '../../../../src/policy/consent';

function makeRepo(initial?: ConsentRecord) {
  const saved: ConsentRecord[] = [];
  return {
    getLatestConsent: vi.fn(async () => initial),
    saveConsent: vi.fn(async (record: ConsentRecord) => { saved.push(record); }),
    saved,
  };
}

describe('ManageConsentUseCase', () => {
  it('checkConsent delegates to evaluateCurrentConsent via the repository', async () => {
    const repo = makeRepo(undefined);
    const uc = new ManageConsentUseCase(repo, () => '2.0.0');
    const result = await uc.checkConsent(['video']);
    expect(result.isCurrent).toBe(false);
    expect(repo.getLatestConsent).toHaveBeenCalled();
  });

  it('saveConsent populates exact record fields including productVersion', async () => {
    const repo = makeRepo();
    const uc = new ManageConsentUseCase(repo, () => '2.0.0');
    const { revision, persist } = uc.saveConsent(['video', 'audio']);
    await persist;
    expect(repo.saved).toHaveLength(1);
    expect(repo.saved[0]).toMatchObject({
      dataClasses: ['video', 'audio'],
      productVersion: '2.0.0',
    });
    expect(typeof revision).toBe('number');
  });

  it('produces strictly increasing revisions on rapid saves', () => {
    const repo = makeRepo();
    const uc = new ManageConsentUseCase(repo, () => '1.0.0');
    const r1 = uc.saveConsent(['video']).revision;
    const r2 = uc.saveConsent(['audio']).revision;
    expect(r2).toBeGreaterThan(r1);
  });
});
```
Create `/Users/ananthan/Projects/extenstion/traceit/tests/unit/infrastructure/persistence/indexeddb/consent_repository.test.ts` using the same `fake-indexeddb` pattern as `calibration_repository.test.ts` (inject `{ indexedDB, IDBKeyRange }` via the constructor):
```ts
import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { IndexedDBConsentRepository } from '../../../../../src/infrastructure/persistence/indexeddb/consent_repository';
import type { ConsentRecord } from '../../../../../src/policy/consent';

describe('IndexedDBConsentRepository', () => {
  let repo: IndexedDBConsentRepository;

  beforeEach(() => {
    repo = new IndexedDBConsentRepository();
  });

  it('returns undefined when no consent has been saved', async () => {
    expect(await repo.getLatestConsent()).toBeUndefined();
  });

  it('round-trips a saved consent record and returns the latest by timestamp', async () => {
    const older: ConsentRecord = { id: 'a', policyVersion: 1, dataClasses: ['video'], timestamp: 100, productVersion: '1.0.0' };
    const newer: ConsentRecord = { id: 'b', policyVersion: 1, dataClasses: ['video', 'audio'], timestamp: 200, productVersion: '1.0.0' };
    await repo.saveConsent(older);
    await repo.saveConsent(newer);
    const latest = await repo.getLatestConsent();
    expect(latest?.id).toBe('b');
  });
});
```
(Match exact import paths/constructor signature to whatever `calibration_repository.test.ts` uses for `fake-indexeddb` injection — read that file first since it is the working pattern referenced by the original 2-1 finding.)
- **Do NOT touch:** any production code in this fix — this finding is purely about missing tests.
- **Verification:** `npx vitest run --coverage src/policy/consent src/use-cases/consent src/infrastructure/persistence/indexeddb/consent_repository.ts` → all four files at or near 100%; then `yarn test` (full gate) should no longer list these files among the coverage failures. `chrome_storage_configuration_adapter.ts`'s remaining branch gap (87.87%) needs one added test case for the `chrome.runtime.lastError` path on `savePreferences` — inspect the adapter's `save`/`get` methods for the untested `lastError` branch and add a test that sets `chrome.runtime.lastError` before the callback fires.

---

### 2-21 — evaluateCurrentConsent still returns record.timestamp instead of the persisted monotonic revision

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** no
- **File:** `src/policy/consent/index.ts`, `src/use-cases/consent/manage_consent.ts`
- **Current code (manage_consent.ts lines 27-49) — the FIXED half:**
```ts
  private getNextRevision(): number {
    const now = Date.now();
    this.lastRevision = now > this.lastRevision ? now : this.lastRevision + 1;
    return this.lastRevision;
  }

  ...

  saveConsent(requestedClasses: DataClass[], productVersion?: string): { revision: number; persist: Promise<void> } {
    const revision = this.getNextRevision();
    const pVersion = productVersion ?? this.getProductVersion();

    const record: ConsentRecord & { revision?: number } = {
      id: crypto.randomUUID(),
      policyVersion: CURRENT_POLICY_VERSION,
      dataClasses: requestedClasses,
      timestamp: Date.now(),
      productVersion: pVersion,
      revision
    };

    return { 
      revision, 
      persist: this.repository.saveConsent(record) 
    };
  }
```
**Current code (policy/consent/index.ts lines 31-66) — the STILL-BROKEN half:**
```ts
export function evaluateCurrentConsent(
  record: ConsentRecord | undefined,
  requestedClasses: DataClass[]
): {
  isCurrent: boolean;
  missingClasses: DataClass[];
  requiresReconsent: boolean;
  revision: number;
} {
  if (!record) {
    return { isCurrent: false, missingClasses: requestedClasses, requiresReconsent: true, revision: 0 };
  }
  ...
  return {
    isCurrent: missingClasses.length === 0,
    missingClasses,
    requiresReconsent: missingClasses.length > 0,
    revision: record.timestamp
  };
}
```
- **What is wrong:** `saveConsent` now correctly returns a collision-free monotonic `revision` for its own immediate caller (fixing the same-millisecond collision for the value returned directly from `saveConsent`). But that monotonic value is stored on the persisted object only via an unofficial bolt-on field (`ConsentRecord & { revision?: number }` — `revision` is not part of the `ConsentRecord` interface declared in `policy/consent/index.ts:3-9`). `evaluateCurrentConsent` — which is what `ManageConsentUseCase.checkConsent` calls, and which is what feeds `popup_root.tsx`'s `consentRevision` state (`popup_root.tsx:113-119`, used in `handleStartRecording`'s `SourceSelectionRequest.consentRevision`) — still computes `revision: record.timestamp`, ignoring the stored monotonic `revision` field entirely.
- **Why it matters:** Any consent-revision value obtained via `checkConsent` (as opposed to the immediate return of `saveConsent`) is still `Date.now()`-based and therefore still collision-prone for rapid same-millisecond operations, and — more importantly — it no longer even matches the `revision` actually written to the record by `saveConsent`. The `consentRevision` used when a *previously consented, still-current* user clicks "Start recording" (the `isConsentCurrent` branch, `handleConsentAgree` is not called there) is sourced from `evaluateCurrentConsent`'s `revision: record.timestamp`, which can diverge from the `record.revision` that was actually generated at save time — the attemptId↔consentRevision binding passed to `SourceSelectionPort` no longer reliably identifies which persisted record it corresponds to.
- **Exact fix:** Promote `revision` to a first-class field on `ConsentRecord` in `src/policy/consent/index.ts`:
```ts
export interface ConsentRecord {
  readonly id: string;
  readonly policyVersion: number;
  readonly dataClasses: DataClass[];
  readonly timestamp: number;
  readonly productVersion: string;
  readonly revision: number;
}
```
Update `evaluateCurrentConsent`'s final return (same file, line ~64) to read the stored field instead of `timestamp`:
```ts
  return {
    isCurrent: missingClasses.length === 0,
    missingClasses,
    requiresReconsent: missingClasses.length > 0,
    revision: record.revision
  };
```
Update `manage_consent.ts`'s `saveConsent` to build a properly-typed record (drop the ad hoc intersection type now that `revision` is part of the interface):
```ts
  saveConsent(requestedClasses: DataClass[], productVersion?: string): { revision: number; persist: Promise<void> } {
    const revision = this.getNextRevision();
    const pVersion = productVersion ?? this.getProductVersion();

    const record: ConsentRecord = {
      id: crypto.randomUUID(),
      policyVersion: CURRENT_POLICY_VERSION,
      dataClasses: requestedClasses,
      timestamp: Date.now(),
      productVersion: pVersion,
      revision
    };

    return {
      revision,
      persist: this.repository.saveConsent(record)
    };
  }
```
- **Do NOT touch:** `getNextRevision()`'s monotonic-counter logic itself — already correct; only the type/consumption of the resulting value needed fixing.
- **Verification:** `yarn typecheck` → 0 new errors. Add a test: call `saveConsent(['video'])`, await persist, then call `checkConsent(['video'])` and assert the returned `revision` equals the `revision` returned by the original `saveConsent` call (not `Date.now()`-derived and not diverging).

---

### N2-1 — DATA_INVENTORY declares a 'debugger' permission that is neither in the manifest nor in the readiness adapter's audited allowlist

- **Status:** NEW
- **Severity:** medium
- **Requires human decision:** yes — what permission (if any) actually gates console/network/user-action capture at runtime; `debugger` may be a stale placeholder from an earlier design
- **File:** `src/policy/data_inventory/index.ts`, `src/infrastructure/chrome/probes/readiness_adapter.ts`, `public/manifest.json`
- **Current code (data_inventory/index.ts, four of six entries):**
```ts
  console: {
    dataClass: 'console',
    ...
    permissions: ['debugger'],
    ...
  },
  networkMetadata: {
    dataClass: 'networkMetadata',
    ...
    permissions: ['debugger'],
    ...
  },
  networkBodies: {
    dataClass: 'networkBodies',
    ...
    permissions: ['debugger'],
    ...
  },
  userActions: {
    dataClass: 'userActions',
    ...
    permissions: ['debugger'],
    ...
  },
```
**Current code (readiness_adapter.ts lines 19-32):**
```ts
const KNOWN_MANIFEST_PERMISSIONS = new Set<string>([
  'storage',
  'offscreen',
  'activeTab',
  'scripting',
  'tabCapture',
]);

function toManifestPermissions(permissions: string[]): chrome.runtime.ManifestPermission[] {
  return permissions.filter(
    (permission): permission is chrome.runtime.ManifestPermission =>
      KNOWN_MANIFEST_PERMISSIONS.has(permission),
  );
}
```
**Current code (public/manifest.json lines 7-13):**
```json
  "permissions": [
    "storage",
    "offscreen",
    "activeTab",
    "scripting",
    "tabCapture"
  ],
```
- **What is wrong:** `getRequiredPermissions` in `popup_root.tsx:47-59` collects `'debugger'` from `DATA_INVENTORY` whenever the user has console, networkMetadata, networkBodies, or userActions enabled, and passes it into `checkReadinessUseCase.execute(requiredPermissions, ...)`, which calls `readinessPort.probePermissions(requiredPermissions)`. `probePermissions` (readiness_adapter.ts:59-68) runs every permission through `toManifestPermissions`, which silently drops `'debugger'` because it is not in `KNOWN_MANIFEST_PERMISSIONS`. `public/manifest.json` never declares `debugger` in `permissions` or an `optional_permissions` array either, so even if it weren't filtered, `chrome.permissions.request({permissions:['debugger']})` would fail at runtime (Chrome requires optional-permission declaration in the manifest).
- **Why it matters:** For four of the six evidence-stream classes, the declared "permission needed" in the privacy disclosure (`DATA_INVENTORY[...].permissions`, which `ConsentView`/`ReadinessView` implicitly represent as accurate via `projectClassDisclosure`) is unenforceable and unrequestable. `checkReadinessUseCase`'s `permission_required` state can never fire for these streams regardless of actual grant status, silently defeating AC-1.2's per-stream permission gating for the majority of capture classes. This reproduces the spirit of finding 2-3 (permission derivation was fixed structurally, but the specific permission value plumbed through is inert for 4/6 classes).
- **Exact fix (pending the human decision on the real permission model):** If these captures do not actually require the `chrome.debugger` API (e.g. they're implemented via `scripting`/content-script injection instead), update `DATA_INVENTORY` to list the correct existing manifest permission (likely `'scripting'` or none, since `activeTab`+`scripting` are already unconditionally granted):
```ts
  console: {
    ...
    permissions: [],
    ...
  },
```
(repeat for `networkMetadata`, `networkBodies`, `userActions` as appropriate to how they're actually implemented). If `debugger` genuinely is required (e.g. Story 1.9's console capture uses the Chrome DevTools Protocol), add it to both the manifest and the adapter's allowlist:
```json
  "optional_permissions": ["debugger"],
```
```ts
const KNOWN_MANIFEST_PERMISSIONS = new Set<string>([
  'storage',
  'offscreen',
  'activeTab',
  'scripting',
  'tabCapture',
  'debugger',
]);
```
- **Do NOT touch:** the `tabCapture` entries for `video`/`audio` — those correctly correspond to a real, already-declared manifest permission.
- **Verification:** After picking a direction, `yarn typecheck` → 0 new errors; a test asserting `getRequiredPermissions({ ...DEFAULT_PREFERENCES, console: true })` produces only permission strings present in `KNOWN_MANIFEST_PERMISSIONS`/`manifest.json`, so `permission_required` can actually trigger/resolve for console capture in a real browser.

---

# 10. Chunk 3 — Session Clock / Capture Start / Console & Network Evidence (Stories 1-7 … 1-10)


All line numbers below are current (re-verified against working tree, not the stale review doc).

## Status table

| ID | Title (short) | Status | Evidence file:line |
|---|---|---|---|
| 3-1 | 'evidence' as any EventType | RESOLVED | src/use-cases/evidence/record_console_event.ts:12; record_network_event.ts:15 |
| 3-2 | EventMetadata missing fields | RESOLVED | src/domain/evidence/events/model.ts:23-31 |
| 3-3 | SW no RECORD_* listeners | RESOLVED | src/infrastructure/chrome/coordinator/service_worker.ts:43-82 |
| 3-4 | attachSource doesn't exist | RESOLVED | src/use-cases/session/start_capture.ts:171-176 |
| 3-5 | GetCaptureState hardcodes healthy | **PARTIAL** | src/use-cases/session/get_capture_state.ts:26-40; src/app/popup/popup_root.tsx:32 |
| 3-6 | AddMarker discards marker | RESOLVED | src/use-cases/session/hud_commands.ts:204-257 |
| 3-7 | HUD elapsed from Date.now() diff | **PARTIAL** | src/app/hud/App.tsx:81-83 |
| 3-8 | Media chunk startTime=endTime=Date.now() | RESOLVED | src/infrastructure/chrome/offscreen_host.ts:111-129; src/use-cases/evidence/record_media_chunk.ts:12-26 |
| 3-9 | Fetch awaits body before returning | RESOLVED | src/infrastructure/chrome/adapters/fetch_main_world.ts:144-164 |
| 3-10 | XHR outcome only success/error | RESOLVED | src/infrastructure/chrome/adapters/xhr_main_world.ts:141-150 |
| 3-11 | Missing same-origin/auth/consent gating | **PARTIAL** | src/infrastructure/chrome/adapters/fetch_main_world.ts:8-35; xhr_main_world.ts:9-36; src/policy/network.ts:177-207 |
| 3-12 | Body budget non-transactional | **OPEN** | src/use-cases/evidence/record_network_event.ts:7,19-38 |
| 3-13 | Truncation mislabeled | RESOLVED | src/use-cases/evidence/record_network_event.ts:23-38 |
| 3-14 | Terminal status 'ready' | RESOLVED | src/use-cases/session/hud_commands.ts:156 |
| 3-15 | No updateSessionStatus impl | RESOLVED | src/infrastructure/persistence/indexeddb/session_repository.ts:41-67 |
| 3-16 | localeCompare tie-break | RESOLVED | src/domain/evidence/clock/comparator.ts:27-29 |
| 3-17 | Dummy stamp hack | RESOLVED | src/infrastructure/chrome/coordinator/message_handler.ts:112-135 |
| 3-18 | Console self-capture string-prefix only | RESOLVED | src/infrastructure/chrome/adapters/console_main_world.ts:5,10-24 |
| 3-19 | No 256KiB budget / privacy policy | RESOLVED | src/infrastructure/chrome/adapters/console_serializer.ts:6,8,29-30 |
| 3-20 | startTime/endTime via Date.now() | **PARTIAL** | src/infrastructure/chrome/adapters/fetch_main_world.ts:60-61,115-116; src/domain/evidence/events/network.ts:13-25; src/use-cases/evidence/record_network_event.ts:40-53 |
| 3-21 | No event.source/version validation | **PARTIAL** | src/infrastructure/chrome/adapters/content_script_bridge.ts:8 |
| 3-22 | No sequence field forwarded | RESOLVED | src/infrastructure/chrome/adapters/content_script_bridge.ts:28-33,61-63; fetch_main_world.ts:121; xhr_main_world.ts:159 |
| 3-23 | unknown-as-TraceEvent cast | RESOLVED | src/use-cases/evidence/record_network_event.ts:40-53 |
| 3-24 | No readiness check / typed SESSION_ALREADY_ACTIVE | **PARTIAL** | src/use-cases/session/start_capture.ts:80-97 |
| 3-25 | startedAt via Date.now() | RESOLVED | src/use-cases/session/start_capture.ts:128-142 |
| 3-26 | Pause/Resume fire-and-forget | **PARTIAL** | src/use-cases/session/hud_commands.ts:32-63 |
| 3-27 | ondataavailable race | RESOLVED | src/infrastructure/chrome/offscreen_host.ts:90-95,111-126,132-149 |
| 3-28 | sanitizeUrl coupled to window | **PARTIAL** | src/policy/network.ts:65-74,90-99,117-144 |
| 3-29 | Naive substring redaction | RESOLVED | src/policy/network.ts:28-63 |
| 3-30 | Unused Error.stack | RESOLVED | src/infrastructure/chrome/adapters/console_main_world.ts:26-50,112-125 |
| 3-31 | Nested truncated flags dropped | **OPEN** | src/infrastructure/chrome/adapters/console_serializer.ts:106-160 |
| 3-32 | Symbol-keyed properties ignored | RESOLVED | src/infrastructure/chrome/adapters/console_serializer.ts:175-177 |
| 3-33 | XHR duplicate headers overwritten | RESOLVED | src/infrastructure/chrome/adapters/xhr_main_world.ts:63,73-79 |
| 3-34 | HudClient fabricates sourceEpoch | RESOLVED | src/infrastructure/chrome/content-bridge/hud_client.ts:24-52 |
| 3-35 | Console sequence never reset | RESOLVED | src/infrastructure/chrome/adapters/console_main_world.ts:7,52-56,150-151 |
| 3-36 | Detach sets flag false, not delete | RESOLVED | console_main_world.ts:149; fetch_main_world.ts:185; xhr_main_world.ts:198 |
| R-1 | SessionClockUseCase wrong arity | RESOLVED | src/infrastructure/chrome/coordinator/service_worker.ts:11,21,25; src/infrastructure/chrome/adapters/chrome_clock_port.ts:1-15 |
| R-7 | getCurrentOffset/getCurrentEpoch missing | RESOLVED | src/use-cases/evidence/session_clock.ts:42-55 |
| R-10 | SanitizedHeader import error | RESOLVED | src/infrastructure/chrome/adapters/fetch_main_world.ts:2; xhr_main_world.ts:2 |
| N3-1 | stamp() throws while paused → silent drop, no gap | NEW | src/use-cases/evidence/session_clock.ts:169-171 |
| N3-2 | isSameOrigin localhost bypass defeats cross-origin gate | NEW | fetch_main_world.ts:8-18; xhr_main_world.ts:9-19 |
| N3-3 | HUD elapsed ternary is dead code, timer never ticks | NEW | src/app/hud/App.tsx:81-83; src/infrastructure/chrome/content-bridge/hud_client.ts:2-9 |
| N3-4 | Dead ProducerContext pre-increments sequence (landmine, unused) | NEW | src/domain/evidence/clock/producer_context.ts:13-16 |

---

### 3-5 — GetCaptureStateUseCase health fallback still hardcoded

- **Status:** PARTIAL
- **Severity:** high
- **Requires human decision:** no
- **File:** `src/use-cases/session/get_capture_state.ts` (fallback), `src/app/popup/popup_root.tsx` (wiring)
- **Current code (get_capture_state.ts lines 5-40):**
```ts
export class GetCaptureStateUseCase {
  constructor(
    private sessionRepository: SessionRepository,
    private healthTracker?: HealthTracker
  ) {}

  async execute(): Promise<CaptureStateProjection> {
    const active = await this.sessionRepository.getActiveSession();
    if (!active) {
      return { session: null, health: null };
    }
    ...
    let health: CaptureHealthSummary;
    if (this.healthTracker) {
      health = this.healthTracker.getSummary();
    } else {
      const defaultStreams = [
        { streamId: 'console', status: 'healthy' as const, lastEventTimeMs: Date.now() },
        { streamId: 'network', status: 'healthy' as const, lastEventTimeMs: Date.now() },
        { streamId: 'action', status: 'healthy' as const, lastEventTimeMs: Date.now() },
        { streamId: 'media', status: 'healthy' as const, lastEventTimeMs: Date.now() },
      ];
      health = {
        isHealthy: true,
        streams: defaultStreams,
      };
    }

    return { session, health };
  }
}
```
- **Current code (popup_root.tsx line 32):**
```ts
const getCaptureStateUseCase = new GetCaptureStateUseCase(sessionRepository);
```
- **What is wrong:** `HealthTracker` class exists (`src/use-cases/session/health_tracker.ts`) but is never instantiated anywhere in the codebase (`grep -rln "new HealthTracker" src` → no matches). The popup constructs `GetCaptureStateUseCase` with only one argument, so `this.healthTracker` is always `undefined`, and `execute()` always takes the `else` branch, returning 4 fabricated `healthy` streams regardless of actual capture state.
- **Why it matters:** The popup/toolbar surfaces a health projection the user relies on to know capture is actually working (AC-1.8.5). It currently always says "healthy" even if console/network/media capture silently failed — the exact self-attestation bug the original finding described, now merely relocated to the constructor call site instead of the method body.
- **Exact fix:** Instantiate a real `HealthTracker`, wire it to receive per-stream events (or at minimum wire it up so a future increment can populate it), and pass it into `GetCaptureStateUseCase`. Minimal correct fix for this call site:
```ts
// in src/app/popup/popup_root.tsx, near line 32
import { HealthTracker } from '../../use-cases/session/health_tracker';
// ...
const healthTracker = new HealthTracker();
const getCaptureStateUseCase = new GetCaptureStateUseCase(sessionRepository, healthTracker);
```
  This alone does not populate real health data (that requires the service worker to record per-stream events into a persisted health record and the popup to read it — a larger wiring task spanning message_handler.ts and a health repository). At minimum, replace the `else` branch's `isHealthy: true` self-attestation with an honest `unknown` status so the UI does not lie:
```ts
    } else {
      health = {
        isHealthy: false,
        streams: [
          { streamId: 'console', status: 'unknown' as const, lastEventTimeMs: 0 },
          { streamId: 'network', status: 'unknown' as const, lastEventTimeMs: 0 },
          { streamId: 'action', status: 'unknown' as const, lastEventTimeMs: 0 },
          { streamId: 'media', status: 'unknown' as const, lastEventTimeMs: 0 },
        ],
      };
    }
```
  (Check `CaptureHealthSummary`/stream status union in `src/domain/session/projection.ts` supports `'unknown'` before using this literal — add it if missing.)
- **Do NOT touch:** the `session` object construction above the health block (lines 17-24) — unrelated and already correct.
- **Verification:** `yarn typecheck` → 0 errors. Add/inspect a test asserting `GetCaptureStateUseCase.execute()` without a healthTracker never returns `isHealthy: true`.

---

### 3-7 — HUD elapsed time ternary is dead code; timer never updates

- **Status:** PARTIAL
- **Severity:** high
- **Requires human decision:** no
- **File:** `src/app/hud/App.tsx`
- **Current code (lines 81-83):**
```tsx
  const elapsed = state.currentOffset !== undefined 
    ? state.currentOffset
    : (state.isPaused ? state.sessionOffsetAtCalibration : state.sessionOffsetAtCalibration);
```
- **What is wrong:** `HudState` (declared in `src/infrastructure/chrome/content-bridge/hud_client.ts:2-9`) has no `currentOffset` field, and nothing in `hud_client.ts` or `message_handler.ts` (`buildHudState`, `src/infrastructure/chrome/coordinator/message_handler.ts:112-135`) ever sets it — so `state.currentOffset` is always `undefined`. The ternary therefore always evaluates the false branch, which is itself `state.isPaused ? X : X` — both arms are the literal same expression `state.sessionOffsetAtCalibration`, so `elapsed` is always exactly `state.sessionOffsetAtCalibration`. That value is only refreshed when `TRACET_HUD_STATE_UPDATE` is broadcast, which `message_handler.ts:137-148` only does after a successful PAUSE/RESUME/STOP/MARKER command (`service_worker`/`message_handler` never calls `broadcastState()` on an interval). There is no `setInterval`/polling anywhere in `App.tsx`. Net effect: the HUD elapsed-time display is frozen between commands and never ticks up while actively recording.
- **Why it matters:** AC-1.7 requires the HUD to display a live, monotonically increasing elapsed time during capture. The prior bug (3-7) computed elapsed from `Date.now()` diffs, which at least ticked (incorrectly). The current code removed the wall-clock computation but never replaced it with a live-updating source, so the regression is now a frozen timer — arguably worse for the user (looks broken/stuck) even though the underlying value is no longer wall-clock-derived.
- **Exact fix:** Poll `client.getState()` on an interval while active, and drop the dead ternary:
```tsx
  const elapsed = state.sessionOffsetAtCalibration;
```
  And add a polling effect (place near the existing `useEffect` at line 20-24 in `src/app/hud/App.tsx`):
```tsx
  useEffect(() => {
    if (!state.isActive || state.isPaused) return;
    const interval = setInterval(() => {
      void client.getState().then(setState).catch(() => {});
    }, 250);
    return () => clearInterval(interval);
  }, [client, state.isActive, state.isPaused]);
```
  This requires `message_handler.ts`'s `buildHudState()` (already calls the real `getCurrentOffset()`/`getCurrentEpoch()` per R-7 fix) to be hit by `TRACET_HUD_GET_STATE` on each poll — which it already is (`message_handler.ts:28-33`), so no service-worker change is required, just the client-side poll.
- **Do NOT touch:** `message_handler.ts:112-135` (`buildHudState`) — it is already correct and does not need changes; do not re-add a `currentOffset` field to `HudState` as a workaround, since `sessionOffsetAtCalibration` from a fresh `getState()` call already carries the live value.
- **Verification:** `yarn typecheck` → 0 errors. Manually verify (or add a test with fake timers) that after `PAUSE`/`RESUME` are not invoked, `elapsed` increases across repeated `getState()` polls during an active session.

---

### 3-11 — Body-capture gating: consent flag never actually threaded through

- **Status:** PARTIAL
- **Severity:** high
- **Requires human decision:** no
- **File:** `src/infrastructure/chrome/adapters/fetch_main_world.ts`, `src/infrastructure/chrome/adapters/xhr_main_world.ts`, `src/policy/network.ts`
- **Current code (fetch_main_world.ts lines 31-35):**
```ts
function isEligibleForBodyCapture(urlStr: string, sanitizedHeaders: SanitizedHeader[]): boolean {
  if (!isSameOrigin(urlStr)) return false;
  if (isAuthEndpoint(urlStr)) return false;
  return isBodyCaptureAllowed(sanitizedHeaders);
}
```
(identical function in `xhr_main_world.ts:32-36`)
- **Current code (policy/network.ts lines 177-207, `isBodyCaptureAllowed` signature):**
```ts
export function isBodyCaptureAllowed(
  headers: SanitizedHeader[],
  contextOrUrl?: string | BodyCaptureContext,
  isConsented?: boolean,
  baseUrl?: string
): boolean {
  let url: string | undefined;
  let consented: boolean = true;
  ...
  if (url !== undefined) {
    if (!consented) return false;
    ...
```
- **What is wrong:** `isBodyCaptureAllowed` supports a `contextOrUrl`/`isConsented` parameter that gates capture on consent, but both adapters call it as `isBodyCaptureAllowed(sanitizedHeaders)` — a single argument. Since `contextOrUrl` is `undefined`, the function's `if (url !== undefined)` branch (which contains the only `!consented` check) never executes, so `consented` defaults to `true` and the consent gate is unconditionally bypassed. Same-origin/auth-endpoint checks *are* wired (via the adapter's own local `isSameOrigin`/`isAuthEndpoint`, called before `isBodyCaptureAllowed`), but consent is not.
- **Why it matters:** AC-1.10.3 requires explicit selected/current consent before any response/request body is read. Currently a body is captured purely on content-type + same-origin + non-auth-path, with zero consent awareness — a user who never consented to body capture (or revoked consent) still has bodies captured, violating NFR-9/NFR-10/AD-9.
- **Exact fix:** Thread an `isConsented` flag from the content script injection call down into the adapter, and pass it through. In `fetch_main_world.ts`:
```ts
// change function signature (was: export function injectMainWorldFetch(sessionId: string, nonce: string) {)
export function injectMainWorldFetch(sessionId: string, nonce: string, isConsented: boolean = false) {
```
  and change `isEligibleForBodyCapture`:
```ts
function isEligibleForBodyCapture(urlStr: string, sanitizedHeaders: SanitizedHeader[], isConsented: boolean): boolean {
  if (!isSameOrigin(urlStr)) return false;
  if (isAuthEndpoint(urlStr)) return false;
  return isBodyCaptureAllowed(sanitizedHeaders, urlStr, isConsented);
}
```
  and update every call site inside `injectMainWorldFetch` (lines 79, 97, 151) to pass `isConsented`, e.g. `isEligibleForBodyCapture(url, sanitizedReqHeaders, isConsented)`. Apply the identical change to `xhr_main_world.ts` (`injectMainWorldXHR(sessionId, nonce, isConsented)` and its 2 call sites at lines 90, 122). Then find wherever `injectMainWorldFetch`/`injectMainWorldXHR` are invoked from the content-script injection path (search `grep -rn "injectMainWorldFetch\|injectMainWorldXHR" src`) and pass the actual current-consent boolean for the `networkBodies`/`requestResponseBodies` data class at injection time.
- **Do NOT touch:** the same-origin/auth-endpoint checks (already correct) or `isBodyCaptureAllowed`'s existing multi-shape parameter handling (`string | BodyCaptureContext`) — it already supports what's needed, it's just uncalled with the right shape.
- **Verification:** `yarn typecheck` → 0 errors. Add a unit test instantiating the fetch/xhr adapters with `isConsented: false` and asserting `requestBody.status !== 'available'` even for a same-origin JSON POST.

---

### 3-12 — Session body budget still in-memory, non-transactional

- **Status:** OPEN
- **Severity:** high
- **Requires human decision:** yes — whether the budget ledger becomes a new IndexedDB store (schema/migration decision) or is folded into the existing session record with optimistic concurrency.
- **File:** `src/use-cases/evidence/record_network_event.ts`
- **Current code (lines 1-38):**
```ts
export class RecordNetworkEventUseCase {
  private sessionBodyTotals: Map<string, number> = new Map();

  constructor(
    private eventRepository: IndexedDBEventRepository,
    private sessionClock: SessionClockUseCase
  ) {}

  async execute(sessionId: string, producerId: string, sequence: number, payload: NetworkEventPayload): Promise<void> {
    const recordMeta = this.sessionClock.stamp(sessionId, producerId, sequence, 'network');
    const monotonicTime = recordMeta.sessionOffset;

    // Check body budget
    let currentTotal = this.sessionBodyTotals.get(sessionId) || 0;
    const reqSize = payload.requestBody?.size || 0;
    const resSize = payload.responseBody?.size || 0;
    
    if (currentTotal + reqSize + resSize > MAX_SESSION_BODY_SIZE) {
      ...
    } else {
      this.sessionBodyTotals.set(sessionId, currentTotal + reqSize + resSize);
    }
```
- **What is wrong:** unchanged from the original finding — `sessionBodyTotals` is a plain in-memory `Map` on the use-case instance. It is (a) lost whenever the MV3 service worker is evicted/restarted (common — SWs are killed after ~30s idle), (b) read-then-written non-atomically so concurrent `execute()` calls racing on the same `sessionId` can both pass the budget check before either commits, and (c) it only checks budget after the body has already been read in the page/adapter and shipped across the bridge — it cannot prevent the read, only relabel the stored event after the fact.
- **Why it matters:** AC-1.10.3's 10MiB session cap is not actually enforced across a realistic MV3 lifetime; a long session that gets its SW evicted resets the counter to 0 and can capture far more than 10MiB. This is unchanged from the original finding — genuinely still open, not a regression.
- **Exact fix:** Requires a human decision on storage shape (see above) before implementing; out of scope to hand-write without that decision, per instructions in the original finding. Documenting the current location precisely so a follow-up can implement: replace the `Map` with a durable per-session counter persisted via the existing `IndexedDBEventRepository`/`database.ts` transaction helpers (`runTransaction`), doing the compare-and-increment inside the same `rw` transaction as `appendEvent`.
- **Do NOT touch:** the `MAX_SESSION_BODY_SIZE` constant or the truncation/exclusion status logic below it (lines 23-38) — those are already correct (see 3-13, RESOLVED) and only the storage backing of `currentTotal` needs to change.
- **Verification:** N/A until the storage decision is made; once implemented, a test simulating two concurrent `execute()` calls whose combined body size exceeds `MAX_SESSION_BODY_SIZE` should show exactly one exclusion, not zero or two.

---

### 3-20 — Fetch/XHR startTime/endTime still Date.now(); monotonic readings captured but unused

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** no
- **File:** `src/infrastructure/chrome/adapters/fetch_main_world.ts`, `src/domain/evidence/events/network.ts`, `src/use-cases/evidence/record_network_event.ts`
- **Current code (fetch_main_world.ts lines 59-61, 115-116):**
```ts
  window.fetch = async function(...args: any[]): Promise<Response> {
    const startTime = Date.now();
    const startMonotonic = typeof performance !== 'undefined' ? performance.now() : 0;
```
```ts
        const endMonotonic = typeof performance !== 'undefined' ? performance.now() : 0;
        const endTime = Date.now();
```
- **Current code (network.ts lines 13-25, `NetworkEventPayload`):**
```ts
export interface NetworkEventPayload {
  api: NetworkEventType;
  method: string;
  url: string; // Sanitized
  status?: number;
  outcome: NetworkOutcome;
  requestHeaders: SanitizedHeader[];
  responseHeaders: SanitizedHeader[];
  requestBody?: { status: BodyStatus; data?: string | undefined; size: number; reason?: string | undefined };
  responseBody?: { status: BodyStatus; data?: string | undefined; size: number; reason?: string | undefined };
  startTime: number;
  endTime: number;
}
```
- **What is wrong:** The adapters now compute `startMonotonic`/`endMonotonic` via `performance.now()` and include them in the `postMessage` payload (`fetch_main_world.ts:134-135`, `xhr_main_world.ts:172-173`), but `NetworkEventPayload` never declares those fields, and `RecordNetworkEventUseCase.execute()` (`record_network_event.ts:40-53`) constructs the persisted `NetworkEvent` by passing the raw `payload` straight through — it never reads `startMonotonic`/`endMonotonic` or converts them into session-clock offsets. The persisted `startTime`/`endTime` fields remain the original `Date.now()` wall-clock values from lines 60 and 116. The monotonic readings are computed, transmitted, and then silently dropped.
- **Why it matters:** AC-1.10.1/AD-6 require request start/end to be reconcilable to the shared session clock. Wall-clock `Date.now()` values drift relative to the monotonic session offset used for every other event type (console, media, action), so a network event's displayed start/end cannot be reliably ordered against other streams during Review seek-to-event.
- **Exact fix:** Add the monotonic fields to the type and use them in the use case to compute session-relative start/end.
```ts
// src/domain/evidence/events/network.ts — add two optional fields to NetworkEventPayload
export interface NetworkEventPayload {
  api: NetworkEventType;
  method: string;
  url: string; // Sanitized
  status?: number;
  outcome: NetworkOutcome;
  requestHeaders: SanitizedHeader[];
  responseHeaders: SanitizedHeader[];
  requestBody?: { status: BodyStatus; data?: string | undefined; size: number; reason?: string | undefined };
  responseBody?: { status: BodyStatus; data?: string | undefined; size: number; reason?: string | undefined };
  startTime: number;
  endTime: number;
  startMonotonic?: number;
  endMonotonic?: number;
}
```
```ts
// src/use-cases/evidence/record_network_event.ts — inside execute(), before constructing `event`
const duration = (payload.endMonotonic ?? payload.startMonotonic ?? 0) - (payload.startMonotonic ?? 0);
const calibratedPayload: NetworkEventPayload = {
  ...payload,
  endTime: monotonicTime,
  startTime: monotonicTime - duration,
};
```
  then use `calibratedPayload` instead of `payload` in the `NetworkEvent` object built at lines 40-53 (`payload: calibratedPayload`). This mirrors the pattern already used correctly in `record_media_chunk.ts:16-26` for the equivalent media-chunk problem (3-8, RESOLVED) — reuse that approach for consistency.
- **Do NOT touch:** the body-budget logic (lines 18-38, see 3-12/3-13) or the `metadata` block (lines 43-51) — only the `payload.startTime`/`payload.endTime` need to change.
- **Verification:** `yarn typecheck` → 0 errors. Add a test asserting a `NetworkEvent`'s persisted `payload.startTime`/`endTime` fall within the session's monotonic offset range, not near `Date.now()`.

---

### 3-21 — content_script_bridge still allows event.source undefined/null through

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** no
- **File:** `src/infrastructure/chrome/adapters/content_script_bridge.ts`
- **Current code (line 8):**
```ts
    if (event.source !== undefined && event.source !== null && event.source !== window) return;
```
- **What is wrong:** The condition only rejects the message when `event.source` is a *defined, non-null* value that isn't `window`. If `event.source` is `undefined` or `null` (which can occur for synthetically dispatched `MessageEvent`s, e.g. `window.dispatchEvent(new MessageEvent('message', { data }))` without a `source`), the `return` is skipped and the message is processed anyway. The doc's originally-requested fix was a strict `event.source !== window` check with no exemption.
- **Why it matters:** AC-1.9/AC-17.1 requires validating window source before any persistence, specifically to prevent a hostile frame or injected script from spoofing evidence events. A crafted `postMessage`-alike call that omits `source` (trivial to construct) bypasses this specific check entirely, though the nonce/sessionId/type checks below it still apply as a secondary gate.
- **Exact fix:**
```ts
    if (event.source !== window) return;
```
  This is a straight replacement of line 8 — no other lines need to change. Verify no legitimate internal caller relies on a `source`-less event before applying (search `grep -rn "dispatchEvent(new MessageEvent" src` — if none found in production code, this is a pure tightening with no collateral impact).
- **Do NOT touch:** the origin check on the next line (`event.origin !== window.origin`) or the nonce/sessionId/version/sequence validation below it (lines 9-33) — all already correct.
- **Verification:** `yarn typecheck` → 0 errors. Add a test dispatching a `MessageEvent` with `source: null` (or omitted) and asserting the bridge listener does not forward it to `chrome.runtime.sendMessage`.

---

### 3-24 — coordinateStart still throws instead of returning typed SESSION_ALREADY_ACTIVE

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** yes — whether to change the public contract of `coordinateStart` from throw-based to return-based is a breaking API change for callers (popup, tests) and should be confirmed before making it.
- **File:** `src/use-cases/session/start_capture.ts`
- **Current code (lines 80-97):**
```ts
  async coordinateStart(request: SourceSelectionRequest, streamId: string): Promise<StartCaptureResult | void> {
    const active = await this.sessionRepository.getActiveSession();
    if (active) {
      this.coordinatorRevision = Math.max(this.coordinatorRevision, active.coordinatorRevision);
      const error: any = new Error('Capture already active');
      error.code = 'SESSION_ALREADY_ACTIVE';
      throw error;
    }

    // 1. Readiness check before consent (AC-1.8.1)
    if (this.readinessUseCase) {
      const readinessResult = await this.readinessUseCase.execute();
      if (readinessResult.readiness.kind !== 'ready') {
        const error: any = new Error('Readiness check failed');
        error.code = 'READINESS_FAILED';
        throw error;
      }
    }
```
- **What is wrong:** `StartCaptureOutcome` (lines 9-16) now correctly enumerates `'SESSION_ALREADY_ACTIVE' | 'READINESS_FAILED' | 'CONSENT_MISMATCH' | 'COORDINATOR_REVISION_MISMATCH' | ...` as a typed union, and `StartCaptureResult` wraps `{ outcome, session?, error? }` — the types for a proper typed-result API exist and are used for the success path (`return { outcome: 'SUCCESS', session }` at line 178). But every failure path (`SESSION_ALREADY_ACTIVE`, `READINESS_FAILED`, `CONSENT_MISMATCH`, `COORDINATOR_REVISION_MISMATCH`) still `throw`s an `Error` with a `.code` string property bolted on via `any`, rather than `return`ing `{ outcome: 'SESSION_ALREADY_ACTIVE' }` etc. The method's return type is `Promise<StartCaptureResult | void>`, which is itself a signal the throw/return split was never fully reconciled — a well-typed method should never need `| void`.
- **Why it matters:** AC-1.8.2 requires a duplicate-Start attempt to "return SESSION_ALREADY_ACTIVE" as a normal outcome, not as an exception. Callers must currently wrap every call in try/catch and inspect `err.code` (untyped `any`), which defeats the purpose of the `StartCaptureOutcome` union — TypeScript cannot verify callers handle all outcomes, and a caller that forgets a try/catch crashes instead of getting a typed failure result.
- **Exact fix:** Convert every throw to a typed return. Replace lines 80-113 with:
```ts
  async coordinateStart(request: SourceSelectionRequest, streamId: string): Promise<StartCaptureResult> {
    const active = await this.sessionRepository.getActiveSession();
    if (active) {
      this.coordinatorRevision = Math.max(this.coordinatorRevision, active.coordinatorRevision);
      return { outcome: 'SESSION_ALREADY_ACTIVE', error: 'Capture already active' };
    }

    // 1. Readiness check before consent (AC-1.8.1)
    if (this.readinessUseCase) {
      const readinessResult = await this.readinessUseCase.execute();
      if (readinessResult.readiness.kind !== 'ready') {
        return { outcome: 'READINESS_FAILED', error: 'Readiness check failed' };
      }
    }

    // 2. Consent check
    const consent = await this.consentUseCase.checkConsent([]);

    // Check if the consent revision we got matches what the popup had when it started
    if (!consent.isCurrent || consent.revision !== request.consentRevision) {
      return { outcome: 'CONSENT_MISMATCH', error: 'Revision mismatch after selection' };
    }

    if (this.coordinatorRevision !== request.coordinatorRevision) {
      return { outcome: 'COORDINATOR_REVISION_MISMATCH', error: 'Coordinator revision mismatch' };
    }
```
  and change the method signature's return type from `Promise<StartCaptureResult | void>` to `Promise<StartCaptureResult>` (shown above). Every existing caller that currently does `try { await coordinateStart(...) } catch (e) { if (e.code === 'SESSION_ALREADY_ACTIVE') ... }` must be updated to check `result.outcome` instead — search `grep -rn "coordinateStart" src` for call sites to update.
- **Do NOT touch:** the success path (lines 115-181) — it already returns the typed `StartCaptureResult` correctly and needs no change.
- **Verification:** `yarn typecheck` → 0 errors (this will surface any caller still using try/catch against `.code`, which must be fixed alongside). Existing tests for duplicate-start must be updated from `expect(...).rejects.toThrow()`/`.code` assertions to `expect(result.outcome).toBe('SESSION_ALREADY_ACTIVE')`.

---

### 3-26 — Pause/Resume: clock committed before offscreen outcome known, no rollback

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** no
- **File:** `src/use-cases/session/hud_commands.ts`
- **Current code (lines 32-63, `PauseCaptureUseCase`):**
```ts
export class PauseCaptureUseCase {
  constructor(private clock: SessionClockUseCase) {}

  async execute(): Promise<boolean> {
    try {
      if (this.clock.isPaused()) return true;
      await this.clock.pause();

      const offscreenOk = await new Promise<boolean>((resolve) => {
        if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
          resolve(true);
          return;
        }
        try {
          chrome.runtime.sendMessage({ type: 'TRACET_OFFSCREEN_PAUSE' }, () => {
            if (chrome.runtime.lastError) {
              resolve(false);
            } else {
              resolve(true);
            }
          });
        } catch {
          resolve(false);
        }
      });

      return offscreenOk;
    } catch {
      return false;
    }
  }
}
```
(identical shape in `ResumeCaptureUseCase`, lines 65-96)
- **What is wrong:** `await this.clock.pause()` runs and durably persists a pause boundary (`session_clock.ts:106-124`, writes to `repository.savePauseBoundary`) *before* the offscreen message round-trip is awaited. If `chrome.runtime.sendMessage({ type: 'TRACET_OFFSCREEN_PAUSE' })` fails (`chrome.runtime.lastError` set, e.g. offscreen document evicted), the method returns `false` — but the clock has already transitioned to paused and that pause boundary is already persisted. There is no compensating `this.clock.resume()`/rollback call in the catch/failure branch, and no gap/health record is written to note the desync.
- **Why it matters:** The original finding's core defect (silently swallowing `lastError` in an empty block, fire-and-forget) is fixed — the method now genuinely awaits and propagates the offscreen failure. But the remaining half of the fix ("record a gap/health event... only return success when both the clock and the offscreen recorder transitioned states") is not done: on offscreen failure the clock is left paused while the media stream keeps recording, silently desyncing the clock from the media timeline (AC-1.7.4), and the caller only learns "pause failed" with no indication the clock itself already moved.
- **Exact fix:** Roll back the clock pause on offscreen failure:
```ts
export class PauseCaptureUseCase {
  constructor(private clock: SessionClockUseCase) {}

  async execute(): Promise<boolean> {
    try {
      if (this.clock.isPaused()) return true;
      await this.clock.pause();

      const offscreenOk = await new Promise<boolean>((resolve) => {
        if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
          resolve(true);
          return;
        }
        try {
          chrome.runtime.sendMessage({ type: 'TRACET_OFFSCREEN_PAUSE' }, () => {
            if (chrome.runtime.lastError) {
              resolve(false);
            } else {
              resolve(true);
            }
          });
        } catch {
          resolve(false);
        }
      });

      if (!offscreenOk) {
        // Roll back the clock pause so clock and media stream stay in sync
        await this.clock.resume().catch(() => {});
        return false;
      }

      return true;
    } catch {
      return false;
    }
  }
}
```
  Apply the mirrored change to `ResumeCaptureUseCase` (roll back with `this.clock.pause()` on offscreen resume failure).
- **Do NOT touch:** the `chrome.runtime.sendMessage` callback wiring itself (already correctly propagates `lastError` — that part is RESOLVED) — only add the rollback after `offscreenOk` is known.
- **Verification:** `yarn typecheck` → 0 errors. Add a test mocking `chrome.runtime.sendMessage` to invoke its callback with `lastError` set, then assert `clock.isPaused()` is `false` after `PauseCaptureUseCase.execute()` returns `false`.

---

### 3-28 — policy/network.ts still references `window` as a fallback

- **Status:** PARTIAL
- **Severity:** low
- **Requires human decision:** no
- **File:** `src/policy/network.ts`
- **Current code (lines 65-74, representative — same pattern repeated at lines 90-99 and 117-144):**
```ts
export function isSameOrigin(url: string, baseUrl?: string): boolean {
  try {
    const base = baseUrl ?? (typeof window !== 'undefined' && window.location ? window.location.href : 'http://localhost');
    const parsedUrl = new URL(url, base);
    const parsedBase = new URL(base);
    return parsedUrl.origin === parsedBase.origin;
  } catch {
    return false;
  }
}
```
- **What is wrong:** `isSameOrigin`, `isAuthEndpoint`, and `sanitizeUrl` all now accept an optional `baseUrl` parameter (the doc's suggested fix), but each one still falls back to reading `window.location.href` directly when `baseUrl` is omitted — and as shown in finding 3-11/N3-2, the actual adapter call sites (`fetch_main_world.ts`, `xhr_main_world.ts`) never pass `baseUrl` to `sanitizeUrl` (see `fetch_main_world.ts:125`: `url: sanitizeUrl(url)`), so the `window` fallback path is the one always exercised in production. `src/policy/*` is architecturally meant to be DOM-free/pure so it can be unit tested and reused outside a page context (e.g. in the service worker, which has no `window`).
- **Why it matters:** This is an architecture-conformance issue (AD referenced in the original finding) rather than a functional bug in the browser context (the adapters do run inside the page's main world where `window` exists, so `isSameOrigin`/`sanitizeUrl` do work correctly today). But `policy/network.ts` cannot be safely imported/unit-tested from a non-DOM context (e.g. the service worker, or Node-based unit tests without a `window` shim) without triggering the `typeof window !== 'undefined'` branch silently falling back to `'http://localhost'`, which could mask bugs in tests.
- **Exact fix:** Have the adapters pass `window.location.href` explicitly as `baseUrl` on every call, and keep the `policy/network.ts` fallback only as a defensive last resort (already acceptable given the `typeof window` guard). Minimal, low-risk fix — update the 3 call sites in `fetch_main_world.ts` (lines 125, and the two `isSameOrigin`/`isAuthEndpoint` local-function calls) and 3 in `xhr_main_world.ts` similarly, e.g.:
```ts
// fetch_main_world.ts:125
url: sanitizeUrl(url, window.location.href),
```
  This is optional/low-priority polish; the higher-value fix is N3-2 below (the adapters' local `isSameOrigin` — not `policy/network.ts`'s — has the actual bypass bug).
- **Do NOT touch:** the `isSensitiveQueryParam`/`SENSITIVE_QUERY_PATTERNS`/`SENSITIVE_EXACT_KEYS` logic (lines 28-63, see 3-29 RESOLVED) — unrelated and correct.
- **Verification:** `yarn typecheck` → 0 errors. No behavior change expected in-browser; a Node-context unit test importing `policy/network.ts` without a `window` global should still pass.

---

### 3-31 — ConsoleSerializer still drops nested truncated flags

- **Status:** OPEN
- **Severity:** low
- **Requires human decision:** no
- **File:** `src/infrastructure/chrome/adapters/console_serializer.ts`
- **Current code (array branch, lines 106-119 — same pattern in Set at 122-137, Map at 139-161, object at 170-205):**
```ts
      if (Array.isArray(val)) {
        let truncated = val.length > MAX_MEMBERS;
        const items = [];
        const slice = val.slice(0, MAX_MEMBERS);
        for (const item of slice) {
          if (ctx.accumulatedBytes >= MAX_EVENT_BYTES) {
            truncated = true;
            break;
          }
          const itemRes = this.serializeValue(item, depth + 1, ctx);
          if (itemRes.truncated) truncated = true;
          items.push(itemRes.value);
        }
        return { type: 'object', value: items, ...(truncated && { truncated }) };
      }
```
- **What is wrong:** `items.push(itemRes.value)` stores only the nested `SerializedArgument`'s `.value`, discarding its own `type` and `truncated` fields. The container's own `truncated` flag is correctly OR'd up (`if (itemRes.truncated) truncated = true`), so Review can tell *that something inside* was truncated, but not *which specific nested member* — the per-item `truncated: true` marker itself never survives into `items[]`. Unchanged from the original finding despite the 3-19/256KiB and 3-32/symbol-key work landing in the same file.
- **Why it matters:** AC-1.9.2 requires bounded placeholders/truncation classifications to be visible per-item so a reviewer can tell which specific nested value was clipped versus which are complete. Currently a 200-element array where item #50 was itself a giant truncated string looks identical (aside from the coarse container-level flag) to one where nothing inside was truncated.
- **Exact fix:** Push the full `SerializedArgument` object for nested members instead of only `.value`, for all four container branches (array, Set, Map value entries, and plain-object property values):
```ts
      if (Array.isArray(val)) {
        let truncated = val.length > MAX_MEMBERS;
        const items = [];
        const slice = val.slice(0, MAX_MEMBERS);
        for (const item of slice) {
          if (ctx.accumulatedBytes >= MAX_EVENT_BYTES) {
            truncated = true;
            break;
          }
          const itemRes = this.serializeValue(item, depth + 1, ctx);
          if (itemRes.truncated) truncated = true;
          items.push(itemRes);
        }
        return { type: 'object', value: items, ...(truncated && { truncated }) };
      }
```
  (change is `items.push(itemRes)` instead of `items.push(itemRes.value)`). Apply the same `push(itemRes)` instead of `push(itemRes.value)` change to the `Set` branch (line 133: `items.push(itemRes.value)` → `items.push(itemRes)`), the `Map` branch (lines 156: `entries.push([keyRes.value, valRes.value])` → `entries.push([keyRes, valRes])`), and the plain-object branch (line 198: `obj[keyStr] = itemRes.value;` → `obj[keyStr] = itemRes;`).
  **Note:** this changes the shape of `SerializedArgument.value` for containers from `any[]`/`Record<string,any>` of raw values to arrays/records of full `SerializedArgument` objects — this is a payload shape change that Review's rendering code must also handle. Check `grep -rn "\.args\[" src` / any Review-side console-event renderer before landing, since it now needs to unwrap `.value` at render time for nested items too.
- **Do NOT touch:** the top-level `args.map(arg => this.serializeValue(arg, 0, ctx))` in `serialize()` (line 25) — top-level arguments already return the full `SerializedArgument` shape correctly; only nested container members lose it today.
- **Verification:** `yarn typecheck` → 0 errors. A test serializing `[{a: 'x'.repeat(20000)}]` (a nested string that individually exceeds `MAX_STRING_LENGTH`) should show `truncated: true` on the specific nested item's `SerializedArgument`, not just on the outer array.

---

### N3-1 — sessionClock.stamp() throws while paused for non-lifecycle events → evidence silently dropped, no gap recorded

- **Status:** NEW
- **Severity:** high
- **Requires human decision:** no
- **File:** `src/use-cases/evidence/session_clock.ts` (root cause), with silent-drop symptoms in `src/use-cases/evidence/record_console_event.ts`, `record_network_event.ts`, `record_media_chunk.ts`, `src/domain/evidence/clock/producer_context.ts` (`RecordInteractionEventsUseCase` at `src/use-cases/evidence/record_interaction_events.ts`), and the message dispatch in `src/infrastructure/chrome/coordinator/message_handler.ts`.
- **Current code (session_clock.ts lines 165-186, `stamp`):**
```ts
  stamp(sessionId: string, producerId: string, producerSequence: number, eventType: EventType): RecordMetadata {
    if (!this.currentCalibration) {
      throw new SessionClockError('Cannot stamp before calibration');
    }
    if (this.isPaused() && eventType !== 'lifecycle') {
      throw new SessionClockError('Cannot stamp non-lifecycle events while paused');
    }
    ...
```
- **Current code (record_console_event.ts lines 11-13, no guard around `stamp()`):**
```ts
  async execute(sessionId: string, producerId: string, sequence: number, payload: ConsoleEventPayload): Promise<void> {
    const recordMeta = this.sessionClock.stamp(sessionId, producerId, sequence, 'console');
```
- **Current code (message_handler.ts lines 61-69, no try/catch around the use-case call):**
```ts
    if (message.type === 'RECORD_CONSOLE_EVENT') {
      if (this.recordConsoleUc) {
        const sid = message.sessionId || sessionId;
        const pid = message.producerId || 'console';
        await this.recordConsoleUc.execute(sid, pid, message.sequence, message.data || message.payload);
        return { success: true };
      }
      return { success: false, reason: 'unhandled_record_console' };
    }
```
- **What is wrong:** `SessionClockUseCase.stamp()` intentionally throws `SessionClockError` for any non-`'lifecycle'` event type while the session is paused (this is a deliberate guard, presumably meant to prevent stamping events with a stale/frozen offset during pause). However, pausing only stops the *media recorder* — the content-script console/network/interaction listeners (`console_main_world.ts`, `fetch_main_world.ts`, `xhr_main_world.ts`, `interaction_main_world.ts`) are never told to stop capturing, so `postMessage`s (and therefore `RECORD_CONSOLE_EVENT`/`RECORD_NETWORK_EVENT`/`RECORD_ACTION_EVENT`/`RECORD_NAVIGATION_EVENT`/`RECORD_MEDIA_CHUNK_METADATA` messages) keep arriving at the service worker while paused. Every one of `RecordConsoleEventUseCase.execute`, `RecordNetworkEventUseCase.execute`, `RecordMediaChunkUseCase.execute`, and `RecordInteractionEventsUseCase.append` calls `this.sessionClock.stamp(...)` with zero try/catch around it. When paused, this throws synchronously inside the `async` method, which becomes a rejected promise. `message_handler.ts`'s per-message-type branches (lines 61-109) do not catch it either — the rejection propagates up to `handleMessage`'s caller in `service_worker.ts:57-64`, which does `.catch(err => sendResponse({ success: false, error: String(err) }))`. So the sender (content script) gets a generic failure response, but **the event itself is discarded** — never persisted, and no gap/health record is written anywhere to note a console/network/action event was lost during the pause window.
- **Why it matters:** This directly contradicts AC-1.7.4 (pause-boundary semantics should produce a clean, accounted-for gap, not silent data loss) and the Story 1.9/1.10 requirement that evidence capture during an active tab remains complete — a tester who pauses recording to skip an irrelevant section, then resumes, will silently lose any console/network activity that happened to be in-flight at the exact moment of pause (a race that's easy to hit given async `postMessage` delivery), with no indication in Review that anything was dropped.
- **Exact fix:** Two complementary changes. First, make the four use cases tolerate the paused-guard exception gracefully instead of letting it propagate as an unhandled rejection, in `src/use-cases/evidence/record_console_event.ts`:
```ts
import type { ConsoleEventPayload, TraceEvent } from '../../domain/evidence/events/model';
import type { IndexedDBEventRepository } from '../../infrastructure/persistence/indexeddb/event_repository';
import type { SessionClockUseCase, SessionClockError } from './session_clock';

export class RecordConsoleEventUseCase {
  constructor(
    private eventRepository: IndexedDBEventRepository,
    private sessionClock: SessionClockUseCase
  ) {}

  async execute(sessionId: string, producerId: string, sequence: number, payload: ConsoleEventPayload): Promise<void> {
    let recordMeta;
    try {
      recordMeta = this.sessionClock.stamp(sessionId, producerId, sequence, 'console');
    } catch {
      // Session is paused (or not yet calibrated) — drop this event rather than
      // crash the message handler. TODO: record a gap/health note instead of a silent drop.
      return;
    }

    const event: TraceEvent = {
      id: `${sessionId}:${producerId}:${sequence}`,
      type: 'console',
      metadata: {
        sessionId,
        sessionOffset: recordMeta.sessionOffset,
        producerId,
        producerSequence: sequence,
        calibrationId: recordMeta.calibrationId,
        sourceEpoch: recordMeta.sourceEpoch,
        eventType: recordMeta.eventType ?? 'console'
      },
      payload
    };

    await this.eventRepository.appendEvent(event);
  }
}
```
  Apply the identical `try { stamp(...) } catch { return; }` guard to `RecordNetworkEventUseCase.execute` (`src/use-cases/evidence/record_network_event.ts:14-15`), `RecordMediaChunkUseCase.execute` (`src/use-cases/evidence/record_media_chunk.ts:11-12`), and `RecordInteractionEventsUseCase.append` (`src/use-cases/evidence/record_interaction_events.ts:25-26`). Second — flagging, not fixing here, since it requires a design decision — whoever picks this up should also decide whether to record a lightweight "N events dropped during pause" note per stream so Review can surface it; that is a larger change spanning the health/gap-journal subsystem and should be scoped separately.
- **Do NOT touch:** the guard itself inside `session_clock.ts:169-171` (`if (this.isPaused() && eventType !== 'lifecycle') throw ...`) — that guard is correct and intentional; the fix belongs in the callers, not in loosening the clock's own invariant.
- **Verification:** `yarn typecheck` → 0 errors. Add a test that calls `sessionClock.pause()` then `RecordConsoleEventUseCase.execute(...)` and asserts the promise resolves (does not reject) and `eventRepository.appendEvent` was not called.

---

### N3-2 — Adapter isSameOrigin unconditionally treats localhost/127.0.0.1 as same-origin, bypassing the cross-origin body-capture gate

- **Status:** NEW
- **Severity:** high
- **Requires human decision:** no
- **File:** `src/infrastructure/chrome/adapters/fetch_main_world.ts`, `src/infrastructure/chrome/adapters/xhr_main_world.ts`
- **Current code (fetch_main_world.ts lines 8-18, identical in xhr_main_world.ts lines 9-19):**
```ts
function isSameOrigin(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr, window.location.href);
    if (!window.location.origin || window.location.origin === 'null' || window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')) {
      return true; // Allow in local / test environments
    }
    return parsed.origin === window.location.origin;
  } catch {
    return false;
  }
}
```
- **What is wrong:** Whenever the *page being captured* is itself served from a hostname containing `localhost` or `127.0.0.1` (or has no meaningful origin), the function returns `true` **unconditionally** — without even checking whether `parsed.origin` (the request's target URL) matches `window.location.origin` (the page's own origin). This is not "same-origin detection with a localhost exception" — it is "same-origin check fully disabled whenever the host page happens to be local." Any tester using Tracet against a local dev server (an extremely common case — `localhost:3000`, `127.0.0.1:8080`, etc., which is exactly where a QA/dev tester is most likely to be recording) has cross-origin request/response bodies captured as if same-origin, including bodies sent to entirely different third-party origins the local page happens to call (analytics endpoints, API gateways, CDNs) — as long as they pass the content-type allowlist and aren't classified as an auth endpoint.
- **Why it matters:** This is exactly the cross-origin body-capture protection that finding 3-11 was supposed to add (AC-1.10.3 requires cross-origin bodies excluded), reintroduced as a bypass in the very same fix. It is also the most likely-to-trigger case in practice: internal/QA testing of Tracet itself, or of any app under active development, happens overwhelmingly on `localhost`. The comment `// Allow in local / test environments` suggests this was added to make tests pass rather than as a deliberate product decision — this looks like a test-convenience shortcut that leaked into production adapter code.
- **Exact fix:** Remove the origin-value-based bypass; only fall back to "allow" when the origin genuinely cannot be determined (e.g. `file://` pages, or `window.location.origin === 'null'` for a sandboxed iframe), never based on the *value* of the origin being a local hostname:
```ts
function isSameOrigin(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr, window.location.href);
    if (!window.location.origin || window.location.origin === 'null') {
      return true; // No determinable origin (e.g. sandboxed frame / file://) — cannot classify, default allow
    }
    return parsed.origin === window.location.origin;
  } catch {
    return false;
  }
}
```
  Apply the identical change to `xhr_main_world.ts:9-19`. If local-environment testing genuinely needs a bypass (e.g. for the project's own Playwright/e2e tests), that should be injected as an explicit test-only flag passed into `injectMainWorldFetch`/`injectMainWorldXHR` rather than baked into the shared origin-comparison logic that also runs against real user traffic.
- **Do NOT touch:** the `isAuthEndpoint` function immediately below it, or `isEligibleForBodyCapture` — both are correct and unaffected by this change.
- **Verification:** `yarn typecheck` → 0 errors. Add a test setting `window.location.href` to `http://localhost:3000/` and asserting `isSameOrigin('http://analytics.example.com/collect')` returns `false` (currently returns `true`).

---

### N3-3 — HUD timer frozen (duplicate finding cross-reference)

See **3-7** above — this is the same underlying defect (`App.tsx:81-83`), documented there in full rather than duplicated here.

---

### N3-4 — Dead ProducerContext class pre-increments sequence (landmine, currently unused)

- **Status:** NEW
- **Severity:** low
- **Requires human decision:** no
- **File:** `src/domain/evidence/clock/producer_context.ts`
- **Current code (lines 4-17, entire file):**
```ts
import type { SessionClockUseCase } from '../../../use-cases/evidence/session_clock';
import type { EventType, RecordMetadata } from './model';

export class ProducerContext {
  private sequence = 0;

  constructor(
    public readonly sessionId: string,
    public readonly producerId: string,
    private clockUseCase: SessionClockUseCase
  ) {}

  stamp(eventType: EventType): RecordMetadata {
    this.sequence++;
    return this.clockUseCase.stamp(this.sessionId, this.producerId, this.sequence, eventType);
  }
}
```
- **What is wrong:** `stamp()` pre-increments (`this.sequence++;` then uses `this.sequence`), so the very first call stamps with `producerSequence = 1`, not `0`. Every other producer-sequence source in the codebase starts at `0` (post-increment pattern: `console_main_world.ts:85` `sequence: sequence++`, `fetch_main_world.ts:121`, `xhr_main_world.ts:159`, `hud_commands.ts:217` `this.producerSequence++`). Confirmed via `grep -rln "ProducerContext" src` that this class has **zero usages anywhere in the codebase** — it is dead code, not currently wired into any producer.
- **Why it matters:** If a future story wires this class in as "the" shared producer-sequence helper (its name/shape strongly suggests that was the intent — a reusable per-producer sequence+stamp helper to replace the copy-pasted `sequence++` pattern scattered across adapters), the off-by-one would immediately create a permanent phantom gap: `event_repository.ts`'s watermark logic expects the first event from a new producer at sequence `0`; receiving `1` first makes the watermark logic treat sequence `0` as perpetually missing/out-of-order. Flagging now, before it's adopted, is cheaper than debugging it after three producers depend on it.
- **Exact fix:** Change to post-increment so the first stamped sequence is `0`, consistent with every other producer in the codebase:
```ts
  stamp(eventType: EventType): RecordMetadata {
    const seq = this.sequence++;
    return this.clockUseCase.stamp(this.sessionId, this.producerId, seq, eventType);
  }
```
- **Do NOT touch:** the constructor or field declarations — only the `stamp()` method body changes.
- **Verification:** `yarn typecheck` → 0 errors. Add (or note this as a candidate for) a unit test asserting `new ProducerContext(sid, pid, clock).stamp('console').producerSequence === 0` on the first call.

---

# 11. Chunk 4 — User Actions / Media / Stable IDs / HUD / Capture Health (Stories 1-11 … 1-15)


## Status table

| ID | Title (short) | Status | Evidence file:line |
|---|---|---|---|
| 4-1 | Typed input values captured without consent gating | PARTIAL | src/policy/interaction.ts:18-32; src/infrastructure/chrome/adapters/interaction_main_world.ts:63,73 |
| 4-2 | Full DOM textContent / raw URL persisted | RESOLVED | src/policy/interaction.ts:9-16,34-50 |
| 4-3 | Idempotent retry broken (UUID ids, no hash, no conflict) | RESOLVED | src/use-cases/evidence/record_interaction_events.ts:29; src/use-cases/evidence/record_media_chunk.ts:29; src/infrastructure/persistence/indexeddb/event_repository.ts:205-280 |
| 4-4 | Gap/overflow handling + terminal-gap not implemented | RESOLVED | src/infrastructure/persistence/indexeddb/event_repository.ts:70-162; src/use-cases/session/start_capture.ts:161-165 |
| 4-5 | Out-of-order + replay produces duplicate stored events | RESOLVED | src/infrastructure/persistence/indexeddb/event_repository.ts:171-181 (grouping), 205-280 (dedup by id + hash) |
| 4-6 | producerId never sent from main world | RESOLVED | src/infrastructure/chrome/adapters/interaction_main_world.ts:19,45; src/infrastructure/chrome/adapters/content_script_bridge.ts:53,63-65 |
| 4-7 | Module-level sequence counter not reset | RESOLVED | src/infrastructure/chrome/adapters/interaction_main_world.ts:33-37,201-205 |
| 4-8 | Offscreen document integration broken end-to-end | RESOLVED | src/infrastructure/chrome/adapters/chrome_recorder_adapter.ts:3; src/infrastructure/chrome/offscreen-recorder/main.ts:1; src/infrastructure/chrome/offscreen_host.ts:17-45 |
| 4-9 | AddMarkerUseCase doesn't persist marker / hardcoded seq 0 | RESOLVED | src/use-cases/session/hud_commands.ts:204-257 |
| 4-10 | Health transitions never durably persisted; 5s bound unmet | RESOLVED (see N4-1 for overwrite caveat) | src/use-cases/session/health_tracker.ts:7,218-235; src/infrastructure/persistence/indexeddb/stream_health_repository.ts |
| 4-11 | HUD never receives health updates (message-type mismatch) | RESOLVED | src/use-cases/session/health_tracker.ts:209-216; src/infrastructure/chrome/content-bridge/hud_client.ts:71-89 |
| 4-12 | record_media_chunk mutates caller's metadata | RESOLVED (see N4-2 for negative-duration edge case) | src/use-cases/evidence/record_media_chunk.ts:15-26 |
| 4-13 | Media blob and metadata event not committed atomically | OPEN (decision needed, unchanged) | src/infrastructure/chrome/offscreen_host.ts:151-204; src/use-cases/evidence/record_media_chunk.ts:43 |
| 4-14 | load/reload/BFCache navigation not captured | PARTIAL | src/infrastructure/chrome/adapters/interaction_main_world.ts:130-135,163-164 |
| 4-15 | Scroll handler trailing-debounce, not throttle | RESOLVED | src/infrastructure/chrome/adapters/interaction_main_world.ts:85-86,99-118 |
| 4-16 | Module globals spoofable; no source check on bridge | PARTIAL | src/infrastructure/chrome/adapters/interaction_main_world.ts:4,20; src/infrastructure/chrome/adapters/content_script_bridge.ts:8 |
| 4-17 | EventMetadata drops calibrationId/sourceEpoch/eventType | RESOLVED | src/domain/evidence/events/model.ts:22-29; src/use-cases/evidence/record_interaction_events.ts:31-39 |
| 4-18 | ChromeRecorderAdapter uses offscreen.hasDocument() | RESOLVED | src/infrastructure/chrome/adapters/chrome_recorder_adapter.ts:7-37 |
| 4-19 | HUD ignores command results; no pending/failure UI | RESOLVED | src/app/hud/App.tsx:57-75,100-107 |
| 4-20 | Binding HUD controls missing; More options no-op | PARTIAL | src/ui/components/recorder_control_bar.tsx:110-124; src/app/hud/App.tsx:26-55,91-99 |
| 4-21 | Per-stream status text / aria-live announcements missing | RESOLVED (see N4-3 for re-announce caveat) | src/ui/components/capture_health.tsx:60-67,94-98 |
| 4-22 | HealthTracker.recordEvent resurrects stopped stream | RESOLVED | src/use-cases/session/health_tracker.ts:106-109,142-147 |
| 4-23 | lastEventTimeMs wall-clock; not_started aggregated as healthy | PARTIAL | src/use-cases/session/health_tracker.ts:112-114 (fixed), 190-196 (still open) |
| 4-24 | check_limits lastWarning non-durable; reason discarded | RESOLVED | src/use-cases/session/check_limits.ts:24-56,84-108 |
| 4-25 | Test coverage doesn't exercise AC-17/AC-14 | RESOLVED | tests/repository/indexeddb_event_repository.test.ts:26-161; tests/unit/infrastructure/chrome/adapters/interaction_main_world.test.ts:23-156 |
| R-2 | RECORD_ACTION_EVENT has no SW handler | RESOLVED | src/infrastructure/chrome/coordinator/service_worker.ts:30,43-53; src/infrastructure/chrome/coordinator/message_handler.ts:81-99 |
| R-3 | AddMarkerUseCase stamps with 'evidence' as any | RESOLVED | src/use-cases/session/hud_commands.ts:218 (`'marker'`, not `'evidence' as any`) |
| R-4 | AddMarker production wiring uses random UUID fallback | RESOLVED | src/infrastructure/chrome/coordinator/service_worker.ts:31 (passes `recordInteractionUseCase` as 4th arg) |
| N4-1 | StreamHealthRepository.put overwrites transition history | NEW | src/infrastructure/persistence/indexeddb/stream_health_repository.ts:31-40 |
| N4-2 | record_media_chunk can produce negative calibrated duration | NEW | src/use-cases/evidence/record_media_chunk.ts:15-26 |
| N4-3 | Capture-health aria-live re-announces all streams on any transition | NEW | src/ui/components/capture_health.tsx:60-67 |

---

### 4-1 — Typed input values captured without consent gating

- **Status:** PARTIAL
- **Severity:** medium (downgraded from high: password/file are hard-excluded and the default behavior is now "never capture" rather than "always capture", so the worst-case leak is closed; but the intended feature — capturing typed values when explicitly consented — is unreachable)
- **Requires human decision:** no
- **File:** src/infrastructure/chrome/adapters/interaction_main_world.ts
- **Current code (lines 54-75):**
```ts
  const clickHandler = (e: MouseEvent) => {
    const el = e.target as Element;
    if (!el) return;
    
    // Ignore internal tracet HUD elements
    if (el.closest && el.closest('[data-tracet-hud]')) return;

    emitEvent('TRACET_ACTION_EVENT', {
      action: 'click',
      target: deriveTargetDescriptor(el)
    });
  };

  const submitHandler = (e: SubmitEvent) => {
    const el = e.target as Element;
    if (!el) return;

    emitEvent('TRACET_ACTION_EVENT', {
      action: 'submit',
      target: deriveTargetDescriptor(el)
    });
  };
```
- **What is wrong:** `src/policy/interaction.ts`'s `deriveTargetDescriptor(el, policy?)` correctly gates `value` behind `policy?.allowTypedValues && policy?.isConsented` and hard-excludes password/file inputs. But every call site in `interaction_main_world.ts` (the only two call sites in the repo — see `grep -rn deriveTargetDescriptor src/`) invokes `deriveTargetDescriptor(el)` with **no second argument**, so `policy` is always `undefined` and `value` is never captured, even when the tester has explicitly opted into typed-value capture and is currently consented. There is no plumbing anywhere from the content bridge / consent store into `injectMainWorldInteraction` to supply a `TypedValuePolicy`.
- **Why it matters:** The AC-14.2/14.3 requirement is two-sided: never capture without consent, AND capture when explicitly selected + consented. Currently the feature is permanently off, which is safe but non-functional — testers who select "capture typed values" get nothing, silently. This is a product-correctness gap, not a safety gap.
- **Exact fix:**
  1. Add a `producerId`-adjacent parameter to `injectMainWorldInteraction` for the typed-value policy, and thread it through to a closure the handlers can read:
```ts
export function injectMainWorldInteraction(
  sessionId: string,
  nonce: string,
  producerId: string = 'interaction-main-world',
  typedValuePolicy?: import('../../../policy/interaction').TypedValuePolicy
) {
  // ... existing body ...
  const clickHandler = (e: MouseEvent) => {
    const el = e.target as Element;
    if (!el) return;
    if (el.closest && el.closest('[data-tracet-hud]')) return;
    emitEvent('TRACET_ACTION_EVENT', {
      action: 'click',
      target: deriveTargetDescriptor(el, typedValuePolicy)
    });
  };

  const submitHandler = (e: SubmitEvent) => {
    const el = e.target as Element;
    if (!el) return;
    emitEvent('TRACET_ACTION_EVENT', {
      action: 'submit',
      target: deriveTargetDescriptor(el, typedValuePolicy)
    });
  };
```
  2. Find the caller that invokes `injectMainWorldInteraction(sessionId, nonce, producerId)` (search `grep -rn injectMainWorldInteraction src/`) and pass the actual policy sourced from the session's consent/config record (allowTypedValues from the tester's stream selection, isConsented + consentRevision from the current consent record).
- **Do NOT touch:** `deriveTargetDescriptor`'s password/file hard-exclusion logic (`src/policy/interaction.ts:25-32`) — that must stay unconditional regardless of policy.
- **Verification:** `yarn typecheck` → 0 new errors. Add/inspect a test in `tests/unit/infrastructure/chrome/adapters/interaction_main_world.test.ts` that calls `injectMainWorldInteraction` with a policy where `allowTypedValues: true, isConsented: true` and asserts a text-input click emits `target.value`; and one with no policy asserting `target.value` is `undefined`.

---

### 4-14 — load/reload/BFCache navigation not captured; no pageshow listener

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** no
- **File:** src/infrastructure/chrome/adapters/interaction_main_world.ts
- **Current code (lines 128-135, 163-164):**
```ts
  const popstateHandler = () => notifyNav('popstate', window.location.href);
  const hashchangeHandler = () => notifyNav('hashchange', window.location.href);
  const loadHandler = () => notifyNav('load', window.location.href);
  const pageshowHandler = (e: PageTransitionEvent) => {
    if (e.persisted) {
      notifyNav('load', window.location.href);
    }
  };
```
```ts
  window.addEventListener('load', loadHandler);
  window.addEventListener('pageshow', pageshowHandler as EventListener);
```
- **What is wrong:** A `pageshow` listener was added (closing part of the gap), but `pageshowHandler` calls `notifyNav('load', ...)` for a BFCache restore (`e.persisted === true`) — the exact same `navigationType` string used by the plain `load` event. `NavigationType` in `src/domain/evidence/events/user_interaction.ts` includes both `'load'` and presumably a distinct BFCache marker is expected per the story (AD-8), but there is no `'bfcache_restore'` (or similar) value ever emitted — a full document load and a BFCache restore are indistinguishable downstream. There is also no re-validation of the injection generation/nonce on `pageshow.persisted` (the story's teardown/reinjection idempotency requirement for BFCache), and no `pagehide` listener to mark the page as evicted.
- **Why it matters:** AC-14.4/14.5 and AD-8 require BFCache boundaries to be captured distinctly from a fresh load — consumers of the evidence trail (replay/review UI) cannot tell "user reloaded the page" from "browser restored the page from back-forward cache" even though these represent very different execution contexts (BFCache restore does NOT re-run page scripts/module init).
- **Exact fix:**
```ts
  const popstateHandler = () => notifyNav('popstate', window.location.href);
  const hashchangeHandler = () => notifyNav('hashchange', window.location.href);
  const loadHandler = () => notifyNav('load', window.location.href);
  const pageshowHandler = (e: PageTransitionEvent) => {
    if (e.persisted) {
      notifyNav('bfcache_restore', window.location.href);
    }
  };
```
  Also update `NavigationType` in `src/domain/evidence/events/user_interaction.ts` to include `'bfcache_restore'` alongside the existing `'load' | 'reload' | 'pushState' | 'replaceState' | 'popstate' | 'hashchange'` union (exact current union should be read from that file before editing — add the new literal without removing existing ones).
- **Do NOT touch:** the `pushState`/`replaceState` monkey-patch logic (lines 137-155) — unrelated and already correct.
- **Verification:** `yarn typecheck` → 0 errors. Add a test firing a `pageshow` event with `persisted: true` on `window` and assert the emitted `TRACET_NAVIGATION_EVENT` payload has `navigationType: 'bfcache_restore'`, distinct from a plain `load` event's `navigationType: 'load'`.

---

### 4-16 — Module globals spoofable by hostile page; no source check on bridge messages

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** no
- **File:** src/infrastructure/chrome/adapters/interaction_main_world.ts (lines 4, 20-21) and src/infrastructure/chrome/adapters/content_script_bridge.ts (line 8)
- **Current code — interaction_main_world.ts:4,20-21:**
```ts
const INJECTED_FLAG = '__TRACET_INTERACTION_INJECTED__';
const INJECTED_SYMBOL = Symbol.for('__TRACET_INTERACTION_INJECTED__');
```
```ts
  if ((window as any)[INJECTED_SYMBOL] || (window as any)[INJECTED_FLAG]) return;
  (window as any)[INJECTED_FLAG] = true;
```
- **What is wrong:** A `Symbol`-keyed guard was added, but it uses `Symbol.for(...)` (the **global symbol registry**, keyed by the same string `'__TRACET_INTERACTION_INJECTED__'`) rather than a private, non-guessable `Symbol()`. A hostile page can retrieve the exact same symbol via `Symbol.for('__TRACET_INTERACTION_INJECTED__')` and pre-set `window[thatSymbol] = true` before the extension injects, blocking capture. Worse, the code still checks and sets the **plain string property** `INJECTED_FLAG` (`'__TRACET_INTERACTION_INJECTED__'`) as an `||`-alternative guard (line 20) and unconditionally writes to it (line 21) — a hostile page pre-setting `window.__TRACET_INTERACTION_INJECTED__ = true` still blocks injection entirely, exactly as the original finding described.
- **Content_script_bridge.ts:8:**
```ts
    if (event.source !== undefined && event.source !== null && event.source !== window) return;
```
This is closer to correct than before but still wrong: when `event.source` is `null` or `undefined` (which occurs for some crafted/relayed postMessage calls), the check is skipped and the message is accepted. The fix note in the original finding explicitly says `event.source === window` should be **required**, not merely checked-when-present.
- **Why it matters:** AD-2 treats the main-world injection surface as attacker-controlled (the page being recorded may be hostile/compromised). A page-level script can (a) block capture entirely by pre-seeding the well-known string/symbol keys, or (b) — via the bridge's lenient source check — post a spoofed `TRACET_ACTION_EVENT`/`TRACET_NAVIGATION_EVENT` with `source` unset in some edge cases and get it forwarded to the service worker as authentic user-action evidence.
- **Exact fix — interaction_main_world.ts:**
```ts
const INJECTED_SYMBOL = Symbol('tracet-interaction-injected'); // NOT Symbol.for — must not be guessable via the global registry
```
Remove `INJECTED_FLAG` entirely and all references to it (`(window as any)[INJECTED_FLAG]`) in `injectMainWorldInteraction` and `detachMainWorldInteraction`; rely solely on the closure-scoped `INJECTED_SYMBOL` (module-private, unguessable since `Symbol()` — not `Symbol.for()` — is never inserted into the global registry, so a hostile page cannot construct an equal symbol reference).
```ts
export function injectMainWorldInteraction(sessionId: string, nonce: string, producerId: string = 'interaction-main-world') {
  if ((window as any)[INJECTED_SYMBOL]) return;
  try {
    Object.defineProperty(window, INJECTED_SYMBOL, {
      value: true,
      writable: true,
      configurable: true,
      enumerable: false,
    });
  } catch {
    (window as any)[INJECTED_SYMBOL] = true;
  }
  // ... rest unchanged ...
```
And in `detachMainWorldInteraction`, remove the `(window as any)[INJECTED_FLAG] = false;` line and the `!(window as any)[INJECTED_FLAG]` half of its guard condition, leaving only the symbol check.
- **Exact fix — content_script_bridge.ts:8:**
```ts
    if (event.source !== window) return;
```
- **Do NOT touch:** the nonce/sessionId/version/sequence validation immediately following (lines 9-33 of content_script_bridge.ts) — unrelated and already correct.
- **Verification:** `yarn typecheck` → 0 errors. `yarn test tests/unit/infrastructure/chrome/adapters/interaction_main_world.test.ts` and the bridge's own test suite should still pass; add a test that sets `window[Symbol.for('__TRACET_INTERACTION_INJECTED__')] = true` before calling `injectMainWorldInteraction` and asserts injection still proceeds (proves the guessable-registry attack is closed). Add a bridge test posting a message with `source: null`-like dispatch (e.g. via a detached iframe's `contentWindow.postMessage` proxied so `event.source` reads as something other than `window`) and assert it is rejected.

---

### 4-20 — Binding HUD controls missing; 'More options' button is a no-op

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** no — but see note on scope below
- **File:** src/ui/components/recorder_control_bar.tsx and src/app/hud/App.tsx
- **Current code — recorder_control_bar.tsx:110-124:**
```tsx
        {onMoreOptions && (
          <>
            <div className="mx-1 h-4 w-px bg-hud-border" aria-hidden="true" />
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full text-hud-muted-foreground hover:bg-hud-surface-subtle hover:text-hud-foreground"
              onClick={onMoreOptions}
              aria-label="More options"
              title="More options"
            >
              <MoreVerticalIcon className="h-4 w-4" />
            </Button>
          </>
        )}
```
- **Current code — App.tsx:91-99 (the only place `RecorderControlBar` is rendered):**
```tsx
      <RecorderControlBar
        elapsedTimeMs={Math.max(0, elapsed)}
        isPaused={state.isPaused}
        onPause={() => void handleCommand('PAUSE')}
        onResume={() => void handleCommand('RESUME')}
        onStop={() => void handleCommand('STOP')}
        onMarker={() => void handleCommand('MARKER')}
        health={state.health}
      />
```
- **What is wrong:** The inert-button violation of AC-6.5 ("invalid actions omitted, not disabled") is fixed — since `onMoreOptions` is never passed by the only call site, the button is correctly omitted rather than rendered-but-broken. Arrow-key HUD movement with 16px safe-margin clamping IS now implemented (`App.tsx:26-55`). However, the Story 1.14 task list requires four HUD shell controls: **Move** (done), **Hide recording controls**, **Keyboard shortcuts** (a help surface), and **Report a capture problem** — none of the latter three exist anywhere in `src/app/hud/` or `src/ui/components/recorder_control_bar.tsx`. There is also no visible/keyboard-reachable "restore" affordance if the HUD is ever hidden (moot today since Hide isn't implemented, but will be needed once it is).
- **Why it matters:** Three of four required HUD shell controls from the story's task list are simply absent — a tester has no way to hide the HUD, see keyboard shortcuts, or report a capture problem from the recording overlay. This is a scope gap, not a bug in what exists.
- **Exact fix:** This requires new UI (a menu/dropdown, a hide-state + restore affordance, a shortcuts help panel, and a report-problem action wired to whatever feedback channel the product defines) — too large to spell out as a literal diff without the report/feedback destination decided. Recommended shape:
  1. In `App.tsx`, add `const [hudHidden, setHudHidden] = useState(false);` and a small pill/restore button rendered when `hudHidden` is true (positioned at `position` state, keyboard-focusable, e.g. `<button onClick={() => setHudHidden(false)} aria-label="Restore recording controls">...</button>`).
  2. Add an `onMoreOptions` handler in `App.tsx` that toggles a local `menuOpen` boolean; render a small `<div role="menu">` with three `role="menuitem"` buttons: Hide (sets `hudHidden`), Keyboard shortcuts (opens a `role="dialog"` listing the Arrow-key/Home bindings from lines 29-51), Report a capture problem (until a feedback destination is decided, this can open `chrome.runtime.getURL('assets/workspace.html#/feedback')` or similar — **decision needed** on the actual destination/telemetry for "Report a capture problem").
  3. Pass `onMoreOptions={() => setMenuOpen(o => !o)}` to `<RecorderControlBar>`.
- **Do NOT touch:** the existing Pause/Resume/Marker/Stop button wiring (`recorder_control_bar.tsx:63-108`) or the arrow-key movement logic (`App.tsx:26-55`) — both are correct and unrelated.
- **Verification:** `yarn typecheck` → 0 errors. Manual/E2E: HUD renders with a visible "More options" affordance; clicking it reveals Hide/Keyboard shortcuts/Report; Hide removes the control bar and shows a restore affordance reachable by Tab; Keyboard shortcuts panel lists the Arrow-key bindings.

---

### 4-23 — lastEventTimeMs uses Date.now() not the monotonic clock; not_started aggregated as healthy

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** no
- **File:** src/use-cases/session/health_tracker.ts
- **Current code (lines 99-125, showing the fixed half):**
```ts
  public recordEvent(streamId: string, _event?: TraceEvent, monotonicNow?: number): void {
    let health = this.streams.get(streamId);
    if (!health) {
      health = { streamId, status: 'not_started', lastEventTimeMs: null };
      this.streams.set(streamId, health);
    }

    // AC-7.3 / AC-7.7 / 4-22: Do not transition out of stopped (a terminal state)
    if (health.status === 'stopped') {
      return;
    }

    const previousStatus = health.status;
    const now = monotonicNow ?? this.clockPort.getMonotonicTime();
    health.lastEventTimeMs = now;
    this.lastEventWatermarks.set(streamId, now);
    health.status = 'healthy';
    health.failureCause = undefined;
```
- **Current code (lines 190-202, the still-broken half):**
```ts
  public getSummary(): CaptureHealthSummary {
    const streamArray = Array.from(this.streams.values());
    const hasDegraded = streamArray.some((s) => s.status === 'degraded');
    const isHealthy =
      streamArray.length > 0 &&
      !hasDegraded &&
      streamArray.every((s) => s.status === 'healthy' || s.status === 'stopped' || s.status === 'not_started');

    return {
      isHealthy,
      streams: streamArray,
    };
  }
```
- **What is wrong:** The `Date.now()` half of this finding is fixed — `recordEvent` now stores `monotonicNow ?? this.clockPort.getMonotonicTime()` (a monotonic/calibrated value, not wall-clock), which resolves NTP-skew and worker-restart-drift concerns for the timestamp itself. The second half is unchanged: `getSummary()`'s `isHealthy` predicate still treats `'not_started'` as an acceptable state via the `every(...)` clause, so a session where every stream is still `not_started` (nothing has produced a single event yet) reports `isHealthy: true` — a false all-clear at session start, identical to the original finding.
- **Why it matters:** AC-7.1/7.2 requires the health surface to represent actual stream state; collapsing "never produced an event" into "healthy" misrepresents a session that may be completely non-functional (e.g., a permission was silently denied and no stream ever started) as fully healthy, which is exactly the self-attestation failure mode called out elsewhere in the review (see doc's 3-5/5-24 "GetCaptureStateUseCase fallback still hardcodes isHealthy:true").
- **Exact fix:**
```ts
  public getSummary(): CaptureHealthSummary {
    const streamArray = Array.from(this.streams.values());
    const hasDegraded = streamArray.some((s) => s.status === 'degraded');
    const hasNotStarted = streamArray.some((s) => s.status === 'not_started');
    const isHealthy =
      streamArray.length > 0 &&
      !hasDegraded &&
      !hasNotStarted &&
      streamArray.every((s) => s.status === 'healthy' || s.status === 'stopped');

    return {
      isHealthy,
      streams: streamArray,
    };
  }
```
  Note: this changes observable behavior at session start (a fresh session with all streams `not_started` will now report `isHealthy: false` until the first event lands on every stream). Confirm this matches the product's intended "start of session" UX before shipping — if a grace period is wanted instead, that is a **decision needed** (not implemented here).
- **Do NOT touch:** `recordEvent`'s `stopped`-is-terminal guard (lines 106-109) or `markStopped`'s create-if-missing behavior (lines 142-147) — both already correctly fixed per 4-22.
- **Verification:** `yarn typecheck` → 0 errors. Add/update a `health_tracker` unit test: `initializeStreams(['console','network'])` then immediately `getSummary()` should now return `isHealthy: false`; after `recordEvent('console', ...)` and `recordEvent('network', ...)` for both streams, `getSummary()` should return `isHealthy: true`.

---

### N4-1 — StreamHealthRepository.put overwrites transition history (no durable audit trail)

- **Status:** NEW
- **Severity:** low
- **Requires human decision:** no
- **File:** src/infrastructure/persistence/indexeddb/stream_health_repository.ts
- **Current code (lines 31-40):**
```ts
  async recordTransition(record: StreamHealthRecord): Promise<void> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      await db.dexie.transaction('rw', db.dexie.table('streamHealth'), async () => {
        await db.dexie.table('streamHealth').put(record);
      });
    } finally {
      db.close();
    }
  }
```
And in `src/use-cases/session/health_tracker.ts:218-231`:
```ts
  private persistTransition(health: StreamHealth, causeCode?: string): void {
    const record: StreamHealthRecord = {
      id: `${this.sessionId}:${health.streamId}`,
      sessionId: this.sessionId,
      streamId: health.streamId,
      status: health.status,
      lastEventTimeMs: health.lastEventTimeMs,
      failureCause: health.failureCause,
      causeCode: causeCode ?? health.failureCause,
      interval: this.timeoutMs,
      sequence: ++this.sequence,
      revision: 1,
      updatedAt: Date.now(),
    };
    void this.repository.recordTransition(record).catch(() => {
      // Non-blocking persistence error handling
    });
  }
```
- **What is wrong:** Every transition record uses the fixed id `${sessionId}:${streamId}` and is written with `.put()` (upsert), so each new transition **overwrites** the previous one in the `streamHealth` store — only the single latest state per stream survives. There is no append-only history, and `revision` is hardcoded to the literal `1` on every write (never incremented), so even the one surviving record can't be used to detect staleness or ordering.
- **Why it matters:** AC-7.3/7.7 requires transitions to be durably recorded; an audit/replay/review UI that wants to show the full health timeline for a stream (e.g. "degraded at offset X, recovered at offset Y") has no way to reconstruct that — only the final state is ever retrievable via `getStreamHealth(sessionId)`. This doesn't break the primary Capture Health popover (which only needs current state), but it silently discards evidence the story's durability language implies should be kept.
- **Exact fix:**
```ts
  private persistTransition(health: StreamHealth, causeCode?: string): void {
    const record: StreamHealthRecord = {
      id: `${this.sessionId}:${health.streamId}:${this.sequence + 1}`,
      sessionId: this.sessionId,
      streamId: health.streamId,
      status: health.status,
      lastEventTimeMs: health.lastEventTimeMs,
      failureCause: health.failureCause,
      causeCode: causeCode ?? health.failureCause,
      interval: this.timeoutMs,
      sequence: ++this.sequence,
      revision: this.sequence,
      updatedAt: Date.now(),
    };
    void this.repository.recordTransition(record).catch(() => {
      // Non-blocking persistence error handling
    });
  }
```
  And update `restoreFromRepository` (lines 52-74) to pick the **latest** record per `streamId` (highest `sequence`) rather than assuming one row per stream, since `getStreamHealth` will now return the full history:
```ts
  public async restoreFromRepository(sessionId: string): Promise<void> {
    this.sessionId = sessionId;
    try {
      const records = await this.repository.getStreamHealth(sessionId);
      if (records.length > 0) {
        const latestByStream = new Map<string, StreamHealthRecord>();
        for (const record of records) {
          const existing = latestByStream.get(record.streamId);
          if (!existing || (record.sequence ?? 0) > (existing.sequence ?? 0)) {
            latestByStream.set(record.streamId, record);
          }
        }
        this.streams.clear();
        for (const record of latestByStream.values()) {
          this.streams.set(record.streamId, {
            streamId: record.streamId,
            status: record.status,
            lastEventTimeMs: record.lastEventTimeMs,
            failureCause: record.failureCause,
          });
          if (record.lastEventTimeMs !== null) {
            this.lastEventWatermarks.set(record.streamId, record.lastEventTimeMs);
          }
        }
        this.emit();
      }
    } catch {
      // Ignore repository error on restore
    }
  }
```
- **Do NOT touch:** `IndexedDBStreamHealthRepository.getStreamHealth` (lines 42-50) — no change needed there, it already returns all matching rows; the fix is purely about writing unique ids and reading the max-sequence row per stream.
- **Verification:** `yarn typecheck` → 0 errors. Add a `health_tracker` test: call `recordFailure('console', 'x')` then `recordEvent('console', ...)`, then call `repository.getStreamHealth(sessionId)` directly and assert it returns 2 rows (not 1) for the `console` stream with increasing `sequence`.

---

### N4-2 — record_media_chunk can produce a negative calibrated duration for malformed producer metadata

- **Status:** NEW
- **Severity:** low
- **Requires human decision:** no
- **File:** src/use-cases/evidence/record_media_chunk.ts
- **Current code (lines 11-26):**
```ts
  async execute(sessionId: string, producerId: string, metadata: MediaChunkMetadata): Promise<void> {
    const recordMeta = this.sessionClock.stamp(sessionId, producerId, metadata.sequence, 'media');
    const monotonicTime = recordMeta.sessionOffset;

    // Do not mutate the input metadata object (AC-15.1 / Finding 4-12)
    const duration = metadata.endTime - metadata.startTime;
    const calibratedMetadata: MediaChunkMetadata & {
      originalStartTime?: number;
      originalEndTime?: number;
    } = {
      ...metadata,
      startTime: monotonicTime - duration,
      endTime: monotonicTime,
      originalStartTime: metadata.startTime,
      originalEndTime: metadata.endTime
    };
```
- **What is wrong:** `duration` is computed directly from producer-supplied `metadata.endTime - metadata.startTime` with no validation. If a producer (offscreen recorder, under a bug or clock hiccup) ever supplies `metadata.endTime < metadata.startTime`, `duration` is negative, and the calibrated `startTime = monotonicTime - duration` becomes **greater than** `endTime` (`= monotonicTime`) — i.e. the persisted, calibrated chunk has `startTime > endTime`, an inverted interval that downstream review/timeline code is unlikely to expect.
- **Why it matters:** A negative-duration media chunk would render incorrectly (or crash) in any review-timeline UI that assumes `startTime <= endTime`, and would corrupt duration-based aggregate stats (e.g. total recorded media time) since a negative interval could subtract rather than add.
- **Exact fix:**
```ts
  async execute(sessionId: string, producerId: string, metadata: MediaChunkMetadata): Promise<void> {
    const recordMeta = this.sessionClock.stamp(sessionId, producerId, metadata.sequence, 'media');
    const monotonicTime = recordMeta.sessionOffset;

    // Do not mutate the input metadata object (AC-15.1 / Finding 4-12)
    const duration = Math.max(0, metadata.endTime - metadata.startTime);
    const calibratedMetadata: MediaChunkMetadata & {
      originalStartTime?: number;
      originalEndTime?: number;
    } = {
      ...metadata,
      startTime: monotonicTime - duration,
      endTime: monotonicTime,
      originalStartTime: metadata.startTime,
      originalEndTime: metadata.endTime
    };
```
- **Do NOT touch:** the `originalStartTime`/`originalEndTime` preservation (already correct per 4-12's fix) — keep persisting the raw producer-supplied values unmodified for diagnostics even though the calibrated duration is clamped.
- **Verification:** `yarn typecheck` → 0 errors. Add a test calling `execute` with `metadata.startTime > metadata.endTime` and assert the persisted event's `payload.startTime <= payload.endTime`.

---

### N4-3 — Capture-health aria-live region re-announces all streams on every single transition

- **Status:** NEW
- **Severity:** low
- **Requires human decision:** no
- **File:** src/ui/components/capture_health.tsx
- **Current code (lines 60-67):**
```tsx
  const overallStatus: StreamStatus = health.isHealthy ? 'healthy' : health.streams.some(s => s.status === 'stopped') ? 'stopped' : 'degraded';
  const liveAnnouncement = `Overall capture status: ${overallStatus}. ${health.streams.map(s => `${s.streamId} is ${s.status.replace('_', ' ')}`).join('. ')}`;

  return (
    <>
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>
```
- **What is wrong:** The `aria-live` region's text content is the concatenation of **every** stream's current status, rebuilt on every render of `CaptureHealthPopover`. Because `HealthTracker.emit()` only fires on an actual transition (already gated correctly upstream — see `health_tracker.ts:121-124`), this isn't a flood of spurious announcements, but when stream A transitions, the announced sentence also restates stream B, C, D's unchanged status, since the live region's content is the full joined string, not a diff. Screen readers announce the entire new text of an `aria-live` region when it changes, so an unrelated stream's status gets re-spoken every time any other stream transitions. There is also no dedup key (`{stream}:{revision}`) as the original fix guidance specified, so if `getSummary()` ever returns a semantically-identical snapshot object twice in a row (e.g. two `emit()` calls from redundant broadcasts), the identical string won't even re-trigger AT announcement (some screen readers require the DOM text to actually change) — but more importantly it isn't validated to be a NEW transition, just "these two snapshots differ."
- **Why it matters:** AC-NFR-16.1 requires each transition to be "announced exactly once." Re-announcing every stream's unchanged status alongside the one that actually transitioned is noisy for AT (assistive technology) users and violates the "exactly once per transition" intent, even though it doesn't violate "at least once."
- **Exact fix:** Track only the diff since the last announced snapshot and announce a single sentence describing just the stream(s) that changed:
```tsx
import { useEffect, useRef, useState } from 'react';
// ... existing imports ...

export function CaptureHealthPopover({ health }: CaptureHealthPopoverProps) {
  const previousStatusesRef = useRef<Map<string, StreamStatus>>(new Map());
  const [transitionAnnouncement, setTransitionAnnouncement] = useState('');

  useEffect(() => {
    if (!health) return;
    const changed: string[] = [];
    for (const s of health.streams) {
      const prev = previousStatusesRef.current.get(s.streamId);
      if (prev !== s.status) {
        changed.push(`${s.streamId} is ${s.status.replace('_', ' ')}`);
      }
      previousStatusesRef.current.set(s.streamId, s.status);
    }
    if (changed.length > 0) {
      setTransitionAnnouncement(changed.join('. '));
    }
  }, [health]);

  if (!health) {
    // ... existing unchanged block ...
  }

  const overallStatus: StreamStatus = health.isHealthy ? 'healthy' : health.streams.some(s => s.status === 'stopped') ? 'stopped' : 'degraded';

  return (
    <>
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {transitionAnnouncement}
      </div>
```
- **Do NOT touch:** the per-stream row rendering (lines 91-106) which already correctly shows icon + status text — that part of 4-21 is fully resolved and unrelated to the announcement dedup issue.
- **Verification:** `yarn typecheck` → 0 errors. Add a React Testing Library test: render with `health` prop having stream A `healthy`/stream B `healthy`; rerender with stream A `degraded` (B unchanged); assert the aria-live region's text mentions only stream A's new status, not stream B.

---

# 12. Chunk 5 — Pause/Stop/Limits/Storage/Recovery/Review (Stories 1-16 … 1-22)


Verified against current working-tree source (uncommitted fixes on top of the 2026-08-24 review). `yarn typecheck` currently has exactly 2 TS6133 errors (one of which, `errorName` in `event_repository.ts`, is in this chunk's file set — see N5-4). Unit tests under `tests/unit/use-cases/session/` and `tests/unit/use-cases/evidence/session_clock.test.ts` all pass (8 files / 28 tests).

## Status table

| ID | Title (short) | Status | Evidence file:line |
|---|---|---|---|
| 5-1 | Stop not idempotent / no drain / no reason / relative URL | PARTIAL | src/use-cases/session/hud_commands.ts:107-116 |
| 5-2 | Pause/Resume fire-and-forget, no fan-out ack | PARTIAL | src/use-cases/session/hud_commands.ts:35-62 |
| 5-3 | AddMarker doesn't persist; no rename/remove | PARTIAL | src/use-cases/session/hud_commands.ts:204-291 |
| 5-4 | check_limits discards stop reason | RESOLVED | src/use-cases/session/check_limits.ts:85-87 |
| 5-5 | lastWarning in-memory, no CAS/mutex | PARTIAL | src/use-cases/session/check_limits.ts:24-56 |
| 5-6 | status filter omits failed/deleting | RESOLVED | src/use-cases/session/check_limits.ts:63-66 |
| 5-7 | limits.ts hardcodes defaults, no Phase0 record | RESOLVED | src/policy/limits.ts:1-18; src/policy/phase0/decision.ts |
| 5-8 | setSafetyLimits persists unvalidated input | RESOLVED | src/policy/limits.ts:20-54,79-80 |
| 5-9 | No policy snapshot at session authorization | RESOLVED | src/use-cases/session/start_capture.ts:22-33,116-124 |
| 5-10 | StorageEstimateResult export / port mismatch | RESOLVED | src/domain/ports/storage_pressure_port.ts:1-15; src/infrastructure/chrome/probes/storage_adapter.ts:1-27 |
| 5-11 | Unreliable estimate treated as "no pressure" | RESOLVED | src/policy/storage_pressure/policy.ts:58-60,112-130 |
| 5-12 | Storage warning missing cause/next-action/routing | RESOLVED | src/policy/storage_pressure/policy.ts:9-16,73-101 |
| 5-13 | preallocateGapJournal: no terminal slot | RESOLVED | src/infrastructure/persistence/indexeddb/event_repository.ts:70-107 |
| 5-14 | No failed-write gap / degradation path | PARTIAL | src/infrastructure/persistence/indexeddb/event_repository.ts:240-259 |
| 5-15 | IndexedDBSessionRepository openDatabase() no args | RESOLVED | src/infrastructure/persistence/indexeddb/session_repository.ts:10-15 |
| 5-16 | IndexedDBEventRepository optional dependencies | RESOLVED | src/infrastructure/persistence/indexeddb/event_repository.ts:64-68 |
| 5-17 | getActiveSession ignores status | RESOLVED | src/infrastructure/persistence/indexeddb/session_repository.ts:5,30-39 |
| 5-18 | Reconstruct doesn't reconcile streams/health/watermarks | OPEN | src/use-cases/session/reconstruct_session.ts:13-20,42-84 |
| 5-19 | dead-offscreen-but-context-exists empty branch | RESOLVED | src/use-cases/session/reconstruct_session.ts:50-69 |
| 5-20 | findUncleanSessions always [] | RESOLVED | src/use-cases/session/startup_reconciliation.ts:53-94 |
| 5-21 | recover() blindly sets partial, no guard | PARTIAL | src/use-cases/session/startup_reconciliation.ts:96-130 |
| 5-22 | delete() not resumable/tombstoned | RESOLVED | src/use-cases/session/startup_reconciliation.ts:132-178 |
| 5-23 | recover/delete no revision binding | RESOLVED | src/use-cases/session/startup_reconciliation.ts:96-178 |
| 5-24 | GetCaptureStateUseCase hardcodes healthy | PARTIAL | src/use-cases/session/get_capture_state.ts:26-40 |
| 5-25 | HealthTracker uses setTimeout not chrome.alarms | OPEN | src/use-cases/session/health_tracker.ts:160-188 |
| 5-26 | recordEvent ignores monotonicNow | RESOLVED | src/use-cases/session/health_tracker.ts:99,112-113 |
| 5-27 | not_started treated as healthy | OPEN | src/use-cases/session/health_tracker.ts:190-202 |
| 5-28 | ReviewWorkspace hardcoded stub session | PARTIAL | src/app/workspace/review/index.tsx:17-52; src/app/workspace/main.tsx |
| 5-29 | hasVideo never set | PARTIAL | src/app/workspace/review/index.tsx:54-58 |
| 5-30 | video has no source | PARTIAL | src/app/workspace/review/index.tsx:200-212 |
| 5-31 | PlaybackControlBar missing controls | RESOLVED | src/ui/components/playback_control_bar.tsx:1-143 |
| 5-32 | EvidenceRow/TimelineLane/Inspector stubs | RESOLVED | src/ui/components/evidence_row.tsx; timeline_lane.tsx; inspector.tsx |
| 5-33 | TimelineLane modulo-100 cursor bug | RESOLVED | src/ui/components/timeline_lane.tsx:62-67 |
| 5-34 | stop_capture.test.ts asserts relative URL | RESOLVED | tests/unit/use-cases/session/stop_capture.test.ts:21,55-58 |
| 5-35 | lastError.message possibly undefined | RESOLVED | src/use-cases/session/hud_commands.ts:138-141 |
| 5-36 | check_limits reads session.limits on `any` | RESOLVED | src/use-cases/session/check_limits.ts:58-59 |
| 5-37 | Two/three divergent SessionRepository interfaces | OPEN | src/use-cases/session/start_capture.ts:41-47; hud_commands.ts:3-10; startup_reconciliation.ts:19-28 |
| 5-38 | coordinatorRevision module-level, lost on suspension | OPEN | src/use-cases/session/start_capture.ts:64-75 |
| 5-39 | out-of-order events: watermark never advances | OPEN | src/infrastructure/persistence/indexeddb/event_repository.ts:260-279 |
| 5-40 | Hardcoded 0.8/0.9 thresholds, no Phase0 sourcing | OPEN | src/use-cases/session/check_limits.ts:7-8 |
| 5-41 | ActiveCaptureView doesn't render health | RESOLVED | src/app/popup/components/active_capture_view.tsx:24-41 |
| 5-42 | projections/contract.ts placeholder | RESOLVED | src/use-cases/projections/contract.ts:1-28 |
| 5-43 | SessionClockUseCase pause/resume not concurrency-safe | OPEN | src/use-cases/evidence/session_clock.ts:106-124; hud_commands.ts:38,71 |
| 5-44 | pauseBoundaries undefined-check missing | RESOLVED | src/use-cases/evidence/session_clock.ts:94-97,133-136 |
| 5-45 | No suspended-finalization resume path | PARTIAL | src/infrastructure/chrome/coordinator/service_worker.ts:84-98 |
| N5-1 | Reconstruct/StartupReconciliation never wired into service worker | NEW | src/infrastructure/chrome/coordinator/service_worker.ts (whole file) |
| N5-2 | ReviewWorkspace never mounted — workspace.html always shows bootstrap placeholder | NEW | src/app/workspace/main.tsx:1-5 |
| N5-3 | Phase0 `signature` field never actually verified | NEW | src/policy/phase0/decision.ts:48-53 |
| N5-4 | Unused `errorName` helper breaks strict typecheck | NEW | src/infrastructure/persistence/indexeddb/event_repository.ts:56-61 |

---

### 5-1 — StopCaptureUseCase idempotency check omits 'stopping'/'partial'/'ready'/'deleting'

- **Status:** PARTIAL
- **Severity:** high
- **Requires human decision:** no
- **File:** src/use-cases/session/hud_commands.ts
- **Current code (lines 104-116):**
```ts
  async execute(sessionId: string, reason = 'user_stopped'): Promise<boolean> {
    try {
      // 0. Check existing session status (CAS check / idempotency)
      if (this.repository.getSession) {
        try {
          const current = await this.repository.getSession(sessionId);
          if (current && (current.status === 'stopped' || current.status === 'completed' || current.status === 'failed')) {
            return true;
          }
        } catch {
          // ignore
        }
      }
```
- **What is wrong:** The idempotency guard only short-circuits on `'stopped' | 'completed' | 'failed'`. A duplicate Stop command arriving while the session is already `'stopping'` (drain in progress), `'partial'` or `'ready'` (already finalized by a prior Stop or by the recovery alarm) is NOT short-circuited — it falls through to `updateSessionStatus(sessionId, 'stopping', reason)`, re-sends `STOP_OFFSCREEN_CAPTURE`, and re-opens the Review tab via `chrome.tabs.create`.
- **Why it matters:** AC-9.2 requires Stop to be idempotent. A second HUD Stop click (or the recovery alarm firing while a manual Stop is also in flight) re-runs the drain and opens a second Review tab, and can overwrite a `'partial'`/`'ready'` terminal status back to `'stopping'` then re-derive a (possibly different) terminal status/reason, corrupting the stop-reason audit trail.
- **Exact fix:**
```ts
          const current = await this.repository.getSession(sessionId);
          if (
            current &&
            (current.status === 'stopped' ||
              current.status === 'completed' ||
              current.status === 'failed' ||
              current.status === 'ready' ||
              current.status === 'partial' ||
              current.status === 'stopping' ||
              current.status === 'deleting' ||
              current.status === 'deleted')
          ) {
            return true;
          }
```
- **Do NOT touch:** the offscreen-drain promise logic below (lines 130-153) or the `chrome.runtime.getURL` fix (already correct) — only widen the status set in the early-return guard.
- **Verification:** `npx vitest run tests/unit/use-cases/session/stop_capture.test.ts` still passes; add a new test asserting that calling `execute()` twice in a row (second call while repository reports status `'stopping'`) results in exactly one `chrome.tabs.create` call and one `STOP_OFFSCREEN_CAPTURE` message.

---

### 5-2 — Pause/Resume still single-message, no multi-producer fan-out/ack, no gap-on-failure, no HUD announcement

- **Status:** PARTIAL
- **Severity:** high
- **Requires human decision:** yes — whether producers are enumerated centrally (coordinator) or self-register acks; the fan-out protocol shape is an architecture decision, not a one-line patch.
- **File:** src/use-cases/session/hud_commands.ts
- **Current code (lines 32-62):**
```ts
export class PauseCaptureUseCase {
  constructor(private clock: SessionClockUseCase) {}

  async execute(): Promise<boolean> {
    try {
      if (this.clock.isPaused()) return true;
      await this.clock.pause();

      const offscreenOk = await new Promise<boolean>((resolve) => {
        if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
          resolve(true);
          return;
        }
        try {
          chrome.runtime.sendMessage({ type: 'TRACET_OFFSCREEN_PAUSE' }, () => {
            if (chrome.runtime.lastError) {
              resolve(false);
            } else {
              resolve(true);
            }
          });
        } catch {
          resolve(false);
        }
      });

      return offscreenOk;
    } catch {
      return false;
    }
  }
}
```
- **What is wrong:** `chrome.runtime.lastError` is now correctly treated as failure (this specific sub-bug from 5-2 is fixed), but the rest of the finding is unaddressed: (a) only one message (`TRACET_OFFSCREEN_PAUSE`) is sent — there is no per-producer fan-out to console/network/interaction/media producers, only the offscreen (media) producer; (b) there is no per-producer gap recorded when a producer fails to halt; (c) no broadcast of the exact 'Recording paused' announcement text anywhere in this method; (d) `clock.pause()` is called with no `expectedRevision`/`sessionId` (see 5-43) so it cannot be rejected as stale.
- **Why it matters:** AC-8.1 requires every enabled telemetry/media producer to halt together with no producer continuing after the boundary; that guarantee only exists for the single offscreen media producer today. Console/network/interaction producers are not signalled at all by this use case (they may be paused elsewhere via `HealthTracker.setPaused`, but that only suppresses degradation timers — it does not confirm producers stopped recording, nor does it record gaps).
- **Exact fix:** This requires a real design (which producers exist, how they register/ack) — flagging as decision-needed rather than prescribing literal code. Minimum viable patch to at least broadcast the announcement and pass the revision:
```ts
  async execute(sessionId: string, expectedRevision?: number): Promise<boolean> {
    try {
      if (this.clock.isPaused()) return true;
      const result = await this.clock.pause(expectedRevision, sessionId);
      if (result && 'status' in result && result.status === 'STALE') return false;

      const offscreenOk = await new Promise<boolean>((resolve) => {
        // ... unchanged ...
      });

      if (offscreenOk && typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage({ type: 'TRACET_HUD_ANNOUNCE', text: 'Recording paused' });
      }
      return offscreenOk;
    } catch {
      return false;
    }
  }
```
Full producer fan-out (console/network/interaction ack, per-producer gap-on-failure) needs a coordinator-level redesign — out of scope for a mechanical patch.
- **Do NOT touch:** `ResumeCaptureUseCase` mirrors this same pattern (lines 65-96) — any fix here should be mirrored there, but do not change `clock.resume()`'s signature without updating `SessionClockUseCase.resume()` call sites in `message_handler.ts`.
- **Verification:** `npx vitest run tests/unit/use-cases/session/pause_resume.test.ts`.

---

### 5-3 — Marker add is durable/idempotent via the events store; rename/remove are dead code (no MarkerRepository implementation, no message-handler wiring)

- **Status:** PARTIAL
- **Severity:** high
- **Requires human decision:** no
- **File:** src/use-cases/session/hud_commands.ts (RenameMarkerUseCase / RemoveMarkerUseCase, lines 260-291); src/infrastructure/chrome/coordinator/service_worker.ts; src/infrastructure/chrome/coordinator/message_handler.ts
- **Current code:**
```ts
// hud_commands.ts:260-291
export class RenameMarkerUseCase {
  constructor(private markerRepo: MarkerRepository) {}
  async execute(marker: MarkerRecord, newLabel: string): Promise<boolean> {
    try {
      if (!this.markerRepo.updateMarker) return false;
      ...

export class RemoveMarkerUseCase {
  constructor(private markerRepo: MarkerRepository) {}
  async execute(markerId: string): Promise<boolean> {
    try {
      if (!this.markerRepo.deleteMarker) return false;
      ...
```
- **What is wrong:** `AddMarkerUseCase` now persists markers durably and idempotently via `RecordInteractionEventsUseCase.recordMarker` → `eventRepository.appendEvent` with deterministic id `${sessionId}:${producerId}:${sequence}` (good — this resolves the original "no persistence at all" defect). However:
  1. `RenameMarkerUseCase` and `RemoveMarkerUseCase` are never instantiated anywhere outside `hud_commands.ts` (`grep -rn "RenameMarkerUseCase\|RemoveMarkerUseCase" src/` returns only the declaration file).
  2. No `MarkerRepository` (IndexedDB-backed) implementation exists anywhere in `src/infrastructure/persistence/**` — the interface is declared in `hud_commands.ts:25-30` but has zero concrete implementations.
  3. `message_handler.ts` only has a `case 'MARKER':` branch (line 49-50) calling `AddMarkerUseCase.execute`; there is no `RENAME_MARKER`/`REMOVE_MARKER` message case.
  4. `AddMarkerUseCase` is constructed in `service_worker.ts:31` as `new AddMarkerUseCase(sessionClock, eventRepository, undefined, recordInteractionUseCase)` — `markerRepo` (3rd arg) is `undefined`, so the `markerRepo.saveMarker` branch (hud_commands.ts:241-251, which uses non-deterministic `crypto.randomUUID()`) never executes in production either.
- **Why it matters:** AC-20.6/20.7 requires marker add/rename/remove to "persist durably through typed use cases and survive reload." Add now works; rename and remove are entirely unreachable from the running extension — there is no code path a user action can take that invokes them.
- **Exact fix:** Add rename/remove message types and route them through the existing event-append pattern (consistent with how `recordMarker` works), rather than the unused `MarkerRepository` interface. In `src/use-cases/evidence/record_interaction_events.ts`, add:
```ts
  async renameMarker(sessionId: string, producerId: string, sequence: number, payload: { markerId: string; label: string }): Promise<void> {
    await this.append(sessionId, producerId, sequence, 'marker', { ...payload, op: 'rename' });
  }

  async removeMarker(sessionId: string, producerId: string, sequence: number, payload: { markerId: string }): Promise<void> {
    await this.append(sessionId, producerId, sequence, 'marker', { ...payload, op: 'remove' });
  }
```
Then in `src/infrastructure/chrome/coordinator/message_handler.ts`, add cases `'RENAME_MARKER'` and `'REMOVE_MARKER'` alongside the existing `'MARKER'` case, each calling the new methods with a producer-sequence counter (mirroring `AddMarkerUseCase`'s pattern). The Review UI (`src/app/workspace/review/index.tsx`) must then derive a marker's current label/existence by folding these ops over the marker event stream (last-write-wins by producerSequence), instead of relying on `MarkerRepository`.
- **Do NOT touch:** the working `AddMarkerUseCase` persistence path (lines 215-239) — it is correct and idempotent; do not change it while wiring rename/remove.
- **Verification:** New unit test in `tests/unit/use-cases/session/` asserting a rename event round-trips through `eventRepository.getEventsBySession` and that folding two marker events (add + rename) yields the renamed label.

---

### 5-5 — Durable warning level persisted but no CAS/mutex — concurrent evaluations still race

- **Status:** PARTIAL
- **Severity:** high
- **Requires human decision:** yes — whether a `chrome.storage` compare-and-swap emulation (read-modify-write with a version field) or an in-memory promise-chain lease is acceptable, given MV3 workers can still be killed mid-await.
- **File:** src/use-cases/session/check_limits.ts
- **Current code (lines 24-56):**
```ts
  private async getDurableWarning(sessionId: string): Promise<number> {
    if (this.lastWarningBySession.has(sessionId)) {
      return this.lastWarningBySession.get(sessionId)!;
    }
    if (typeof chrome !== 'undefined' && chrome?.storage?.local?.get) {
      try {
        const key = `warning_level_${sessionId}`;
        const result = await new Promise<Record<string, any>>((resolve) => {
          chrome.storage.local.get([key], (items: Record<string, any>) => resolve(items));
        });
        const level = result[key] ?? 0;
        this.lastWarningBySession.set(sessionId, level);
        return level;
      } catch {
        return 0;
      }
    }
    return this.lastWarningBySession.get(sessionId) ?? 0;
  }

  private async setDurableWarning(sessionId: string, level: number): Promise<void> {
    this.lastWarningBySession.set(sessionId, level);
    if (typeof chrome !== 'undefined' && chrome?.storage?.local?.set) {
      try {
        const key = `warning_level_${sessionId}`;
        await new Promise<void>((resolve) => {
          chrome.storage.local.set({ [key]: level }, () => resolve());
        });
      } catch {
        // ignore
      }
    }
  }
```
- **What is wrong:** The warning level is now durably persisted (resolves the original "purely in-memory, lost on suspension" complaint), but `getDurableWarning`/`setDurableWarning` are plain read-then-write with no compare-and-swap and no mutex. Two concurrent `execute()` calls (e.g. an alarm-driven evaluation racing a HUD-triggered evaluation) can both read the same stale level, both decide to broadcast, and both call `setDurableWarning` — producing a duplicate 'Approaching 80%/90%' announcement (AC-10.2 'one truthful warning' violated).
- **Why it matters:** MV3 workers can run concurrent alarm/message handlers; without a lease/CAS a duplicate broadcast is a real, reachable race, not just theoretical.
- **Exact fix:** (decision needed on exact mechanism) Minimal fix using a revision field to make the write conditional:
```ts
  private async setDurableWarning(sessionId: string, level: number, expectedPrevious: number): Promise<boolean> {
    const key = `warning_level_${sessionId}`;
    if (typeof chrome !== 'undefined' && chrome?.storage?.local) {
      const current = await this.getDurableWarning(sessionId);
      if (current !== expectedPrevious) return false; // lost the race
      this.lastWarningBySession.set(sessionId, level);
      await new Promise<void>((resolve) => {
        chrome.storage.local.set({ [key]: level }, () => resolve());
      });
      return true;
    }
    if (this.lastWarningBySession.get(sessionId) ?? 0 !== expectedPrevious) return false;
    this.lastWarningBySession.set(sessionId, level);
    return true;
  }
```
Then at each call site in `execute()`, pass `currentWarning` as `expectedPrevious` and only call `this.broadcastWarning(...)` if `setDurableWarning` returned `true`. This does not fully eliminate the TOCTOU window (chrome.storage has no atomic CAS primitive) but narrows it and prevents duplicate broadcasts from within the same worker instance; cross-instance races still need an explicit human decision on whether `chrome.storage.session` locks or a leader-election alarm is required.
- **Do NOT touch:** the reset-path logic (lines 93-100) — only the broadcast call sites need the CAS check.
- **Verification:** `npx vitest run tests/unit/use-cases/session/check_limits.test.ts`; add a test that fires two concurrent `execute()` calls at 82% utilization and asserts `broadcastWarning` is called exactly once.

---

### 5-14 — Failed-write gap recorded, but the affected producer is never marked degraded via HealthTracker

- **Status:** PARTIAL
- **Severity:** medium (downgraded from the doc's "high" since the gap-journal mechanics are now correct — only the health cross-wiring is missing)
- **Requires human decision:** no
- **File:** src/infrastructure/persistence/indexeddb/event_repository.ts
- **Current code (lines 240-259):**
```ts
            if (seq === currentWatermark.nextSequence) {
              try {
                await eventStore.add(event);
                currentWatermark.nextSequence = seq + 1;
              } catch (err: any) {
                if (err.name === 'ConstraintError') {
                  ...
                } else if (err.name === 'QuotaExceededError') {
                  await this.recordGapInTransaction(gapStore, sessionId, producerId, seq, seq, 'QuotaExceededError');
                  currentWatermark.nextSequence = seq + 1;
                } else {
                  throw err;
                }
              }
            } else {
```
- **What is wrong:** `QuotaExceededError` correctly writes a gap and advances the watermark past the failed event (AC-19.4's "record exact missing range" half is met). But nothing in this repository calls `HealthTracker.recordFailure(producerId, 'QuotaExceededError')` or any equivalent — the AC-19.4 requirement to "degrade/stop only the affected producer" is not wired. `IndexedDBEventRepository` has no reference to a `HealthTracker` instance and cannot reach one (it's a lower persistence-layer class with no health-signaling seam).
- **Why it matters:** A producer whose writes are silently failing (and being gapped) shows as "healthy" in the HUD/popup because `HealthTracker` only degrades a stream on a heartbeat timeout, never on a write failure. A user watching the HUD would see "healthy" throughout a session that actually lost data.
- **Exact fix:** Add an optional callback parameter so the repository can signal without a hard dependency on `HealthTracker`:
```ts
  async appendEvents(events: TraceEvent[], onProducerDegraded?: (producerId: string, cause: string) => void): Promise<void> {
```
and at each `QuotaExceededError` catch site call `onProducerDegraded?.(producerId, 'QuotaExceededError')` after `recordGapInTransaction`. Then in `src/infrastructure/chrome/coordinator/service_worker.ts`, wherever `eventRepository.appendEvents` (or `appendEvent`) is invoked as part of the console/network/interaction/media record use cases, thread through `(producerId, cause) => healthTracker.recordFailure(producerId, cause)`. This likely requires the same change in `record_console_event.ts`, `record_network_event.ts`, `record_interaction_events.ts`, `record_media_chunk.ts` (out of this chunk's file set — flag for chunk-4 owner).
- **Do NOT touch:** the gap-recording logic itself (`recordGapInTransaction`, lines 109-162) — it is correct.
- **Verification:** Add a unit test that forces `eventStore.add` to throw `QuotaExceededError` and asserts the `onProducerDegraded` callback fires with the correct producerId/cause.

---

### 5-18 — ReconstructSessionUseCase still does not reconcile streams, health, watermarks, gaps, or pending durable intents

- **Status:** OPEN
- **Severity:** high
- **Requires human decision:** no
- **File:** src/use-cases/session/reconstruct_session.ts
- **Current code (lines 13-20, 42-46):**
```ts
export class ReconstructSessionUseCase {
  constructor(
    private sessionRepo: SessionRepository,
    private clock: SessionClockUseCase,
    private offscreenPort: OffscreenPort,
    _eventRepo?: IndexedDBEventRepository,
    private stopCaptureUseCase?: StopCaptureUseCase
  ) {}

  async execute(): Promise<CaptureSession | null> {
    ...
    // 3. Rehydrate clock
    await this.clock.initialize();

    // 4. Reconcile offscreen context
    let isOffscreenAlive = false;
    const hasOffscreen = await this.offscreenPort.hasDocument();
```
- **What is wrong:** The 4th constructor parameter `_eventRepo?: IndexedDBEventRepository` is prefixed with `_` and never referenced anywhere in the method body — it is dead code, confirmed by `grep -n "_eventRepo" src/use-cases/session/reconstruct_session.ts` returning only the declaration. `execute()` still only: (a) checks `'stopping'` status, (b) calls `clock.initialize()`, (c) pings/recreates the offscreen document. It never reads producer watermarks (`eventRepo.getWatermark`), gaps (`eventRepo.getGapsBySession`), stream health (no `HealthTracker`/`StreamHealthRepository` reference at all), or `coordinatorRevision` rehydration (`StartCaptureUseCase.rehydrateCoordinatorRevision()` is never called from here — see 5-38). AC-16.3 requires the reconstructed projection to be derived from all of these.
- **Why it matters:** After a forced service-worker restart, the HUD/popup will show a session whose health/watermark/gap state was never re-derived from durable storage — any code that calls `GetCaptureStateUseCase` right after reconstruction gets the `healthTracker`'s in-memory (now-empty, since the worker restarted) state, which falls back to the hardcoded-healthy default (5-24), compounding the false-healthy signal.
- **Exact fix:**
```ts
export class ReconstructSessionUseCase {
  constructor(
    private sessionRepo: SessionRepository,
    private clock: SessionClockUseCase,
    private offscreenPort: OffscreenPort,
    private eventRepo?: IndexedDBEventRepository,
    private stopCaptureUseCase?: StopCaptureUseCase,
    private healthTracker?: import('./health_tracker').HealthTracker
  ) {}

  async execute(): Promise<CaptureSession | null> {
    const activeSession = await this.sessionRepo.getActiveSession();
    if (!activeSession) return null;

    if (activeSession.status === 'stopping') {
      // ... unchanged ...
    }

    await this.clock.initialize();

    // Rehydrate stream health from durable records (Story 1.15)
    if (this.healthTracker) {
      await this.healthTracker.restoreFromRepository(activeSession.id);
    }

    // Rehydrate watermarks/gaps so callers (e.g. Review) can derive completeness
    const producerIds = ['screen_recorder', 'console', 'network', 'interaction-main-world'];
    const watermarks = this.eventRepo
      ? await Promise.all(producerIds.map((p) => this.eventRepo!.getWatermark(activeSession.id, p)))
      : [];
    const gaps = this.eventRepo ? await this.eventRepo.getGapsBySession(activeSession.id) : [];

    // ... existing offscreen reconciliation unchanged ...

    return { ...activeSession, __watermarks: watermarks, __gaps: gaps } as any;
  }
}
```
(The `__watermarks`/`__gaps` bolt-on is a placeholder — the real fix should extend `CaptureSession`/`CaptureStateProjection` with typed fields once the canonical projection from `src/use-cases/projections/contract.ts` is consumed here; this patch shows the minimum reads that must happen, the exact return shape is a follow-up decision.)
- **Do NOT touch:** the `'stopping'` handling block (lines 29-40) or the offscreen close/recreate logic (lines 50-69) — both are correct and tested.
- **Verification:** `npx vitest run tests/unit/use-cases/session/reconstruct_session.test.ts`; add assertions that `eventRepo.getWatermark`/`getGapsBySession` and `healthTracker.restoreFromRepository` are called once per reconstruction.

---

### 5-21 — recover() has no guard against a session whose durable intent is 'delete'

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** no
- **File:** src/use-cases/session/startup_reconciliation.ts
- **Current code (lines 96-130):**
```ts
  async recover(sessionId: string, expectedRevision?: number): Promise<boolean | ReconciliationResult> {
    const session = await this.sessionRepo.getSession(sessionId);
    if (!session && expectedRevision !== undefined) {
      return { status: 'NOT_FOUND', success: false };
    }

    if (expectedRevision !== undefined && session?.revision !== undefined && session.revision !== expectedRevision) {
      return { status: 'STALE', success: false };
    }

    // Attempt reconstruction if reconstructUseCase provided
    if (this.reconstructUseCase && typeof this.reconstructUseCase.execute === 'function') {
      try {
        await this.reconstructUseCase.execute();
      } catch {
        // Proceed to finalize partial on error
      }
    }
```
- **What is wrong:** `recover()` never checks `session.status`. If `findUncleanSessions()` classified this session with `intent: 'delete'` (i.e. `status === 'deleting'`) and a caller mistakenly (or due to a stale UI list) invokes `recover(sessionId)` instead of `delete(sessionId)`, `recover()` will run reconstruction and finalization on a session that is mid-deletion, potentially resurrecting it to `'ready'`/`'partial'` status and racing with a concurrent `delete()` call.
- **Why it matters:** Story 1.21's recovery contract requires recovery choices to be revision-bound and non-contradictory; a `recover()` that ignores `status === 'deleting'` can produce a session that is simultaneously "recovered to ready" and "tombstoned as deleted" depending on call interleaving.
- **Exact fix:**
```ts
  async recover(sessionId: string, expectedRevision?: number): Promise<boolean | ReconciliationResult> {
    const session = await this.sessionRepo.getSession(sessionId);
    if (!session && expectedRevision !== undefined) {
      return { status: 'NOT_FOUND', success: false };
    }

    if (session && (session.status === 'deleting' || session.status === 'deleted')) {
      return { status: 'CONFLICT', success: false };
    }

    if (expectedRevision !== undefined && session?.revision !== undefined && session.revision !== expectedRevision) {
      return { status: 'STALE', success: false };
    }
    // ... rest unchanged ...
```
- **Do NOT touch:** the `finalizer`/`updateSessionStatus` calls below (lines 106-124) — only add the early-return guard.
- **Verification:** `npx vitest run tests/unit/use-cases/session/startup_reconciliation.test.ts`; add a test calling `recover()` on a session with `status: 'deleting'` and asserting `{ status: 'CONFLICT', success: false }` with no `updateSessionStatus` call.

---

### 5-24 — GetCaptureStateUseCase fallback still hardcodes 4 healthy streams with Date.now()

- **Status:** PARTIAL
- **Severity:** medium
- **Requires human decision:** no
- **File:** src/use-cases/session/get_capture_state.ts
- **Current code (lines 26-40):**
```ts
    let health: CaptureHealthSummary;
    if (this.healthTracker) {
      health = this.healthTracker.getSummary();
    } else {
      const defaultStreams = [
        { streamId: 'console', status: 'healthy' as const, lastEventTimeMs: Date.now() },
        { streamId: 'network', status: 'healthy' as const, lastEventTimeMs: Date.now() },
        { streamId: 'action', status: 'healthy' as const, lastEventTimeMs: Date.now() },
        { streamId: 'media', status: 'healthy' as const, lastEventTimeMs: Date.now() },
      ];
      health = {
        isHealthy: true,
        streams: defaultStreams,
      };
    }
```
- **What is wrong:** When `healthTracker` is not injected (or, after a worker restart, before it has been re-populated via `restoreFromRepository`), the use case fabricates 4 fake "healthy" streams instead of reporting an honest unknown/degraded state. This is the same self-attestation bug the original finding described, just narrowed to the no-tracker branch.
- **Why it matters:** A caller (HUD/popup) cannot distinguish "genuinely healthy" from "we have no idea, tracker unavailable." Combined with 5-18 (reconstruction doesn't restore health before this use case might run), a freshly-restarted worker will report false healthy status.
- **Exact fix:**
```ts
    let health: CaptureHealthSummary;
    if (this.healthTracker) {
      health = this.healthTracker.getSummary();
    } else {
      health = { isHealthy: false, streams: [] };
    }
```
Callers that render `CaptureHealthSummary` must already handle `streams: []` / `isHealthy: false` as "status unknown, no attestation" rather than "broken" — verify `src/app/popup/components/active_capture_view.tsx` (lines 24-41) degrades gracefully (it does: `health.streams.length > 0` guards the per-stream list, and `isHealthy ? 'Healthy' : 'Degraded'` will now correctly show 'Degraded' instead of a fabricated 'Healthy').
- **Do NOT touch:** the `this.healthTracker` branch (line 28) — it is correct.
- **Verification:** `npx vitest run tests/unit/use-cases/session/get_capture_state.test.ts`; update/add a test asserting that with no `healthTracker` injected, `execute()` returns `health: { isHealthy: false, streams: [] }`.

---

### 5-25 — HealthTracker still uses setTimeout, not chrome.alarms

- **Status:** OPEN
- **Severity:** high
- **Requires human decision:** yes — chrome.alarms has a minimum granularity of ~1 minute in MV3, far coarser than the current 5000ms `HEALTH_TRANSITION_TIMEOUT_MS`; degradation detection latency would need to be renegotiated (decision: is a 1-minute-or-worse degradation-detection latency acceptable, or does this require a hybrid approach — short setTimeout for the in-memory-worker-alive case plus a coarser alarm-based durable fallback for the resumed-after-suspension case?).
- **File:** src/use-cases/session/health_tracker.ts
- **Current code (lines 7, 160-188):**
```ts
export const HEALTH_TRANSITION_TIMEOUT_MS = 5000;
...
  private resetTimeout(streamId: string, timeoutMs: number): void {
    if (this.timers.has(streamId)) {
      clearTimeout(this.timers.get(streamId));
    }

    const timer = setTimeout(() => {
      if (this.isPaused) {
        this.resetTimeout(streamId, timeoutMs);
        return;
      }
      const health = this.streams.get(streamId);
      if (!health || health.status === 'stopped') {
        return;
      }
      const lastWatermark = this.lastEventWatermarks.get(streamId);
      const currentMonotonic = this.clockPort.getMonotonicTime();
      if (lastWatermark !== undefined && currentMonotonic - lastWatermark < timeoutMs) {
        this.resetTimeout(streamId, timeoutMs - (currentMonotonic - lastWatermark));
        return;
      }
      const cause = health.status === 'not_started' 
        ? 'Stream failed to produce initial event within timeout'
        : 'No events received recently';
      this.recordFailure(streamId, cause);
    }, timeoutMs);

    this.timers.set(streamId, timer);
  }
```
- **What is wrong:** Unchanged from the original finding — `setTimeout` is a long-lived in-memory timer that is cleared when the MV3 service worker is suspended. If the worker is suspended while a stream is mid-recording and gets terminated externally (e.g. tab closed), no degradation is ever recorded until/unless the worker wakes for an unrelated reason and something calls `restoreFromRepository` + re-arms timers. `clockPort.getMonotonicTime()` is used correctly inside the callback for watermark comparison (this part is fine) — the mechanism itself is the problem, not the time-math.
- **Why it matters:** AD-12/AC-NFR-7.1 explicitly require Chrome alarms for durable scheduling. A degraded stream during a suspended worker is invisible to the tester until the next wake, which may be much later than any useful warning window.
- **Exact fix:** (decision needed on latency tradeoff) Sketch of the alarm-based approach:
```ts
  private resetTimeout(streamId: string, timeoutMs: number): void {
    this.lastEventWatermarks.set(streamId, this.clockPort.getMonotonicTime());
    if (typeof chrome !== 'undefined' && chrome.alarms?.create) {
      chrome.alarms.create(`tracet_health_${this.sessionId}_${streamId}`, {
        delayInMinutes: Math.max(1, timeoutMs / 60000),
      });
    }
  }

  // Called from a chrome.alarms.onAlarm listener registered once at module scope
  // (see service_worker.ts) for alarms matching `tracet_health_${sessionId}_*`.
  public checkTimeoutOnWake(streamId: string): void {
    const health = this.streams.get(streamId);
    if (!health || health.status === 'stopped' || this.isPaused) return;
    const lastWatermark = this.lastEventWatermarks.get(streamId);
    const currentMonotonic = this.clockPort.getMonotonicTime();
    if (lastWatermark !== undefined && currentMonotonic - lastWatermark >= this.timeoutMs) {
      const cause = health.status === 'not_started'
        ? 'Stream failed to produce initial event within timeout'
        : 'No events received recently';
      this.recordFailure(streamId, cause);
    }
  }
```
This changes detection granularity to Chrome's alarm minimum (~1 min); the human decision is whether that's acceptable or whether a short-lived `setTimeout` should remain as a best-effort fast path *in addition to* the alarm as the durable backstop.
- **Do NOT touch:** `recordEvent`/`recordFailure`/`markStopped` (lines 99-158) — the state-machine logic is correct; only the scheduling mechanism needs replacing.
- **Verification:** No existing test exercises real timer expiry (tests mock timers). After the fix, add a test that fires a fake `chrome.alarms.onAlarm` event and asserts `recordFailure` is called when the watermark is stale.

---

### 5-27 — getSummary() still treats 'not_started' as healthy-equivalent

- **Status:** OPEN
- **Severity:** medium
- **Requires human decision:** yes — need to define "expected-first-event threshold" per stream type (media vs telemetry streams likely need different grace periods before `not_started` should flip to `degraded`).
- **File:** src/use-cases/session/health_tracker.ts
- **Current code (lines 190-202):**
```ts
  public getSummary(): CaptureHealthSummary {
    const streamArray = Array.from(this.streams.values());
    const hasDegraded = streamArray.some((s) => s.status === 'degraded');
    const isHealthy =
      streamArray.length > 0 &&
      !hasDegraded &&
      streamArray.every((s) => s.status === 'healthy' || s.status === 'stopped' || s.status === 'not_started');

    return {
      isHealthy,
      streams: streamArray,
    };
  }
```
- **What is wrong:** Unchanged — `not_started` still counts as "not un-healthy" in the `every(...)` predicate, so `isHealthy` can be `true` while a selected stream (e.g. media) has never produced a single event. Note this is actually a *masked* bug in practice: `resetTimeout` (5-25) will eventually flip `not_started` streams to `degraded` after the timeout fires and `hasDegraded` becomes true — but only if the setTimeout actually fires, which per 5-25 can silently fail to happen during worker suspension. The two findings compound.
- **Why it matters:** Until the timeout fires (or if it never fires due to 5-25), the HUD/popup shows "Healthy" for a stream that produced zero evidence.
- **Exact fix:** (decision needed on grace-period semantics) Minimum change once "expected-first-event" timing is defined:
```ts
    const isHealthy =
      streamArray.length > 0 &&
      !hasDegraded &&
      streamArray.every((s) => s.status === 'healthy' || s.status === 'stopped');
```
This removes `not_started` from the healthy set entirely, which means `isHealthy` is `false` from the moment a stream is registered until its first event arrives — the decision needed is whether that's the desired UX (i.e., should the HUD show "starting..." distinctly from "degraded" for `not_started`, rather than folding it into `!isHealthy`/"Degraded")? `CaptureHealthSummary`/`ActiveCaptureView` currently only have a binary `isHealthy` — a third UI state may be warranted.
- **Do NOT touch:** the `hasDegraded` short-circuit — it's correct and should remain first in the boolean chain.
- **Verification:** `npx vitest run tests/unit/use-cases/session/health_tracker.test.ts`; add a test asserting `getSummary().isHealthy === false` immediately after `initializeStreams(['media'])` with no events recorded.

---

### 5-28 / 5-29 / 5-30 — ReviewWorkspace component is fixed but unreachable in production (see N5-2 for the root cause)

- **Status:** PARTIAL
- **Severity:** high
- **Requires human decision:** no
- **File:** src/app/workspace/review/index.tsx
- **What is wrong:** The component itself no longer hardcodes `{title:'Test Session', status:'ready'}` — it now accepts `projection`/`loadProjection` props, derives `hasVideo` from real `mediaMetadata`/`mediaSrc` (lines 54-58), and attaches a `<source>` conditionally (lines 200-212). These are genuine, correct fixes. However: `src/app/workspace/main.tsx` — the actual entry point loaded by `assets/workspace.html` — never renders `<ReviewWorkspace>` at all; it renders a static `BootstrapSurface` placeholder regardless of URL hash (see **N5-2** below for the full analysis and fix). So although each of 5-28/5-29/5-30's code-level defects is individually fixed, the fixed code never executes when a user's Stop action opens `assets/workspace.html#/review/${sessionId}` in a real browser tab.
- **Why it matters:** AC-9.6 ("Review opens automatically") and AC-20.1/20.2 depend on the Review tab actually showing the review UI. Today it shows "Tracet bootstrap is ready."
- **Exact fix:** See **N5-2** — wiring `main.tsx` to parse the hash route and mount `ReviewWorkspace` (with a real `loadProjection` backed by the repositories) is the fix for all three of these IDs simultaneously.
- **Do NOT touch:** `src/app/workspace/review/index.tsx` itself — no further changes needed there for these three IDs.
- **Verification:** After N5-2 is fixed, manually load `assets/workspace.html#/review/<id>` (or a Playwright/vitest-dom test rendering `main.tsx`) and assert the DOM contains `role="grid"` (Evidence panel) rather than "Tracet bootstrap is ready."

---

### 5-37 — Three divergent SessionRepository interfaces still coexist

- **Status:** OPEN
- **Severity:** medium
- **Requires human decision:** no
- **File:** src/use-cases/session/start_capture.ts:41-47; src/use-cases/session/hud_commands.ts:3-10; src/use-cases/session/startup_reconciliation.ts:19-28
- **Current code:**
```ts
// start_capture.ts:41-47
export interface SessionRepository {
  createSession(session: CaptureSession): Promise<void>;
  getActiveSession(): Promise<CaptureSession | null>;
  getSession?(id: string): Promise<CaptureSession | null>;
  updateSessionStatus?(id: string, status: string, reason?: string): Promise<void>;
  listByStatus?(status: string): Promise<CaptureSession[]>;
  clearActiveSession?(): Promise<void>;
}

// hud_commands.ts:3-10
export interface SessionRepository {
  createSession?(session: any): Promise<void>;
  getActiveSession?(): Promise<any>;
  getSession(id: string): Promise<any>;
  updateSessionStatus(id: string, status: string, reason?: string): Promise<void>;
  listByStatus?(status: string): Promise<any[]>;
  clearActiveSession?(): Promise<void>;
}

// startup_reconciliation.ts:19-28
export interface SessionRepository {
  createSession?(session: any): Promise<void>;
  getActiveSession?(): Promise<SessionRecord | null>;
  getSession(id: string): Promise<SessionRecord | null>;
  updateSessionStatus(id: string, status: string, reason?: string): Promise<void>;
  listByStatus?(status: string): Promise<SessionRecord[]>;
  clearActiveSession?(): Promise<void>;
  saveTombstone?(tombstone: SessionTombstone): Promise<void>;
  getTombstones?(): Promise<SessionTombstone[]>;
  deleteSessionRecords?(sessionId: string): Promise<void>;
}
```
- **What is wrong:** Three separate, structurally-different `SessionRepository` interfaces exist (typed on `CaptureSession`, `any`, and `SessionRecord` respectively) with different optionality on `createSession`/`getSession`/`updateSessionStatus`. `IndexedDBSessionRepository implements SessionRepository` (from `start_capture.ts`), but is passed to `StopCaptureUseCase`/`StartupReconciliationUseCase` constructors typed against the *other* two interfaces — this only typechecks because all three happen to be structurally compatible supersets/subsets of what `IndexedDBSessionRepository` actually implements, which is fragile: a future method rename in one interface won't be caught by `tsc` in the other two call sites.
- **Why it matters:** No single source of truth for the repository contract means a change to `IndexedDBSessionRepository` can silently break one use case's assumptions while satisfying another's looser interface, with no compile error.
- **Exact fix:** Create `src/domain/session/session_repository.ts`:
```ts
import type { CaptureSession } from '../../use-cases/session/start_capture';

export interface SessionTombstone {
  sessionId: string;
  status: 'deleting' | 'deleted';
  progress?: number;
  createdAt: number;
  updatedAt: number;
  revision: number;
}

export interface SessionRepository {
  createSession(session: CaptureSession): Promise<void>;
  getActiveSession(): Promise<CaptureSession | null>;
  getSession(id: string): Promise<CaptureSession | null>;
  updateSessionStatus(id: string, status: string, reason?: string): Promise<void>;
  listByStatus(status: string): Promise<CaptureSession[]>;
  clearActiveSession(): Promise<void>;
  saveTombstone?(tombstone: SessionTombstone): Promise<void>;
  getTombstones?(): Promise<SessionTombstone[]>;
  deleteSessionRecords?(sessionId: string): Promise<void>;
}
```
Then in `start_capture.ts`, `hud_commands.ts`, and `startup_reconciliation.ts`, delete the local `interface SessionRepository { ... }` block and replace with:
```ts
import type { SessionRepository } from '../../domain/session/session_repository';
```
`startup_reconciliation.ts` also re-exports `SessionRecord`/`SessionTombstone` locally — keep `SessionTombstone` moved to the new domain file and re-export it from `startup_reconciliation.ts` as `export type { SessionTombstone } from '../../domain/session/session_repository';` for backward compatibility with existing imports.
- **Do NOT touch:** `IndexedDBSessionRepository`'s method implementations (session_repository.ts) — they already satisfy the unified interface; only the interface *declarations* move.
- **Verification:** `yarn typecheck` → 0 new errors; `npx vitest run tests/unit/use-cases/session/` and `tests/unit/infrastructure/persistence/` (or wherever session_repository tests live) all still pass.

---

### 5-38 — coordinatorRevision rehydration methods exist but are never called

- **Status:** OPEN
- **Severity:** medium
- **Requires human decision:** no
- **File:** src/use-cases/session/start_capture.ts
- **Current code (lines 64-75):**
```ts
  setCoordinatorRevision(revision: number): void {
    this.coordinatorRevision = revision;
  }

  getCoordinatorRevision(): number {
    return this.coordinatorRevision;
  }

  async rehydrateCoordinatorRevision(): Promise<number> {
    const active = await this.sessionRepository.getActiveSession();
    if (active && active.coordinatorRevision) {
      this.coordinatorRevision = Math.max(this.coordinatorRevision, active.coordinatorRevision);
    }
    return this.coordinatorRevision;
  }
```
- **What is wrong:** `grep -rn "rehydrateCoordinatorRevision\|setCoordinatorRevision" src/` matches only these two declarations — no call site exists anywhere in `src/`. `StartCaptureUseCase.coordinatorRevision` (line 51, `private coordinatorRevision = 1`) is still a plain instance field, reset to `1` every time a new `StartCaptureUseCase` is constructed (i.e., on every service-worker cold start).
- **Why it matters:** After an MV3 worker suspension/restart, a fresh `StartCaptureUseCase` starts at `coordinatorRevision = 1` again. If the active session's persisted `coordinatorRevision` is higher (e.g. 3, after two prior pause/resume-driven bumps), the next `coordinateStart` call's `if (this.coordinatorRevision !== request.coordinatorRevision)` check compares against the wrong baseline, and `currentCoordRev = ++this.coordinatorRevision` can produce a revision that collides with or is lower than one already persisted — defeating the "duplicate/stale actions cannot race into contradictory outcomes" requirement.
- **Exact fix:** Call `rehydrateCoordinatorRevision()` at service-worker startup, right after `sessionRepository` is constructed. In `src/infrastructure/chrome/coordinator/service_worker.ts`, after line 23 (`const sessionRepository = new IndexedDBSessionRepository();`) and once `startCaptureUseCase` exists in that file (currently `StartCaptureUseCase` is not instantiated in `service_worker.ts` at all — it's presumably wired in the popup or another entry point; locate it via `grep -rn "new StartCaptureUseCase" src/`), add:
```ts
void startCaptureUseCase.rehydrateCoordinatorRevision();
```
immediately after construction. If `StartCaptureUseCase` is actually constructed in the popup (per-popup-open, not a persistent worker context), the fix must instead persist `coordinatorRevision` as part of the session record's own `coordinatorRevision` field (which `CaptureSession` already has, per `start_capture.ts:29`) and have `coordinateStart` read `active.coordinatorRevision` directly from `getActiveSession()` rather than trusting `this.coordinatorRevision`, e.g.:
```ts
    const active = await this.sessionRepository.getActiveSession();
    if (active) {
      this.coordinatorRevision = Math.max(this.coordinatorRevision, active.coordinatorRevision);
      const error: any = new Error('Capture already active');
      error.code = 'SESSION_ALREADY_ACTIVE';
      throw error;
    }
```
(This line already exists at start_capture.ts:83-84 and does perform a max-rehydrate — but only in the "already active" throw path, never in the normal no-active-session startup path, so a *cold start with no active session* still leaves `coordinatorRevision` un-rehydrated from any terminal/history record.)
- **Do NOT touch:** the `currentCoordRev = ++this.coordinatorRevision` increment itself (line 118) — only the initialization/rehydration timing needs fixing.
- **Verification:** Locate the actual `new StartCaptureUseCase(...)` call site first (`grep -rn "new StartCaptureUseCase" src/`), then add a test asserting that constructing a fresh `StartCaptureUseCase` and calling `rehydrateCoordinatorRevision()` against a repository whose `getActiveSession()` returns a session with `coordinatorRevision: 5` results in `getCoordinatorRevision() === 5`.

---

### 5-39 — Out-of-order event handling still doesn't advance the watermark or merge pending events

- **Status:** OPEN
- **Severity:** medium
- **Requires human decision:** no
- **File:** src/infrastructure/persistence/indexeddb/event_repository.ts
- **Current code (lines 260-279):**
```ts
            } else {
              // seq > nextSequence (out of order delivery)
              try {
                await eventStore.add(event);
                // Watermark never advances over a missing sequence
              } catch (err: any) {
                if (err.name === 'ConstraintError') {
                  const stored = await eventStore.get(event.id);
                  if (stored && canonicalHash(stored.payload) !== canonicalHash(event.payload)) {
                    const error: any = new Error(`INTEGRITY_FAILURE: Conflicting content for event ${event.id}`);
                    error.code = 'INTEGRITY_FAILURE';
                    throw error;
                  }
                } else if (err.name === 'QuotaExceededError') {
                  await this.recordGapInTransaction(gapStore, sessionId, producerId, currentWatermark.nextSequence, seq, 'QuotaExceededError');
                } else {
                  throw err;
                }
              }
            } else {
```
- **What is wrong:** Unchanged from the original finding — when `seq > currentWatermark.nextSequence`, the event is stored but the comment itself admits "watermark never advances over a missing sequence." There is no pending-event buffer that gets drained once the missing sequence arrives; when the missing sequence *does* arrive in a later batch, it takes the `seq === currentWatermark.nextSequence` branch and advances the watermark by exactly 1 — but any subsequent out-of-order events already stored ahead of it (e.g. seq+1, seq+2 that were previously added via this else-branch) are never picked up to bulk-advance the watermark; the watermark creeps forward one sequence at a time only when each specific "next" sequence separately arrives, and a permanently-missing single sequence (dropped mid-batch, e.g. producer restarted with a sequence gap) leaves the watermark stuck forever with no gap ever recorded for it (gaps are only recorded on `QuotaExceededError`, not on a genuinely-missing sequence with no write error at all).
- **Why it matters:** AC-17.5 requires out-of-order batches to commit in deterministic sequence order with the watermark reflecting true progress; today the watermark can permanently understate progress (blocking downstream completeness-derivation logic in Story 1.17's Stop/finalize path from ever calling a stream "complete") whenever a sequence is skipped without a storage-level error.
- **Exact fix:** After storing an out-of-order event, check whether it closes a run starting at `nextSequence`:
```ts
            } else {
              // seq > nextSequence (out of order delivery)
              try {
                await eventStore.add(event);
              } catch (err: any) {
                if (err.name === 'ConstraintError') {
                  const stored = await eventStore.get(event.id);
                  if (stored && canonicalHash(stored.payload) !== canonicalHash(event.payload)) {
                    const error: any = new Error(`INTEGRITY_FAILURE: Conflicting content for event ${event.id}`);
                    error.code = 'INTEGRITY_FAILURE';
                    throw error;
                  }
                } else if (err.name === 'QuotaExceededError') {
                  await this.recordGapInTransaction(gapStore, sessionId, producerId, currentWatermark.nextSequence, seq, 'QuotaExceededError');
                } else {
                  throw err;
                }
              }
              // Attempt to advance the watermark over any contiguous run now present
              let probe = currentWatermark.nextSequence;
              // eslint-disable-next-line no-constant-condition
              while (true) {
                const probeEvent = await eventStore
                  .where('metadata.sessionId').equals(sessionId)
                  .and((e: TraceEvent) => e.metadata.producerId === producerId && e.metadata.producerSequence === probe)
                  .first();
                if (!probeEvent) break;
                probe += 1;
              }
              currentWatermark.nextSequence = probe;
            }
```
This is a correctness-first (not performance-optimal) fix — it re-probes the store on every out-of-order insert; the exact-sequence lookup could be replaced with an index-based query if `metadata.producerSequence` is indexed (check `schema.ts`). The "genuinely missing sequence, never arrives" case still needs a timeout-based gap write (a decision on how long to wait before declaring a sequence permanently lost is a separate policy decision, not included in this mechanical fix).
- **Do NOT touch:** the `seq < currentWatermark.nextSequence` (already-past) and `seq === currentWatermark.nextSequence` (in-order) branches — both are correct.
- **Verification:** Add a unit test: append `[seq: 0]`, then `[seq: 2]` (watermark should stay at 1, not advance), then `[seq: 1]` (watermark should now advance to 3, not just 2) — assert `getWatermark(...).nextSequence === 3` after the third call.

---

### 5-40 — WARNING_THRESHOLD_80/90 in check_limits.ts are local hardcoded literals, not sourced from the Phase0 record

- **Status:** OPEN
- **Severity:** medium
- **Requires human decision:** no
- **File:** src/use-cases/session/check_limits.ts
- **Current code (lines 1-8):**
```ts
import type { CaptureSession } from './start_capture';
import type { SafetyLimits } from '../../policy/limits';
import { DEFAULT_LIMITS } from '../../policy/limits';
import type { StopCaptureUseCase } from './hud_commands';
import type { SessionClockUseCase } from '../evidence/session_clock';

export const WARNING_THRESHOLD_80 = 0.8;
export const WARNING_THRESHOLD_90 = 0.9;
```
- **What is wrong:** `src/policy/limits.ts` already exports a Phase0-sourced `WARNING_THRESHOLDS = { LOW: phase0Record.bounds.warningThresholdLow, HIGH: phase0Record.bounds.warningThresholdHigh }` (values `0.80`/`0.90`, currently numerically identical to the local constants — but only by coincidence, since `check_limits.ts` does not import them). `check_limits.ts` defines its own separate `WARNING_THRESHOLD_80`/`WARNING_THRESHOLD_90` constants instead of importing `WARNING_THRESHOLDS` from `policy/limits.ts`.
- **Why it matters:** If the Phase0 decision record's thresholds are ever revised (a signed update lowering the warning threshold, for instance), `check_limits.ts` will silently keep using the old hardcoded `0.8`/`0.9` since it has no dependency on `policy/limits.ts`'s `WARNING_THRESHOLDS`. This defeats AD-7's requirement that thresholds are gated on the Phase0 record.
- **Exact fix:**
```ts
import type { CaptureSession } from './start_capture';
import type { SafetyLimits } from '../../policy/limits';
import { DEFAULT_LIMITS, WARNING_THRESHOLDS } from '../../policy/limits';
import type { StopCaptureUseCase } from './hud_commands';
import type { SessionClockUseCase } from '../evidence/session_clock';

export const WARNING_THRESHOLD_80 = WARNING_THRESHOLDS.LOW;
export const WARNING_THRESHOLD_90 = WARNING_THRESHOLDS.HIGH;
```
(Keeping the exported constant names `WARNING_THRESHOLD_80`/`WARNING_THRESHOLD_90` avoids touching every call site within this file — lines 94, 98, 103, 105 all reference these names and need no further edits.)
- **Do NOT touch:** any of the `maxPct >= WARNING_THRESHOLD_90` / `maxPct < WARNING_THRESHOLD_80` comparison call sites (lines 94-108) — only the two `export const` declarations at the top of the file change.
- **Verification:** `npx vitest run tests/unit/use-cases/session/check_limits.test.ts`; also `yarn typecheck` → 0 new errors.

---

### 5-43 — SessionClockUseCase pause/resume CAS exists but hud_commands.ts calls them with no arguments — CAS is bypassed

- **Status:** OPEN
- **Severity:** high
- **Requires human decision:** no
- **File:** src/use-cases/session/hud_commands.ts (lines 38, 71); src/use-cases/evidence/session_clock.ts (lines 106-124)
- **Current code:**
```ts
// hud_commands.ts:35-39 (PauseCaptureUseCase.execute)
    try {
      if (this.clock.isPaused()) return true;
      await this.clock.pause();
```
```ts
// hud_commands.ts:68-72 (ResumeCaptureUseCase.execute)
    try {
      if (!this.clock.isPaused()) return true;
      await this.clock.resume();
```
```ts
// session_clock.ts:106-124
  async pause(expectedRevision?: number, sessionId?: string): Promise<{ status: 'OK' | 'OK_NO_OP' | 'STALE' } | void> {
    if (this.isPaused()) {
      return { status: 'OK_NO_OP' }; 
    }
    if (expectedRevision !== undefined && expectedRevision !== this.lifecycleRevision) {
      return { status: 'STALE' };
    }
    this.lifecycleRevision++;
    ...
```
- **What is wrong:** `SessionClockUseCase.pause()`/`resume()` correctly implement CAS via the optional `expectedRevision` parameter — but `PauseCaptureUseCase`/`ResumeCaptureUseCase` never pass it (`this.clock.pause()` / `this.clock.resume()`, zero arguments), so `expectedRevision` is always `undefined` inside `pause()`/`resume()`, and the `if (expectedRevision !== undefined && ...)` check always evaluates `false` — the STALE-rejection branch is unreachable from the HUD command path. The `isPaused()` pre-check at lines 37/70 provides *some* protection (a second concurrent Pause sees `isPaused() === true` synchronously... but only if the first `pause()`'s `await this.clock.pause()` has already mutated `pauseBoundaries` by the time the second call's `isPaused()` check runs — there is still a window between `isPaused()` returning `false` and `pause()` completing its own internal re-check+write where two concurrent `PauseCaptureUseCase.execute()` invocations can both pass the outer `isPaused()` guard and both call `this.clock.pause()`; `pause()`'s *internal* `isPaused()` re-check at session_clock.ts:107 does protect against a literal double-write since it's synchronous with `lifecycleRevision++`/`pauseBoundaries.push`, so the second call would see `isPaused() === true` internally too, as JS is single-threaded and there's no `await` between the check and the push) — so a literal duplicate pause-boundary write is actually prevented by JS's single-threaded execution model *within one worker instance*. The real gap is: `PauseCaptureUseCase`/`ResumeCaptureUseCase` have no way to reject a **stale** command (e.g. a HUD button click queued before a Resume already happened, arriving after) because they never supply `expectedRevision`, and `sessionId` is also never passed, so `pause()`'s deterministic-boundary-id path (`sessionId ? ... : crypto.randomUUID()`) always falls back to `crypto.randomUUID()`, defeating idempotent-retry-by-id.
- **Why it matters:** Retry of a Pause command (e.g. HUD sends Pause, doesn't get an ack due to a transient message-port issue, and retries) produces two distinct pause-boundary records with random UUIDs instead of being recognized as the same idempotent operation.
- **Exact fix:**
```ts
// hud_commands.ts
export class PauseCaptureUseCase {
  constructor(private clock: SessionClockUseCase) {}

  async execute(sessionId?: string, expectedRevision?: number): Promise<boolean> {
    try {
      if (this.clock.isPaused()) return true;
      const result = await this.clock.pause(expectedRevision, sessionId);
      if (result && 'status' in result && result.status === 'STALE') {
        return false;
      }
      ... // rest unchanged
```
```ts
export class ResumeCaptureUseCase {
  constructor(private clock: SessionClockUseCase) {}

  async execute(sessionId?: string, expectedRevision?: number): Promise<boolean> {
    try {
      if (!this.clock.isPaused()) return true;
      const result = await this.clock.resume(expectedRevision, sessionId);
      if (result && 'status' in result && result.status === 'STALE') {
        return false;
      }
      ... // rest unchanged
```
The caller of `PauseCaptureUseCase.execute`/`ResumeCaptureUseCase.execute` (in `message_handler.ts`) must be updated to pass the current `sessionId` and `sessionClock.getRevision()` as `expectedRevision`.
- **Do NOT touch:** `SessionClockUseCase.pause()`/`resume()` themselves (session_clock.ts:106-157) — their CAS logic is already correct; only the call sites need to supply the arguments.
- **Verification:** `npx vitest run tests/unit/use-cases/session/pause_resume.test.ts`; add a test that calls `PauseCaptureUseCase.execute(sessionId, staleRevision)` against a clock already at a higher revision and asserts `false` is returned with no new pause boundary written.

---

### 5-45 — Alarm + onAlarm handler now exist, but the broader startup-reconciliation path they depend on is dead code (see N5-1)

- **Status:** PARTIAL
- **Severity:** high
- **Requires human decision:** no
- **File:** src/infrastructure/chrome/coordinator/service_worker.ts
- **Current code (lines 84-98):**
```ts
if (typeof chrome !== 'undefined' && chrome.alarms && chrome.alarms.onAlarm) {
  chrome.alarms.onAlarm.addListener((alarm) => {
    const name = alarm?.name ?? '';
    if (!name.startsWith('tracet_finalize_')) return;
    const sessionId = name.slice('tracet_finalize_'.length);
    if (!sessionId) return;
    void (async () => {
      try {
        await stopCaptureUseCase.execute(sessionId, 'finalize_recovery');
      } catch {
        // ignore — alarm handler must not throw
      }
    })();
  });
}
```
- **What is wrong:** This specific alarm/handler pair (created in `StopCaptureUseCase.execute` at hud_commands.ts:122-128, consumed here) does correctly resume a stuck `'stopping'` finalization if the same alarm survives a worker restart and fires — this resolves the narrow "alarm fires with no handler" defect from the prior verification pass. However, the broader Story 1.17/1.21 recovery contract ("interruption after durable Stop intent resumes finalization on startup") is still not fully met: this alarm only covers the specific case where `StopCaptureUseCase.execute` itself was interrupted mid-drain; it does nothing for a session that was interrupted *before* Stop was ever called (e.g. worker killed while `status === 'recording'`) — that case depends entirely on `StartupReconciliationUseCase.findUncleanSessions()` + `recover()` running on service-worker startup, which per **N5-1** never happens (neither class is instantiated in `service_worker.ts`).
- **Why it matters:** A session interrupted while `'recording'` (not yet `'stopping'`) has no recovery path at all today — it will sit as an orphaned `'recording'` row in IndexedDB forever, and `IndexedDBSessionRepository.getActiveSession()`'s `ACTIVE_STATUSES` set (which includes `'recording'`) will keep reporting it as the active session, permanently blocking any new `Start` (`coordinateStart` throws `SESSION_ALREADY_ACTIVE`).
- **Exact fix:** See **N5-1**.
- **Do NOT touch:** the `tracet_finalize_` alarm/handler pair itself — it is correct for its narrow case and should be kept alongside the N5-1 fix, not replaced by it.
- **Verification:** See N5-1's verification steps; additionally, after N5-1 lands, kill the worker (or reload the extension) with a session at `status: 'recording'` and confirm a subsequent `Start` attempt no longer throws `SESSION_ALREADY_ACTIVE`.

---

### N5-1 — ReconstructSessionUseCase and StartupReconciliationUseCase are never instantiated or invoked anywhere in production code

- **Status:** NEW
- **Severity:** high
- **Requires human decision:** yes — whether reconciliation should run on `chrome.runtime.onStartup` (browser restart), `chrome.runtime.onInstalled` (extension update/reload), or both; and whether `recover()` should run automatically or require the tester to confirm via UI per session (AC-18's "destructive confirmation" language suggests `delete()` needs a UI prompt, but `recover()` for a merely-interrupted-but-recoverable session likely should be automatic).
- **File:** src/infrastructure/chrome/coordinator/service_worker.ts
- **Current code (the entire file, for reference — nowhere does it construct or call either class):**
```ts
import { MessageHandler } from './message_handler';
import { PauseCaptureUseCase, ResumeCaptureUseCase, StopCaptureUseCase, AddMarkerUseCase } from '../../../use-cases/session/hud_commands';
import { SessionClockUseCase } from '../../../use-cases/evidence/session_clock';
import { RecordConsoleEventUseCase } from '../../../use-cases/evidence/record_console_event';
import { RecordNetworkEventUseCase } from '../../../use-cases/evidence/record_network_event';
import { RecordInteractionEventsUseCase } from '../../../use-cases/evidence/record_interaction_events';
import { RecordMediaChunkUseCase } from '../../../use-cases/evidence/record_media_chunk';
import { IndexedDBEventRepository } from '../../persistence/indexeddb/event_repository';
import { IndexedDBSessionRepository } from '../../persistence/indexeddb/session_repository';
import { IndexedDBCalibrationRepository } from '../../persistence/indexeddb/calibration_repository';
import { ChromeClockPort } from '../adapters/chrome_clock_port';
// ... no ReconstructSessionUseCase or StartupReconciliationUseCase import anywhere ...
```
Confirmed by `grep -rln "ReconstructSessionUseCase\|StartupReconciliationUseCase" src/` — matches only their own declaration files (`reconstruct_session.ts`, `startup_reconciliation.ts`); no other file in `src/` references either class.
- **What is wrong:** Both use cases were substantially improved by the recent fixes (`findUncleanSessions` now does a real repository query, `recover`/`delete` are revision-bound with CAS, tombstoning works), but none of that code ever runs. There is no `chrome.runtime.onStartup` listener, no call to `new StartupReconciliationUseCase(...)`, and no call to `.findUncleanSessions()` anywhere in the extension's boot sequence.
- **Why it matters:** This means the entire Story 1.21 "startup recovery" feature — and by extension the "resume finalization on startup" half of Story 1.17's recovery contract (5-45) — is unreachable dead code in the shipped extension. Any session interrupted mid-recording or mid-finalization is never recovered; it sits as a permanently-orphaned `'recording'`/`'stopping'` row, which (per `IndexedDBSessionRepository.getActiveSession()`'s `ACTIVE_STATUSES`) also permanently blocks the user from starting a new capture until they manually intervene. This is arguably a more severe defect than the original 5-18/5-20/5-21 findings, because it means the internal correctness of those use cases is moot — they never execute.
- **Exact fix:** In `src/infrastructure/chrome/coordinator/service_worker.ts`, after the existing use-case construction block (after line 35, before `let activeSessionId`), add:
```ts
import { ReconstructSessionUseCase } from '../../../use-cases/session/reconstruct_session';
import { StartupReconciliationUseCase } from '../../../use-cases/session/startup_reconciliation';
import { OffscreenPortAdapter } from '../adapters/offscreen_port_adapter'; // adjust to actual existing adapter path/name — verify with: grep -rln "implements OffscreenPort\|OffscreenPort" src/infrastructure
```
```ts
const offscreenPort = new OffscreenPortAdapter(); // substitute the real concrete adapter already used elsewhere for offscreen hasDocument/pingDocument/createDocument/closeDocument
const reconstructUseCase = new ReconstructSessionUseCase(sessionRepository, sessionClock, offscreenPort, eventRepository, stopCaptureUseCase);
const startupReconciliation = new StartupReconciliationUseCase(
  sessionRepository,
  reconstructUseCase,
  async (sessionId: string) => {
    // Minimal finalizer: attempt Stop-path drain; treat success as 'ready', failure as 'partial'
    const ok = await stopCaptureUseCase.execute(sessionId, 'startup_recovery_finalize');
    return ok ? 'ready' : 'partial';
  }
);

async function runStartupReconciliation(): Promise<void> {
  try {
    const unclean = await startupReconciliation.findUncleanSessions();
    for (const s of unclean) {
      if (s.intent === 'delete') {
        await startupReconciliation.delete(s.id, s.revision);
      } else {
        await startupReconciliation.recover(s.id, s.revision);
      }
    }
  } catch {
    // best-effort — do not block worker startup on reconciliation failure
  }
}

if (typeof chrome !== 'undefined' && chrome.runtime?.onStartup) {
  chrome.runtime.onStartup.addListener(() => {
    void runStartupReconciliation();
  });
}
// Also run on the worker's own cold-start (covers extension reload/update, not just browser restart)
void runStartupReconciliation();
```
Before writing this, confirm the actual concrete `OffscreenPort` implementation's file/class name (it is NOT in this chunk's file list, so search first: `grep -rln "implements OffscreenPort" src/` or `grep -rn "hasDocument\|pingDocument" src/infrastructure/chrome/`) and substitute the real import/constructor — do not invent a class name without verifying it exists.
- **Do NOT touch:** the existing `chrome.alarms.onAlarm` listener (lines 84-98) — it should remain alongside this new startup-reconciliation call, not be replaced by it (they cover different interruption points: mid-drain vs. mid-recording).
- **Verification:** After wiring, write an integration-style test (or extend `tests/unit/infrastructure/chrome/coordinator/service_worker.test.ts` if one exists — `find tests -iname "*service_worker*"`) that seeds `IndexedDBSessionRepository` with a session at `status: 'recording'`, simulates a fresh module load of `service_worker.ts`, and asserts the session transitions to `'ready'` or `'partial'` (not left at `'recording'`) after `runStartupReconciliation()` resolves.

---

### N5-2 — ReviewWorkspace is never mounted; workspace.html always shows a static "Tracet bootstrap is ready" placeholder regardless of URL

- **Status:** NEW
- **Severity:** high
- **Requires human decision:** no
- **File:** src/app/workspace/main.tsx
- **Current code (entire file, lines 1-5):**
```tsx
import '../../ui/tokens/generated/tokens.css';

import {mountSurface, requireRoot} from '../../ui/components/bootstrap_surface';

mountSurface('Workspace', requireRoot(document));
```
where `mountSurface` (src/ui/components/bootstrap_surface.tsx:32-34) unconditionally renders:
```tsx
export function mountSurface(surfaceName: string, root: HTMLElement): void {
  createRoot(root).render(createElement(BootstrapSurface, {surfaceName}));
}
```
and `BootstrapSurface` (bootstrap_surface.tsx:10-20) is a static placeholder:
```tsx
export function BootstrapSurface({ surfaceName }: BootstrapSurfaceProperties): React.ReactElement {
  return (
    <main aria-labelledby="surface-title">
      <CircleCheckIcon aria-hidden="true" />
      <h1 id="surface-title">{surfaceName}</h1>
      <p>Tracet bootstrap is ready.</p>
    </main>
  );
}
```
- **What is wrong:** `StopCaptureUseCase.execute()` opens `chrome.runtime.getURL('assets/workspace.html#/review/${sessionId}')` (hud_commands.ts:182-188) — a real, correct absolute URL (5-1's URL sub-fix is genuinely resolved). But `main.tsx`, the script `assets/workspace.html` loads, never reads `location.hash`, never parses out `/review/:sessionId`, and never imports or renders `<ReviewWorkspace>` — it always calls `mountSurface('Workspace', ...)` which renders the hardcoded "Tracet bootstrap is ready" placeholder. `ReviewWorkspace` (src/app/workspace/review/index.tsx) is exported and imported by `src/ui/components/index.ts` (its barrel file mentions it in a comment: `* (WorkspaceShell, SessionTable, RecorderControlBar, ReviewWorkspace, etc.)`) but no runtime code path ever instantiates it with a real `sessionId` from the URL.
- **Why it matters:** This is the root cause that makes 5-28/5-29/5-30's component-level fixes moot in production: no matter how correct `ReviewWorkspace` is, opening the Review tab after Stop shows a placeholder page, not the review UI. AC-9.6 ("Review opens automatically") and the entirety of AC-20.x (Review workspace ACs) are unmet end-to-end at the integration level even though the unit-level component code is now correct.
- **Exact fix:** Rewrite `src/app/workspace/main.tsx` to parse the hash route and mount the right surface. A minimal, dependency-light router (no new library):
```tsx
import '../../ui/tokens/generated/tokens.css';

import {createElement} from 'react';
import {createRoot} from 'react-dom/client';
import {requireRoot} from '../../ui/components/bootstrap_surface';
import {ReviewWorkspace} from './review';
import {IndexedDBEventRepository} from '../../infrastructure/persistence/indexeddb/event_repository';
import {IndexedDBSessionRepository} from '../../infrastructure/persistence/indexeddb/session_repository';
import type {ReviewProjection} from '../../use-cases/projections/contract';

function parseReviewSessionId(hash: string): string | null {
  const match = /^#\/review\/(.+)$/.exec(hash);
  return match ? decodeURIComponent(match[1]!) : null;
}

async function loadReviewProjection(sessionId: string): Promise<ReviewProjection> {
  const sessionRepository = new IndexedDBSessionRepository();
  const eventRepository = new IndexedDBEventRepository();
  const session = await sessionRepository.getSession(sessionId);
  if (!session) throw new Error(`SESSION_NOT_FOUND: ${sessionId}`);
  const events = await eventRepository.getEventsBySession(sessionId);
  return {
    session: session as any,
    events,
    health: {isHealthy: true, streams: []}, // TODO: wire real health once 5-18 lands
    mediaMetadata: undefined,
    markers: [],
    clockOffsetMs: 0,
  };
}

const root = requireRoot(document);
const sessionId = parseReviewSessionId(window.location.hash);

if (sessionId) {
  createRoot(root).render(
    createElement(ReviewWorkspace, {sessionId, loadProjection: loadReviewProjection})
  );
} else {
  const {mountSurface} = await import('../../ui/components/bootstrap_surface');
  mountSurface('Workspace', root);
}
```
(Top-level `await` requires the module to be loaded as an ES module — verify `assets/workspace.html`'s `<script type="module">` tag; if the build target doesn't support top-level await, wrap the `else` branch's dynamic import in an IIFE `async () => {...}` instead.)
- **Do NOT touch:** `src/ui/components/bootstrap_surface.tsx` — keep it as the fallback for the non-review workspace routes (session table / recorder control bar, whatever else `WorkspaceShell` covers per the barrel-file comment) — this fix only changes routing in `main.tsx`, not the placeholder component itself.
- **Verification:** Build the extension, load `assets/workspace.html#/review/test-session-id` in a browser (or via the Claude Browser preview tool against a dev build), and confirm the DOM shows the Evidence grid / PlaybackControlBar rather than "Tracet bootstrap is ready." Add a DOM test (`tests/unit/app/workspace/main.test.tsx` or similar — check if one exists first) asserting `parseReviewSessionId('#/review/abc-123') === 'abc-123'` and `parseReviewSessionId('') === null`.

---

### N5-3 — Phase0 decision record's `signature` field is never actually verified

- **Status:** NEW
- **Severity:** medium
- **Requires human decision:** yes — what the actual signing/verification mechanism should be (HMAC with a build-time secret? a checked-in public key + Ed25519 signature over the JSON bounds? or is a hand-maintained sentinel string with code-review-as-signature the intentionally lightweight v1 approach?).
- **File:** src/policy/phase0/decision.ts
- **Current code (lines 29-53):**
```ts
export const PHASE_0_DECISION_RECORD: Phase0DecisionRecord = Object.freeze({
  id: 'phase0-decision-record-v1',
  version: '1.0.0',
  status: 'verified',
  signedAt: '2026-08-24T00:00:00.000Z',
  signer: 'tracet-security-authority',
  signature: 'sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
  bounds: Object.freeze({
    ...
  }),
});

export function loadPhase0DecisionRecord(): Phase0DecisionRecord {
  if (!PHASE_0_DECISION_RECORD || PHASE_0_DECISION_RECORD.status !== 'verified') {
    throw new Error('VERIFICATION_REQUIRED: Phase 0 decision record is absent or unverified');
  }
  return PHASE_0_DECISION_RECORD;
}
```
- **What is wrong:** `loadPhase0DecisionRecord()` only checks the string literal `status === 'verified'` — a field on the very same object being "verified." The `signature` field is never hashed, never compared against a recomputed digest of `bounds`, and never checked against any external public key or secret. Anyone editing this file can set `status: 'verified'` and put any string in `signature` and the "verification" gate passes trivially. Confirmed the signature is not `sha256('')` (`e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`, verified via `shasum -a 256` on an empty string) — it is some other unverified string, but the point stands regardless of what specific string it is: nothing in the code path reads or checks it.
- **Why it matters:** AD-7's entire premise is that the 60-min/2-GiB defaults and 80%/90% thresholds are "accepted only after Phase 0 validates" them via a *signed* record — implying the signature should be cryptographically meaningful, gating the values from casual/unreviewed edits. As implemented, `status: 'verified'` is exactly the "permission to hard-code placeholders" the original finding 5-7 warned against, just relocated one file over and dressed up with an inert `signature` field.
- **Exact fix:** (decision needed on mechanism) A minimal, dependency-free approach using a canonical-JSON digest of `bounds` compared against a checked-in expected hash (still not cryptographic signing, but at least makes `signature` load-bearing and tamper-evident for accidental edits):
```ts
function canonicalBoundsDigest(bounds: Phase0Bounds): string {
  const ordered = Object.keys(bounds).sort().map((k) => `${k}:${(bounds as any)[k]}`).join('|');
  // Node/browser-safe: use SubtleCrypto in real runtime code, or a build-time script that
  // generates this constant and pins it — do not compute this synchronously in hot module load
  // without an async digest API. This function signature illustrates intent; actual wiring
  // needs an async loadPhase0DecisionRecord() or a build-time-generated `signature` constant.
  return ordered;
}
```
Given the async nature of real digesting (SubtleCrypto.digest is async) versus this module's synchronous `loadPhase0DecisionRecord()` API used at other modules' top-level (`policy/limits.ts:8` calls it synchronously at module-init time), the pragmatic fix without a breaking API change is a build-time-generated pinned hash checked with a synchronous string compare, or accept (as a documented decision) that `signature` is a human-review marker, not a cryptographic one, and rename the field / add a code comment to stop implying cryptographic verification exists. This needs a human decision before either path is coded.
- **Do NOT touch:** `bounds` values themselves or `validateSafetyLimits` in `policy/limits.ts` — those are correct and already consume `phase0Record.bounds` properly.
- **Verification:** N/A until the mechanism decision is made; once decided, add a test that mutates `PHASE_0_DECISION_RECORD.bounds.defaultDurationMs` (via a test-only clone) and asserts `loadPhase0DecisionRecord()` throws when the digest/signature no longer matches.

---

### N5-4 — Unused `errorName` helper in event_repository.ts trips TS6133, one of the two current typecheck failures

- **Status:** NEW
- **Severity:** low
- **Requires human decision:** no
- **File:** src/infrastructure/persistence/indexeddb/event_repository.ts
- **Current code (lines 50-61):**
```ts
/**
 * Dexie surfaces IndexedDB failures as error-like objects whose `name`
 * property carries the DOMException code ('ConstraintError',
 * 'QuotaExceededError', ...). The caught value is genuinely `unknown` at the
 * boundary, so extract the name through a structural narrow.
 */
function errorName(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'name' in error && typeof error.name === 'string') {
    return error.name;
  }
  return undefined;
}
```
- **What is wrong:** This helper is declared but never called anywhere in the file — all four `catch (err: any)` blocks in `appendEvents` (lines 227, 244, 265) access `err.name` directly rather than via this structural-narrowing helper, making the helper dead code. `yarn typecheck` reports `TS6133: 'errorName' is declared but its value is never read.` — this is one of the two currently-documented pre-existing typecheck failures, and it lives inside this chunk's file set.
- **Why it matters:** Blocks a fully-green `yarn typecheck` run (cosmetic/build-hygiene, not a functional defect) and represents an abandoned refactor — the `catch (err: any)` typing elsewhere defeats the exact type-safety benefit this helper was written to provide.
- **Exact fix:** Either delete the unused function, or (better, since the comment explains real intent — `err: any` is unsafe) actually use it. Recommended: use it and remove the `any` casts:
```ts
              } catch (err: unknown) {
                if (errorName(err) === 'ConstraintError') {
```
applied to all three `catch (err: any)` blocks (lines 227, 244, 265), replacing `err.name === 'ConstraintError'` / `err.name === 'QuotaExceededError'` with `errorName(err) === 'ConstraintError'` / `errorName(err) === 'QuotaExceededError'`, and changing each catch clause's type annotation from `(err: any)` to `(err: unknown)`.
- **Do NOT touch:** the rest of `appendEvents`'s control flow — only the catch-clause typing and the name-comparison expressions change.
- **Verification:** `yarn typecheck` → exactly 1 remaining error (the unrelated `pause_resume.test.ts` one), down from 2.

---

# 13. End-to-End Wiring Audit (cross-cutting — DO THIS FIRST)


Scope: uncommitted working tree at /Users/ananthan/Projects/extenstion/traceit.
Verdict up front: **the capture pipeline is still non-functional end-to-end.** The
individual use-cases, adapters, and message handlers are internally consistent and
mostly type-match each other, but the chain is severed at three separate,
independent points, any one of which alone would already kill the product:

1. `public/manifest.json` declares **no `content_scripts` array at all**, so the
   HUD content script and every main-world evidence adapter (console/fetch/xhr/
   interaction) — all built as real bundle entries — are never injected into any
   page. Nothing in `src/` calls `chrome.scripting.registerContentScripts` or
   `executeScript` either, so there is no dynamic-injection fallback.
2. The button that starts a capture (`popup_root.tsx` → `ChromeSourceSelectionAdapter.
   notifyCoordinator`) sends a `COORDINATE_START_CAPTURE` runtime message that the
   service worker's `onMessage` listener never matches. `StartCaptureUseCase` is
   never constructed anywhere outside its own file, so pressing "Start" in the
   popup does nothing beyond closing the popup window.
3. The formal, fully-tested protocol layer (`src/protocol/**` — envelope schema,
   command/event catalogs, nonce/origin validation) is **never imported by any
   production wiring file**. All real message-passing in `service_worker.ts`,
   `message_handler.ts`, `hud_client.ts`, `content_script_bridge.ts`, etc. uses an
   ad-hoc, unvalidated set of string literals (`'TRACET_HUD_COMMAND'`,
   `'RECORD_CONSOLE_EVENT'`, ...) that happen to line up with each other in most
   places, but carry none of the envelope/nonce/schema guarantees the protocol
   package promises.

## Message-type matrix

Two parallel message vocabularies exist. Table A is the ad-hoc vocabulary actually
used by production wiring. Table B is the formal `protocol/` catalog, which is
fully self-consistent but orphaned.

### A. Ad-hoc runtime messages (what actually runs)

| Type | Sent from (file:line) | Handled at (file:line) | Verdict |
|---|---|---|---|
| `TRACET_HUD_GET_STATE` | `src/infrastructure/chrome/content-bridge/hud_client.ts:36` | `src/infrastructure/chrome/coordinator/service_worker.ts:60` → `message_handler.ts:28` | OK (reachable only if HUD is ever injected — it isn't, see W-1) |
| `TRACET_HUD_COMMAND` | `hud_client.ts:61` | `service_worker.ts:60` → `message_handler.ts:35` | OK (same caveat as above) |
| `TRACET_HUD_STATE_UPDATE` | `message_handler.ts:143` (`broadcastState`); also `health_tracker.ts:215` | `hud_client.ts:74` | OK by type, but `HealthTracker` is never constructed (W-6) so only `broadcastState`'s copy ever fires, and only after a HUD command actually succeeds — which requires an active session that can never start (W-2) |
| `TRACET_HUD_HEALTH_UPDATE` | `health_tracker.ts:214` | `hud_client.ts:78` | DEAD-SEND in practice — `HealthTracker` never instantiated in production (W-6) |
| `TRACET_OFFSCREEN_PAUSE` | `src/use-cases/session/hud_commands.ts:46` | `src/infrastructure/chrome/offscreen_host.ts:25` | OK by type, unreachable because no session can ever start (W-2) |
| `TRACET_OFFSCREEN_RESUME` | `hud_commands.ts:79` | `offscreen_host.ts:33` | OK by type, same caveat |
| `STOP_OFFSCREEN_CAPTURE` | `hud_commands.ts:137`; also `src/infrastructure/chrome/adapters/chrome_recorder_adapter.ts:66` | `offscreen_host.ts:41` | OK by type, same caveat |
| `START_OFFSCREEN_CAPTURE` | `chrome_recorder_adapter.ts:47` | `offscreen_host.ts:18` | DEAD-SEND — `ChromeRecorderAdapter` is never `new`'d anywhere in production (only inside its own file), so this send never executes (W-3) |
| `MEDIA_STREAM_ENDED` | `offscreen_host.ts:93` | *(none)* | **DEAD-SEND** — no listener anywhere checks `message.type === 'MEDIA_STREAM_ENDED'` (W-7) |
| `RECORD_MEDIA_CHUNK_METADATA` | `offscreen_host.ts:194` | `service_worker.ts:72` → `message_handler.ts:101` | OK by type, unreachable because `START_OFFSCREEN_CAPTURE` never fires (W-3) |
| `COORDINATE_START_CAPTURE` | `src/infrastructure/chrome/chrome_source_selection.ts:83` | *(none)* | **DEAD-SEND — the single most important break.** No `onMessage` branch matches this type; `StartCaptureUseCase.coordinateStart` is never invoked (W-2) |
| `RECORD_CONSOLE_EVENT` | `src/infrastructure/chrome/adapters/content_script_bridge.ts:56` (constructed from `TRACET_CONSOLE_EVENT`) | `service_worker.ts:68` → `message_handler.ts:61` | OK by type, unreachable — nothing calls `initializeContentScriptBridge` (W-4), and its source `console_main_world.ts` is never injected (W-1) |
| `RECORD_NETWORK_EVENT` | `content_script_bridge.ts:56` (from `TRACET_NETWORK_EVENT`) | `service_worker.ts:69` → `message_handler.ts:71` | OK by type, unreachable (W-1, W-4) |
| `RECORD_ACTION_EVENT` | `content_script_bridge.ts:56` (from `TRACET_ACTION_EVENT`) | `service_worker.ts:70` → `message_handler.ts:81` | OK by type, unreachable (W-1, W-4) |
| `RECORD_NAVIGATION_EVENT` | `content_script_bridge.ts:56` (from `TRACET_NAVIGATION_EVENT`) | `service_worker.ts:71` → `message_handler.ts:91` | OK by type, unreachable (W-1, W-4) |
| `TRACET_CONSOLE_EVENT` (window.postMessage) | `src/infrastructure/chrome/adapters/console_main_world.ts:82` | `content_script_bridge.ts:15` (`validTypes`) | OK by type, but `console_main_world.ts` is never injected into any page (W-1) and no code ever calls `content_script_bridge.ts`'s `initializeContentScriptBridge` (W-4) |
| `TRACET_NETWORK_EVENT` (window.postMessage) | `fetch_main_world.ts:118`, `xhr_main_world.ts:156` | `content_script_bridge.ts:15` | OK by type, unreachable (W-1, W-4) |
| `TRACET_ACTION_EVENT` (window.postMessage) | `interaction_main_world.ts:61,71,92` | `content_script_bridge.ts:15` | OK by type, unreachable (W-1, W-4) |
| `TRACET_NAVIGATION_EVENT` (window.postMessage) | `interaction_main_world.ts:121` | `content_script_bridge.ts:15` | OK by type, unreachable (W-1, W-4) |

### B. Formal `protocol/` catalog (fully built, entirely unused)

`COMMAND_DISCRIMINANTS` (`src/protocol/commands/catalog.ts:3-14`) and
`EVENT_DISCRIMINANTS` (`src/protocol/events/catalog.ts:8-16`) define
`session.start`, `session.pause`, `session.resume`, `session.stop`,
`session.recover`, `hud.focus`, `events.appendBatch`, `media.finalize`,
`review.applyChange`, `archive.export`, `session.stateChanged`,
`stream.healthChanged`, `events.batchAcknowledged`, `media.chunkStored`,
`session.limitWarning`, `session.finalized`, `archive.progressed`.

None of these discriminants is ever sent (no `chrome.runtime.sendMessage` or
`postMessage` call anywhere in `src/` constructs a payload shaped like
`ValidatedCommand`/`ValidatedEvent` from `envelope.ts`), and `validateMessage`
(`src/protocol/validation/validate_message.ts`) is never called from any
production file. Verdict for every discriminant in this catalog: **HANDLED-but-
never-SENT is not even applicable — it is SENT-nowhere-and-HANDLED-nowhere**; the
whole package is dead weight relative to the running extension. See W-8.

## Pipeline verdicts

2. Console evidence: **BROKEN-AT-main-world-injection** (W-1) and **BROKEN-AT-bridge-initialization** (W-4)
3. Network evidence: **BROKEN-AT-main-world-injection** (W-1) and **BROKEN-AT-bridge-initialization** (W-4)
4. User actions / navigation: **BROKEN-AT-main-world-injection** (W-1) and **BROKEN-AT-bridge-initialization** (W-4)
5. Media (offscreen recorder → metadata event): **BROKEN-AT-start-capture** (W-2) and **BROKEN-AT-recorder-adapter-construction** (W-3) — `ondataavailable` → `saveChunk` → `RECORD_MEDIA_CHUNK_METADATA` chain is internally correct but never reached because capture never starts
6. HUD (both directions): **BROKEN-AT-manifest-content-scripts** (W-1) — `HudApp`/`HudClient`/`MessageHandler` are wired to each other correctly, but the HUD is never injected into any page, so neither direction ever executes in a running extension
7. Lifecycle (start/pause/resume/stop/check_limits): **BROKEN-AT-start-capture-message** (W-2, critical) and **BROKEN-AT-check-limits-alarm** (W-5) — `chrome.alarms.create` exists only for the one-shot `tracet_finalize_<id>` recovery timer (`hud_commands.ts:124`); there is no periodic alarm and no `chrome.alarms.onAlarm` branch for it, and `CheckLimitsUseCase` is never constructed anywhere
8. Startup: **BROKEN-AT-startup-hook** (W-9) — `StartupReconciliationUseCase` is defined but never imported/constructed, and `service_worker.ts` registers no `chrome.runtime.onStartup` listener
9. Review workspace: **BROKEN-AT-entry-point** (W-10) — `ReviewWorkspace` reads real data when given a `loadProjection` callback, but the actual workspace entry point (`src/app/workspace/main.tsx`) never mounts `ReviewWorkspace` at all; it mounts a static "Tracet bootstrap is ready." placeholder

## Findings

### W-1 — manifest.json declares no content_scripts, so HUD and all main-world evidence adapters never run

- **Severity:** high
- **File:** `public/manifest.json`
- **Current code (lines 1-30):**
```json
{
  "manifest_version": 3,
  "name": "Tracet",
  "version": "0.0.0",
  "description": "Local-only evidence capture bootstrap.",
  "minimum_chrome_version": "116",
  "permissions": [
    "storage",
    "offscreen",
    "activeTab",
    "scripting",
    "tabCapture"
  ],
  "background": {
    "service_worker": "assets/service_worker.js",
    "type": "module"
  },
  "action": {
    "default_popup": "src/app/popup/index.html",
    "default_title": "Tracet",
    "default_icon": {
      "16": "icons/icon_16.png",
      "32": "icons/icon_32.png"
    }
  },
  "icons": {
    "16": "icons/icon_16.png",
    "32": "icons/icon_32.png",
    "48": "icons/icon_48.png",
    "128": "icons/icon_128.png"
  },
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'none'"
  }
}
```
- **What is wrong:** There is no `content_scripts` key. `vite.extension.config.ts:31` builds `hud: resolve('src/app/hud/content_script.ts')` into `assets/hud.js`, and `src/app/hud/content_script.ts:10` self-executes `registerHud(document.documentElement)` — but Chrome never loads `assets/hud.js` into any page because the manifest never says to. The four main-world evidence producers (`src/infrastructure/chrome/adapters/console_main_world.ts`, `fetch_main_world.ts`, `xhr_main_world.ts`, `interaction_main_world.ts`) are not even referenced by any other production file (confirmed via `grep -rl` — zero importers) and are not build entries in `vite.extension.config.ts` at all, so they ship as dead source with no injection path whatsoever, static or dynamic. `grep -rn "registerContentScripts\|executeScript" src` returns nothing, so there is also no `chrome.scripting` dynamic-injection fallback despite the `"scripting"` permission being present.
- **Why it matters:** The recording HUD overlay never appears on any captured page, and none of console/network/user-action/navigation evidence is ever captured, because the code that would capture it is never loaded into the page in the first place. This alone makes stories 1.9–1.11 and 1.14 non-functional regardless of any service-worker fix.
- **Exact fix:** Add a `content_scripts` entry for the HUD (built as `assets/hud.js`) and register the main-world adapters. Two parts are needed: (1) the manifest content_scripts stanza, and (2) actually bundling the main-world adapters into loadable scripts (they currently have no build entry — this fix adds a documented minimal bundling entry point; the person applying this fix should also add an aggregate main-world entry file since none currently exists).

  Manifest change:
```json
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["assets/hud.js"],
      "run_at": "document_idle",
      "all_frames": false
    },
    {
      "matches": ["<all_urls>"],
      "js": ["assets/main_world_bridge.js"],
      "world": "MAIN",
      "run_at": "document_start",
      "all_frames": true
    }
  ],
```
  Add `"world": "MAIN"` content script support requires Chrome 111+; `minimum_chrome_version` is already `"116"` so this is compatible.

  This also requires a new aggregate entry file (does not exist today) that imports and starts the four main-world adapters, and a matching `vite.extension.config.ts` build entry — both are separate from this manifest-only file and are called out in W-4's fix instead of duplicated here, since W-4 already needs a bridge-initialization entry point.
- **Do NOT touch:** Do not add `"matches": ["*://*/*"]` without also excluding `chrome://`/`chrome-extension://` pages implicitly (the pattern above already only matches http/https via `<all_urls>` semantics as Chrome restricts content scripts from privileged schemes automatically) — no extra exclusion list is needed.
- **Verification:** `node node_modules/typescript/bin/tsc --noEmit && node tools/build/run_build.mjs && cat dist/extension/manifest.json` — expect the built manifest to contain a `content_scripts` array referencing `assets/hud.js`. Then load `dist/extension` as an unpacked extension, open any `https://` page, and confirm `document.getElementById('tracet-hud-host')` is non-null after a capture session is started once W-2 is also fixed.

### W-2 — COORDINATE_START_CAPTURE is sent but never handled; StartCaptureUseCase is never constructed

- **Severity:** high
- **File:** `src/infrastructure/chrome/coordinator/service_worker.ts`
- **Current code (lines 56-82):**
```ts
if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || typeof message !== 'object') return false;

    if (message.type === 'TRACET_HUD_GET_STATE' || message.type === 'TRACET_HUD_COMMAND') {
      messageHandler.handleMessage(message, sender)
        .then(res => sendResponse(res))
        .catch(err => sendResponse({ success: false, error: String(err) }));
      return true;
    }

    if (
      message.type === 'RECORD_CONSOLE_EVENT' ||
      message.type === 'RECORD_NETWORK_EVENT' ||
      message.type === 'RECORD_ACTION_EVENT' ||
      message.type === 'RECORD_NAVIGATION_EVENT' ||
      message.type === 'RECORD_MEDIA_CHUNK_METADATA'
    ) {
      messageHandler.handleMessage(message, sender)
        .then(res => sendResponse(res))
        .catch(err => sendResponse({ success: false, error: String(err) }));
      return true;
    }

    return false;
  });
}
```
  Compare with the sender, `src/infrastructure/chrome/chrome_source_selection.ts:80-87`:
```ts
  private async notifyCoordinator(request: SourceSelectionRequest, streamId: string): Promise<void> {
    // Send the streamId and request details to the Service Worker coordinator
    await chrome.runtime.sendMessage({
      type: 'COORDINATE_START_CAPTURE',
      request,
      streamId,
    });
  }
```
  And confirm `StartCaptureUseCase` (`src/use-cases/session/start_capture.ts:51`) has zero constructors anywhere else in `src/` (`grep -rln "StartCaptureUseCase" src` returns only `start_capture.ts` itself).
- **What is wrong:** `message.type === 'COORDINATE_START_CAPTURE'` matches none of the branches in the `onMessage` listener, so `return false` is hit and the message is silently dropped. `StartCaptureUseCase`, which owns `coordinateStart(request, streamId)` — the only code path that creates a `CaptureSession`, calibrates the session clock, and calls `recorderPort.start` — is never imported into `service_worker.ts` and never instantiated.
- **Why it matters:** This is the entry point for the entire product. When the tester clicks "Start recording" in the popup (`src/app/popup/popup_root.tsx:136-150`), the popup closes and nothing else happens: no session is created, no clock is calibrated, no recorder starts. Every downstream pipeline (console/network/interaction/media capture, HUD activation, check_limits, stop/finalize) depends on a session existing, so this single gap makes the whole feature a no-op.
- **Exact fix:** Wire `StartCaptureUseCase` into `service_worker.ts` and add a `COORDINATE_START_CAPTURE` branch that calls it, updates `activeSessionId`, and returns the outcome to the caller.

  In `src/infrastructure/chrome/coordinator/service_worker.ts`, add imports (near the existing use-case imports, after line 7):
```ts
import { StartCaptureUseCase } from '../../../use-cases/session/start_capture';
import { ManageConsentUseCase } from '../../../use-cases/consent/manage_consent';
import { IndexedDBConsentRepository } from '../../persistence/indexeddb/consent_repository';
import { CheckReadinessUseCase } from '../../../use-cases/readiness/check_readiness';
import { ChromeReadinessAdapter } from '../probes/readiness_adapter';
import { ChromeStorageAdapter } from '../probes/storage_adapter';
import { ChromeRecorderAdapter } from '../adapters/chrome_recorder_adapter';
```
  After line 35 (`const recordMediaChunkUseCase = ...`), add:
```ts

const consentRepository = new IndexedDBConsentRepository();
const manageConsentUseCase = new ManageConsentUseCase(consentRepository);
const readinessAdapter = new ChromeReadinessAdapter();
const storageAdapter = new ChromeStorageAdapter();
const checkReadinessUseCase = new CheckReadinessUseCase(readinessAdapter, storageAdapter);
const recorderPort = new ChromeRecorderAdapter();
const startCaptureUseCase = new StartCaptureUseCase(
  manageConsentUseCase,
  sessionRepository,
  recorderPort,
  checkReadinessUseCase,
  sessionClock
);
```
  Replace the `return false;` fallthrough (line 80) with a new branch inserted just above it:
```ts
    if (message.type === 'COORDINATE_START_CAPTURE') {
      startCaptureUseCase
        .coordinateStart(message.request, message.streamId)
        .then((result) => {
          if (result && result.outcome === 'SUCCESS' && result.session) {
            activeSessionId = result.session.id;
          }
          sendResponse(result);
        })
        .catch((err) => {
          sendResponse({ outcome: err?.code ?? 'ERROR', error: err?.message ?? String(err) });
        });
      return true;
    }

    return false;
```
- **Do NOT touch:** Do not change `StartCaptureUseCase.coordinateStart`'s signature or its `SESSION_ALREADY_ACTIVE`/`CONSENT_MISMATCH`/`COORDINATOR_REVISION_MISMATCH` error-throwing behavior — the popup currently ignores the response entirely (`chrome_source_selection.ts:82` does not read the return value), so any caller-side handling of these outcomes is a separate, follow-up UX fix, not part of this wiring fix.
- **Verification:** Add a unit/integration test (or manually inspect via the extension's service worker console) that sends `chrome.runtime.sendMessage({ type: 'COORDINATE_START_CAPTURE', request: {...}, streamId: 'x' })` after consent has been granted, and confirm `sessionRepository.getActiveSession()` returns a non-null session afterward. `grep -n "COORDINATE_START_CAPTURE" src/infrastructure/chrome/coordinator/service_worker.ts` should show a matching branch, not just the sender in `chrome_source_selection.ts`.

### W-3 — ChromeRecorderAdapter (RecorderPort) is never constructed in production

- **Severity:** high
- **File:** `src/infrastructure/chrome/adapters/chrome_recorder_adapter.ts`
- **Current code (lines 39-72, full class):**
```ts
export class ChromeRecorderAdapter implements RecorderPort {
  async start(sessionId: string, producerId: string, streamId: string, chromeMediaSource: string): Promise<RecorderResult> {
    try {
      // 1. Ensure offscreen document exists (serialized, getContexts with fallback)
      await ensureOffscreenDocument();

      // 2. Send START to offscreen document
      const result = await chrome.runtime.sendMessage({
        type: 'START_OFFSCREEN_CAPTURE',
        sessionId,
        producerId,
        streamId,
        chromeMediaSource
      });

      if (result && result.success) {
        return { success: true };
      } else {
        return { success: false, error: result?.error || 'Unknown error' };
      }
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  async stop(): Promise<RecorderResult> {
    try {
      const result = await chrome.runtime.sendMessage({ type: 'STOP_OFFSCREEN_CAPTURE' });
      return { success: result?.success ?? false, error: result?.error };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }
}
```
  `grep -rln "new ChromeRecorderAdapter" src` returns nothing.
- **What is wrong:** `ChromeRecorderAdapter` is the only `RecorderPort` implementation that creates the offscreen document (`ensureOffscreenDocument`, lines 7-37) and sends `START_OFFSCREEN_CAPTURE`. Nothing in production `new`s it, so even once W-2 wires `StartCaptureUseCase` in, the constructor call there must pass a real `recorderPort` instance — this finding documents that the concrete class exists but has no wiring site of its own.
- **Why it matters:** Without this, `StartCaptureUseCase.coordinateStart` (`start_capture.ts:171-176`) either receives no recorder port or a stub, so the offscreen document is never created and `MediaRecorder` never starts — the video/audio evidence pipeline (checklist item 5) stays dead even after W-2 is fixed.
- **Exact fix:** This is fixed as part of W-2's patch (the `import { ChromeRecorderAdapter } ...` and `const recorderPort = new ChromeRecorderAdapter();` lines shown there). No additional file changes are required beyond applying W-2's patch. If W-2 is applied without the `ChromeRecorderAdapter` import/construction lines, add them separately in `service_worker.ts`.
- **Do NOT touch:** Do not change `ensureOffscreenDocument`'s `getContexts`/`hasDocument` fallback logic — it is correct and defensive against both old and new Chrome offscreen APIs.
- **Verification:** After applying W-2's fix, start a capture via the popup and confirm `chrome.offscreen.hasDocument()` (in the service worker devtools console) returns `true`, and that `assets/offscreen-recorder/index.html` appears under `chrome://extensions` → service worker → "Inspect views".

### W-4 — content_script_bridge.ts (window.postMessage → runtime message translator) is never invoked

- **Severity:** high
- **File:** `src/infrastructure/chrome/adapters/content_script_bridge.ts`
- **Current code (lines 1-9 and 76-80):**
```ts
export function initializeContentScriptBridge(
  expectedSessionId: string,
  expectedNonce: string,
  expectedVersion?: string | number
): () => void {
  const listener = (event: MessageEvent) => {
```
```ts
  window.addEventListener('message', listener);
  return () => {
    window.removeEventListener('message', listener);
  };
}
```
  `grep -rln "initializeContentScriptBridge" src` returns only this file — no caller exists anywhere, including `src/app/hud/content_script.ts`, which is the only content-script entry point currently built.
- **What is wrong:** `initializeContentScriptBridge` is exported but never called. It is the only code that listens for `window.postMessage` events from the main-world adapters (`TRACET_CONSOLE_EVENT`, `TRACET_NETWORK_EVENT`, `TRACET_ACTION_EVENT`, `TRACET_NAVIGATION_EVENT`) and forwards them to the service worker as `RECORD_*` runtime messages. Even if W-1 fixes injection of the main-world scripts, there is nothing in the isolated content-script world listening for their `postMessage` output.
- **Why it matters:** Console, network, and user-action/navigation evidence capture (checklist items 2, 3, 4) stay dead even after the manifest is fixed, because the bridge that would relay evidence from the main world to the service worker never starts listening.
- **Exact fix:** Create a new content-script entry point that both injects the HUD and starts the bridge, and point the manifest's HUD content-script entry at it instead of `content_script.ts` directly (or extend `content_script.ts` itself). The minimal, lowest-risk fix is to extend the existing entry point since it is already a documented content-script (`registerHud`) with a `HUD_RUNTIME_MARKER` pattern to follow:

  In `src/app/hud/content_script.ts`, replace the full file:
```ts
import { injectHud } from '../../infrastructure/chrome/content-bridge/hud_injector';
import { initializeContentScriptBridge } from '../../infrastructure/chrome/adapters/content_script_bridge';

export const HUD_RUNTIME_MARKER = 'tracet-hud';

export function registerHud(target: HTMLElement): void {
  target.dataset.tracetRuntime = HUD_RUNTIME_MARKER;
  injectHud();
}

registerHud(document.documentElement);

// Bridge main-world evidence (console/network/action/navigation) into the
// service worker. The session id and nonce are supplied by the coordinator
// when a capture starts; until that handshake exists this call intentionally
// uses placeholder empty-string binding values so the listener installs but
// rejects all messages (fail-closed) until story 1.9's handshake message is
// implemented and threads real values through.
initializeContentScriptBridge('', '');
```
  NOTE for whoever applies this: `initializeContentScriptBridge('', '')` is a
  fail-closed placeholder — `expectedSessionId`/`expectedNonce` must be supplied
  by a real per-session handshake (the coordinator already generates a
  `sessionId` in `start_capture.ts:116` but has no code path today that pushes it
  and a nonce down to the content script). Do not treat this snippet as the
  complete fix for evidence capture; it only stops `initializeContentScriptBridge`
  from being dead code. A follow-up story is needed to design and implement the
  session-id/nonce handshake from service worker to content script (e.g. via
  `chrome.tabs.sendMessage` after `COORDINATE_START_CAPTURE` succeeds, or via
  `chrome.scripting.executeScript` with per-call arguments).
- **Do NOT touch:** Do not remove the `payload.nonce !== expectedNonce` / `payload.sessionId !== expectedSessionId` checks inside `content_script_bridge.ts:22-24` to "make it easier to wire up" — they are the origin-spoofing defense called out in the file's own comments (AC-1.9, AC-17.1) and must stay fail-closed.
- **Verification:** `grep -n "initializeContentScriptBridge" src/app/hud/content_script.ts` should show a call. After rebuilding and loading the extension, open a page's devtools console and manually `window.postMessage({type:'TRACET_CONSOLE_EVENT', nonce:'', sessionId:'', data:{}}, '*')` — confirm (via a temporary `console.log` or breakpoint in `message_handler.ts:61`) that `RECORD_CONSOLE_EVENT` is received by the service worker.

### W-5 — check_limits is never scheduled; no periodic chrome.alarms.create exists

- **Severity:** medium
- **File:** `src/infrastructure/chrome/coordinator/service_worker.ts`
- **Current code (lines 84-98, the only alarms wiring in the file):**
```ts
if (typeof chrome !== 'undefined' && chrome.alarms && chrome.alarms.onAlarm) {
  chrome.alarms.onAlarm.addListener((alarm) => {
    const name = alarm?.name ?? '';
    if (!name.startsWith('tracet_finalize_')) return;
    const sessionId = name.slice('tracet_finalize_'.length);
    if (!sessionId) return;
    void (async () => {
      try {
        await stopCaptureUseCase.execute(sessionId, 'finalize_recovery');
      } catch {
        // ignore — alarm handler must not throw
      }
    })();
  });
}
```
  `grep -rn "CheckLimitsUseCase" src` shows only the class definition in
  `src/use-cases/session/check_limits.ts:14` — no other file references it.
  `grep -rn "alarms.create" src` shows only the one-shot `tracet_finalize_<id>`
  alarm at `src/use-cases/session/hud_commands.ts:124`, which is a stop-recovery
  timer, not a periodic limits check.
- **What is wrong:** The only `chrome.alarms.onAlarm` listener filters exclusively on the `tracet_finalize_` prefix and ignores every other alarm. There is no periodic alarm created anywhere (no `chrome.alarms.create` call with a `periodInMinutes`), and `CheckLimitsUseCase` — which owns the 80%/90% storage-warning and duration-limit logic — is never instantiated.
- **Why it matters:** Story 1.18's configurable safety limits (duration/storage caps, 80%/90% warnings) never fire during an active session; a capture can run past its configured limits with no automatic stop or warning, because nothing ever calls `CheckLimitsUseCase.execute`.
- **Exact fix:** Add a periodic alarm registration and a matching `onAlarm` branch, plus construct `CheckLimitsUseCase`. In `src/infrastructure/chrome/coordinator/service_worker.ts`, add an import after line 7:
```ts
import { CheckLimitsUseCase } from '../../../use-cases/session/check_limits';
```
  After the `stopCaptureUseCase` construction (line 29), add:
```ts
const checkLimitsUseCase = new CheckLimitsUseCase(
  sessionClock,
  stopCaptureUseCase,
  { getEstimatedStorageBytes: async () => (await navigator.storage.estimate()).usage ?? 0 },
  (message: string) => {
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
      chrome.tabs.query({}, (tabs) => {
        for (const tab of tabs) {
          if (tab.id) chrome.tabs.sendMessage(tab.id, { type: 'TRACET_HUD_LIMIT_WARNING', message }).catch(() => {});
        }
      });
    }
  }
);
```
  Register the periodic alarm right after `registerServiceWorker(chrome.runtime);` (line 19):
```ts
if (typeof chrome !== 'undefined' && chrome.alarms && chrome.alarms.create) {
  chrome.alarms.create('tracet_check_limits', { periodInMinutes: 1 });
}
```
  Extend the existing `onAlarm` listener (lines 84-98) — replace it with:
```ts
if (typeof chrome !== 'undefined' && chrome.alarms && chrome.alarms.onAlarm) {
  chrome.alarms.onAlarm.addListener((alarm) => {
    const name = alarm?.name ?? '';

    if (name === 'tracet_check_limits') {
      void (async () => {
        try {
          if (!activeSessionId) return;
          const session = await sessionRepository.getSession?.(activeSessionId);
          if (session) await checkLimitsUseCase.execute(session as any);
        } catch {
          // ignore — alarm handler must not throw
        }
      })();
      return;
    }

    if (!name.startsWith('tracet_finalize_')) return;
    const sessionId = name.slice('tracet_finalize_'.length);
    if (!sessionId) return;
    void (async () => {
      try {
        await stopCaptureUseCase.execute(sessionId, 'finalize_recovery');
      } catch {
        // ignore — alarm handler must not throw
      }
    })();
  });
}
```
- **Do NOT touch:** Do not lower `periodInMinutes` below `1` — Chrome clamps `chrome.alarms` periods to a 1-minute minimum for unpacked/non-policy-installed extensions, so anything smaller silently becomes 1 minute anyway.
- **Verification:** `grep -n "tracet_check_limits" src/infrastructure/chrome/coordinator/service_worker.ts` should show both the `chrome.alarms.create` call and the `onAlarm` branch. Manually trigger via the service worker devtools console: `chrome.alarms.create('tracet_check_limits', {delayInMinutes: 0.02})` and confirm (via breakpoint) `checkLimitsUseCase.execute` runs.

### W-6 — HealthTracker is never constructed in production

- **Severity:** medium
- **File:** `src/infrastructure/chrome/coordinator/service_worker.ts`
- **Current code:** `HealthTracker` (`src/use-cases/session/health_tracker.ts:15`) is never imported into `service_worker.ts`. `grep -rn "new HealthTracker" src` returns nothing.
- **What is wrong:** `HealthTracker.emit()` (`health_tracker.ts:209-216`) is the only production code that would broadcast `TRACET_HUD_HEALTH_UPDATE`, and `GetCaptureStateUseCase` (`src/use-cases/session/get_capture_state.ts:8`) accepts an optional `HealthTracker` that is never supplied by its constructor call in `src/app/popup/popup_root.tsx:32` (`new GetCaptureStateUseCase(sessionRepository)` — no second argument).
- **Why it matters:** Capture health visibility (story 1.15) never reaches the HUD or the popup's `ActiveCaptureView` — `health` will always be `null`/absent because nothing ever tracks or reports per-stream health status.
- **Exact fix:** Construct `HealthTracker` in `service_worker.ts` and wire it into `RecordConsoleEventUseCase`/`RecordNetworkEventUseCase`/`RecordInteractionEventsUseCase`/`RecordMediaChunkUseCase` if those use-cases support health callbacks (check each use-case's constructor for an optional health-reporting hook before wiring — none of the four `record_*` use-cases shown in this audit currently accept one, so this also requires extending their constructors, which is out of scope for a wiring-only fix). Minimal wiring-only step: construct `HealthTracker` and pass it into `GetCaptureStateUseCase` so the popup at least reflects tracked state once a broadcast mechanism exists:
```ts
import { HealthTracker } from '../../../use-cases/session/health_tracker';
```
```ts
const healthTracker = new HealthTracker((message: any) => {
  if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
    chrome.tabs.query({}, (tabs) => {
      for (const tab of tabs) {
        if (tab.id) chrome.tabs.sendMessage(tab.id, message).catch(() => {});
      }
    });
  }
});
```
  Flag this as a partial fix in your commit message — full health tracking additionally needs each `record_*` use-case to call `healthTracker.recordSuccess/recordFailure` per stream, which is a larger change than this audit's scope.
- **Do NOT touch:** Do not fabricate a health-reporting call inside the `record_*` use-cases without checking their existing test suites (`tests/**`) for expected call signatures — several of the surrounding stories (1.13, 1.15) have strict AC-driven signatures.
- **Verification:** `grep -n "new HealthTracker" src/infrastructure/chrome/coordinator/service_worker.ts` should show a construction site.

### W-7 — MEDIA_STREAM_ENDED is sent but has no handler

- **Severity:** low
- **File:** `src/infrastructure/chrome/coordinator/service_worker.ts`
- **Current code:** sender at `src/infrastructure/chrome/offscreen_host.ts:90-95`:
```ts
  stream.getVideoTracks()[0]?.addEventListener('ended', async () => {
    await handleStopCapture();
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage({ type: 'MEDIA_STREAM_ENDED', sessionId, producerId });
    }
  });
```
  No branch in `service_worker.ts`'s `onMessage` listener (lines 56-82) checks for `'MEDIA_STREAM_ENDED'`.
- **What is wrong:** When the user stops screen sharing via Chrome's native "Stop sharing" bar (rather than the HUD Stop button), the offscreen document detects the track ending and tells the service worker via `MEDIA_STREAM_ENDED`, but nothing is listening, so the service worker never finalizes the session.
- **Why it matters:** A user who stops sharing through the browser's own UI (a very common flow) leaves the session stuck in `'recording'`/`'active'` status in the repository indefinitely — the `tracet_finalize_` alarm never gets created because that only happens inside `StopCaptureUseCase.execute`, which is never called for this path.
- **Exact fix:** Add a branch in `service_worker.ts`'s `onMessage` listener. Insert before the final `return false;` (originally line 80, adjusted once W-2's patch is applied):
```ts
    if (message.type === 'MEDIA_STREAM_ENDED') {
      const sid = message.sessionId || activeSessionId;
      if (sid) {
        void stopCaptureUseCase.execute(sid, 'media_stream_ended').catch(() => {});
      }
      return false;
    }
```
- **Do NOT touch:** Do not add a `sendResponse`/`return true` here — `offscreen_host.ts:93` fires this as a one-way notification and does not pass a response callback, so keeping this a fire-and-forget branch (`return false`) matches the sender.
- **Verification:** `grep -n "MEDIA_STREAM_ENDED" src/infrastructure/chrome/coordinator/service_worker.ts` should show two matches (the branch and this comment context) after the fix, versus zero today.

### W-8 — src/protocol/** (envelope validation, command/event catalogs) is fully built but never imported by production wiring

- **Severity:** medium
- **File:** `src/protocol/contract.ts` (barrel), `src/protocol/envelopes/envelope.ts`, `src/protocol/commands/catalog.ts`, `src/protocol/events/catalog.ts`, `src/protocol/validation/validate_message.ts`
- **Current code:** confirmed via `grep -rln "from '.*protocol/contract\|protocol/envelopes\|protocol/commands\|protocol/events'" src --include="*.ts" --include="*.tsx" | grep -v '^src/protocol'` → zero results. Every message send/receive shown in the Message-type matrix above uses raw string literals like `{ type: 'RECORD_CONSOLE_EVENT', ... }` instead of `ValidatedCommandHeaderSchema`/`ValidatedEventHeaderSchema` (`src/protocol/envelopes/envelope.ts:250-260`) or `validateMessage` (`src/protocol/validation/validate_message.ts`).
- **What is wrong:** A parallel, independently-tested message contract exists (nonce replay ledger, origin pattern validation, strict payload schemas, closed catalogs with `assertCatalogClosed`) but the real message-passing code path in `service_worker.ts`, `message_handler.ts`, `hud_client.ts`, and `content_script_bridge.ts` reimplements a subset of the same checks ad hoc (e.g. `content_script_bridge.ts:22-24` manually checks `payload.nonce`/`payload.sessionId` instead of calling `validateMessage`).
- **Why it matters:** Every acceptance criterion in the epic that references envelope validation, nonce replay protection, or catalog closure (stories referencing `AC-1.9`, `AC-17.1`, discriminant catalogs) is verified only in `src/protocol`'s own unit tests, not in the running extension. A hostile page could send a malformed `RECORD_CONSOLE_EVENT` message directly via `chrome.runtime.sendMessage` (if it had extension access) and `message_handler.ts:61-69` would pass it straight to `RecordConsoleEventUseCase.execute` with no schema check — the `protocol` package's guarantees do not apply in production today.
- **Exact fix:** This requires a design decision (which this audit does not make) about whether to (a) retrofit `content_script_bridge.ts` and `message_handler.ts` to construct/validate `ValidatedCommand`/`ValidatedEvent` envelopes via `validateMessage`, replacing the ad-hoc `message.type === '...'` checks, or (b) formally deprecate `src/protocol/**` if the ad-hoc scheme is the intended final design. Given the amount of test investment already in `src/protocol` (implied by `assertCommandCatalogClosed`/`assertEventCatalogClosed` guard functions), option (a) is almost certainly the intended direction, but wiring it in touches every message call site shown in the matrix above and should be scoped as its own story rather than folded into this wiring-only fix.
- **Do NOT touch:** Do not delete `src/protocol/**` as "dead code" — it has its own passing test suite (`requiredVitestProjects` in `tools/verification/manifest.ts:29-35` includes a `protocol-contracts` project) and is very likely the intended target architecture, just not yet connected.
- **Verification:** N/A — this finding documents a design gap requiring a follow-up story, not a mechanical fix. Confirm the gap persists with `grep -rln "validateMessage(" src --include="*.ts" | grep -v '^src/protocol'` (expect zero results).

### W-9 — StartupReconciliationUseCase is never invoked from service worker startup

- **Severity:** medium
- **File:** `src/infrastructure/chrome/coordinator/service_worker.ts`
- **Current code (lines 13-19, the entire startup-hook surface of the file):**
```ts
export function handleInstalled(): void {}

export function registerServiceWorker(runtime: typeof chrome.runtime): void {
  runtime.onInstalled.addListener(handleInstalled);
}

registerServiceWorker(chrome.runtime);
```
  `grep -rn "StartupReconciliationUseCase\|onStartup" src` shows the class definition at `src/use-cases/session/startup_reconciliation.ts:46` and nothing else — no `chrome.runtime.onStartup.addListener` exists anywhere in `src/`, and `handleInstalled` is an empty no-op function.
- **What is wrong:** `StartupReconciliationUseCase.findUncleanSessions()` / its reconciliation flow (`startup_reconciliation.ts:46` onward) exists to recover sessions left in `recording`/`paused`/`stopping`/`finalize_failed`/`deleting` status after the service worker was killed or Chrome restarted. Nothing constructs this class, and `handleInstalled` — the only registered lifecycle hook — does nothing. There is also no `chrome.runtime.onStartup` listener at all (that event fires on browser launch, distinct from `onInstalled` which fires on extension install/update).
- **Why it matters:** Story 1.21 ("startup recovery of unclean sessions") is unimplemented in the running extension: if Chrome is closed or crashes mid-capture, the session record is left in a `recording`/`stopping` state forever and is never reconciled to `partial`/`failed`/`deleted` on next launch, which will also make `sessionRepository.getActiveSession()` (used at `service_worker.ts:39` to seed `activeSessionId`) return a stale, unusable session on the next browser start.
- **Exact fix:** Add a `chrome.runtime.onStartup` listener (and optionally also run it from `onInstalled`, since a service worker restart after an update also needs reconciliation) that constructs and runs `StartupReconciliationUseCase`. In `src/infrastructure/chrome/coordinator/service_worker.ts`, add an import after line 10:
```ts
import { StartupReconciliationUseCase } from '../../../use-cases/session/startup_reconciliation';
```
  Replace lines 13-19 with:
```ts
export function handleInstalled(): void {
  void runStartupReconciliation();
}

export function registerServiceWorker(runtime: typeof chrome.runtime): void {
  runtime.onInstalled.addListener(handleInstalled);
  if (runtime.onStartup) {
    runtime.onStartup.addListener(() => {
      void runStartupReconciliation();
    });
  }
}

async function runStartupReconciliation(): Promise<void> {
  try {
    const reconciler = new StartupReconciliationUseCase(sessionRepository as any);
    const unclean = await reconciler.findUncleanSessions();
    for (const session of unclean) {
      // StartupReconciliationUseCase's public reconciliation entry point
      // should be called here per its actual method name — verify against
      // src/use-cases/session/startup_reconciliation.ts before finalizing,
      // since only findUncleanSessions() and the constructor were inspected
      // in this audit pass.
    }
  } catch {
    // startup reconciliation must not crash the service worker
  }
}

registerServiceWorker(chrome.runtime);
```
  NOTE for whoever applies this: this file declares `sessionRepository` at line 23, *after* `registerServiceWorker(chrome.runtime)` is called at line 19 in the current file. The reordering above (defining `runStartupReconciliation` to close over `sessionRepository`, then calling `registerServiceWorker` after `sessionRepository` exists) requires moving the `registerServiceWorker(chrome.runtime);` call to after the repository/use-case construction block (after current line 41), not leaving it at line 19. Read `src/use-cases/session/startup_reconciliation.ts` in full before implementing — this audit only inspected its first ~60 lines and did not confirm the exact public method to invoke per unclean session (the constructor takes an optional `finalizer` callback whose contract should be matched to `StopCaptureUseCase`/`reconstruct_session.ts` rather than guessed).
- **Do NOT touch:** Do not call `runStartupReconciliation` synchronously inside `registerServiceWorker` before `sessionRepository`/`sessionClock` are constructed — it will throw on undefined references.
- **Verification:** `grep -n "onStartup" src/infrastructure/chrome/coordinator/service_worker.ts` should show a listener registration. Manually verify via `chrome://extensions` → reload the extension → check the service worker console log for reconciliation activity (add a temporary `console.log` if the use-case doesn't already log).

### W-10 — Review workspace entry point never mounts ReviewWorkspace; shows a static placeholder instead

- **Severity:** high
- **File:** `src/app/workspace/main.tsx`
- **Current code (full file, lines 1-5):**
```tsx
import '../../ui/tokens/generated/tokens.css';

import {mountSurface, requireRoot} from '../../ui/components/bootstrap_surface';

mountSurface('Workspace', requireRoot(document));
```
  `mountSurface` (`src/ui/components/bootstrap_surface.tsx:32-34`) renders `BootstrapSurface`, whose entire output (`bootstrap_surface.tsx:10-20`) is a `<main>` with the text "Tracet bootstrap is ready." — no routing, no `sessionId` parsing, no `ReviewWorkspace` import anywhere in this file.

  Compare with the actual review UI, `src/app/workspace/review/index.tsx:17-22`, which accepts `sessionId`/`loadProjection`/`mediaSrc` props and (when given no `loadProjection`) falls back to `createDefaultProjection` stub data at `review/index.tsx:308-369` — this component is correctly built and reads real data when wired, but is never mounted.

  Also note the URL the SW opens on stop (`src/use-cases/session/hud_commands.ts:182-189`):
```ts
      // 5. Open Review workspace using absolute extension URL
      if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
        const relativePath = `assets/workspace.html#/review/${sessionId}`;
        const absoluteUrl = chrome.runtime && chrome.runtime.getURL
          ? chrome.runtime.getURL(relativePath)
          : relativePath;
        chrome.tabs.create({ url: absoluteUrl });
      }
```
  This opens `assets/workspace.html#/review/<sessionId>`, but `src/app/workspace/main.tsx` never reads `location.hash` and never routes to `ReviewWorkspace` — the hash fragment is entirely ignored.
- **What is wrong:** The workspace HTML entry point (`src/app/workspace/index.html`, built via `vite.extension.config.ts:24` `workspace: resolve('src/app/workspace/index.html')`) boots `main.tsx`, which mounts a hardcoded placeholder component regardless of the URL hash. `ReviewWorkspace` is never imported by `main.tsx`.
- **Why it matters:** After a capture session is stopped, the tab that `StopCaptureUseCase` opens (checklist item 9 / story 1.22 "Local review investigation") shows "Tracet bootstrap is ready." instead of the timeline/evidence/video review UI. Even though `ReviewWorkspace` itself is real and reads a real `ReviewProjection`, no production code ever supplies it with one, so this pipeline is broken at the entry point regardless of the (separate, real) data path from `IndexedDBEventRepository`/`IndexedDBSessionRepository`.
- **Exact fix:** Replace `src/app/workspace/main.tsx` to parse the session id from the URL hash, build a `loadProjection` function backed by the real repositories, and mount `ReviewWorkspace`.
```tsx
import '../../ui/tokens/generated/tokens.css';
import {createElement} from 'react';
import {createRoot} from 'react-dom/client';
import {requireRoot} from '../../ui/components/bootstrap_surface';
import {ReviewWorkspace} from './review';
import {IndexedDBSessionRepository} from '../../infrastructure/persistence/indexeddb/session_repository';
import {IndexedDBEventRepository} from '../../infrastructure/persistence/indexeddb/event_repository';
import type {ReviewProjection} from '../../use-cases/projections/contract';

const sessionRepository = new IndexedDBSessionRepository();
const eventRepository = new IndexedDBEventRepository();

function parseSessionId(): string | null {
  const match = /\/review\/([^/]+)/.exec(window.location.hash);
  return match ? decodeURIComponent(match[1]) : null;
}

async function loadProjection(sessionId: string): Promise<ReviewProjection> {
  const session = await sessionRepository.getSession?.(sessionId);
  const events = await (eventRepository as any).getEventsForSession?.(sessionId) ?? [];
  if (!session) {
    throw new Error(`SESSION_NOT_FOUND:${sessionId}`);
  }
  return {
    session: session as any,
    events,
    health: {isHealthy: true, streams: []},
    mediaMetadata: undefined,
    markers: [],
    clockOffsetMs: 0,
  };
}

const sessionId = parseSessionId();
const root = requireRoot(document);

if (sessionId) {
  createRoot(root).render(
    createElement(ReviewWorkspace, {sessionId, loadProjection}),
  );
} else {
  root.textContent = 'No session selected.';
}
```
  NOTE for whoever applies this: `IndexedDBEventRepository`'s actual method name for "get all events for a session" was not confirmed in this audit (only `appendEvent`/`appendEvents` were inspected at `src/infrastructure/persistence/indexeddb/event_repository.ts:164-168`). Read that file in full and replace `(eventRepository as any).getEventsForSession?.(sessionId)` with the real method name and correct typing before shipping — the `as any` cast above is a placeholder, not a final fix. Likewise confirm `ReviewProjection`'s exact shape against `src/use-cases/projections/contract.ts` — this snippet infers the shape from `review/index.tsx`'s `createDefaultProjection` (lines 308-369) but was not cross-checked against the real projection use-case, if one exists.
- **Do NOT touch:** Do not remove `bootstrap_surface.tsx`'s `BootstrapSurface`/`mountSurface`/`requireRoot` exports — `requireRoot` is reused above, and `mountSurface`/`BootstrapSurface` may still be used by other bootstrap entry points (`src/app/settings/main.tsx`, `src/app/viewer/main.tsx`) not covered by this audit.
- **Verification:** `grep -n "ReviewWorkspace" src/app/workspace/main.tsx` should show an import and a `createElement` call after the fix (zero matches today). Manually navigate to `chrome-extension://<id>/src/app/workspace/index.html#/review/<a-real-session-id>` after a capture and confirm the timeline/evidence grid renders instead of "Tracet bootstrap is ready."

### W-11 — manifest.json is missing "alarms" and "desktopCapture" permissions that the code depends on

- **Severity:** high
- **File:** `public/manifest.json`
- **Current code (lines 7-13):**
```json
  "permissions": [
    "storage",
    "offscreen",
    "activeTab",
    "scripting",
    "tabCapture"
  ],
```
- **What is wrong:** `chrome.alarms.create`/`chrome.alarms.onAlarm` are used at `src/use-cases/session/hud_commands.ts:124`, `src/infrastructure/chrome/coordinator/service_worker.ts:84-98`, and (per W-5's fix) would be used for periodic limit checks — none of this works without the `"alarms"` permission declared. `chrome.desktopCapture.chooseDesktopMedia` is called at `src/infrastructure/chrome/chrome_source_selection.ts:70` — this API is undefined at runtime without the `"desktopCapture"` permission, so `getDesktopStreamId` will throw `TypeError: Cannot read properties of undefined (reading 'chooseDesktopMedia')` for the popup's default `sourceType: 'display_picker'` flow (`popup_root.tsx:142`).
- **Why it matters:** Even after W-2/W-3 wire up `StartCaptureUseCase`, the default "Start recording" button in the popup uses `display_picker` (`popup_root.tsx:142` — `sourceType: 'display_picker'`), which calls `chrome.desktopCapture.chooseDesktopMedia`. Without the permission, `chrome.desktopCapture` is `undefined` and the call throws immediately, so screen-picker-based capture can never start. Similarly, all alarm-based recovery/limit-checking (W-5, and the existing `tracet_finalize_` recovery alarm) silently no-ops without the `"alarms"` permission — `chrome.alarms` is `undefined`, so every `typeof chrome !== 'undefined' && chrome.alarms && ...` guard in the codebase evaluates false and skips the alarm call without any error, masking the gap.
- **Exact fix:**
```json
  "permissions": [
    "storage",
    "offscreen",
    "activeTab",
    "scripting",
    "tabCapture",
    "desktopCapture",
    "alarms"
  ],
```
- **Do NOT touch:** Do not add `"<all_urls>"` or other host permissions here — none of the code inspected in this audit needs a host permission beyond what content-script `matches` patterns (W-1) already declare.
- **Verification:** `node tools/build/run_build.mjs && node -e "const m=require('./dist/extension/manifest.json'); if(!m.permissions.includes('alarms')||!m.permissions.includes('desktopCapture')) process.exit(1); console.log('ok')"` should print `ok`. Manually confirm in the loaded extension's service worker console that `typeof chrome.alarms !== 'undefined'` and `typeof chrome.desktopCapture !== 'undefined'` both evaluate `true`.

### W-12 — Popup's "Stop recording" button is wired to a console.log stub, not the real stop command

- **Severity:** medium
- **File:** `src/app/popup/popup_root.tsx`
- **Current code (lines 201-209):**
```tsx
  if (captureState?.session) {
    return (
      <ActiveCaptureView 
        session={captureState.session}
        health={captureState.health}
        onStopRecording={() => console.log('Stop recording requested')}
        onFocusControls={() => console.log('Focus recording controls requested')}
      />
    );
  }
```
- **What is wrong:** `ActiveCaptureView`'s "Stop recording" button (`src/app/popup/components/active_capture_view.tsx:51-57`, `onClick={onStopRecording}`) is bound to a callback that only logs to the console — it never calls `HudClient.sendCommand('STOP')` or otherwise messages the service worker.
- **Why it matters:** When the popup shows the active-capture view (i.e., `captureState.session` is populated), the only stop control available there does nothing observable to the user; the tester must rely on the HUD's own Stop button instead (once W-1/W-4 make the HUD reachable), making the popup's stop button a non-functional-looking control.
- **Exact fix:**
```tsx
import { HudClient } from '../../infrastructure/chrome/content-bridge/hud_client';
```
  Add near the other module-level singletons (after line 34):
```tsx
const hudClient = new HudClient();
```
  Replace lines 201-209:
```tsx
  if (captureState?.session) {
    return (
      <ActiveCaptureView 
        session={captureState.session}
        health={captureState.health}
        onStopRecording={() => {
          void hudClient.sendCommand('STOP').then((success) => {
            if (success) window.close();
          });
        }}
        onFocusControls={() => console.log('Focus recording controls requested')}
      />
    );
  }
```
- **Do NOT touch:** Leave `onFocusControls` as a stub — "focus recording controls" refers to focusing the HUD overlay on the page, which needs a separate `chrome.tabs.sendMessage`-based mechanism not covered by `HudClient`'s current API; do not guess an implementation for it as part of this fix.
- **Verification:** `grep -n "hudClient.sendCommand" src/app/popup/popup_root.tsx` should show the new call. Manually verify: with an active session, open the popup, click "Stop recording," and confirm (via breakpoint or log in `message_handler.ts:46-48`) that `stopUc.execute` runs.

## Summary of severity

- High: W-1 (manifest content_scripts), W-2 (start capture never handled), W-3 (recorder adapter never constructed), W-10 (review workspace never mounted), W-11 (missing alarms/desktopCapture permissions)
- Medium: W-5 (check_limits never scheduled), W-6 (HealthTracker never constructed), W-8 (protocol/ package fully orphaned), W-9 (startup reconciliation never invoked), W-12 (popup stop button stubbed)
- Low: W-7 (MEDIA_STREAM_ENDED unhandled)

Net assessment: the prior code review's conclusion — "use-cases exist but were never wired into the service worker / content scripts / offscreen document" — is still accurate for this working tree. The uncommitted changes visible in `git status` (modifications to `service_worker.ts`, `message_handler.ts`, `hud/content_script.ts`, `offscreen-recorder/main.ts`, `storage_adapter.ts`, etc.) wired together the HUD pause/resume/stop/marker path and the RECORD_* event ingestion path internally, but did **not** wire the manifest's content-script injection, the start-capture entry point, or the review workspace — so the pipeline still cannot be exercised end-to-end from a cold install.
