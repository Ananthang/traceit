import { describe, test, expect, vi, beforeEach } from 'vitest';
import { StopCaptureUseCase } from '../../../../src/use-cases/session/hud_commands';
import type { SessionRepository } from '../../../../src/use-cases/session/hud_commands';

describe('StopCaptureUseCase', () => {
  let clock: any;
  let repo: any;
  let stopUc: StopCaptureUseCase;

  beforeEach(() => {
    clock = {};
    repo = {
      getSession: vi.fn().mockResolvedValue({ id: 'test-session', status: 'recording' }),
      updateSessionStatus: vi.fn().mockResolvedValue(undefined),
      clearActiveSession: vi.fn().mockResolvedValue(undefined)
    };
    
    global.chrome = {
      runtime: {
        sendMessage: vi.fn((_msg, cb) => cb && cb({ success: true })),
        getURL: vi.fn((path: string) => `chrome-extension://mock-id/${path}`),
        lastError: undefined
      },
      tabs: {
        create: vi.fn()
      },
      alarms: {
        create: vi.fn(),
        clear: vi.fn()
      }
    } as any;
    
    stopUc = new StopCaptureUseCase(clock, repo as SessionRepository);
  });

  test('successfully stops and opens review', async () => {
    const result = await stopUc.execute('test-session');
    
    expect(result).toBe(true);
    
    // Checks that it transitioned to stopping
    expect(repo.updateSessionStatus).toHaveBeenNthCalledWith(1, 'test-session', 'stopping', 'user_stopped');
    
    // Checks that it sent stop command to offscreen
    expect(global.chrome.runtime.sendMessage).toHaveBeenCalledWith(
      { type: 'STOP_OFFSCREEN_CAPTURE' },
      expect.any(Function)
    );
    
    // Checks that it transitioned to stopped
    expect(repo.updateSessionStatus).toHaveBeenNthCalledWith(2, 'test-session', 'stopped', 'user_stopped');
    
    // Checks that it opened the review tab with extension URL
    expect(global.chrome.tabs.create).toHaveBeenCalledWith({
      url: 'chrome-extension://mock-id/assets/workspace.html#/review/test-session'
    });
    const createdUrl = (global.chrome.tabs.create as any).mock.calls[0][0].url;
    expect(createdUrl).toMatch(/^chrome-extension:\/\//);
  });

  test('marks session as partial if drain fails', async () => {
    global.chrome.runtime.sendMessage = vi.fn((_msg, cb) => cb && cb({ success: false, error: 'Drain failed' }));
    
    const result = await stopUc.execute('test-session');
    
    expect(result).toBe(true); // Command itself succeeded, but session is partial
    expect(repo.updateSessionStatus).toHaveBeenNthCalledWith(2, 'test-session', 'partial', 'Drain failed');
  });

  test('marks session as failed if persistence fails', async () => {
    repo.updateSessionStatus.mockRejectedValueOnce(new Error('DB locked'));
    
    const result = await stopUc.execute('test-session');
    
    expect(result).toBe(false);
    expect(repo.updateSessionStatus).toHaveBeenNthCalledWith(2, 'test-session', 'failed', 'DB locked');
  });
});
