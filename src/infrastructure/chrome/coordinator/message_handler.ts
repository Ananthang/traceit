import type { SessionClockUseCase } from '../../../use-cases/evidence/session_clock';
import type { PauseCaptureUseCase, ResumeCaptureUseCase, StopCaptureUseCase, AddMarkerUseCase } from '../../../use-cases/session/hud_commands';
import type { RecordConsoleEventUseCase } from '../../../use-cases/evidence/record_console_event';
import type { RecordNetworkEventUseCase } from '../../../use-cases/evidence/record_network_event';
import type { RecordInteractionEventsUseCase } from '../../../use-cases/evidence/record_interaction_events';
import type { RecordMediaChunkUseCase } from '../../../use-cases/evidence/record_media_chunk';
import type { HudState } from '../content-bridge/hud_client';

export class MessageHandler {
  constructor(
    private pauseUc: PauseCaptureUseCase,
    private resumeUc: ResumeCaptureUseCase,
    private stopUc: StopCaptureUseCase,
    private markerUc: AddMarkerUseCase,
    private clock: SessionClockUseCase,
    private getActiveSessionId: () => string | null,
    private recordConsoleUc?: RecordConsoleEventUseCase,
    private recordNetworkUc?: RecordNetworkEventUseCase,
    private recordInteractionUc?: RecordInteractionEventsUseCase,
    private recordMediaChunkUc?: RecordMediaChunkUseCase
  ) {}

  async handleMessage(message: any, _sender?: chrome.runtime.MessageSender): Promise<any> {
    if (!message || typeof message !== 'object') return { success: false };

    const sessionId = this.getActiveSessionId();

    if (message.type === 'TRACET_HUD_GET_STATE') {
      if (!sessionId) {
        return { isActive: false, isPaused: false, sessionOffsetAtCalibration: 0, sourceEpoch: Date.now() };
      }
      return this.buildHudState();
    }
    
    if (message.type === 'TRACET_HUD_COMMAND') {
      if (!sessionId) return { success: false };
      
      let success = false;
      switch (message.command) {
        case 'PAUSE':
          success = await this.pauseUc.execute();
          break;
        case 'RESUME':
          success = await this.resumeUc.execute();
          break;
        case 'STOP':
          success = await this.stopUc.execute(sessionId);
          break;
        case 'MARKER':
          success = await this.markerUc.execute(sessionId);
          break;
      }
      
      if (success) {
        this.broadcastState();
      }
      
      return { success };
    }

    if (message.type === 'RECORD_CONSOLE_EVENT') {
      if (this.recordConsoleUc) {
        const sid = message.sessionId || sessionId;
        const pid = message.producerId || 'console';
        await this.recordConsoleUc.execute(sid, pid, message.sequence, message.data || message.payload);
        return { success: true };
      }
      return { success: false, reason: 'unhandled_record_console' };
    }

    if (message.type === 'RECORD_NETWORK_EVENT') {
      if (this.recordNetworkUc) {
        const sid = message.sessionId || sessionId;
        const pid = message.producerId || 'network';
        await this.recordNetworkUc.execute(sid, pid, message.sequence, message.data || message.payload);
        return { success: true };
      }
      return { success: false, reason: 'unhandled_record_network' };
    }

    if (message.type === 'RECORD_ACTION_EVENT') {
      if (this.recordInteractionUc) {
        const sid = message.sessionId || sessionId;
        const pid = message.producerId || 'interaction-main-world';
        await this.recordInteractionUc.recordAction(sid, pid, message.sequence, message.data || message.payload);
        return { success: true };
      }
      return { success: false, reason: 'unhandled_record_action' };
    }

    if (message.type === 'RECORD_NAVIGATION_EVENT') {
      if (this.recordInteractionUc) {
        const sid = message.sessionId || sessionId;
        const pid = message.producerId || 'interaction-main-world';
        await this.recordInteractionUc.recordNavigation(sid, pid, message.sequence, message.data || message.payload);
        return { success: true };
      }
      return { success: false, reason: 'unhandled_record_navigation' };
    }

    if (message.type === 'RECORD_MEDIA_CHUNK_METADATA') {
      if (this.recordMediaChunkUc) {
        const sid = message.sessionId || sessionId;
        const pid = message.producerId || 'offscreen-media';
        await this.recordMediaChunkUc.execute(sid, pid, message.metadata || message.data || message.payload);
        return { success: true };
      }
      return { success: false, reason: 'unhandled_record_media_chunk' };
    }
  }

  private buildHudState(): HudState {
    const isPaused = this.clock ? this.clock.isPaused() : false;
    let sessionOffsetAtCalibration = 0;
    let sourceEpoch = Date.now();
    try {
      if (this.clock) {
        if (typeof this.clock.getCurrentOffset === 'function') {
          sessionOffsetAtCalibration = this.clock.getCurrentOffset();
        }
        if (typeof this.clock.getCurrentEpoch === 'function') {
          sourceEpoch = this.clock.getCurrentEpoch();
        }
      }
    } catch {
      // Not calibrated
    }

    return {
      isActive: true,
      isPaused,
      sessionOffsetAtCalibration,
      sourceEpoch
    };
  }

  public broadcastState(): void {
    const state = this.buildHudState();
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
      chrome.tabs.query({}, (tabs) => {
        for (const tab of tabs) {
          if (tab.id) {
            chrome.tabs.sendMessage(tab.id, { type: 'TRACET_HUD_STATE_UPDATE', state }).catch(() => {});
          }
        }
      });
    }
  }
}
