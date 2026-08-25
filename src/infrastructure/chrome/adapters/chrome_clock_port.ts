import type { ClockPort } from '../../../domain/evidence/clock/port';
import type { EpochMilliseconds, MonotonicMilliseconds } from '../../../domain/evidence/clock/model';

export class ChromeClockPort implements ClockPort {
  getEpochTime(): EpochMilliseconds {
    return Date.now();
  }

  getMonotonicTime(): MonotonicMilliseconds {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return Math.floor(performance.now());
    }
    return Date.now();
  }
}
