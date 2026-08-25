import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';

const probeCurrentTab = vi.hoisted(() => vi.fn());
const probePermissions = vi.hoisted(() => vi.fn());
const requestPermissions = vi.hoisted(() => vi.fn());
const subscribeToChanges = vi.hoisted(() => vi.fn());
const probeStorage = vi.hoisted(() => vi.fn());

vi.mock('../../../../src/infrastructure/chrome/probes/readiness_adapter', () => ({
  ChromeReadinessAdapter: vi.fn().mockImplementation(function ChromeReadinessAdapter() {
    return {probeCurrentTab, probePermissions, requestPermissions, subscribeToChanges};
  }),
}));

vi.mock('../../../../src/infrastructure/chrome/probes/storage_adapter', () => ({
  ChromeStorageAdapter: vi.fn().mockImplementation(function ChromeStorageAdapter() {
    return {probeStorage};
  }),
}));

const requestSourceSelection = vi.hoisted(() => vi.fn());
vi.mock('../../../../src/infrastructure/chrome/chrome_source_selection', () => ({
  ChromeSourceSelectionAdapter: vi.fn().mockImplementation(function ChromeSourceSelectionAdapter() {
    return {requestSourceSelection};
  }),
}));


const checkConsent = vi.hoisted(() => vi.fn());
const saveConsent = vi.hoisted(() => vi.fn());


const getCaptureState = vi.hoisted(() => vi.fn().mockResolvedValue(null));
vi.mock('../../../../src/use-cases/session/get_capture_state', () => ({
  GetCaptureStateUseCase: vi.fn().mockImplementation(function() {
    return { execute: getCaptureState };
  })
}));
vi.mock('../../../../src/use-cases/consent/manage_consent', () => ({
  ManageConsentUseCase: vi.fn().mockImplementation(function() {
    return { checkConsent, saveConsent };
  })
}));

import {PopupRoot} from '../../../../src/app/popup/popup_root';
import userEvent from '@testing-library/user-event';

import type {TabTarget} from '../../../../src/domain/readiness/model';

function deferredPromise<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return {promise, resolve};
}

