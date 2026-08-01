# Currency and Technology-Fit Review — 2026-07-31

**Artifact:** `ARCHITECTURE-SPINE.md`  
**Lens:** configured BMad currency reviewer — verify every named technology/version and its architectural fit against current primary sources or current project facts  
**Verdict:** **CHANGES REQUIRED.** The core Node/TypeScript/Sonar, React/Vite, MV3, and license choices are viable, but the exact Playwright pin is not published, and Playwright alone cannot produce the branded-current-Chrome extension evidence required by AD-16.

## Findings

### 1. Critical — `@playwright/test` 1.62.1 is not a published stable package

The Stack pins Playwright `1.62.1`, while the npm package, Playwright documentation, current Docker image, and release history identify `1.62.0` as the stable 1.62 release. Searches for the exact `1.62.1` package/release return no primary-source artifact. The prior project currency review and the memlog's earlier version entry also recorded `1.62.0`; the later `1.62.1` entry is a regression.

This is not a harmless patch lag: an immutable lockfile cannot resolve the declared pin, so Phase 0 cannot instantiate the stated stack.

**Required architecture edit:** replace `1.62.1` with the published, verified stable `1.62.0` (or re-query npm at bootstrap and record a later actually published patch), keeping `@playwright/test`, `playwright`, browser binaries, and any Playwright container tag on the same exact version.

Primary evidence:

