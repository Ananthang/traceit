import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { HudApp } from '../../../app/hud/App';
import styles from '../../../ui/tokens/generated/tokens.css?inline';

export const HUD_HOST_ID = 'tracet-hud-host';

let hudRoot: Root | null = null;
let hudHost: HTMLElement | null = null;

export function injectHud(): void {
  if (typeof document === 'undefined' || !document.getElementById) return;
  if (document.getElementById(HUD_HOST_ID)) {
    return;
  }

  hudHost = document.createElement('div');
  hudHost.id = HUD_HOST_ID;
  hudHost.style.position = 'fixed';
  hudHost.style.bottom = '16px';
  hudHost.style.left = '16px';
  hudHost.style.zIndex = '2147483647';
  hudHost.style.pointerEvents = 'none';

  const shadow = hudHost.attachShadow({ mode: 'closed' });
  
  const styleEl = document.createElement('style');
  styleEl.textContent = styles;
  shadow.appendChild(styleEl);
  
  const rootElement = document.createElement('div');
  rootElement.style.pointerEvents = 'auto';
  shadow.appendChild(rootElement);

  document.documentElement.appendChild(hudHost);

  hudRoot = createRoot(rootElement);
  hudRoot.render(createElement(HudApp));
}

export function removeHud(): void {
  if (hudRoot) {
    hudRoot.unmount();
    hudRoot = null;
  }
  if (hudHost) {
    hudHost.remove();
    hudHost = null;
  }
}
