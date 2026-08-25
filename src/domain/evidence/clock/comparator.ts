import type { RecordMetadata, EventType } from './model';

const EVENT_TYPE_PRIORITY: Record<EventType, number> = {
  lifecycle: 0,
  marker: 1,
  action: 1, // marker/action tied second
  navigation: 1, // navigation shares the action tier
  console: 2,
  network: 3,
  media: 4
};

export function compareRecords(a: RecordMetadata, b: RecordMetadata): number {
  // 1. Monotonic session offset
  if (a.sessionOffset !== b.sessionOffset) {
    return a.sessionOffset - b.sessionOffset;
  }
  
  // 2. Event type priority
  const prioA = EVENT_TYPE_PRIORITY[a.eventType];
  const prioB = EVENT_TYPE_PRIORITY[b.eventType];
  if (prioA !== prioB) {
    return prioA - prioB;
  }
  
  // 3. Producer identity stable fallback (string compare)
  if (a.producerId !== b.producerId) {
    return a.producerId < b.producerId ? -1 : a.producerId > b.producerId ? 1 : 0;
  }
  
  // 4. Producer sequence
  return a.producerSequence - b.producerSequence;
}
