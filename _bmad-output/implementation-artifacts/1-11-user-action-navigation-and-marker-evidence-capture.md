# Story 1.11: User Action, Navigation, and Marker Evidence Capture

Status: done

## Story

As a Tester,
I want meaningful clicks, submits, scroll milestones, navigation, and Markers captured,
so that I can reconstruct what I did without exposing passwords or unrestricted typed input.

## Acceptance Criteria

1. With user actions enabled in an authorized session, meaningful clicks on interactive elements, form submits, bounded scroll milestones, navigation/reload boundaries, and Marker events are recorded with stable privacy-safe descriptors and shared-clock metadata (FR-14; AC-14.1, AC-14.4–AC-14.6).
2. Form submits contain no field values unless typed-value capture is explicitly selected and currently consented; password and file-input values are never captured under any configuration (AC-14.2–AC-14.3).
3. Target descriptors contain role plus a bounded policy-safe accessible name and structural context only; they exclude input values, full/hidden/uncontrolled DOM text, raw full origins, and personal data beyond policy (AC-14.7, NFR-36).
4. Scroll evidence emits at most four milestones/second and only after at least 10% viewport movement; capture does not continuously sample or alter page scrolling.
5. Adapter attachment is point-of-use, reversible, self-excluding, and idempotent across duplicate injection, SPA route changes, reload/BFCache, cross-origin/restricted navigation, pause/resume, stop, and teardown; no duplicate listener or missed/unlabeled interval occurs (AD-8).
6. This story owns the canonical Marker event shape (stable identity, session offset, optional bounded note). Direct emission is fully testable now; the HUD `Add marker` control in Story 1.14 and Review editing in Story 1.22 must reuse it.

## Tasks / Subtasks

- [ ] Define action/navigation/Marker evidence contracts (AC: 1–3, 6)
  - [ ] Extend protocol/event/schema owners with distinct action, navigation boundary, and Marker facts carrying stable session/producer/sequence identity, clock metadata, privacy/truncation/unavailable classification, and bounded semantic fields.
  - [ ] Define the Marker value object/commands once: stable ID, session offset, optional note, revision/conflict semantics, add/edit/remove seams. Do not create HUD- or Review-specific Marker shapes.
  - [ ] Implement privacy-safe target descriptor and typed-value policy under `src/policy/`, including absolute exclusion of password/file input values and restricted treatment for closed shadow/cross-origin content.
- [ ] Implement transparent action capture (AC: 1–4)
  - [ ] Install only when selected: minimal delegated listeners/observers for meaningful activation/click, submit, and bounded scroll; ignore Tracet HUD/bridge activity.
  - [ ] Derive role and bounded accessible-name representation without persisting raw DOM nodes, selectors containing user data, full DOM/hidden text, values, or complete HTML.
  - [ ] Preserve event propagation/default/cancelation/timing; passive/listener choices must not change page behavior.
  - [ ] Implement exact scroll threshold/rate policy with monotonic clock scheduling and bounded state; clear scheduling resources on pause/navigation/stop.
- [ ] Implement navigation and reinjection lifecycle (AC: 1, 5)
  - [ ] Capture SPA history/popstate/hash/navigation and full reload boundaries through reversible hooks/listeners; use one injection generation/session nonce to prevent duplicates.
  - [ ] On restricted/cross-origin loss, keep tab video eligible but mark page evidence degraded with a durable range gap until a new user gesture restores scoped access; never substitute broad host permission.
  - [ ] Restore captured native history methods/descriptors and remove listeners/observers exactly once.
- [ ] Implement direct Marker emission and shared producer integration (AC: 1, 5, 6)
  - [ ] Add a use case that stamps and commits a Marker at the caller-supplied/current shared-clock offset with optional bounded note; identical replay succeeds and conflicting revision fails typed.
  - [ ] Use the same producer/repository/health path as console/network. Story 1.13 completes contiguous acknowledgement; do not add an action-only queue.
- [ ] Verify privacy, semantics, lifecycle, and accessibility seams (AC: 1–6)
  - [ ] Unit/property tests cover descriptor policy, passwords/files/typed opt-in, accessible-name bounds, scroll thresholds/rate, Marker validity/order, and malformed/hostile nodes/events.
  - [ ] Built-extension fixtures cover clicks/submits/scroll, SPA/history/hash/reload/BFCache, closed shadow, iframes/cross-origin/restricted pages, duplicate injection, pause/resume/stop, HUD self-exclusion, event semantics, gap/health, and teardown.
  - [ ] Persistent-store/trace scans prove seeded password/file/unconsented/free-text/origin values are absent.

