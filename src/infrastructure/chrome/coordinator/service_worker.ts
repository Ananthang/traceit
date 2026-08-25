import { MessageHandler } from './message_handler';
import { PauseCaptureUseCase, ResumeCaptureUseCase, StopCaptureUseCase, AddMarkerUseCase } from '../../../use-cases/session/hud_commands';
import { SessionClockUseCase } from '../../../use-cases/evidence/session_clock';
import { RecordConsoleEventUseCase } from '../../../use-cases/evidence/record_console_event';
import { RecordNetworkEventUseCase } from '../../../use-cases/evidence/record_network_event';
import { RecordInteractionEventsUseCase } from '../../../use-cases/evidence/record_interaction_events';
import { RecordMediaChunkUseCase } from '../../../use-cases/evidence/record_media_chunk';
import { IndexedDBEventRepository } from '../../persistence/indexeddb/event_repository';
import { IndexedDBSessionRepository } from '../../persistence/indexeddb/session_repository';
import { IndexedDBCalibrationRepository } from '../../persistence/indexeddb/calibration_repository';
import { ChromeClockPort } from '../adapters/chrome_clock_port';

import { ManageConsentUseCase } from '../../../use-cases/consent/manage_consent';
import { IndexedDBConsentRepository } from '../../persistence/indexeddb/consent_repository';
import { StartCaptureUseCase } from '../../../use-cases/session/start_capture';
import { ChromeRecorderAdapter } from '../adapters/chrome_recorder_adapter';
import { CheckReadinessUseCase } from '../../../use-cases/readiness/check_readiness';
import { ChromeReadinessAdapter } from '../probes/readiness_adapter';
import { ChromeStorageAdapter } from '../probes/storage_adapter';
import { CheckLimitsUseCase } from '../../../use-cases/session/check_limits';
import { HealthTracker } from '../../../use-cases/session/health_tracker';
import { StartupReconciliationUseCase } from '../../../use-cases/session/startup_reconciliation';



export function handleInstalled(): void {
  void startupReconciliationUseCase.findUncleanSessions().then(sessions => {
    for (const session of sessions) {
      if (session.intent === 'recover' || session.intent === 'finalize') {
        void startupReconciliationUseCase.recover(session.id);
      } else if (session.intent === 'delete') {
        void startupReconciliationUseCase.delete(session.id);
      }
    }
  });
}



export function registerServiceWorker(runtime: typeof chrome.runtime): void {
  
  runtime.onInstalled.addListener(handleInstalled);
  
  runtime.onStartup.addListener(() => {
    handleInstalled();
  });


}

registerServiceWorker(chrome.runtime);

const clockPort = new ChromeClockPort();
const eventRepository = new IndexedDBEventRepository();
const sessionRepository = new IndexedDBSessionRepository();
const calibrationRepository = new IndexedDBCalibrationRepository();
const sessionClock = new SessionClockUseCase(clockPort, calibrationRepository);


const consentRepository = new IndexedDBConsentRepository();
const consentUseCase = new ManageConsentUseCase(consentRepository);
const readinessAdapter = new ChromeReadinessAdapter();
const storageAdapter = new ChromeStorageAdapter();
const readinessUseCase = new CheckReadinessUseCase(readinessAdapter, storageAdapter);
const recorderAdapter = new ChromeRecorderAdapter();

const startCaptureUseCase = new StartCaptureUseCase(
  consentUseCase,
  (sessionRepository as any),
  recorderAdapter,
  readinessUseCase,
  sessionClock,
  undefined,
  (eventRepository as any)
);



