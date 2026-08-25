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
