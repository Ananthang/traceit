import type {
  SourceSelectionPort,
  SourceSelectionRequest,
  SourceSelectionResult
} from '../../domain/ports/source_selection_port';

export class ChromeSourceSelectionAdapter implements SourceSelectionPort {
  async requestSourceSelection(request: SourceSelectionRequest): Promise<SourceSelectionResult> {
    try {
      if (request.sourceType === 'active_tab') {
        const streamId = await this.getTabStreamId(request.targetTabId);
        if (!streamId) {
          return { outcome: 'CANCELLED' };
        }
        await this.notifyCoordinator(request, streamId);
        return { outcome: 'SUCCESS' };
      } 
      
      if (request.sourceType === 'display_picker') {
        const streamId = await this.getDesktopStreamId(request.targetTabId);
        if (!streamId) {
          return { outcome: 'CANCELLED' };
        }
        await this.notifyCoordinator(request, streamId);
        return { outcome: 'SUCCESS' };
      }
      
      return { outcome: 'ERROR', errorMessage: 'Unknown source type' };
    } catch (e: any) {
      if (e.message && e.message.includes('denied')) {
        return { outcome: 'DENIED', errorMessage: e.message };
      }
      return { outcome: 'ERROR', errorMessage: e.message || 'Unknown error' };
    }
  }

  private async getTabStreamId(targetTabId?: number): Promise<string | null> {
    return new Promise((resolve, reject) => {
      const options = targetTabId ? { targetTabId } : {};
      chrome.tabCapture.getMediaStreamId(options, (streamId) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve(streamId || null);
        }
      });
    });
  }

  private async getDesktopStreamId(targetTabId?: number): Promise<string | null> {
    return new Promise(async (resolve, reject) => {
      let targetTab: chrome.tabs.Tab | undefined;
      
      if (targetTabId) {
         try {
           targetTab = await chrome.tabs.get(targetTabId);
         } catch(e) {}
      }
      
      if (!targetTab) {
         const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
         targetTab = tabs[0];
      }

      if (!targetTab) {
         reject(new Error('No target tab available for desktop capture'));
         return;
      }

      chrome.desktopCapture.chooseDesktopMedia(['screen', 'window', 'tab'], targetTab, (streamId) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve(streamId || null);
        }
      });
    });
  }

  private async notifyCoordinator(request: SourceSelectionRequest, streamId: string): Promise<void> {
    // Send the streamId and request details to the Service Worker coordinator
    await chrome.runtime.sendMessage({
      type: 'COORDINATE_START_CAPTURE',
      request,
      streamId,
    });
  }
}