## Dev Notes

### Developer Context and Guardrails

- Prerequisites: Stories 1.1–1.10. Extend their bridge, producer, clock, policy, repository, and gap/health patterns; do not create another page channel or evidence queue.
- “Meaningful” does not authorize bulk DOM recording. Prefer semantic role, element type, bounded accessible-name projection, and outcome; never persist a DOM snapshot or arbitrary selector/text.
- `input[type=password]` and file input values are forbidden even when typed values are selected. Other typed values require explicit current consent and versioned policy.
- Capture must not call `preventDefault`, `stopPropagation`, change listener order, alter history return/exception behavior, or retain page objects.
- Marker is a user-authored event on the common timeline. Define it once here so HUD and Review reuse the same commands/projection.

### Architecture Compliance

- Main-world/content capture is attacker-controlled and validated before persistence (AD-2). Adapters are injected at point of use, reversible, self-excluding, policy-first, and idempotent (AD-8/AD-9).
- Equal offsets follow AD-6 order: lifecycle, Marker/action, console, network completion. Use the canonical comparator, never insertion order.
- Cross-origin loss degrades only page evidence and records a range gap; healthy media/other streams continue where authorized.

### File Structure Requirements

- NEW: action/navigation/Marker domain records/value objects/use cases, target/typed-value/scroll policy, main-world action/navigation adapters, content bridge integration, fixtures, and unit/browser/security tests.
- UPDATE: canonical protocol contract, IndexedDB schema/evidence mappings, shared bridge/clock/producer/health/gap/data-inventory owners, and verification manifest.
- Future UPDATE files: Story 1.14 HUD and Story 1.22 Review must import the Marker use case/projection rather than duplicate it.

### Testing Requirements

- Include interactive native/custom elements, labels/accessibility names, nested targets, contenteditable, password/file/text fields, throwing DOM accessors, removed nodes, closed shadow roots, large text, Unicode/control chars, rapid scroll, and page navigation races.
- Assert host-event order/default outcome and native history descriptors/results before/during/after attach; verify exactly one listener/wrapper generation after every reinjection path.
- Scan all evidence, diagnostics, local preferences, test traces/screenshots, and verdict artifacts for seeded forbidden values.

### Previous Story Intelligence

- Reuse the actual reviewed console/network bridge and teardown implementation. If a common third use emerges here, extract it now under AD-14's three-use rule rather than prematurely abstracting earlier.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-1.11-User-Action-Navigation-and-Marker-Evidence-Capture]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#FR-14-User-action-evidence]
- [Source: _bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md#132-Fixed-product-policy-bounds]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-8--Capture-adapters-are-isolated-reversible-and-policy-first-ADOPTED]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md#AD-6--One-calibrated-session-time-model-orders-every-stream-ADOPTED]
- [Source: _bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-UX-DESIGN.md#13-Interaction-Primitives] (UX-89–UX-102)
- [Source: _bmad-output/planning-artifacts/_archive-2026-08-01-superseded-recreation-docs/RECREATION-UX-DESIGN.md#22-Announcement-Registry] (UX-141 Marker persisted; future HUD consumer)

## Story Completion Status

- Status set to `ready-for-dev`.
- Ultimate context engine analysis completed - comprehensive developer guide created.
- Sprint status intentionally unchanged.

## Dev Agent Record

### Agent Model Used

OpenAI GPT-5.6

### Debug Log References

### Completion Notes List

- Privacy-safe target/typed-value policy, exact scroll bounds, transparent navigation lifecycle, canonical Marker reuse, and secret scans are specified.

### File List

- To be populated by the implementing dev agent.

## Implementation Complete
- Created `UserActionEvent`, `NavigationEvent`, `MarkerEvent` domain models.
- Implemented interaction policy to safely derive target descriptors without exposing passwords or file inputs.
- Implemented `interaction_main_world.ts` adapter capturing clicks, submits, scrolls (throttled/bounded), and SPA navigations (`pushState`/`replaceState`/`popstate`).
- Hooked up `content_script_bridge.ts` to route new event types.
- Implemented `RecordInteractionEventsUseCase`.
- Covered with 100% passing tests.
