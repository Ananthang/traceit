export function initializeContentScriptBridge(
  expectedSessionId: string,
  expectedNonce: string,
  expectedVersion?: string | number
): () => void {
  const listener = (event: MessageEvent) => {
    // Validate source and origin (AC-1.9, AC-17.1, 3-21, 4-16)
    if (event.source !== undefined && event.source !== null && event.source !== window) return;
    if (event.origin !== window.origin) return;

    // Validate payload shape
    const payload = event.data;
    if (!payload || typeof payload !== 'object') return;
    const validTypes = [
      'TRACET_CONSOLE_EVENT',
      'TRACET_NETWORK_EVENT',
      'TRACET_ACTION_EVENT',
      'TRACET_NAVIGATION_EVENT',
    ];
    if (!validTypes.includes(payload.type)) return;

    // Validate envelope
    if (payload.nonce !== expectedNonce) return;
    if (payload.sessionId !== expectedSessionId) return;
    if (expectedVersion !== undefined && payload.version !== undefined && payload.version !== expectedVersion) return;
    if (payload.destination !== undefined && payload.destination !== 'tracet-content-bridge') return;

    // Validate sequence when defined (AC-1.7.1, 3-22, 4-16)
    if (payload.sequence !== undefined) {
      if (typeof payload.sequence !== 'number' || !Number.isFinite(payload.sequence) || payload.sequence < 0) {
        return;
      }
    }

    // Send to background service worker safely
    try {
      let msgType = '';
      let defaultProducerId = '';
      if (payload.type === 'TRACET_CONSOLE_EVENT') {
        msgType = 'RECORD_CONSOLE_EVENT';
        defaultProducerId = 'console-main-world';
      } else if (payload.type === 'TRACET_NETWORK_EVENT') {
        msgType = 'RECORD_NETWORK_EVENT';
        defaultProducerId = 'network-main-world';
      } else if (payload.type === 'TRACET_ACTION_EVENT') {
        msgType = 'RECORD_ACTION_EVENT';
        defaultProducerId = 'interaction-main-world';
      } else if (payload.type === 'TRACET_NAVIGATION_EVENT') {
        msgType = 'RECORD_NAVIGATION_EVENT';
        defaultProducerId = 'interaction-main-world';
      }

      const producerId = payload.producerId || defaultProducerId;

      const message: any = {
        type: msgType,
        sessionId: payload.sessionId,
        data: payload.data,
      };

      if (payload.sequence !== undefined) {
        message.sequence = payload.sequence;
      }
      if (producerId) {
        message.producerId = producerId;
      }

      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage(message);
      }
    } catch (_e) {
      // Extension context invalidated or other error
    }
  };

  window.addEventListener('message', listener);
  return () => {
    window.removeEventListener('message', listener);
  };
}

