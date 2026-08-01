# Story 1.13: Stable Event IDs and Idempotent Retry

Status: ready-for-dev

## Story

As a Tester,
I want captured events to have stable IDs and safe retry,
so that flaky delivery never duplicates or silently loses evidence.

## Acceptance Criteria

1. **AC-17.1:** Every producer from Stories 1.9-1.12 emits a stable `(sessionId, producerId, sequence)` identity using a monotonic per-producer sequence.
2. **AC-17.2 / AC-17.3:** Replaying an unacknowledged batch stores no duplicate event, and an acknowledged batch is not resent.
3. **AC-17.4:** Batch commit and contiguous acknowledgement-watermark update occur in one IndexedDB transaction.
4. **AD-5 / AC-NFR-6.1:** Identical replay succeeds idempotently; the same stable identity with different content returns a typed integrity failure without overwriting durable evidence.
5. **AC-17.5 / AC-17.6:** Queue overflow or irrecoverable loss writes a durable bounded gap with first/last sequence and reason; out-of-order batches are committed in deterministic sequence order without loss.

## Tasks / Subtasks

- [ ] Finalize producer identity and delivery contracts (AC: 1, 4)
  - [ ] Extend only `src/protocol/contract.ts` for batch, acknowledgement, gap, and conflict discriminants.
  - [ ] Define stable producer identity, monotonic sequencing, canonical content hashing/equality, and uppercase error codes in pure domain code.
- [ ] Implement transactional ingest and watermarks (AC: 2-5)
  - [ ] Extend the schema registry and repositories established by Story 1.2; batch records and the contiguous watermark must share one transaction.
  - [ ] Retain unacknowledged items, acknowledge only contiguous durable records/gaps, and reject conflicting replay without mutation.
  - [ ] Never advance a watermark across a missing sequence. Only a committed evidence record or explicit committed gap closes a sequence; merge adjacent bounded gaps and preserve the terminal/open-ended form required by AD-22.
- [ ] Integrate every existing producer (AC: 1-5)
  - [ ] Adapt console, network, action/navigation/marker, and media producers without changing their evidence payload ownership.
  - [ ] Ensure suspension/restart reconstructs resend state from durable producer watermarks, not memory.
- [ ] Verify delivery guarantees (AC: 1-5)
  - [ ] Cover duplicates, conflicts, partial transaction failure, out-of-order arrival, missing sequence ranges, overflow, restart, and multiple producers.
  - [ ] Assert stored order uses Story 1.7's tie rule after producer sequence guarantees are satisfied.

## Dev Notes

### Developer Context and Guardrails

- Reuse the canonical protocol, schema registry, event repository, and session clock. A second delivery queue or local-only watermark will create irreconcilable recovery behavior.
- Durable acknowledgement means the record or declared gap is committed. Never acknowledge receipt, validation, or an in-memory queue position.
- Evidence is immutable. Conflict detection reports an integrity failure; it never replaces the original record.
- Define canonical equality/hash input and its version over the validated persisted payload, excluding transport-only fields. Retry must compare canonical bytes so property order or envelope timestamps cannot create false conflicts.
- Producer queues retain items above the contiguous durable watermark. If a producer context is destroyed before replay, reconstruct the missing sequence range and persist a gap; never infer that an unacknowledged item was stored.
- This batch-created story has no implementation learnings yet. Before coding, inspect Story 1.12's actual files and recent commits and update the task plan if names differ.
- **Ownership:** this story owns `AC-17.1`–`AC-17.6` and the delivery-specific evidence for `AC-NFR-6.1`; earlier producer/clock criteria remain regression coverage.

### Project Structure Notes

- Expected areas: `src/domain/evidence/`, `src/domain/ports/`, `src/use-cases/evidence/`, `src/protocol/`, `src/infrastructure/persistence/indexeddb/`, producer adapters, `tests/contracts/`, and `tests/repository/`.
- Keep adapters thin; sequencing, idempotency, conflict, and gap rules must be testable without Chrome or React.

### Testing Requirements

- Use deterministic concurrency/fault injection. Prove transaction rollback leaves neither a committed batch nor an advanced watermark.
- Add identifier-prefixed tests for every `AC-17.*` and `AC-NFR-6.1`; keep 100% production-path coverage.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 1.13 and Definition of Done]
- [Source: `_bmad-output/planning-artifacts/prds/prd-traceit-2026-07-28/prd.md` — FR-17, NFR-6]
- [Source: `_bmad-output/planning-artifacts/architecture/architecture-traceit-2026-07-29/ARCHITECTURE-SPINE.md` — AD-2, AD-3, AD-5, AD-6]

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
