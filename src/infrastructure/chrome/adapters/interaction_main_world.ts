import { deriveTargetDescriptor, sanitizeNavigationUrl } from '../../../policy/interaction';
import type { NavigationType } from '../../../domain/evidence/events/user_interaction';

const INJECTED_FLAG = '__TRACET_INTERACTION_INJECTED__';
const INJECTED_SYMBOL = Symbol.for('__TRACET_INTERACTION_INJECTED__');

let scrollTimer: any = null;
let lastScrollTime = 0;
let lastScrollTop = 0;
let lastScrollLeft = 0;
let sequence = 0;

let activeCleanup: (() => void) | null = null;
let originalHistoryMethods: {
  pushState: typeof history.pushState;
  replaceState: typeof history.replaceState;
} | null = null;

export function injectMainWorldInteraction(sessionId: string, nonce: string, producerId: string = 'interaction-main-world') {
  if ((window as any)[INJECTED_SYMBOL] || (window as any)[INJECTED_FLAG]) return;
  (window as any)[INJECTED_FLAG] = true;
  try {
    Object.defineProperty(window, INJECTED_SYMBOL, {
      value: true,
      writable: true,
      configurable: true,
      enumerable: false,
    });
  } catch {
    (window as any)[INJECTED_SYMBOL] = true;
  }

  // Reset sequence counter for new injection session
  sequence = 0;
  lastScrollTop = 0;
  lastScrollLeft = 0;
  lastScrollTime = 0;

  const emitEvent = (type: string, payload: any) => {
    try {
      window.postMessage({
        type,
        nonce,
        sessionId,
        producerId,
        sequence: sequence++,
        data: payload
      }, '*');
    } catch (e) {
      // ignore
    }
  };

  const clickHandler = (e: MouseEvent) => {
    const el = e.target as Element;
    if (!el) return;
    
    // Ignore internal tracet HUD elements
    if (el.closest && el.closest('[data-tracet-hud]')) return;

    emitEvent('TRACET_ACTION_EVENT', {
      action: 'click',
      target: deriveTargetDescriptor(el)
    });
  };

  const submitHandler = (e: SubmitEvent) => {
    const el = e.target as Element;
    if (!el) return;

    emitEvent('TRACET_ACTION_EVENT', {
      action: 'submit',
      target: deriveTargetDescriptor(el)
    });
  };

  const checkAndEmitScroll = () => {
    const st = window.scrollY || document.documentElement.scrollTop;
    const sl = window.scrollX || document.documentElement.scrollLeft;
    
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    
    // Calculate at least 10% movement (>=)
    const movedY = Math.abs(st - lastScrollTop) >= (vh * 0.1);
    const movedX = Math.abs(sl - lastScrollLeft) >= (vw * 0.1);
    
    if (movedY || movedX) {
      lastScrollTop = st;
      lastScrollLeft = sl;
      
      emitEvent('TRACET_ACTION_EVENT', {
        action: 'scroll',
        scrollDetails: { top: st, left: sl }
      });
    }
  };

  const scrollHandler = () => {
    const now = Date.now();
    const throttleInterval = 250; // max 4 per second
    const remaining = throttleInterval - (now - lastScrollTime);

    if (remaining <= 0) {
      if (scrollTimer) {
        clearTimeout(scrollTimer);
        scrollTimer = null;
      }
      lastScrollTime = now;
      checkAndEmitScroll();
    } else if (!scrollTimer) {
      scrollTimer = setTimeout(() => {
        lastScrollTime = Date.now();
        scrollTimer = null;
        checkAndEmitScroll();
      }, remaining);
    }
  };

  const notifyNav = (type: NavigationType, rawUrl: string) => {
    emitEvent('TRACET_NAVIGATION_EVENT', {
      navigationType: type,
      url: sanitizeNavigationUrl(rawUrl),
      title: typeof document !== 'undefined' ? document.title : undefined
    });
  };

  const popstateHandler = () => notifyNav('popstate', window.location.href);
  const hashchangeHandler = () => notifyNav('hashchange', window.location.href);
  const loadHandler = () => notifyNav('load', window.location.href);
  const pageshowHandler = (e: PageTransitionEvent) => {
    if (e.persisted) {
      notifyNav('load', window.location.href);
    }
  };

  // Monkey-patch history safely
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;
  originalHistoryMethods = {
    pushState: originalPushState,
    replaceState: originalReplaceState
  };

  history.pushState = function(...args: any[]) {
    const res = originalPushState.apply(this, args as any);
    notifyNav('pushState', window.location.href);
    return res;
  };
  
  history.replaceState = function(...args: any[]) {
    const res = originalReplaceState.apply(this, args as any);
    notifyNav('replaceState', window.location.href);
    return res;
  };

  // Attach listeners using capture to ensure we see them before stopPropagation
  window.addEventListener('click', clickHandler, true);
  window.addEventListener('submit', submitHandler, true);
  window.addEventListener('scroll', scrollHandler, { capture: true, passive: true });
  window.addEventListener('popstate', popstateHandler);
  window.addEventListener('hashchange', hashchangeHandler);
  window.addEventListener('load', loadHandler);
  window.addEventListener('pageshow', pageshowHandler as EventListener);

  activeCleanup = () => {
    window.removeEventListener('click', clickHandler, true);
    window.removeEventListener('submit', submitHandler, true);
    window.removeEventListener('scroll', scrollHandler, true);
    window.removeEventListener('popstate', popstateHandler);
    window.removeEventListener('hashchange', hashchangeHandler);
    window.removeEventListener('load', loadHandler);
    window.removeEventListener('pageshow', pageshowHandler as EventListener);
    
    if (scrollTimer) {
      clearTimeout(scrollTimer);
      scrollTimer = null;
    }
  };
}

export function detachMainWorldInteraction() {
  if (!(window as any)[INJECTED_SYMBOL] && !(window as any)[INJECTED_FLAG]) return;
  
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
  
  if (originalHistoryMethods) {
    history.pushState = originalHistoryMethods.pushState;
    history.replaceState = originalHistoryMethods.replaceState;
    originalHistoryMethods = null;
  }
  
  try {
    delete (window as any)[INJECTED_SYMBOL];
  } catch {
    (window as any)[INJECTED_SYMBOL] = false;
  }
  (window as any)[INJECTED_FLAG] = false;
  sequence = 0;
  lastScrollTop = 0;
  lastScrollLeft = 0;
  lastScrollTime = 0;
}
