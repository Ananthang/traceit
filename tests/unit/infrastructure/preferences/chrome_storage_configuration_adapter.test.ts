import { describe, expect, test, vi, beforeEach, afterEach } from 'vitest';
import { ChromeStorageConfigurationAdapter } from '../../../../src/infrastructure/preferences/chrome_storage_configuration_adapter';
import { DEFAULT_PREFERENCES } from '../../../../src/domain/configuration/model';

describe('ChromeStorageConfigurationAdapter', () => {
  let adapter: ChromeStorageConfigurationAdapter;
  let mockGet: any;
  let mockSet: any;
  let mockAddListener: any;
  let mockRemoveListener: any;

  beforeEach(() => {
    mockGet = vi.fn();
    mockSet = vi.fn();
    mockAddListener = vi.fn();
    mockRemoveListener = vi.fn();

    global.chrome = {
      runtime: { lastError: undefined },
      storage: {
        local: {
          get: mockGet,
          set: mockSet
        },
        onChanged: {
          addListener: mockAddListener,
          removeListener: mockRemoveListener
        }
      }
    } as any;

    adapter = new ChromeStorageConfigurationAdapter();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('loadPreferences', () => {
    test('returns defaults when no storage entry exists', async () => {
      mockGet.mockImplementation((_key: string, cb: any) => cb({}));
      const prefs = await adapter.loadPreferences();
      expect(prefs).toEqual(DEFAULT_PREFERENCES);
    });

    test('merges stored values with defaults, enforcing missing high-risk to false', async () => {
      mockGet.mockImplementation((_key: string, cb: any) => cb({
        traceit_capture_preferences: {
          sessionTitleDraft: 'Stored Title',
          video: false
          // audio, networkBodies missing
        }
      }));
      const prefs = await adapter.loadPreferences();
      expect(prefs.sessionTitleDraft).toBe('Stored Title');
      expect(prefs.video).toBe(false);
      expect(prefs.audio).toBe(false); // enforced false
      expect(prefs.networkBodies).toBe(false); // enforced false
    });

    test('returns defaults when runtime error occurs', async () => {
      mockGet.mockImplementation((_key: string, cb: any) => {
        (global.chrome.runtime as any).lastError = { message: 'Storage read failed' };
        cb({});
      });
      const prefs = await adapter.loadPreferences();
      expect(prefs).toEqual(DEFAULT_PREFERENCES);
    });
  });

  describe('savePreferences', () => {
    test('calls storage set', async () => {
      mockSet.mockImplementation((_obj: any, cb: any) => cb());
      await adapter.savePreferences(DEFAULT_PREFERENCES);
      expect(mockSet).toHaveBeenCalledWith(
        { traceit_capture_preferences: DEFAULT_PREFERENCES },
        expect.any(Function)
      );
    });

    test('rejects on runtime error', async () => {
      mockSet.mockImplementation((_obj: any, cb: any) => {
        (global.chrome.runtime as any).lastError = { message: 'Storage full' };
        cb();
      });
      await expect(adapter.savePreferences(DEFAULT_PREFERENCES)).rejects.toThrow('Storage full');
    });
  });

  describe('subscribeToChanges', () => {
    test('registers and unregisters listener', () => {
      const cb = vi.fn();
      const unsubscribe = adapter.subscribeToChanges(cb);

      expect(mockAddListener).toHaveBeenCalled();

      unsubscribe();
      expect(mockRemoveListener).toHaveBeenCalled();
    });

    test('calls callback when changed', () => {
      const cb = vi.fn();
      adapter.subscribeToChanges(cb);

      const listener = mockAddListener.mock.calls[0][0];

      // Simulate change
      listener({ traceit_capture_preferences: { newValue: { ...DEFAULT_PREFERENCES, video: false } } }, 'local');
      expect(cb).toHaveBeenCalledWith(expect.objectContaining({ video: false }));

      // Simulate removal
      listener({ traceit_capture_preferences: { newValue: undefined } }, 'local');
      expect(cb).toHaveBeenCalledWith(DEFAULT_PREFERENCES);
    });
  });
});