- [npm: `@playwright/test` 1.62.0](https://www.npmjs.com/package/%40playwright/test)
- [Playwright Docker documentation: `v1.62.0-noble`](https://playwright.dev/docs/docker)
- [Playwright release notes](https://playwright.dev/docs/release-notes)

### 2. High — Playwright cannot by itself satisfy AD-16's branded current-Chrome recorder evidence

AD-15 requires Playwright trace coverage of Chrome runtime paths, while AD-16 requires recorder evidence on current supported Chrome. Current Playwright extension guidance says extensions work only in Chromium with a persistent context and explicitly says Google Chrome and Microsoft Edge removed the command-line flags needed to side-load extensions; it directs extension tests to Playwright's bundled Chromium. Playwright's browser guide separately distinguishes bundled Chromium from branded stable Chrome.

Therefore a fully passing Playwright MV3 suite demonstrates the extension in Playwright Chromium, not the packaged recorder in current Google Chrome. This matters especially for media capture because branded Chrome can differ in codecs and release behavior.

**Required architecture edit:** split release evidence into two named lanes:

1. automated Playwright extension E2E in its pinned bundled Chromium persistent context; and
2. packaged/signed release-candidate smoke and capability evidence in current branded Google Chrome, installed through a supported mechanism (for example, a controlled Web Store test channel), with the exact Chrome version recorded.

Do not let bundled-Chromium evidence satisfy the branded-Chrome cell.

Primary evidence:

- [Playwright: Chrome extensions](https://playwright.dev/docs/chrome-extensions)
- [Playwright: browsers and branded-channel differences](https://playwright.dev/docs/browsers)
- [Chrome: end-to-end extension testing](https://developer.chrome.com/docs/extensions/how-to/test/end-to-end-testing)

### 3. Medium — the "mutually supported bootstrap pins" table omits required integration and test-environment packages

The selected core versions fit, but the listed stack is not sufficient to reproduce the declared Vite/React/Tailwind/shadcn and 100%-component-coverage setup. Current primary guides require or call out at least:

- `@vitejs/plugin-react` for the Vite React setup;
- `@tailwindcss/vite` for the supported Tailwind 4 + Vite path;
- `@testing-library/dom` as React Testing Library's peer dependency;
- a selected Vitest DOM execution path (`jsdom`, `happy-dom`, or Browser Mode packages);
- the matching Vitest coverage provider (`@vitest/coverage-v8` or `@vitest/coverage-istanbul`) needed to emit the complete LCOV report.

Vitest 4.1.7 itself does fit Vite 8 and Node 24: its package metadata accepts Vite `^6 || ^7 || ^8` and Node types including `>=24`. The issue is incomplete bootstrap ownership, not an incompatibility in the listed pin.

The spine already says Phase 0 will prove the complete plugin set, so this can remain a Phase 0 decision, but the Stack heading should not imply that the shown table alone is a complete mutually supported bootstrap set. The eventual lockfile and architecture evidence must name these choices before feature code.

Primary evidence:

- [shadcn Vite installation](https://ui.shadcn.com/docs/installation/vite)
- [Tailwind CSS with Vite](https://tailwindcss.com/docs/installation/using-vite)
- [React Testing Library peer dependency](https://testing-library.com/docs/react-testing-library/intro/)
- [Vitest environments](https://vitest.dev/guide/environment)
- [Vitest coverage](https://vitest.dev/guide/coverage)

### 4. Medium — SonarQube is a valid LTA line but not an exact, security-maintained server pin

`SonarQube Server 2026.1 LTA` exists and is appropriate for CI-only analysis. Its JavaScript analyzer supports TypeScript through 5.9.3 and accepts Node 24, so the TypeScript 5.9.3 / Node 24.18.0 combination is sound. `sonar.javascript.lcov.reportPaths` is also the correct LCOV property.

However, the Stack calls its entries exact pins while `2026.1 LTA` names a release line, not a patch. Sonar's current historical-download record identifies `2026.1.3 LTA`. Server patch, scanner version/action digest, and runtime prerequisites must be frozen together in Phase 0; SonarQube 2026.1 also requires a full JDK 21 or 25 for the server runtime. A floating LTA label is unsuitable for reproducible CI and may omit security fixes.

**Required architecture edit:** either pin the current approved 2026.1 patch (presently 2026.1.3) or explicitly label the Stack entry as a release line and make the exact patched server image/digest plus scanner digest a blocking Phase 0 record.

Primary evidence:

- [SonarQube Server 2026.1 LTA release notes](https://docs.sonarsource.com/sonarqube-server/server-update-and-maintenance/release-notes)
- [SonarQube historical downloads](https://www.sonarsource.com/products/sonarqube/downloads/historical-downloads/)
- [Sonar JavaScript/TypeScript support](https://docs.sonarsource.com/sonarqube-server/analyzing-source-code/languages/javascript-typescript-css)
- [Sonar LCOV property](https://docs.sonarsource.com/sonarqube-server/analyzing-source-code/test-coverage/test-coverage-parameters)

## Named technology and version audit

| Selection | Currency / existence | Fit verdict |
| --- | --- | --- |
| Chrome Extensions / Manifest V3 | MV3 is the only supported manifest value. | Fit. AD-7's Chrome 116+ service-worker `tabCapture` stream-ID to `USER_MEDIA` offscreen-document path matches current Chrome documentation; the stream ID is single-use and expires quickly. |
| Node.js 24.18.0 LTS | Published LTS release. | Fit for Vite 8, Vitest 4.1, ESLint 10, typescript-eslint 8.65, Yarn 4, and Sonar's accepted Node 24 analyzer runtime. |
| TypeScript 5.9.3 | Published stable patch. | Fit. Sonar supports through 5.9.3; typescript-eslint supports `>=4.8.4 <6.1.0`. |
| React / React DOM 19.2.8 | Published stable matching pair; MIT. | Fit with current shadcn/Tailwind 4 guidance. |
| Vite 8.1.5 | Published stable; Vite 8 requires Node 20.19+ or 22.12+. | Node 24 fits. Multi-entry MV3 packaging still requires the declared Phase 0 configuration/plugin proof. |
| shadcn CLI 4.8.2 | Published release; upstream code is MIT. | Usable as a bootstrap pin. Current CLI behavior may add `shadcn/tailwind.css`; if "bootstrap only" means no retained package dependency, Phase 0 must use/verify `eject` and preserve the upstream MIT notice for copied source. |
| Lucide React 1.27.0 | Published stable; ISC. | Fit. Named imports/tree-shaking and local bundling align with MV3. Preserve ISC/Feather notices in third-party notices. |
| Tailwind CSS 4.3.3 | Published stable; MIT. | Fit with React 19/shadcn, but pin `@tailwindcss/vite` too. |
| Zustand 5.0.14 | Published stable; MIT. | Fit because AD-3 limits it to non-authoritative projection state. |
| Dexie 4.4.4 | Published stable; Apache-2.0. | Fit as the IndexedDB adapter; repository transaction and browser-real tests remain mandatory. |
| Zod 4.4.3 | Published stable; MIT. | Fit for runtime ingress validation. Generated JSON Schema parity must be tested rather than assumed. |
| Vitest 4.1.7 | Published stable; MIT. | Fits Vite 8 and Node 24. Add/pin coverage provider and DOM/browser environment dependencies. |
| Playwright 1.62.1 | **No published stable artifact found.** | **Does not fit; use a published exact version.** |
| React Testing Library 16.3.2 | Published stable; MIT. | Fits React 19; also install/pin `@testing-library/dom` and React type packages. |
| `@axe-core/playwright` 4.12.1 | Published stable; MPL-2.0. | Fit as test-only tooling. It does not relicense Tracet, but its notice belongs in the toolchain inventory. |
| ESLint 10.8.0 | Published stable; MIT. | Fits Node 24 and typescript-eslint 8.65. |
| typescript-eslint 8.65.0 | Published matching parser/plugin line; MIT. | Fits ESLint 10, TypeScript 5.9.3, and Node 24. |
| Prettier 3.9.6 | Published stable; MIT. | Fit. |
| SonarQube Server 2026.1 LTA | Valid LTA line; current patch is 2026.1.3. | Analyzer fit is sound; exact server patch/image and scanner digest remain unpinned. |
| Yarn 4.17.1 | Published current Yarn 4 release; BSD-2-Clause. | Fits Node 24 and Corepack-based project pinning. |
| Tracet MIT package license | A valid project licensing choice. | Compatible with the named permissive runtime dependencies. It does not erase Apache-2.0, ISC, MIT, MPL-2.0, or copied-source notice duties; AD-19's inventory and `THIRD_PARTY_NOTICES` rule correctly preserves them. SonarQube being CI-only does not change the distributed package license. |
| ZIP implementation | Intentionally unselected. | Acceptable only until the already-declared Phase 0 bounded-memory/security spike; it must be exact and license-reviewed before Archive implementation. |

## Current project facts and verification limit

The repository is still planning-only: there is no `package.json`, immutable lockfile, `LICENSE`, `sonar-project.properties`, Vite/Vitest/Playwright configuration, or extension manifest to execute. Therefore no local install, typecheck, build, scan, or browser proof currently exists. This is consistent with the spine's Phase 0 gate, but the Stack must be treated as proposed until the exact lockfile and clean-environment evidence exist.

## Confirmed strengths

- Node 24.18.0 + TypeScript 5.9.3 + typescript-eslint 8.65.0 + ESLint 10.8.0 + SonarQube 2026.1 is a supported analysis/lint combination.
- React 19.2.8, Vite 8.1.5, Tailwind 4, current shadcn source ownership, and Lucide are coherent for local-only MV3 UI bundles.
- Chrome's documented offscreen/tab-capture path supports AD-7's Chrome 116+, single-use stream-ID, `USER_MEDIA`, and immediate-consumption rules.
- The MIT project declaration is coherent because AD-19 preserves third-party license and notice obligations and keeps SonarQube out of the distributable.
- The separate local 100% Vitest thresholds correctly prevent SonarQube's small-change coverage behavior from weakening the stated standard.

## Gate recommendation

Do not finalize the stack unchanged. Correct the false Playwright pin and bind the distinct branded-Chrome evidence lane. The Sonar exact patch and omitted integration/test packages may remain Phase 0 records only if the spine stops presenting them as already complete exact bootstrap pins.

---

## Recheck — amended spine, 2026-07-31

**Recheck verdict: PASS. No critical or high currency/technology-fit findings remain.** One medium Phase 0 dependency-selection gap remains, described below. This recheck supersedes the original verdict and Findings 1–4 for the amended `ARCHITECTURE-SPINE.md`.

### Resolved — Playwright 1.62.1 is a valid published pin

The original review's package-availability finding was based on stale npm search indexing and is withdrawn. `@playwright/test@1.62.1` is published on npm, and Microsoft published the signed `v1.62.1` GitHub release on 2026-07-30 at commit `26a9e47`. The patch contains relevant TypeScript/configuration and accessibility-snapshot regression fixes. Pinning 1.62.1 is current and preferable to the earlier 1.62.0 candidate.

Primary evidence:

- [npm: `@playwright/test@1.62.1`](https://www.npmjs.com/package/@playwright/test/v/1.62.1)
- [Microsoft Playwright signed release `v1.62.1`](https://github.com/microsoft/playwright/releases/tag/v1.62.1)

### Resolved — bundled Chromium and branded stable Chrome have distinct evidence roles

AD-15 now states that pinned Playwright Chromium provides deterministic development coverage, while every applicable recorder release scenario also runs against current branded stable Google Chrome on the supported OS matrix. AD-16 makes exact rolling browser/OS versions release records and treats absent cells as Unverified. This prevents bundled Chromium from silently satisfying the branded-Chrome recorder claim.

The implementation must still use a supported installation path for the branded-Chrome lane (for example, a recorded Web Store test channel or a controlled manual/package-install protocol), because Playwright's extension guide says branded Chrome removed the command-line flags used to side-load extensions. That mechanism is release-protocol detail rather than an unresolved architecture incompatibility because the spine now separates the evidence and allows recorded manual release dependencies.

Primary evidence:

- [Playwright: Chrome extensions](https://playwright.dev/docs/chrome-extensions)
- [Playwright: bundled Chromium versus branded channels](https://playwright.dev/docs/browsers)
- [Chrome: end-to-end extension testing](https://developer.chrome.com/docs/extensions/how-to/test/end-to-end-testing)

### Resolved — current Vitest and principal integration pins are mutually compatible

The amended Stack now pins the missing principal integrations:

- `@vitejs/plugin-react` 6.0.4, current and intended for Vite React projects;
- `@tailwindcss/vite` 4.3.3, matching Tailwind CSS 4.3.3;
- Vitest 4.1.10 and `@vitest/coverage-v8` 4.1.10, matching current stable package versions;
- React Testing Library 16.3.2 plus `@testing-library/jest-dom` 6.9.1 and `@testing-library/user-event` 14.6.1;
- `fake-indexeddb` 6.2.5 for Node-side IndexedDB adapter tests.

Vitest 4.1.x accepts Vite 8, and Node 24 satisfies the selected Vite/Vitest/plugin engine floors. AD-20 additionally requires one root orchestrator to enumerate production files and Vitest projects, merge LCOV, and reject missing/duplicated/unrecognized production files. That closes the material coverage-aggregation ambiguity identified in the first review.

Primary evidence:

- [npm: Vitest 4.1.10](https://www.npmjs.com/package/vitest)
- [npm: `@vitest/coverage-v8` 4.1.10](https://www.npmjs.com/package/%40vitest/coverage-v8)
- [npm: `@vitejs/plugin-react` 6.0.4](https://www.npmjs.com/package/%40vitejs/plugin-react)
- [npm: `@tailwindcss/vite` 4.3.3](https://www.npmjs.com/package/%40tailwindcss/vite)
- [npm: `@testing-library/jest-dom` 6.9.1](https://www.npmjs.com/package/%40testing-library/jest-dom)
- [npm: `@testing-library/user-event` 14.6.1](https://www.npmjs.com/package/%40testing-library/user-event)
- [npm: `fake-indexeddb` 6.2.5](https://www.npmjs.com/package/fake-indexeddb)

### Resolved — SonarQube uses an exact maintained LTA patch and immutable digest rule

SonarSource lists SonarQube Server 2026.1.4 as the current 2026.1 LTA patch, and the official Docker registry publishes edition-specific 2026.1.4 tags. AD-20 now requires 2026.1.4 LTA from an immutable edition-specific container digest; AD-21 includes scanner and build-tool digests in the signed provenance contract. This is the right invariant: the human-readable patch stays fixed while the selected edition/platform image is resolved to its immutable digest at bootstrap and then carried in release evidence.

Primary evidence:

- [SonarSource download page: SonarQube Server 2026.1.4 LTA](https://www.sonarsource.com/products/sonarqube/downloads/)
- [Docker Official Image: SonarQube 2026.1.4 edition tags and digests](https://hub.docker.com/_/sonarqube/tags)

### Medium follow-up — pin the React Testing Library DOM peer and choose the Vitest DOM execution environment

The Stack still omits `@testing-library/dom`, which React Testing Library's official installation guide requires as a peer dependency. It also does not yet select the environment used for TSX/component Vitest projects: `jsdom`, `happy-dom`, or Vitest Browser Mode with its matching browser packages. Two implementations could choose different DOM behavior and expose different Shadow DOM/media/accessibility limitations.

This is not critical/high because the Stack explicitly makes the complete test/plugin set and exact lockfile a blocking Phase 0 result before feature code. Phase 0 should pin `@testing-library/dom` (currently 10.4.1), select one DOM execution environment per Vitest project, and preserve real-browser coverage for semantics the emulator cannot prove.

Primary evidence:

- [React Testing Library installation and `@testing-library/dom` peer](https://testing-library.com/docs/react-testing-library/intro/)
- [npm: `@testing-library/dom` 10.4.1](https://www.npmjs.com/package/%40testing-library/dom)
- [Vitest test environments](https://vitest.dev/guide/environment)

### Recheck gate recommendation

The amended architecture passes the currency gate. Carry the remaining DOM peer/environment choice into the already-blocking Phase 0 lockfile and compatibility proof; it does not require reopening a load-bearing architecture decision.
