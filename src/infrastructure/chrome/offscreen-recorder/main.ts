import '../offscreen_host';

export const OFFSCREEN_RUNTIME_MARKER = 'tracet-offscreen';

export function registerOffscreen(target: HTMLElement): void {
  target.dataset.tracetRuntime = OFFSCREEN_RUNTIME_MARKER;
}

registerOffscreen(document.documentElement);
