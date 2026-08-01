# Google/Chrome Production-Readiness Research Digest

**Product context:** Chrome extension/application comparable to TraceIt  
**Research date / source access date:** 2026-07-28  
**Authority boundary:** Official Google Chrome for Developers and Chrome Web Store policy/documentation only.  
**Status vocabulary:** **Mandatory** means a Chrome Web Store policy, submission requirement, or browser-enforced platform constraint. **Recommended** means official Google/Chrome engineering or quality guidance rather than an independently enforceable store rule.

## Verdict

A production release is viable only if privacy and permission design are treated as product requirements, not release paperwork. Any extension that records screenshots, website content, URLs, HTTP request/response information, form data, or other browsing activity handles personal or sensitive user data under Google's definitions—even when the data remains local—and therefore needs truthful privacy disclosures and a privacy policy. The July 1, 2026 policy update removes the former practical reliance on “closely related to the feature” as an exception to prominent disclosure: Google says all data collection must be prominently disclosed, and enforcement begins **2026-08-01**. Build to that rule now.

## Mandatory policy and platform requirements

### 1. A narrow single purpose must govern scope and all data use

- The extension must have one purpose that is narrow and easy to understand; unrelated functionality should be separated. The single-purpose field must describe the primary functionality in detail.
- Any user data collected, used, or transmitted must be strictly necessary for that disclosed single purpose. Browsing activity may be collected only when required for a user-facing feature prominently described in both the store page and the product UI.
- User data may be used only to provide or improve that single purpose. Transfers are limited to enumerated cases; personalized advertising, sale to data brokers, and most human reading of data are prohibited.

