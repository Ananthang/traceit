import { useEffect, useState } from 'react';
import type { ReadinessState, TabTarget } from '../../../domain/readiness/model';
import type { StorageEstimateResult } from '../../../domain/ports/storage_pressure_port';
import type { CapturePreferences } from '../../../domain/configuration/model';
import { DEFAULT_PREFERENCES } from '../../../domain/configuration/model';
import { Button } from '../../../ui/primitives/button';
import { Skeleton } from '../../../ui/primitives/skeleton';
import { Label } from '../../../ui/primitives/label';
import { Alert, AlertDescription, AlertTitle } from '../../../ui/primitives/alert';
import { Switch } from '../../../ui/primitives/switch';
import { Input } from '../../../ui/primitives/input';
import { Textarea } from '../../../ui/primitives/textarea';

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
  storage?: StorageEstimateResult | any | undefined;
  preferences?: CapturePreferences;
  onPreferenceChange?: (key: keyof CapturePreferences, value: any) => void;
  onStartRecording?: () => void;
  onOpenLibrary?: () => void;
  onOpenSettings?: () => void;
  onRequestPermissions?: (permissions: string[]) => void;
}

interface CaptureOptionRowProps {
  id: string;
  label: string;
  checked: boolean;
  disabled?: boolean;
  disabledReason?: string;
  onChange: (checked: boolean) => void;
}

function CaptureOptionRow({ id, label, checked, disabled, disabledReason, onChange }: CaptureOptionRowProps) {
  return (
    <div className="flex items-start space-x-2 py-1">
      <Switch 
        id={id} 
        checked={checked} 
        onCheckedChange={onChange} 
        disabled={disabled} 
        aria-label={label}
      />
      <div className="grid gap-1.5 leading-none">
        <Label 
          htmlFor={id} 
          className={disabled ? "text-muted-foreground" : ""}
        >
          {label}
        </Label>
        {disabled && disabledReason && (
          <p className="text-[10px] text-muted-foreground">{disabledReason}</p>
        )}
      </div>
    </div>
  );
}

export function ReadinessView({
  initialState = { kind: 'checking' },
  target,
  storage,
  preferences = DEFAULT_PREFERENCES,
  onPreferenceChange,
  onStartRecording,
  onOpenLibrary,
  onOpenSettings,
  onRequestPermissions,
}: ReadinessViewProps) {
  const [state, setState] = useState<ReadinessState>(initialState);

  useEffect(() => {
    setState(initialState);
  }, [initialState]);

  const isChecking = state.kind === 'checking';
  const isReady = state.kind === 'ready';
  const hasBlockers = !isChecking && !isReady;

  const isStorageSafe =
    storage &&
    ('state' in storage
      ? storage.state === 'safe'
      : storage.isReliable !== false && (storage.quotaBytes ?? storage.quota ?? 0) > 0);
  const usageBytes = storage
    ? 'usage' in storage
      ? storage.usage
      : 'usageBytes' in storage
        ? storage.usageBytes
        : 0
    : 0;
  const quotaBytes = storage
    ? 'quota' in storage
      ? storage.quota
      : 'quotaBytes' in storage
        ? storage.quotaBytes
        : 0
    : 0;

  return (
    <div className="flex flex-col w-[var(--geometry-popup-width)] min-h-[var(--geometry-popup-height)] p-4 bg-background text-foreground space-y-4">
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

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-muted-foreground">Session details</h2>
        <div className="grid gap-2">
          <Label htmlFor="session-title">Session title</Label>
          <Input 
            id="session-title" 
            placeholder="Auto-generated if empty" 
            value={preferences.sessionTitleDraft}
            onChange={(e) => onPreferenceChange?.('sessionTitleDraft', e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="session-context">Context (Optional)</Label>
          <Textarea 
            id="session-context" 
            placeholder="Add context or link to bug report"
            className="resize-none h-16 text-sm"
            value={preferences.sessionContextDraft ?? ''}
            onChange={(e) => onPreferenceChange?.('sessionContextDraft', e.target.value)}
          />
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-muted-foreground">Evidence streams</h2>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-sm">
          <CaptureOptionRow 
            id="stream-video" 
            label="Record video" 
            checked={preferences.video} 
            onChange={(v) => onPreferenceChange?.('video', v)} 
          />
          <CaptureOptionRow 
            id="stream-audio" 
            label="Record audio" 
            checked={preferences.audio} 
            onChange={(v) => onPreferenceChange?.('audio', v)} 
          />
          <CaptureOptionRow 
            id="stream-console" 
            label="Capture console" 
            checked={preferences.console} 
            onChange={(v) => onPreferenceChange?.('console', v)} 
          />
          <CaptureOptionRow 
            id="stream-network" 
            label="Capture network metadata" 
            checked={preferences.networkMetadata} 
            onChange={(v) => onPreferenceChange?.('networkMetadata', v)} 
          />
          <CaptureOptionRow 
            id="stream-network-bodies" 
            label="Capture network bodies" 
            checked={preferences.networkBodies} 
            disabled={!preferences.networkMetadata}
            disabledReason="Requires network metadata"
            onChange={(v) => onPreferenceChange?.('networkBodies', v)} 
          />
          <CaptureOptionRow 
            id="stream-typed-values" 
            label="Capture typed values" 
            checked={preferences.typedValues} 
            disabled={!preferences.networkMetadata || !preferences.networkBodies}
            disabledReason="Requires network bodies"
            onChange={(v) => onPreferenceChange?.('typedValues', v)} 
          />
          <CaptureOptionRow 
            id="stream-user-actions" 
            label="Capture user actions" 
            checked={preferences.userActions} 
            onChange={(v) => onPreferenceChange?.('userActions', v)} 
          />
        </div>
        {(preferences.networkBodies || preferences.typedValues) && (
          <div className="text-[11px] text-warning bg-warning/10 p-2 rounded border border-warning/30 space-y-1">
            <p className="font-medium">Point-of-use disclosure:</p>
            {preferences.networkBodies && (
              <p>• Network bodies may capture full payloads including API tokens, session IDs, and PII.</p>
            )}
            {preferences.typedValues && (
              <p>• Typed values capture raw form input. Please redact sensitive values before exporting.</p>
            )}
          </div>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-muted-foreground">Storage</h2>
        {isChecking ? (
          <Skeleton className="h-5 w-full" />
        ) : isStorageSafe ? (
          <p className="text-sm">
            {formatMegabytes(quotaBytes - usageBytes)} free of {formatMegabytes(quotaBytes)}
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

        <div className="space-y-2 pt-2 border-t">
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
            className="w-full h-8"
            onClick={onOpenLibrary}
          >
            Open session library
          </Button>
          {onOpenSettings && (
            <Button
              variant="ghost"
              className="w-full h-8"
              onClick={onOpenSettings}
            >
              Open settings
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

