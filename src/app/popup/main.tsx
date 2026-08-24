import '../../ui/tokens/generated/tokens.css';

import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { requireRoot } from '../../ui/components/bootstrap_surface';
import { ReadinessView } from './components/readiness_view';
import { ChromeReadinessAdapter } from '../../infrastructure/chrome/probes/readiness_adapter';
import { ChromeStorageAdapter } from '../../infrastructure/chrome/probes/storage_adapter';
import { CheckReadinessUseCase } from '../../use-cases/readiness/check_readiness';
import type { ReadinessState } from '../../domain/readiness/model';
import type { StorageEstimateResult } from '../../domain/ports/storage_pressure_port';

const readinessPort = new ChromeReadinessAdapter();
const storagePort = new ChromeStorageAdapter();
const checkReadinessUseCase = new CheckReadinessUseCase(readinessPort, storagePort);

function PopupRoot() {
  const [readiness, setReadiness] = useState<ReadinessState>({ kind: 'checking' });
  const [targetUrl, setTargetUrl] = useState<string | undefined>(undefined);
  const [storage, setStorage] = useState<StorageEstimateResult | undefined>(undefined);
  // Guards async resolutions: only the most recently issued check may commit
  // state, so a slower, older probe can never overwrite a newer projection.
  const latestRequestId = useRef(0);

  useEffect(() => {
    const runCheck = () => {
      const requestId = ++latestRequestId.current;

      void readinessPort.probeCurrentTab().then((tabResult) => {
        if (requestId !== latestRequestId.current) return;
        setTargetUrl(typeof tabResult === 'string' ? tabResult : undefined);
      });

      void checkReadinessUseCase.execute().then((result) => {
        if (requestId !== latestRequestId.current) return;
        setReadiness(result.readiness);
        setStorage(result.storage);
      });
    };

    runCheck();
    return checkReadinessUseCase.subscribe(runCheck);
  }, []);

  return (
    <ReadinessView
      initialState={readiness}
      targetUrl={targetUrl}
      storage={storage}
      onRequestPermissions={(permissions) => {
        void readinessPort.requestPermissions(permissions).then(() => {
          latestRequestId.current += 1;
          const requestId = latestRequestId.current;
          void checkReadinessUseCase.execute().then((result) => {
            if (requestId !== latestRequestId.current) return;
            setReadiness(result.readiness);
            setStorage(result.storage);
          });
        });
      }}
    />
  );
}

const root = requireRoot(document);
createRoot(root).render(<PopupRoot />);
