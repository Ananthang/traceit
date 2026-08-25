/**
 * @vitest-environment jsdom
 */
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { injectMainWorldInteraction, detachMainWorldInteraction } from '../../../../../src/infrastructure/chrome/adapters/interaction_main_world';

describe('interaction_main_world', () => {
  let postMessageSpy: any;

  beforeEach(() => {
    (window as any)['__TRACET_INTERACTION_INJECTED__'] = false;
    postMessageSpy = vi.spyOn(window, 'postMessage');
    vi.useFakeTimers();
  });

  afterEach(() => {
    detachMainWorldInteraction();
    vi.restoreAllMocks();
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  test('[AC-14.1] captures click events on interactive elements', () => {
    injectMainWorldInteraction('sess-1', 'nonce-1');
    
    const btn = document.createElement('button');
    btn.setAttribute('aria-label', 'Click Me');
    document.body.appendChild(btn);
    
    btn.click();
    
    expect(postMessageSpy).toHaveBeenCalled();
    const payload = postMessageSpy.mock.calls[0][0];
    
    expect(payload.type).toBe('TRACET_ACTION_EVENT');
    expect(payload.sessionId).toBe('sess-1');
    expect(payload.nonce).toBe('nonce-1');
    expect(payload.data.action).toBe('click');
    expect(payload.data.target.nodeName).toBe('BUTTON');
    expect(payload.data.target.accessibleName).toBe('Click Me');
  });

  test('[AC-14.2] captures submit events on forms', () => {
    injectMainWorldInteraction('sess-1', 'nonce-1');

    const form = document.createElement('form');
    form.setAttribute('aria-label', 'Login Form');
    document.body.appendChild(form);

    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
    form.dispatchEvent(submitEvent);

    expect(postMessageSpy).toHaveBeenCalled();
    const payload = postMessageSpy.mock.calls[0][0];

    expect(payload.type).toBe('TRACET_ACTION_EVENT');
    expect(payload.data.action).toBe('submit');
    expect(payload.data.target.nodeName).toBe('FORM');
  });

  test('[AC-14.4] scroll throttle and 10% movement threshold', () => {
    injectMainWorldInteraction('sess-1', 'nonce-1');

    Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });
    Object.defineProperty(window, 'innerWidth', { value: 1000, writable: true });
    Object.defineProperty(window, 'scrollY', { value: 200, writable: true });

    // A movement exceeding the 10% viewport threshold emits immediately: the
    // throttle window has fully elapsed since lastScrollTime=0, so the first
    // eligible scroll is not deferred.
    window.dispatchEvent(new Event('scroll'));
    expect(postMessageSpy).toHaveBeenCalledTimes(1);
    expect(postMessageSpy.mock.calls[0][0].data.action).toBe('scroll');
    expect(postMessageSpy.mock.calls[0][0].data.scrollDetails.top).toBe(200);

    // A second large scroll within the throttle window is deferred.
    Object.defineProperty(window, 'scrollY', { value: 400, writable: true });
    window.dispatchEvent(new Event('scroll'));
    expect(postMessageSpy).toHaveBeenCalledTimes(1);

    // After the throttle window elapses, the deferred scroll fires.
    vi.advanceTimersByTime(300);
    expect(postMessageSpy).toHaveBeenCalledTimes(2);
    const payload = postMessageSpy.mock.calls[1][0];
    expect(payload.type).toBe('TRACET_ACTION_EVENT');
    expect(payload.data.action).toBe('scroll');
    expect(payload.data.scrollDetails.top).toBe(400);
  });

  test('[AC-14.5] history navigation: captures pushState, replaceState, popstate, hashchange', () => {
    injectMainWorldInteraction('sess-1', 'nonce-1');
    
    history.pushState({}, '', '/new-url');
    expect(postMessageSpy).toHaveBeenCalled();
    let payload = postMessageSpy.mock.calls[postMessageSpy.mock.calls.length - 1][0];
    expect(payload.type).toBe('TRACET_NAVIGATION_EVENT');
    expect(payload.data.navigationType).toBe('pushState');

    history.replaceState({}, '', '/replaced-url');
    payload = postMessageSpy.mock.calls[postMessageSpy.mock.calls.length - 1][0];
    expect(payload.type).toBe('TRACET_NAVIGATION_EVENT');
    expect(payload.data.navigationType).toBe('replaceState');

    window.dispatchEvent(new PopStateEvent('popstate'));
    payload = postMessageSpy.mock.calls[postMessageSpy.mock.calls.length - 1][0];
    expect(payload.type).toBe('TRACET_NAVIGATION_EVENT');
    expect(payload.data.navigationType).toBe('popstate');

    window.dispatchEvent(new HashChangeEvent('hashchange'));
    payload = postMessageSpy.mock.calls[postMessageSpy.mock.calls.length - 1][0];
    expect(payload.type).toBe('TRACET_NAVIGATION_EVENT');
    expect(payload.data.navigationType).toBe('hashchange');
  });

  test('[AC-14.7] HUD element self-exclusion', () => {
    injectMainWorldInteraction('sess-1', 'nonce-1');

    const hudContainer = document.createElement('div');
    hudContainer.setAttribute('data-tracet-hud', 'true');
    const hudBtn = document.createElement('button');
    hudBtn.textContent = 'Pause';
    hudContainer.appendChild(hudBtn);
    document.body.appendChild(hudContainer);

    hudBtn.click();
    expect(postMessageSpy).not.toHaveBeenCalled();
  });

  test('[AC-14.8] duplicate injection idempotency', () => {
    injectMainWorldInteraction('sess-1', 'nonce-1');
    injectMainWorldInteraction('sess-1', 'nonce-1'); // Second injection call

    const btn = document.createElement('button');
    btn.textContent = 'Test Idempotency';
    document.body.appendChild(btn);

    btn.click();
    expect(postMessageSpy).toHaveBeenCalledTimes(1);
  });

  test('[AC-14.9] history descriptor restoration and cleanup on detach', () => {
    const originalPushState = history.pushState;
    injectMainWorldInteraction('sess-1', 'nonce-1');
    expect(history.pushState).not.toBe(originalPushState);

    detachMainWorldInteraction();
    expect(history.pushState).toBe(originalPushState);

    const btn = document.createElement('button');
    btn.textContent = 'After Detach';
    document.body.appendChild(btn);
    btn.click();
    expect(postMessageSpy).not.toHaveBeenCalled();
  });

  test('[AC-17.1] monotonic sequence numbers emitted on each action', () => {
    injectMainWorldInteraction('sess-1', 'nonce-1');

    const btn1 = document.createElement('button');
    btn1.textContent = 'First';
    const btn2 = document.createElement('button');
    btn2.textContent = 'Second';
    document.body.appendChild(btn1);
    document.body.appendChild(btn2);

    btn1.click();
    btn2.click();

    expect(postMessageSpy).toHaveBeenCalledTimes(2);
    const seq1 = postMessageSpy.mock.calls[0][0].sequence;
    const seq2 = postMessageSpy.mock.calls[1][0].sequence;

    expect(typeof seq1).toBe('number');
    expect(typeof seq2).toBe('number');
    expect(seq2).toBeGreaterThan(seq1);
  });
});