function flushMicrotasks() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('PopupRoot', () => {
  beforeEach(() => {
    global.chrome = {
      storage: {
        local: { get: vi.fn(), set: vi.fn() },
        onChanged: { addListener: vi.fn(), removeListener: vi.fn() }
      },
      runtime: { lastError: undefined }
    } as any;
  });


beforeEach(() => {
  global.chrome = {
    storage: {
      local: { get: vi.fn(), set: vi.fn() },
      onChanged: { addListener: vi.fn(), removeListener: vi.fn() }
    },
    runtime: { lastError: undefined }
  } as any;
});

  afterEach(() => {
    cleanup();
    probeCurrentTab.mockReset();
    probePermissions.mockReset();
    requestPermissions.mockReset();
    subscribeToChanges.mockReset();
    probeStorage.mockReset();
    checkConsent.mockReset();
    saveConsent.mockReset();
  });
  beforeEach(() => {
    checkConsent.mockResolvedValue({ isCurrent: false, missingClasses: [], requiresReconsent: false });
    // Permissions must pass by default so readiness reaches the ready state
    // and the Start control is enabled (AC-1.5).
    probePermissions.mockResolvedValue(true);
  });

  test('checks readiness on mount and renders the target/storage projection', async () => {
    probeCurrentTab.mockResolvedValue({title: 'Example Page', host: 'example.com'});
    probeStorage.mockResolvedValue({state: 'safe', usage: 10 * 1024 * 1024, quota: 110 * 1024 * 1024});
    subscribeToChanges.mockReturnValue(vi.fn());

    render(<PopupRoot />);

    expect(await screen.findByText('Example Page — example.com')).toBeInTheDocument();
    expect(await screen.findByText('100MB free of 110MB')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Start recording'})).toBeEnabled();
  });

  test('shows no target when the tab probe reports an error', async () => {
    probeCurrentTab.mockResolvedValue({error: 'restricted'});
    probeStorage.mockResolvedValue({state: 'safe', usage: 0, quota: 100 * 1024 * 1024});
    subscribeToChanges.mockReturnValue(vi.fn());

    render(<PopupRoot />);

    expect(await screen.findByText('restricted')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Start recording'})).toBeDisabled();
  });

  test('re-checks when the subscribed callback fires, and unsubscribes on unmount', async () => {
    probeCurrentTab.mockResolvedValue({title: '', host: 'example.com'});
    probeStorage.mockResolvedValue({state: 'safe', usage: 0, quota: 100 * 1024 * 1024});
    const unsubscribe = vi.fn();
    let capturedCallback: (() => void) | undefined;
    subscribeToChanges.mockImplementation((callback: () => void) => {
      capturedCallback = callback;
      return unsubscribe;
    });

    const {unmount} = render(<PopupRoot />);
    await screen.findByText('example.com');

    probeCurrentTab.mockResolvedValue({title: '', host: 'second.com'});
    capturedCallback?.();
    expect(await screen.findByText('second.com')).toBeInTheDocument();

    unmount();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });

  test('discards a stale check that resolves after a newer one has already committed', async () => {
    const firstTab = deferredPromise<TabTarget>();

    // The first check's tab probe stays pending; since the tab probe gates the
    // storage probe, every storage call belongs to the second check.
    probeCurrentTab
      .mockImplementationOnce(() => firstTab.promise)
      .mockResolvedValue({title: '', host: 'second.com'});
    probeStorage.mockResolvedValue({state: 'safe', usage: 0, quota: 100 * 1024 * 1024});

    let capturedCallback: (() => void) | undefined;
    subscribeToChanges.mockImplementation((callback: () => void) => {
      capturedCallback = callback;
      return vi.fn();
    });

    render(<PopupRoot />);

    // Trigger a second, faster check before the first one's probe resolves.
    capturedCallback?.();
    expect(await screen.findByText('second.com')).toBeInTheDocument();

    // Now let the stale first check resolve — it must not override the
    // newer projection that already committed.
    firstTab.resolve({title: '', host: 'first.com'});
    await flushMicrotasks();

    expect(screen.getByText('second.com')).toBeInTheDocument();
    expect(screen.queryByText('first.com')).not.toBeInTheDocument();
  });

  test('transitions to ConsentView if consent is missing on start recording', async () => {
    probeCurrentTab.mockResolvedValue({title: 'Example Page', host: 'example.com'});
    probeStorage.mockResolvedValue({state: 'safe', usage: 10 * 1024 * 1024, quota: 110 * 1024 * 1024});
    subscribeToChanges.mockReturnValue(vi.fn());
    
    checkConsent.mockResolvedValue({ isCurrent: false, missingClasses: ['video'], requiresReconsent: true });
    
    const user = userEvent.setup();
    render(<PopupRoot />);

    expect(await screen.findByText('Example Page — example.com')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Start recording'})).toBeEnabled();
    
    await user.click(screen.getByRole('button', {name: 'Start recording'}));
    
    expect(await screen.findByRole('heading', { name: 'Review data collection', level: 1 })).toBeInTheDocument();
  });

  test('calls source selection immediately if consent is current', async () => {
    probeCurrentTab.mockResolvedValue({title: 'Example Page', host: 'example.com'});
    probeStorage.mockResolvedValue({state: 'safe', usage: 10 * 1024 * 1024, quota: 110 * 1024 * 1024});
    subscribeToChanges.mockReturnValue(vi.fn());
    
    checkConsent.mockResolvedValue({ isCurrent: true, missingClasses: [], requiresReconsent: false });
    const closeSpy = vi.spyOn(window, 'close').mockImplementation(() => {});
    
    const user = userEvent.setup();
    render(<PopupRoot />);

    expect(await screen.findByText('Example Page — example.com')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Start recording'})).toBeEnabled();
    
    await user.click(screen.getByRole('button', {name: 'Start recording'}));
    
    // We should not see consent view
    expect(screen.queryByRole('heading', { name: 'Review data collection', level: 1 })).not.toBeInTheDocument();
    expect(closeSpy).toHaveBeenCalled();
  });

  test('agreeing in ConsentView saves consent and closes popup', async () => {
    probeCurrentTab.mockResolvedValue({title: 'Example Page', host: 'example.com'});
    probeStorage.mockResolvedValue({state: 'safe', usage: 10 * 1024 * 1024, quota: 110 * 1024 * 1024});
    subscribeToChanges.mockReturnValue(vi.fn());
    
    checkConsent.mockResolvedValue({ isCurrent: false, missingClasses: ['video'], requiresReconsent: true });
    saveConsent.mockReturnValue({ revision: 1, persist: Promise.resolve() });
    const closeSpy = vi.spyOn(window, 'close').mockImplementation(() => {});
    
    const user = userEvent.setup();
    render(<PopupRoot />);

    expect(await screen.findByText('Example Page — example.com')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Start recording'})).toBeEnabled();
    await user.click(screen.getByRole('button', {name: 'Start recording'}));
    
    expect(await screen.findByRole('heading', { name: 'Review data collection', level: 1 })).toBeInTheDocument();

    // High-risk classes (video, userActions with default preferences) require
    // explicit per-class affirmation before Agree is enabled (AC-31.2).
    for (const toggle of screen.getAllByRole('switch')) {
      await user.click(toggle);
    }
    await user.click(screen.getByRole('button', { name: 'Agree and choose source' }));
    
    expect(saveConsent).toHaveBeenCalled();
    // Flush promises
    await flushMicrotasks();
    
    expect(closeSpy).toHaveBeenCalled();
  });
});