Sources: [Chrome Web Store Program Policies — Limited Use, Permissions, Quality, and Listing](https://developer.chrome.com/docs/webstore/program-policies/policies), [July 2026 Chrome Web Store policy update](https://developer.chrome.com/blog/cws-policy-updates-2026)

### 2. Privacy disclosure and consent must match actual behavior

- A product that handles user data must publish an accurate, current privacy policy linked in the Developer Dashboard. It must disclose how data is collected, used, and shared, including every party receiving it.
- The current consolidated policy requires prominent disclosure of what user data is collected and how it is used, plus affirmative and informed consent, before installation. Changes to data practices after installation must also be prominently disclosed.
- The Privacy practices tab must accurately declare and certify collection and use. The dashboard, privacy policy, store listing, in-product disclosures, permissions, and runtime behavior must agree.
- Local-only handling is not exempt. Google's FAQ explicitly includes clipping or scraping pages, screenshots, website content/resources, URLs, request/response content, form data, and browsing activity; it says a privacy policy is still required when data is stored only locally or via Chrome Storage Sync.
- Any transmission of user data must use modern cryptography. Authentication, financial, and payment information must not be publicly disclosed.
- A Limited Use compliance statement must appear on a website belonging to the extension, such as its privacy-policy page.

**Timing note:** Google announced on 2026-07-01 that all data collection must be prominently disclosed regardless of how closely it relates to the single purpose; enforcement starts 2026-08-01. This is the relevant production baseline despite older examples in the FAQ describing a narrower disclosure trigger.

Sources: [Chrome Web Store Program Policies — Protecting User Privacy](https://developer.chrome.com/docs/webstore/program-policies/policies), [User Data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), [Fill out the privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy), [July 2026 Chrome Web Store policy update](https://developer.chrome.com/blog/cws-policy-updates-2026)

### 3. Permissions must be least-privilege and justified

- Required and optional permissions must be the narrowest set needed by features that exist now; permissions may not be requested to “future proof” the product.
- When two permissions could implement a feature, the one granting less data or functionality must be used.
- The Developer Dashboard requires a justification for each declared permission. Unneeded permissions must be removed before submission.
- Broad host access such as `<all_urls>` or `https://*/*` and sensitive execution permissions receive added scrutiny and can extend review. Where the use case permits, `activeTab` grants temporary access only after a user gesture and is an official alternative to persistent all-site access. Optional permissions are recommended for point-of-use control, but optional permissions are still subject to the minimum-permission policy.

Sources: [Chrome Web Store Program Policies — Use of Permissions](https://developer.chrome.com/docs/webstore/program-policies/policies), [Declare permissions](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions), [`activeTab` permission](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab), [Chrome Web Store review process](https://developer.chrome.com/docs/webstore/review-process)

### 4. Manifest V3 and reviewable, self-contained logic are required

- New Chrome Web Store submissions must use Manifest V3.
- All executable JavaScript and WebAssembly must be packaged with the extension. Remote script tags, remotely fetched strings executed with `eval()` or equivalent, and remote “data” interpreted as complex commands are prohibited except for narrowly documented APIs used for their intended purposes.
- Remote data and non-logic resources can be permitted, but the extension's complete functionality must remain discernible from submitted code.
- Code may be minified but must not be obfuscated or conceal functionality.
- Chrome technically enforces a minimum extension-page CSP. It cannot be relaxed to permit `unsafe-eval` or additional script origins. The minimum includes `script-src 'self' 'wasm-unsafe-eval'; object-src 'self'`; omitting `wasm-unsafe-eval` when WebAssembly is unnecessary is a valid stricter posture.

**Clarification:** Bundling every font, image, and stylesheet is a strong privacy/offline engineering choice, but the remote-hosted-code rule specifically targets executable logic. Do not label all remote non-code assets as a Manifest V3 policy violation.

Sources: [Chrome Web Store best practices — Manifest V3](https://developer.chrome.com/docs/webstore/best-practices), [Additional Requirements for Manifest V3](https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements), [Remote hosted code guidance](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code), [Manifest CSP reference](https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy), [Chrome Web Store Program Policies — Technical Requirements](https://developer.chrome.com/docs/webstore/program-policies/policies)

### 5. The shipped item and listing must be complete, truthful, and supportable

- Broken or non-functional extensions are not allowed; the item must provide real utility and must be tested for crashes, broken features, and bugs before submission.
- A blank description or missing icon/screenshots causes rejection. Listing metadata, category, screenshots, promotional material, privacy fields, and product claims must be current, accurate, comprehensive, and non-misleading.
- The publisher must keep working contact information and provide meaningful customer support.
- Submission requires a valid ZIP with `manifest.json` at its root and an incremented manifest version. Store Listing, Privacy, Distribution, and—when needed—reviewer test instructions/credentials must be complete.
- Every new item and update is reviewed, and published items can be periodically re-reviewed. As of April 2026, Google warns of extended review times. Broad permissions, sensitive execution permissions, large or hard-to-review code, and major code changes can increase review time.

Sources: [Chrome Web Store Program Policies — Listing and Minimum Functionality](https://developer.chrome.com/docs/webstore/program-policies/policies), [Prepare your extension](https://developer.chrome.com/docs/webstore/prepare), [Publish in the Chrome Web Store](https://developer.chrome.com/docs/webstore/publish), [Chrome Web Store review process](https://developer.chrome.com/docs/webstore/review-process)

## Officially recommended production practices

### Security

- Protect publisher accounts with two-factor authentication, preferably a security key, and assign the least publisher role needed.
- Prefer HTTPS for every network request. Restrict `externally_connectable` and `web_accessible_resources` to trusted origins and the smallest resource set.
- Use an explicit, restrictive CSP. Avoid `document.write()` and unsafe `innerHTML`; construct DOM safely.
- Treat content scripts and page-originated messages as hostile: validate senders, validate and sanitize payloads, keep sensitive data and privileged operations in trusted extension contexts, and never allow a message to drive arbitrary privileged API arguments or URLs.

Sources: [Stay secure](https://developer.chrome.com/docs/extensions/develop/security-privacy/stay-secure), [Message passing — security considerations](https://developer.chrome.com/docs/extensions/develop/concepts/messaging)

### Service-worker lifecycle, resilience, and performance

- Design for normal service-worker termination: commonly after 30 seconds of inactivity, a five-minute request, or a fetch response taking longer than 30 seconds. Persist important state rather than relying on global variables, make event handling restart-safe, and test unexpected termination.
- Select and declare a minimum Chrome version if behavior depends on later service-worker lifecycle improvements.
- Do not keep the service worker alive indefinitely without need.
- Add end-to-end tests and manually test across relevant Chrome versions, operating systems, and network conditions. Avoid extension behavior that invalidates the back/forward cache, such as unload handlers or content-script WebSocket/WebRTC connections.

Sources: [Extension service-worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle), [Chrome Web Store best practices — performance and functionality](https://developer.chrome.com/docs/webstore/best-practices)

### Accessibility and user experience

- Make every extension UI keyboard-operable with a visible focus indicator.
- Keep the UI usable at 200% text/page zoom, provide sufficient contrast, avoid text baked into images, provide meaningful alt text, and provide captions or transcripts when audio/video conveys information.
- For listing quality and discoverability, use a clear, concise, unique title; an accurate summary of at most 132 characters; an informative description; current real-product screenshots; consistent branding; and intuitive setup/onboarding. These quality recommendations do not replace the mandatory listing rules above.

Sources: [Support accessibility](https://developer.chrome.com/docs/extensions/how-to/ui/a11y), [Creating a great listing page](https://developer.chrome.com/docs/webstore/best-listing)

## Release evidence expected for a “Google-standard” production gate

This is a requirements synthesis from the official rules above, not a separate Google certification:

1. A signed-off single-purpose statement and feature-to-data necessity review.
2. A generated manifest audit proving MV3, least-privilege permissions, narrow host/resource match patterns, permission justifications, and a non-relaxed CSP.
3. A built-package scan proving no remotely hosted JS/WASM, string compilation, hidden interpreters, obfuscation, test files, secrets, or undeclared runtime endpoints.
4. A data inventory covering capture, local persistence, export, deletion, transmission, third parties, retention, and human access; matching store privacy fields, privacy policy, Limited Use statement, listing, and in-product disclosure/consent.
5. Restart/suspension, permission denial/revocation, restricted-page, offline/degraded, update, and data-integrity tests.
6. Keyboard, visible-focus, zoom, contrast, accessible-name/alt-text, and caption/transcript checks for every applicable surface and state.
7. A complete reviewer packet: production ZIP, listing assets, privacy URL, support/contact URL, permission explanations, test steps, and any credentials or special setup needed to exercise all functionality.

## Unresolved applicability questions

1. What is the final required-versus-optional permission list, including host patterns, `scripting`, capture APIs, downloads, offscreen use, and any debug/network-observation capability? This must be resolved feature by feature; the documents alone cannot establish that every permission is the narrowest available.
2. What exact data classes are captured in each mode—screenshots/video, URLs/titles, DOM text, form fields, console data, request/response metadata or bodies, cookies/storage, identifiers—and which are persisted or exported? These drive the mandatory store privacy declarations and consent copy.
3. Is there any runtime transmission, analytics, crash reporting, update-time remote configuration, cloud sync, support upload, or third-party SDK behavior in the production build? If yes, recipients, purposes, encryption, retention, and human access must be disclosed and tested; if no, the package and runtime should prove no egress.
4. What exact pre-collection/pre-install disclosure and affirmative-consent flow will be used for the August 1, 2026 policy baseline, and how will a later data-practice change be re-disclosed?
5. Which minimum Chrome version is required by the chosen capture, offscreen, messaging, and service-worker lifecycle behavior?
6. Is the standalone viewer packaged inside the extension, shipped as a separate local artifact, or hosted as a web application? Its distribution form changes the applicable store, CSP, privacy, and deployment review surface.
7. Who owns the public privacy-policy page, support channel, publisher account, 2FA/recovery controls, reviewer credentials, and ongoing policy-change monitoring?

## Source freshness note

All links were accessed on 2026-07-28. Chrome Web Store policies are explicitly subject to change. Re-check the consolidated Program Policies, privacy fields, and review-process pages immediately before each submission. The most time-sensitive source is Google's [2026 policy update](https://developer.chrome.com/blog/cws-policy-updates-2026), published 2026-07-01 with enforcement beginning 2026-08-01.
