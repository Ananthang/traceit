import { describe, expect, test, vi, beforeEach } from 'vitest';
import { ManageConfigurationUseCase } from '../../../../src/use-cases/configuration/manage_configuration';
import { DEFAULT_PREFERENCES } from '../../../../src/domain/configuration/model';

describe('ManageConfigurationUseCase', () => {
  let mockPort: any;
  let useCase: ManageConfigurationUseCase;

  beforeEach(() => {
    mockPort = {
      loadPreferences: vi.fn().mockResolvedValue({ ...DEFAULT_PREFERENCES }),
      savePreferences: vi.fn().mockResolvedValue(undefined),
      subscribeToChanges: vi.fn()
    };
    useCase = new ManageConfigurationUseCase(mockPort);
  });

  test('getPreferences calls loadPreferences', async () => {
    const prefs = await useCase.getPreferences();
    expect(prefs).toEqual(DEFAULT_PREFERENCES);
    expect(mockPort.loadPreferences).toHaveBeenCalled();
  });

  test('updatePreference saves and returns updated value', async () => {
    const updated = await useCase.updatePreference('video', false);
    expect(updated.video).toBe(false);
    expect(mockPort.savePreferences).toHaveBeenCalledWith(expect.objectContaining({ video: false }));
  });

  test('updatePreference disables network bodies and typed values when network metadata is disabled', async () => {
    mockPort.loadPreferences.mockResolvedValue({
      ...DEFAULT_PREFERENCES,
      networkMetadata: true,
      networkBodies: true,
      typedValues: true
    });
    
    const updated = await useCase.updatePreference('networkMetadata', false);
    expect(updated.networkMetadata).toBe(false);
    expect(updated.networkBodies).toBe(false);
    expect(updated.typedValues).toBe(false);
  });

  test('updatePreference disables typed values when network bodies is disabled', async () => {
    mockPort.loadPreferences.mockResolvedValue({
      ...DEFAULT_PREFERENCES,
      networkBodies: true,
      typedValues: true
    });
    
    const updated = await useCase.updatePreference('networkBodies', false);
    expect(updated.networkBodies).toBe(false);
    expect(updated.typedValues).toBe(false);
  });
});