const pauseCaptureUseCase = new PauseCaptureUseCase(sessionClock);
const resumeCaptureUseCase = new ResumeCaptureUseCase(sessionClock);
const stopCaptureUseCase = new StopCaptureUseCase(sessionClock as any, sessionRepository as any);
const checkLimitsUseCase = new CheckLimitsUseCase(sessionClock as any, stopCaptureUseCase as any, sessionRepository as any, (msg) => console.warn(msg));
// @ts-ignore
const healthTracker = new HealthTracker(eventRepository as any, sessionRepository as any);
const startupReconciliationUseCase = new StartupReconciliationUseCase(sessionRepository as any, undefined, (id) => stopCaptureUseCase.execute(id, 'finalize_recovery') as any);
const recordInteractionUseCase = new RecordInteractionEventsUseCase(eventRepository, sessionClock as any);
const addMarkerUseCase = new AddMarkerUseCase(sessionClock as any, eventRepository, undefined, recordInteractionUseCase);

const recordConsoleUseCase = new RecordConsoleEventUseCase(eventRepository, sessionClock as any);
const recordNetworkUseCase = new RecordNetworkEventUseCase(eventRepository, sessionClock as any);
const recordMediaChunkUseCase = new RecordMediaChunkUseCase(eventRepository, sessionClock as any);

let activeSessionId: string | null = null;

void sessionRepository.getActiveSession?.().then(active => {
  if (active?.id) activeSessionId = active.id;
}).catch(() => {});

const messageHandler = new MessageHandler(
  pauseCaptureUseCase,
  resumeCaptureUseCase,
  stopCaptureUseCase,
  addMarkerUseCase,
  sessionClock,
  () => activeSessionId,
  recordConsoleUseCase,
  recordNetworkUseCase,
  recordInteractionUseCase,
  recordMediaChunkUseCase
);

if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || typeof message !== 'object') return false;

    
    if (message.type === 'COORDINATE_START_CAPTURE') {
      startCaptureUseCase.coordinateStart(message.request, message.streamId)
        .then(res => {
          if (res && res.outcome === 'SUCCESS' && res.session) {
            activeSessionId = res.session.id;
          }
          sendResponse(res);
        })
        .catch(err => sendResponse({ outcome: 'ERROR', error: String(err) }));
      return true;
    }

    if (message.type === 'MEDIA_STREAM_ENDED') {
      if (activeSessionId) {
        stopCaptureUseCase.execute(activeSessionId, 'media_stream_ended')
          .then(() => sendResponse({ success: true }))
          .catch(err => sendResponse({ success: false, error: String(err) }));
      } else {
        sendResponse({ success: true });
      }
      return true;
    }
if (message.type === 'TRACET_HUD_GET_STATE' || message.type === 'TRACET_HUD_COMMAND') {
      messageHandler.handleMessage(message, sender)
        .then(res => sendResponse(res))
        .catch(err => sendResponse({ success: false, error: String(err) }));
      return true;
    }

    if (
      message.type === 'RECORD_CONSOLE_EVENT' ||
      message.type === 'RECORD_NETWORK_EVENT' ||
      message.type === 'RECORD_ACTION_EVENT' ||
      message.type === 'RECORD_NAVIGATION_EVENT' ||
      message.type === 'RECORD_MEDIA_CHUNK_METADATA'
    ) {
      messageHandler.handleMessage(message, sender)
        .then(res => sendResponse(res))
        .catch(err => sendResponse({ success: false, error: String(err) }));
      return true;
    }

    return false;
  });
}

if (typeof chrome !== 'undefined' && chrome.alarms && chrome.alarms.onAlarm) {
  chrome.alarms.onAlarm.addListener((alarm) => {
    const name = alarm?.name ?? '';
    
    if (name === 'tracet_periodic_limits') {
      void sessionRepository.getActiveSession?.().then(s => { if (s) void checkLimitsUseCase.execute(s as any); });
      return;
    }
if (!name.startsWith('tracet_finalize_')) return;
    const sessionId = name.slice('tracet_finalize_'.length);
    if (!sessionId) return;
    void (async () => {
      try {
        await stopCaptureUseCase.execute(sessionId, 'finalize_recovery');
      } catch {
        // ignore — alarm handler must not throw
      }
    })();
  });
}

if (typeof chrome !== 'undefined' && chrome.alarms) {
  chrome.alarms.create('tracet_periodic_limits', { periodInMinutes: 1 });
}
