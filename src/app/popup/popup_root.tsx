import { useEffect, useRef, useState } from 'react';
import { ReadinessView } from './components/readiness_view';
import { ConsentView } from './components/consent_view';
import { ActiveCaptureView } from './components/active_capture_view';
import { GetCaptureStateUseCase } from '../../use-cases/session/get_capture_state';
import { IndexedDBSessionRepository } from '../../infrastructure/persistence/indexeddb/session_repository';
import type { CaptureStateProjection } from '../../domain/session/projection';
import { ChromeReadinessAdapter } from '../../infrastructure/chrome/probes/readiness_adapter';
import { ChromeStorageAdapter } from '../../infrastructure/chrome/probes/storage_adapter';
import { CheckReadinessUseCase } from '../../use-cases/readiness/check_readiness';
import { ChromeStorageConfigurationAdapter } from '../../infrastructure/preferences/chrome_storage_configuration_adapter';
import { ManageConfigurationUseCase } from '../../use-cases/configuration/manage_configuration';
import { IndexedDBConsentRepository } from '../../infrastructure/persistence/indexeddb/consent_repository';
import { ManageConsentUseCase } from '../../use-cases/consent/manage_consent';
import type { ReadinessState, TabTarget } from '../../domain/readiness/model';
import type { StorageEstimateResult } from '../../domain/ports/storage_pressure_port';
import { DEFAULT_PREFERENCES, type CapturePreferences } from '../../domain/configuration/model';
import { DATA_INVENTORY, type DataClass } from '../../policy/data_inventory';
import { ChromeSourceSelectionAdapter } from '../../infrastructure/chrome/chrome_source_selection';
import { HudClient } from '../../infrastructure/chrome/content-bridge/hud_client';
const hudClient = new HudClient();

const readinessPort = new ChromeReadinessAdapter();
const storagePort = new ChromeStorageAdapter();
const checkReadinessUseCase = new CheckReadinessUseCase(readinessPort, storagePort);

const configPort = new ChromeStorageConfigurationAdapter();
const manageConfigurationUseCase = new ManageConfigurationUseCase(configPort);

const consentRepository = new IndexedDBConsentRepository();
const manageConsentUseCase = new ManageConsentUseCase(consentRepository);

const sessionRepository = new IndexedDBSessionRepository();
const getCaptureStateUseCase = new GetCaptureStateUseCase(sessionRepository);

const sourceSelectionPort = new ChromeSourceSelectionAdapter();

function getRequestedClasses(prefs: CapturePreferences): DataClass[] {
  const classes: DataClass[] = [];
  if (prefs.video) classes.push('video');
  if (prefs.audio) classes.push('audio');
  if (prefs.console) classes.push('console');
  if (prefs.networkMetadata) classes.push('networkMetadata');
  if (prefs.networkBodies) classes.push('networkBodies');
  if (prefs.userActions) classes.push('userActions');
  return classes;
}

function getRequiredPermissions(prefs: CapturePreferences): string[] {
  const requested = getRequestedClasses(prefs);
  const perms = new Set<string>();
  for (const cls of requested) {
    const entry = DATA_INVENTORY[cls];
    if (entry?.permissions) {
      for (const p of entry.permissions) {
        perms.add(p);
      }
    }
  }
  return Array.from(perms);
}

