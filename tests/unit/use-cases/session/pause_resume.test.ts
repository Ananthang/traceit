import { describe, test, expect, vi, beforeEach } from 'vitest';
import { PauseCaptureUseCase, ResumeCaptureUseCase } from '../../../../src/use-cases/session/hud_commands';

describe('Pause and Resume Semantics', () => {
  let clock: any;
  let pauseUc: PauseCaptureUseCase;
  let resumeUc: ResumeCaptureUseCase;

  beforeEach(() => {
    // Mock clock port
    clock = {
      isPaused: vi.fn().mockReturnValue(false),
      pause: vi.fn().mockResolvedValue(undefined),
      resume: vi.fn().mockResolvedValue(undefined),
      stamp: vi.fn()
    };
    
    // Mock chrome.runtime.sendMessage
    global.chrome = {
      runtime: {
        sendMessage: vi.fn((_msg, cb) => cb && cb()),
        lastError: undefined
      }
    } as any;
    
    pauseUc = new PauseCaptureUseCase(clock);
    resumeUc = new ResumeCaptureUseCase(clock);
  });

  test('pause is idempotent', async () => {
    clock.isPaused.mockReturnValue(true);
    const result = await pauseUc.execute();
    expect(result).toBe(true);
    expect(clock.pause).not.toHaveBeenCalled();
    expect(global.chrome.runtime.sendMessage).not.toHaveBeenCalled();
  });

  test('pause coordinates with offscreen', async () => {
    clock.isPaused.mockReturnValue(false);
    const result = await pauseUc.execute();
    expect(result).toBe(true);
    expect(clock.pause).toHaveBeenCalled();
    expect(global.chrome.runtime.sendMessage).toHaveBeenCalledWith(
      { type: 'TRACET_OFFSCREEN_PAUSE' },
      expect.any(Function)
    );
  });

  test('resume is idempotent', async () => {
    clock.isPaused.mockReturnValue(false);
    const result = await resumeUc.execute();
    expect(result).toBe(true);
    expect(clock.resume).not.toHaveBeenCalled();
    expect(global.chrome.runtime.sendMessage).not.toHaveBeenCalled();
  });

  test('resume coordinates with offscreen', async () => {
    clock.isPaused.mockReturnValue(true);
    const result = await resumeUc.execute();
    expect(result).toBe(true);
    expect(clock.resume).toHaveBeenCalled();
    expect(global.chrome.runtime.sendMessage).toHaveBeenCalledWith(
      { type: 'TRACET_OFFSCREEN_RESUME' },
      expect.any(Function)
    );
  });
});
