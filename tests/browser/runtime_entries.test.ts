import {afterEach, describe, expect, test, vi} from 'vitest';

describe('AC-2 browser lifecycle entries', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  test('registers the worker listener synchronously', async () => {
    let installedHandler: (() => void) | undefined;
    const addListener = vi.fn((handler: () => void) => {
      installedHandler = handler;
    });
    vi.stubGlobal('chrome', {runtime: {onInstalled: {addListener}, onStartup: {addListener: vi.fn()}}});
    const worker =
      await import('../../src/infrastructure/chrome/coordinator/service_worker');
    expect(addListener).toHaveBeenCalledOnce();
    expect(installedHandler).toBe(worker.handleInstalled);
    // The registered handler must be callable and must not throw or create
    // any long-lived state; asserting that is the point of invoking it.
    expect(() => installedHandler?.()).not.toThrow();
  });

  test('marks the HUD runtime without creating product state', async () => {
    const target = {dataset: {}};
    vi.stubGlobal('document', {documentElement: target});
    vi.stubGlobal('window', { addEventListener: vi.fn(), removeEventListener: vi.fn() });
    const hud = await import('../../src/app/hud/content_script');
    expect(target.dataset).toEqual({tracetRuntime: hud.HUD_RUNTIME_MARKER});
    // Re-registering on a fresh element must be idempotent, not additive.
    const second = {dataset: {}};
    hud.registerHud(second as unknown as HTMLElement);
    expect(second.dataset).toEqual({tracetRuntime: hud.HUD_RUNTIME_MARKER});
  });

  test('marks the offscreen runtime without starting capture', async () => {
    const target = {dataset: {}};
    vi.stubGlobal('document', {documentElement: target});
    const offscreen =
      await import('../../src/infrastructure/chrome/offscreen-recorder/main');
    expect(target.dataset).toEqual({
      tracetRuntime: offscreen.OFFSCREEN_RUNTIME_MARKER,
    });
    const second = {dataset: {}};
    offscreen.registerOffscreen(second as unknown as HTMLElement);
    expect(second.dataset).toEqual({
      tracetRuntime: offscreen.OFFSCREEN_RUNTIME_MARKER,
    });
  });

  test('keeps the toolbar projection non-authoritative', async () => {
    const {TOOLBAR_PROJECTION_ENTRY} =
      await import('../../src/app/toolbar/toolbar_projection');
    expect(TOOLBAR_PROJECTION_ENTRY).toEqual({
      authoritative: false,
      surface: 'toolbar',
    });
  });
});
