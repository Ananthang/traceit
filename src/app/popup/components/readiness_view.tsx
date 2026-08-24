import { useEffect, useState } from 'react';
import type { ReadinessState, TabTarget } from '../../../domain/readiness/model';
import type { StorageEstimateResult } from '../../../domain/ports/storage_pressure_port';
import { Button } from '../../../ui/primitives/button';
import { Skeleton } from '../../../ui/primitives/skeleton';
import { Checkbox } from '../../../ui/primitives/checkbox';
import { Label } from '../../../ui/primitives/label';
import { Alert, AlertDescription, AlertTitle } from '../../../ui/primitives/alert';

const PERMISSION_PURPOSES: Record<string, string> = {
  activeTab: 'Access to the current tab, needed to capture what you see.',
  scripting: 'Ability to inject the capture recorder into the page.',
  tabCapture: 'Ability to record tab audio/video for the session.',
  storage: 'Local storage, needed to save session data on this device.',
  offscreen: 'Background processing, needed to encode the recording.',
};

function permissionPurpose(name: string): string {
  return PERMISSION_PURPOSES[name] ?? `Required for the "${name}" capability.`;
}

function formatMegabytes(bytes: number): string {
  return `${Math.max(0, bytes / (1024 * 1024)).toFixed(0)}MB`;
}

function formatTarget(target: TabTarget | undefined): string {
  if (!target) return '';
  return target.title ? `${target.title} — ${target.host}` : target.host;
}

export interface ReadinessViewProps {
  initialState?: ReadinessState;
  target?: TabTarget | undefined;
  storage?: StorageEstimateResult | undefined;
  onStartRecording?: () => void;
  onOpenLibrary?: () => void;
  onRequestPermissions?: (permissions: string[]) => void;
}

export function ReadinessView({
  initialState = { kind: 'checking' },
  target,
  storage,
  onStartRecording,
  onOpenLibrary,
  onRequestPermissions,
}: ReadinessViewProps) {
  const [state, setState] = useState<ReadinessState>(initialState);

  // In a real app, we would inject the CheckReadinessUseCase and subscribe to it.
  // For this component, we rely on the parent to pass state or manage it via props.
  useEffect(() => {
    setState(initialState);
  }, [initialState]);

  const isChecking = state.kind === 'checking';
  const isReady = state.kind === 'ready';
  const hasBlockers = !isChecking && !isReady;

  return (
    <div className="flex flex-col w-[var(--geometry-popup-width)] min-h-[var(--geometry-popup-height)] p-4 bg-background text-foreground space-y-6">
      <header>
        <h1 className="text-xl font-bold">Prepare recording</h1>
      </header>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-muted-foreground">Capture target</h2>
        {isChecking ? (
          <Skeleton className="h-5 w-full" />
        ) : (
          <p className="text-sm truncate" title={formatTarget(target)}>
            {formatTarget(target)}
          </p>
        )}
      </section>

      {/*
        Interim default: all three streams render as fixed/granted until
        Story 1.5 adds real evidence-stream selection and derives this list
        (and its required permissions) from the tester's actual choice.
      */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground">Evidence streams</h2>
        <div className="flex items-center space-x-2">
          <Checkbox id="stream-network" checked disabled />
          <Label htmlFor="stream-network">Network requests</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox id="stream-dom" checked disabled />
          <Label htmlFor="stream-dom">DOM mutations</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox id="stream-console" checked disabled />
          <Label htmlFor="stream-console">Console logs</Label>
        </div>
        <p className="text-xs text-muted-foreground pt-2">
          Review data collection, policy v1.0
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-muted-foreground">Storage</h2>
        {isChecking ? (
          <Skeleton className="h-5 w-full" />
        ) : storage && storage.state !== 'unavailable' ? (
          <p className="text-sm">
            {formatMegabytes(storage.quota - storage.usage)} free of {formatMegabytes(storage.quota)}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Storage estimate unavailable</p>
        )}
      </section>

      <div className="flex-grow flex flex-col justify-end space-y-4">
        {hasBlockers && (
          <section className="space-y-2" aria-live="polite">
            <h2 className="text-sm font-semibold text-destructive">Readiness issues</h2>
            <Alert variant="destructive">
              <AlertTitle>Cannot start recording</AlertTitle>
              <AlertDescription>
                {state.kind === 'permission_required' && (
                  <div className="space-y-2">
                    <ul className="space-y-1">
                      {state.blocker.missingPermissions.map((permission) => (
                        <li key={permission} className="text-sm">
                          <span className="font-medium">{permission}</span> — {permissionPurpose(permission)}
                        </li>
                      ))}
                    </ul>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onRequestPermissions?.(state.blocker.missingPermissions)}
                    >
                      Request Permissions
                    </Button>
                  </div>
                )}
                {state.kind === 'unsupported_or_restricted' && (
                  <p>{state.blocker.reason}</p>
                )}
                {state.kind === 'storage_unsafe' && (
                  <p>{state.blocker.reason}</p>
                )}
              </AlertDescription>
            </Alert>
          </section>
        )}

        <div className="space-y-2 pt-4 border-t">
          <Button
            className="w-full"
            size="lg"
            disabled={!isReady}
            onClick={onStartRecording}
          >
            Start recording
          </Button>
          <Button
            variant="ghost"
            className="w-full"
            onClick={onOpenLibrary}
          >
            Open session library
          </Button>
        </div>
      </div>
    </div>
  );
}
