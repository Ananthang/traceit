import { describe, test, expect, vi, beforeEach } from 'vitest';
import { StartCaptureUseCase } from '../../../../src/use-cases/session/start_capture';
import type { SessionRepository, CaptureSession } from '../../../../src/use-cases/session/start_capture';
import type { RecorderPort } from '../../../../src/domain/ports/recorder_port';
import type { ManageConsentUseCase } from '../../../../src/use-cases/consent/manage_consent';
import type { SourceSelectionRequest } from '../../../../src/domain/ports/source_selection_port';

describe('StartCaptureUseCase', () => {
  let consentUseCase: ManageConsentUseCase;
  let sessionRepository: SessionRepository;
  let recorderPort: RecorderPort;
  let useCase: StartCaptureUseCase;
  let activeSession: CaptureSession | null = null;
  let consentResult = { isCurrent: true, revision: 1 };

  beforeEach(() => {
    activeSession = null;
    consentResult = { isCurrent: true, revision: 1 };

    consentUseCase = {
      checkConsent: vi.fn(async () => consentResult)
    } as unknown as ManageConsentUseCase;
    sessionRepository = {
      getActiveSession: vi.fn(async () => activeSession),
      createSession: vi.fn(async (s) => { activeSession = s; })
    };
    recorderPort = {
      attachSource: vi.fn(async () => {})
    } as unknown as RecorderPort;

    useCase = new StartCaptureUseCase(consentUseCase, sessionRepository, recorderPort);
  });

  const validRequest: SourceSelectionRequest = {
    attemptId: 'att-1',
    sourceType: 'active_tab',
    consentRevision: 1,
    coordinatorRevision: 1
  };

  test('throws if capture already active', async () => {
    activeSession = { id: 's1', sourceType: 'active_tab', consentRevision: 1, coordinatorRevision: 1, startedAt: 1000, limits: { maxDurationMs: 3600000, maxStorageBytes: 2147483648 } };
    await expect(useCase.coordinateStart(validRequest, 'stream-1')).rejects.toThrow('Capture already active');
  });

  test('throws if consent is not current or mismatched', async () => {
    consentResult = { isCurrent: false, revision: 1 };
    await expect(useCase.coordinateStart(validRequest, 'stream-1')).rejects.toThrow('Revision mismatch after selection');
    
    consentResult = { isCurrent: true, revision: 2 };
    await expect(useCase.coordinateStart(validRequest, 'stream-1')).rejects.toThrow('Revision mismatch after selection');
  });

  test('successfully starts capture and transfers to recorder', async () => {
    await useCase.coordinateStart(validRequest, 'stream-1');
    expect(sessionRepository.createSession).toHaveBeenCalled();
    expect(recorderPort.attachSource).toHaveBeenCalledWith('att-1', { streamId: 'stream-1', sourceType: 'active_tab' });
    expect(activeSession?.sourceType).toBe('active_tab');
  });
});
