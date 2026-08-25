import type { CurrentSession, CaptureHealthSummary } from '../../../domain/session/projection';

export interface ActiveCaptureViewProps {
  session: CurrentSession;
  health: CaptureHealthSummary | null;
  onStopRecording: () => void;
  onFocusControls: () => void;
}

export function ActiveCaptureView({ session, health, onStopRecording, onFocusControls }: ActiveCaptureViewProps) {
  return (
    <div className="flex flex-col gap-4 p-4 w-[var(--geometry-popup-width)] bg-card text-foreground">
      <h2 className="text-base font-semibold">Active Capture Session</h2>
      <div className="text-sm flex flex-col gap-1">
        <p><span className="font-semibold">Source:</span> {session.sourceType}</p>
        <p><span className="font-semibold">Started:</span> {new Date(session.startedAt).toLocaleTimeString()}</p>
        {session.limits && (
          <p className="text-muted-foreground text-xs">
            Limits: {session.limits.maxDurationMs ? `${session.limits.maxDurationMs / 1000}s` : 'unlimited duration'}
          </p>
        )}
      </div>

      {health && (
        <div className="p-3 rounded-md bg-muted text-sm flex flex-col gap-1" role="status" aria-label="Capture health">
          <div className="flex items-center justify-between">
            <span className="font-medium">Stream Health</span>
            <span className="text-xs">{health.isHealthy ? 'Healthy' : 'Degraded'}</span>
          </div>
          {health.streams && health.streams.length > 0 && (
            <div className="flex flex-col gap-1 mt-1">
              {health.streams.map((stream) => (
                <div key={stream.streamId} className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{stream.streamId}</span>
                  <span>{stream.status}{stream.failureCause ? ` (${stream.failureCause})` : ''}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2 mt-2">
        <button
          type="button"
          className="flex-1 px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-muted font-medium text-sm transition-colors"
          onClick={onFocusControls}
        >
          Focus recording controls
        </button>
        <button
          type="button"
          className="flex-1 px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:opacity-90 font-medium text-sm transition-colors"
          onClick={onStopRecording}
        >
          Stop recording
        </button>
      </div>
    </div>
  );
}

