export const HUD_RUNTIME_MARKER = 'tracet-hud';

export function registerHud(target: HTMLElement): void {
  target.dataset.tracetRuntime = HUD_RUNTIME_MARKER;
}

registerHud(document.documentElement);
