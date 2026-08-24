import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, test, vi} from 'vitest';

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

import {PopupRoot} from '../../../../src/app/popup/popup_root';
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
  afterEach(() => {
    cleanup();
    probeCurrentTab.mockReset();
    probePermissions.mockReset();
    requestPermissions.mockReset();
    subscribeToChanges.mockReset();
    probeStorage.mockReset();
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
    const firstStorage = deferredPromise<{state: 'safe'; usage: number; quota: number}>();

    probeCurrentTab
      .mockImplementationOnce(() => firstTab.promise) // PopupRoot's own direct probe
      .mockImplementationOnce(() => firstTab.promise) // CheckReadinessUseCase's internal probe
      .mockResolvedValue({title: '', host: 'second.com'});
    probeStorage
      .mockImplementationOnce(() => firstStorage.promise)
      .mockResolvedValue({state: 'safe', usage: 0, quota: 100 * 1024 * 1024});

    let capturedCallback: (() => void) | undefined;
    subscribeToChanges.mockImplementation((callback: () => void) => {
      capturedCallback = callback;
      return vi.fn();
    });

    render(<PopupRoot />);

    // Trigger a second, faster check before the first one's probes resolve.
    capturedCallback?.();
    expect(await screen.findByText('second.com')).toBeInTheDocument();

    // Now let the stale first check resolve — it must not override the
    // newer projection that already committed.
    firstTab.resolve({title: '', host: 'first.com'});
    firstStorage.resolve({state: 'safe', usage: 1, quota: 1});
    await flushMicrotasks();

    expect(screen.getByText('second.com')).toBeInTheDocument();
    expect(screen.queryByText('first.com')).not.toBeInTheDocument();
  });
});