export function PopupRoot() {
  const [readiness, setReadiness] = useState<ReadinessState>({ kind: 'checking' });
  const [target, setTarget] = useState<TabTarget | undefined>(undefined);
  const [storage, setStorage] = useState<StorageEstimateResult | undefined>(undefined);
  const [preferences, setPreferences] = useState<CapturePreferences>(DEFAULT_PREFERENCES);
  const [isConsentCurrent, setIsConsentCurrent] = useState<boolean>(false);
  const [consentRevision, setConsentRevision] = useState<number>(0);
  const [activeView, setActiveView] = useState<'ready' | 'consent'>('ready');
  const [isSavingConsent, setIsSavingConsent] = useState(false);
  const [consentError, setConsentError] = useState<'policy_unavailable' | 'persistence_failed' | null>(null);
  const [captureState, setCaptureState] = useState<CaptureStateProjection | null>(null);
  const [shouldFocusStart, setShouldFocusStart] = useState(false);
  const latestRequestId = useRef(0);

  useEffect(() => {
    void getCaptureStateUseCase.execute().then(setCaptureState).catch(console.error);
  }, []);

  const runCheck = () => {
    const requestId = ++latestRequestId.current;
    const requiredPermissions = getRequiredPermissions(preferences);

    void readinessPort.probeCurrentTab().then((tabResult) => {
      if (requestId !== latestRequestId.current) return;
      setTarget('error' in tabResult ? undefined : tabResult);
      void checkReadinessUseCase.execute(requiredPermissions, tabResult).then((result) => {
        if (requestId !== latestRequestId.current) return;
        setReadiness(result.readiness);
        setStorage(result.storage);
      }).catch(console.error);
    }).catch((err) => {
      console.error(err);
      void checkReadinessUseCase.execute(requiredPermissions).then((result) => {
        if (requestId !== latestRequestId.current) return;
        setReadiness(result.readiness);
        setStorage(result.storage);
      }).catch(console.error);
    });
  };

  useEffect(() => {
    runCheck();
    return checkReadinessUseCase.subscribe(runCheck);
  }, [preferences]);

  useEffect(() => {
    void manageConfigurationUseCase.getPreferences().then(setPreferences).catch(console.error);
    return configPort.subscribeToChanges(setPreferences);
  }, []);

  useEffect(() => {
    const requested = getRequestedClasses(preferences);
    void manageConsentUseCase.checkConsent(requested).then(result => {
      setIsConsentCurrent(result.isCurrent);
      setConsentRevision(result.revision);
    }).catch(() => {
      setIsConsentCurrent(false);
      setConsentRevision(0);
    });
  }, [preferences]);

  useEffect(() => {
    if (activeView === 'ready' && shouldFocusStart) {
      setShouldFocusStart(false);
      requestAnimationFrame(() => {
        const startBtn = document.querySelector<HTMLButtonElement>('button:not([disabled])');
        startBtn?.focus();
      });
    }
  }, [activeView, shouldFocusStart]);

  const handlePreferenceChange = (key: keyof CapturePreferences, value: any) => {
    void manageConfigurationUseCase.updatePreference(key, value).catch(console.error);
  };

  const handleStartRecording = () => {
    if (isConsentCurrent) {
      // Synchronous capability invocation
      const attemptId = crypto.randomUUID();
      void sourceSelectionPort.requestSourceSelection({
        attemptId,
        sourceType: 'display_picker', // By default offer display_picker for desktop
        consentRevision,
        coordinatorRevision: 1 // Popup doesn't know this exactly, handled by coordinator
      });
      window.close(); // Close popup
    } else {
      setActiveView('consent');
    }
  };

  const handleConsentAgree = (affirmedClasses?: DataClass[]) => {
    const requested = affirmedClasses ?? getRequestedClasses(preferences);
    if (requested.length === 0) {
      setConsentError('persistence_failed');
      return;
    }
    const attemptId = crypto.randomUUID();
    setIsSavingConsent(true);
    setConsentError(null);

    // Start persistence and get revision synchronously
    const { revision, persist } = manageConsentUseCase.saveConsent(requested);

    // Invoke source selection synchronously
    void sourceSelectionPort.requestSourceSelection({
      attemptId,
      sourceType: 'display_picker',
      consentRevision: revision,
      coordinatorRevision: 1
    });

    persist
      .then(() => {
        const key = `Data collection consent saved:${attemptId}:${revision}`;
        console.log(key);
        window.close();
      })
      .catch((err) => {
        console.error(err);
        setConsentError('persistence_failed');
        setIsSavingConsent(false);
      });
  };

  const handleRetryConsent = () => {
    if (consentError === 'policy_unavailable') {
      setConsentError(null);
      runCheck();
    } else {
      handleConsentAgree();
    }
  };

  const handleOpenLibrary = () => {
    if (typeof chrome !== 'undefined' && chrome.tabs?.create) {
      void chrome.tabs.create({ url: chrome.runtime.getURL('src/app/workspace/index.html') });
    }
  };


  if (captureState?.session) {
    return (
      <ActiveCaptureView 
        session={captureState.session}
        health={captureState.health}
        onStopRecording={() => void hudClient.sendCommand('STOP')}
        onFocusControls={() => void hudClient.sendCommand('PAUSE')} // Optional, maybe focus
      />
    );
  }

  if (activeView === 'consent') {
    return (
      <ConsentView 
        requestedClasses={getRequestedClasses(preferences)}
        onBack={() => {
          setActiveView('ready');
          setConsentError(null);
          setShouldFocusStart(true);
        }}
        onAgree={handleConsentAgree}
        isSaving={isSavingConsent}
        error={consentError}
        onRetry={handleRetryConsent}
      />
    );
  }

  return (
    <ReadinessView 
      initialState={readiness} 
      target={target} 
      storage={storage} 
      preferences={preferences}
      onPreferenceChange={handlePreferenceChange}
      onStartRecording={handleStartRecording}
      onOpenLibrary={handleOpenLibrary}
      onRequestPermissions={(perms) => readinessPort.requestPermissions(perms)}
    />
  );
}

