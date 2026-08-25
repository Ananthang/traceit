import { describe, test, expect, vi, beforeEach } from 'vitest';
import { SessionClockUseCase, SessionClockError } from '../../../../src/use-cases/evidence/session_clock';
import type { CalibrationRepository } from '../../../../src/use-cases/evidence/session_clock';
import type { ClockPort } from '../../../../src/domain/evidence/clock/port';
import type { ClockCalibration, SessionPauseBoundary } from '../../../../src/domain/evidence/clock/model';

describe('SessionClockUseCase', () => {
  let clockPort: ClockPort;
  let repository: CalibrationRepository;
  let useCase: SessionClockUseCase;
  let epoch: number;
  let monotonic: number;
  let calibrations: ClockCalibration[];
  let boundaries: SessionPauseBoundary[];

  beforeEach(() => {
    epoch = 100000;
    monotonic = 1000;
    
    clockPort = {
      getEpochTime: vi.fn(() => epoch),
      getMonotonicTime: vi.fn(() => monotonic)
    };
    
    calibrations = [];
    boundaries = [];
    
    repository = {
      saveCalibration: vi.fn(async (c) => { calibrations.push(c); }),
      getCalibrations: vi.fn(async () => [...calibrations]),
      savePauseBoundary: vi.fn(async (b) => { 
        const idx = boundaries.findIndex(x => x.id === b.id);
        if (idx >= 0) boundaries[idx] = b;
        else boundaries.push(b);
      }),
      getPauseBoundaries: vi.fn(async () => [...boundaries])
    };
    
    useCase = new SessionClockUseCase(clockPort, repository);
  });

  test('initializes by generating a new calibration if none exist', async () => {
    await useCase.initialize();
    expect(calibrations.length).toBe(1);
    expect(calibrations[0]!.sourceEpoch).toBe(100000);
    expect(calibrations[0]!.sessionOffsetAtCalibration).toBe(0);
  });

  test('initializes from existing calibration and boundaries', async () => {
    calibrations.push({
      id: 'old-cal',
      sourceEpoch: 50000,
      monotonicTime: 500,
      sessionOffsetAtCalibration: 200
    });
    await useCase.initialize();
    expect(calibrations.length).toBe(1); // Didn't create a new one
    
    monotonic = 600; // 100ms passed
    const stamp = useCase.stamp('sess', 'prod', 1, 'action');
    expect(stamp.sessionOffset).toBe(300);
  });

  test('stamping advances with monotonic clock', async () => {
    await useCase.initialize();
    
    monotonic = 1100; // +100ms
    const stamp = useCase.stamp('sess', 'prod', 1, 'action');
    expect(stamp.sessionOffset).toBe(100);
  });

  test('stamping rejects before initialization', () => {
    expect(() => useCase.stamp('sess', 'prod', 1, 'action')).toThrow(SessionClockError);
  });

  test('recalibrate preserves offset and drift', async () => {
    await useCase.initialize();
    
    monotonic = 1500; // 500ms passed, true offset is 500
    
    await useCase.recalibrate();
    
    // Now pretend 100ms passes
    monotonic = 1600;
    const stamp = useCase.stamp('sess', 'prod', 1, 'action');
    expect(stamp.sessionOffset).toBe(600); // 500 + 100
  });

  test('pause boundaries freeze offset', async () => {
    await useCase.initialize();
    
    monotonic = 1500; // 500ms offset
    await useCase.pause();
    expect(boundaries.length).toBe(1);
    expect(boundaries[0]!.pausedAtOffset).toBe(500);
    expect(boundaries[0]!.resumedAtOffset).toBeNull();
    
    // While paused, offset is frozen
    monotonic = 2000;
    const stampLifecyle = useCase.stamp('sess', 'prod', 1, 'lifecycle');
    expect(stampLifecyle.sessionOffset).toBe(500);
  });

  test('cannot stamp non-lifecycle events while paused', async () => {
    await useCase.initialize();
    await useCase.pause();
    
    expect(() => useCase.stamp('sess', 'prod', 1, 'action')).toThrow('Cannot stamp non-lifecycle events while paused');
  });

  test('resume creates new calibration and closes boundary', async () => {
    await useCase.initialize();
    
    monotonic = 1500; // 500ms
    await useCase.pause();
    
    monotonic = 2000; // 500ms spent paused
    await useCase.resume();
    
    // Boundary is closed
    expect(boundaries[0]!.resumedAtOffset).toBe(500);
    
    // New calibration is created
    expect(calibrations.length).toBe(2);
    expect(calibrations[1]!.monotonicTime).toBe(2000);
    expect(calibrations[1]!.sessionOffsetAtCalibration).toBe(500);
    
    // Active time resumes
    monotonic = 2100; // 100ms active after resume
    const stamp = useCase.stamp('sess', 'prod', 1, 'action');
    expect(stamp.sessionOffset).toBe(600); // 500 + 100
  });

  test('pause and resume are idempotent', async () => {
    await useCase.initialize();
    await useCase.pause();
    await useCase.pause(); // No-op
    expect(boundaries.length).toBe(1);
    
    await useCase.resume();
    await useCase.resume(); // No-op
    expect(boundaries[0]!.resumedAtOffset).toBe(0);
    
    // We expect only 2 calibrations (initial + 1 resume)
    expect(calibrations.length).toBe(2);
  });
});
