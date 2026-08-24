import { useEffect, useRef, useState } from 'react';
import { ReadinessView } from './components/readiness_view';
import { ChromeReadinessAdapter } from '../../infrastructure/chrome/probes/readiness_adapter';
import { ChromeStorageAdapter } from '../../infrastructure/chrome/probes/storage_adapter';
import { CheckReadinessUseCase } from '../../use-cases/readiness/check_readiness';
import type { ReadinessState, TabTarget } from '../../domain/readiness/model';
import type { StorageEstimateResult } from '../../domain/ports/storage_pressure_port';

const readinessPort = new ChromeReadinessAdapter();
const storagePort = new ChromeStorageAdapter();
const checkReadinessUseCase = new CheckReadinessUseCase(readinessPort, storagePort);

// `requestPermissions` is not wired to ReadinessView yet: doing so requires a
// real required-permissions list derived from selected Evidence Streams,
// which is deferred to Story 1.5 (see review findings). Wiring it against an
// empty list would create the same "state that can never occur" problem
// already avoided for recording_elsewhere/recovery_available.
export function PopupRoot() {
  const [readiness, setReadiness] = useState<ReadinessState>({ kind: 'checking' });
  const [target, setTarget] = useState<TabTarget | undefined>(undefined);
  const [storage, setStorage] = useState<StorageEstimateResult | undefined>(undefined);
  // Guards async resolutions: only the most recently issued check may commit
  // state, so a slower, older probe can never overwrite a newer projection.
  const latestRequestId = useRef(0);

  useEffect(() => {
    const runCheck = () => {
      const requestId = ++latestRequestId.current;

      void readinessPort.probeCurrentTab().then((tabResult) => {
        if (requestId !== latestRequestId.current) return;
        setTarget('error' in tabResult ? undefined : tabResult);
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

  return <ReadinessView initialState={readiness} target={target} storage={storage} />;
}
