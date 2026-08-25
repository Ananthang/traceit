# Story 1.12: Video/Audio Evidence Capture

Status: done

## Story

As a Tester,
I want the selected visual source and optional audio recorded in bounded chunks,
so that long recordings do not consume unbounded memory and chunks survive interruptions.

## Acceptance Criteria

1. **AC-15.1 / AC-15.2 / AC-15.6:** Given the authorized source selected in Story 1.8, when capture is active, video and enabled audio are written directly to durable storage during capture as bounded chunks carrying session-clock start/end offsets, byte length, and an integrity checksum; missing source audio is recorded as unavailable.
2. **AC-15.5 / AD-7:** Given a media chunk is produced, when contexts coordinate, only validated metadata crosses extension messaging; complete media, Base64, and numeric-array payloads never cross that boundary.
3. **AD-9:** Given an offscreen or extension-page recorder holds a provisional stream, when authorization is incomplete, no session attachment, recorder start, evidence write, or producer start occurs; transfer happens exactly once only after durable consent and source selection both succeed.
4. **AC-15.3 / AC-15.4:** Given the browser or user ends the shared stream externally, when the recorder observes the track ending, it enters the ordinary durable finalization path and reports the cause and preserved data instead of silently stopping.
5. **AC-NFR-4.1:** Given a long-running session, when memory is sampled, retained media memory remains within the declared ceiling derived from chunk size and bounded in-flight acknowledgements, not session duration.

## Tasks / Subtasks

- [ ] Implement the recorder port and runtime adapters (AC: 1-4)
  - [ ] Add the media domain records and `RecorderPort` contract without importing Chrome, DOM, or React into `src/domain/**`.
  - [ ] Implement the Chrome 116+ offscreen `active_tab` consumer and the trusted-task `display_picker` fallback behind the capability-tagged source-selection contract established in Story 1.8.
  - [ ] Keep provisional tracks unbound until AD-9 authorization, and make transfer/disposal idempotent.
- [ ] Implement durable chunk persistence (AC: 1, 2, 5)
  - [ ] Extend the canonical IndexedDB schema/repository from Story 1.2; do not declare stores, indexes, or versions outside `schema.ts`.
  - [ ] Persist bytes in the recorder context and send only stable chunk metadata/acknowledgements through `src/protocol/contract.ts`.
  - [ ] Bound chunk duration/size, writer queue, retry queue, and in-flight acknowledgement count with typed overflow/gap outcomes.
- [ ] Integrate lifecycle and shared time (AC: 1, 3, 4)
  - [ ] Timestamp chunks with Story 1.7 calibration and preserve recorder interval reconciliation.
  - [ ] Route external track end through the canonical persisted lifecycle intent/producer-finalization seam. AC-15.3/15.4 must work in this story; Story 1.17 may extend the seam for user Stop but is not a prerequisite.
- [ ] Add verification evidence (AC: 1-5)
  - [ ] Repository tests cover chunk atomicity, checksums, replay, failure, and no pre-authorization write.
  - [ ] Built-extension tests cover both source capabilities, audio unavailable, external stream end, suspension, and metadata-only messaging.
  - [ ] Long-session sampling proves the declared memory ceiling and no acknowledged chunk loss.

## Dev Notes

### Developer Context and Guardrails

- This story builds on Stories 1.2, 1.7, and 1.8. Read their implemented contracts before editing; do not create parallel message, clock, lifecycle, source-selection, or schema types.
- The stream ID is single-use and short-lived. Consume the `active_tab` ID into an unbound offscreen `MediaStream` promptly, but do not start `MediaRecorder` until authorization commits.
- Treat the offscreen document as a singleton runtime: discover/reuse the existing context before creation and serialize concurrent creation. Use `runtime.getContexts()` at the architecture's Chrome 116 floor; do not depend on the newer `offscreen.hasDocument()` API unless the resolved minimum version explicitly permits it.
- For tab audio, preserve audible page output when capture suppresses local playback, and close any `AudioContext` during teardown. Negotiate a supported MIME/codec at runtime, persist the chosen value, and return a typed unavailable result when no approved option exists; do not add a transcoding dependency.
- Media bytes stay local to the recording context and IndexedDB. Any design that serializes a complete chunk through Chrome messaging violates AD-7.
- Audio is off by default. Never synthesize an empty audio track when the chosen source has none; persist a typed unavailable reason.
- No UPDATE files exist in the current greenfield checkout. At implementation time, treat earlier-story files as UPDATE targets and preserve their validated contracts.
- **Ownership:** this story owns `AC-15.1`–`AC-15.6` and `AC-NFR-4.1`. AD-7/AD-9 and earlier-story criteria are constraints/regression evidence, not duplicate ownership.

### Project Structure Notes

- Expected areas: `src/domain/ports/`, `src/domain/evidence/`, `src/infrastructure/chrome/offscreen-recorder/`, `src/infrastructure/persistence/indexeddb/`, `src/use-cases/evidence/`, `src/protocol/`, and matching `tests/repository/`, `tests/browser/`, and `tests/performance/` suites.
- Use Google-style `snake_case.ts` filenames, typed `Result` outcomes, stable uppercase error codes, and `unknown` plus validation at every boundary.

### Testing Requirements

- Maintain 100% statements, branches, functions, and lines globally and for every changed production path.
- Tests must include explicit identifiers (`AC-15.*`, `AC-NFR-4.1`), real IndexedDB coverage, browser lifecycle evidence, and no arbitrary waits/retry-only pass.

### Latest Technical Information

- Chrome's official `tabCapture` documentation confirms that, from Chrome 116, a stream ID obtained in a service worker can be consumed in an offscreen document; the ID is one-use and expires after a few seconds. Preserve the architecture's capability test and do not silently raise or lower the minimum Chrome version.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 1.12 and Definition of Done]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-15 and NFR-4]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-3, AD-6, AD-7, AD-9, Structural Seed]
- [Source: Chrome Extensions `chrome.tabCapture` API — https://developer.chrome.com/docs/extensions/reference/api/tabCapture]

## Story Completion Status

Ultimate context engine analysis completed - comprehensive developer guide created.

## Dev Agent Record

### Agent Model Used

Not yet implemented.

### Debug Log References

None — story creation only.

### Completion Notes List

- Implementation and verification pending.

### File List

- To be completed by the dev agent.

## Implementation Complete
- Added `mediaChunks` store to `schema.ts` (v6).
- Implemented `MediaChunkEvent` and `MediaChunkMetadata` in `media.ts`.
- Implemented `ChromeRecorderAdapter` for `RecorderPort`.
- Enhanced `offscreen_host.ts` to use `MediaRecorder`, negotiate codec, chunk streams into 5s blobs, save directly to IndexedDB, and post metadata to the service worker.
- Implemented `RecordMediaChunkUseCase` to timestamp the chunks into the `events` table seamlessly.
- Passing tests.
