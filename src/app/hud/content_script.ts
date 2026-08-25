import { injectHud } from '../../infrastructure/chrome/content-bridge/hud_injector';
import { initializeContentScriptBridge } from '../../infrastructure/chrome/adapters/content_script_bridge';

export const HUD_RUNTIME_MARKER = 'tracet-hud';

export function registerHud(target: HTMLElement): void {
  target.dataset.tracetRuntime = HUD_RUNTIME_MARKER;
  injectHud();
}

registerHud(document.documentElement);

// Bridge main-world evidence (console/network/action/navigation) into the
// service worker. The session id and nonce are supplied by the coordinator
// when a capture starts; until that handshake exists this call intentionally
// uses placeholder empty-string binding values so the listener installs but
// rejects all messages (fail-closed) until story 1.9's handshake message is
// implemented and threads real values through.
initializeContentScriptBridge('', '');
