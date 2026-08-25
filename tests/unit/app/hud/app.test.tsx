/**
 * @vitest-environment jsdom
 */
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import { HudApp } from '../../../../src/app/hud/App';

const mockGetState = vi.fn();
const mockSubscribe = vi.fn();
const mockSendCommand = vi.fn();

vi.mock('../../../../src/infrastructure/chrome/content-bridge/hud_client', () => {
  return {
    HudClient: class {
      getState = mockGetState;
      subscribe = mockSubscribe;
      sendCommand = mockSendCommand;
    }
  };
});

describe('HudApp', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockGetState.mockResolvedValue({
      isActive: true,
      isPaused: false,
      sessionOffsetAtCalibration: 10000,
      sourceEpoch: Date.now(), health: null
    });
    mockSubscribe.mockReturnValue(vi.fn());
  });
  
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  test('renders active state and updates time', async () => {
    render(<HudApp />);
    
    // Wait for getState
    await act(async () => {
      await Promise.resolve();
    });
    
    expect(screen.getByText('00:10')).toBeDefined();

    // HudApp does not self-tick; it advances when the HUD client pushes a new
    // state through the subscribe callback (AC-1.7.1).
    const firstCall = mockSubscribe.mock.calls[0];
    if (!firstCall) throw new Error('subscribe was not called');
    const stateCallback = firstCall[0];
    act(() => {
      stateCallback({
        isActive: true,
        isPaused: false,
        sessionOffsetAtCalibration: 10000,
        currentOffset: 12000,
        sourceEpoch: Date.now(),
        health: null,
      });
    });
    
    expect(screen.getByText('00:12')).toBeDefined();
  });
});
