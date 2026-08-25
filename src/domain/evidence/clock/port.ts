import type { EpochMilliseconds, MonotonicMilliseconds } from './model';

export interface ClockPort {
  getEpochTime(): EpochMilliseconds;
  getMonotonicTime(): MonotonicMilliseconds;
}
