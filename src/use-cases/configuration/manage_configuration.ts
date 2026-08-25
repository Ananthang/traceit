import type { ConfigurationPort } from '../../domain/ports/configuration_port';
import type { CapturePreferences } from '../../domain/configuration/model';

export class ManageConfigurationUseCase {
  constructor(private readonly configurationPort: ConfigurationPort) {}

  async getPreferences(): Promise<CapturePreferences> {
    return this.configurationPort.loadPreferences();
  }

  async updatePreference<K extends keyof CapturePreferences>(
    key: K, 
    value: CapturePreferences[K]
  ): Promise<CapturePreferences> {
    const current = await this.configurationPort.loadPreferences();
    const updated = { ...current, [key]: value };
    
    // Dependency rules enforcement:
    // If network metadata is disabled, network bodies cannot be enabled.
    // If network bodies are disabled, typed values cannot be enabled.
    if (key === 'networkMetadata' && !value) {
      updated.networkBodies = false;
      updated.typedValues = false;
    }
    
    if (key === 'networkBodies' && !value) {
      updated.typedValues = false;
    }

    await this.configurationPort.savePreferences(updated);
    return updated;
  }
}
