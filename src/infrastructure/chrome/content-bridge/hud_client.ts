// HUD client for communicating with the background Service Worker
export interface HudState {
  isPaused: boolean;
  sessionOffsetAtCalibration: number;
  sourceEpoch: number;
  isActive: boolean;
  health?: any;
  error?: string;
}

export type HudCommand = 'PAUSE' | 'RESUME' | 'STOP' | 'MARKER';

export class HudClient {
  private cachedState: HudState = {
    isActive: false,
    isPaused: false,
    sessionOffsetAtCalibration: 0,
    sourceEpoch: 0,
    health: null,
  };

  async getState(): Promise<HudState> {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) {
        const unreachableState: HudState = {
          isActive: false,
          isPaused: false,
          sessionOffsetAtCalibration: 0,
          sourceEpoch: 0,
          error: 'unreachable',
        };
        this.cachedState = unreachableState;
        resolve(unreachableState);
        return;
      }
      chrome.runtime.sendMessage({ type: 'TRACET_HUD_GET_STATE' }, (response) => {
        if (chrome.runtime.lastError || !response) {
          const unreachableState: HudState = {
            isActive: false,
            isPaused: false,
            sessionOffsetAtCalibration: 0,
            sourceEpoch: 0,
            error: chrome.runtime.lastError?.message || 'unreachable',
          };
          this.cachedState = unreachableState;
          resolve(unreachableState);
        } else {
          this.cachedState = { ...response };
          resolve(response);
        }
      });
    });
  }

  async sendCommand(command: HudCommand): Promise<boolean> {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) {
        resolve(false);
        return;
      }
      chrome.runtime.sendMessage({ type: 'TRACET_HUD_COMMAND', command }, (response) => {
        if (chrome.runtime.lastError) {
          resolve(false);
          return;
        }
        resolve(response?.success ?? false);
      });
    });
  }

  subscribe(callback: (state: HudState) => void): () => void {
    const listener = (message: any) => {
      if (!message || typeof message !== 'object') return;
      if (message.type === 'TRACET_HUD_STATE_UPDATE') {
        const updated = message.state || message.payload || {};
        this.cachedState = { ...this.cachedState, ...updated };
        callback(this.cachedState);
      } else if (message.type === 'TRACET_HUD_HEALTH_UPDATE') {
        const health = message.health || message.payload?.health;
        this.cachedState = { ...this.cachedState, health };
        callback(this.cachedState);
      }
    };
    if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
      chrome.runtime.onMessage.addListener(listener);
      return () => chrome.runtime.onMessage.removeListener(listener);
    }
    return () => {};
  }
}

