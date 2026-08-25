import type { RecorderPort, RecorderResult } from '../../../domain/ports/recorder_port';

const OFFSCREEN_DOCUMENT_PATH = 'src/infrastructure/chrome/offscreen-recorder/index.html';

let creatingOffscreenPromise: Promise<void> | null = null;

async function ensureOffscreenDocument(): Promise<void> {
  if (creatingOffscreenPromise) {
    return creatingOffscreenPromise;
  }

  creatingOffscreenPromise = (async () => {
    try {
      let hasDoc = false;
      if (typeof chrome !== 'undefined' && chrome.runtime && typeof (chrome.runtime as any).getContexts === 'function') {
        const contexts = await (chrome.runtime as any).getContexts({
          contextTypes: ['OFFSCREEN_DOCUMENT']
        });
        hasDoc = contexts.length > 0;
      } else if (typeof chrome !== 'undefined' && (chrome as any).offscreen && typeof (chrome as any).offscreen.hasDocument === 'function') {
        hasDoc = await (chrome as any).offscreen.hasDocument();
      }

      if (!hasDoc && typeof chrome !== 'undefined' && (chrome as any).offscreen && typeof (chrome as any).offscreen.createDocument === 'function') {
        await (chrome as any).offscreen.createDocument({
          url: OFFSCREEN_DOCUMENT_PATH,
          reasons: ['USER_MEDIA'],
          justification: 'Recording screen for evidence capture'
        });
      }
    } finally {
      creatingOffscreenPromise = null;
    }
  })();

  return creatingOffscreenPromise;
}

export class ChromeRecorderAdapter implements RecorderPort {
  async start(sessionId: string, producerId: string, streamId: string, chromeMediaSource: string): Promise<RecorderResult> {
    try {
      // 1. Ensure offscreen document exists (serialized, getContexts with fallback)
      await ensureOffscreenDocument();

      // 2. Send START to offscreen document
      const result = await chrome.runtime.sendMessage({
        type: 'START_OFFSCREEN_CAPTURE',
        sessionId,
        producerId,
        streamId,
        chromeMediaSource
      });

      if (result && result.success) {
        return { success: true };
      } else {
        return { success: false, error: result?.error || 'Unknown error' };
      }
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  async stop(): Promise<RecorderResult> {
    try {
      const result = await chrome.runtime.sendMessage({ type: 'STOP_OFFSCREEN_CAPTURE' });
      return { success: result?.success ?? false, error: result?.error };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }
}

