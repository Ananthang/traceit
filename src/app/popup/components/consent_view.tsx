import { useState } from 'react';
import type { DataClass } from '../../../policy/data_inventory';
import {
  projectClassDisclosure,
  GENERAL_DISCLOSURE_STATEMENTS,
  HIGH_RISK_DATA_CLASSES,
} from '../../../policy/disclosure';
import { Button } from '../../../ui/primitives/button';
import { Switch } from '../../../ui/primitives/switch';
import { Alert, AlertDescription, AlertTitle } from '../../../ui/primitives/alert';

export interface ConsentViewProps {
  requestedClasses: DataClass[];
  onBack: () => void;
  onAgree: (affirmedClasses?: DataClass[]) => void;
  isSaving?: boolean;
  error?: 'policy_unavailable' | 'persistence_failed' | null;
  onRetry?: () => void;
}

export function ConsentView({
  requestedClasses,
  onBack,
  onAgree,
  isSaving = false,
  error = null,
  onRetry
}: ConsentViewProps) {
  const [affirmedClasses, setAffirmedClasses] = useState<Record<string, boolean>>({});

  const highRiskRequested = requestedClasses.filter(cls => HIGH_RISK_DATA_CLASSES.includes(cls));
  const allHighRiskAffirmed = highRiskRequested.every(cls => affirmedClasses[cls] === true);
  const isAgreeDisabled = isSaving || (highRiskRequested.length > 0 && !allHighRiskAffirmed);

  const handleAgreeClick = () => {
    const nonHighRisk = requestedClasses.filter(cls => !HIGH_RISK_DATA_CLASSES.includes(cls));
    const highRiskAffirmed = requestedClasses.filter(cls => HIGH_RISK_DATA_CLASSES.includes(cls) && affirmedClasses[cls]);
    const finalAffirmed = [...nonHighRisk, ...highRiskAffirmed];
    onAgree(finalAffirmed);
  };

  return (
    <div className="flex flex-col w-[var(--geometry-popup-width)] min-h-[var(--geometry-popup-height)] bg-background text-foreground">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <header>
          <h1 className="text-xl font-bold" tabIndex={-1}>Review data collection</h1>
        </header>

        {error && (
          <section className="space-y-2" aria-live="polite">
            <Alert variant="destructive">
              <AlertTitle>
                {error === 'policy_unavailable' ? 'Data collection policy unavailable' : 'Consent could not be saved'}
              </AlertTitle>
              <AlertDescription className="space-y-2">
                <p>
                  {error === 'policy_unavailable'
                    ? 'Could not load the latest privacy practices.'
                    : 'Failed to persist your consent selection locally.'}
                </p>
                <Button variant="outline" size="sm" onClick={onRetry} disabled={isSaving}>
                  {error === 'policy_unavailable' ? 'Retry data collection policy' : 'Retry consent'}
                </Button>
              </AlertDescription>
            </Alert>
          </section>
        )}

        <section className="space-y-4">
          <h2 className="text-base font-semibold">Selected data classes</h2>
          {requestedClasses.length === 0 && (
            <p className="text-sm text-muted-foreground">No data classes selected.</p>
          )}
          <div className="space-y-6">
            {requestedClasses.map(cls => {
              let projection;
              try {
                projection = projectClassDisclosure(cls);
              } catch {
                return null;
              }
              const isHighRisk = HIGH_RISK_DATA_CLASSES.includes(cls);
              return (
                <div key={cls} className="space-y-2 text-sm border p-3 rounded-md">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-base capitalize">{projection.title}</h3>
                    {isHighRisk && (
                      <div className="flex items-center space-x-2">
                        <label htmlFor={`switch-${cls}`} className="text-xs font-medium cursor-pointer">
                          Enable consent
                        </label>
                        <Switch
                          id={`switch-${cls}`}
                          checked={affirmedClasses[cls] ?? false}
                          onCheckedChange={(checked) => {
                            setAffirmedClasses(prev => ({ ...prev, [cls]: checked }));
                          }}
                          disabled={isSaving}
                        />
                      </div>
                    )}
                  </div>
                  <p><strong>Purpose:</strong> {projection.purpose}</p>
                  <p><strong>Default:</strong> {projection.defaultState}</p>
                  <p><strong>Storage:</strong> {projection.persistence}</p>
                  <p><strong>Transmission:</strong> {projection.transmission}</p>
                  <p><strong>Third Party:</strong> {projection.thirdParty}</p>
                  {isHighRisk && projection.sensitivityNotice && (
                    <p className="text-warning-foreground bg-warning/10 border border-warning/30 p-2 rounded font-medium">
                      <strong>Point-of-Use Disclosure:</strong> {projection.sensitivityNotice}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-2 text-sm text-muted-foreground bg-muted p-3 rounded-md">
          <p>
            <strong>Local Storage & Export:</strong> {GENERAL_DISCLOSURE_STATEMENTS.localStorageAndExport}
          </p>
          <p>
            <strong>Sensitivity Risk:</strong> {GENERAL_DISCLOSURE_STATEMENTS.sensitivityRisk}
          </p>
        </section>
      </div>

      <div className="p-4 bg-background border-t space-y-2 sticky bottom-0">
        <Button
          className="w-full"
          size="lg"
          onClick={handleAgreeClick}
          disabled={isAgreeDisabled}
        >
          Agree and choose source
        </Button>
        <Button
          variant="ghost"
          className="w-full h-8"
          onClick={onBack}
          disabled={isSaving}
        >
          Back
        </Button>
      </div>
    </div>
  );
}
