import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { HealthTracker } from '../../../../src/use-cases/session/health_tracker';

describe('HealthTracker', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  
  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  test('aggregates healthy state correctly', () => {
    const broadcast = vi.fn();
    const tracker = new HealthTracker({ getMonotonicTime: () => 1000 }, broadcast);
    
    tracker.initializeStreams(['console', 'network']);
    
    const summary = tracker.getSummary();
    expect(summary.isHealthy).toBe(true); // not started is considered healthy
    
    tracker.recordEvent('console', {} as any, 1000);
    expect(tracker.getSummary().isHealthy).toBe(true);
    
    tracker.recordFailure('network', 'Connection lost');
    expect(tracker.getSummary().isHealthy).toBe(false);
    expect(tracker.getSummary().streams.find(s => s.streamId === 'network')?.status).toBe('degraded');
  });

  test('timeout causes degraded state', () => {
    let monotonic = 1000;
    const broadcast = vi.fn();
    const tracker = new HealthTracker({ getMonotonicTime: () => monotonic }, broadcast);
    
    tracker.initializeStreams(['console']);
    tracker.recordEvent('console', {} as any, 1000);
    
    expect(tracker.getSummary().isHealthy).toBe(true);
    
    // Advance beyond the heartbeat timeout. The timeout callback compares the
    // last event watermark against the current monotonic time, so the clock
    // must advance with the fake timers for the stream to be marked degraded.
    monotonic = 16000;
    vi.advanceTimersByTime(16000);
    
    expect(tracker.getSummary().isHealthy).toBe(false);
    expect(tracker.getSummary().streams[0]!.status).toBe('degraded');
  });
});
