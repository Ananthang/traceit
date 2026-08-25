import * as React from 'react';

export interface TimelineMarker {
  id: string;
  offset: number;
  label: string;
}

export interface TimelineAction {
  id: string;
  offset: number;
  title: string;
  kind?: string;
}

export interface TimelineConsoleEvent {
  id: string;
  offset: number;
  level: 'log' | 'info' | 'warn' | 'error';
  title: string;
}

export interface TimelineNetworkEvent {
  id: string;
  offset: number;
  status: number;
  method: string;
  url: string;
}

export interface TimelineInterval {
  startOffset: number;
  endOffset: number;
  reason?: string;
}

export interface TimelineLaneProps {
  currentTime?: number;
  durationMs?: number;
  duration?: number;
  markers?: TimelineMarker[];
  actions?: TimelineAction[];
  consoleEvents?: TimelineConsoleEvent[];
  networkEvents?: TimelineNetworkEvent[];
  gaps?: TimelineInterval[];
  degradationIntervals?: TimelineInterval[];
  onSeek?: (offsetMs: number) => void;
}

export function TimelineLane({
  currentTime = 0,
  durationMs,
  duration,
  markers = [],
  actions = [],
  consoleEvents = [],
  networkEvents = [],
  gaps = [],
  degradationIntervals = [],
  onSeek
}: TimelineLaneProps) {
  const totalDurationMs = durationMs ?? (duration !== undefined ? (duration > 1000 ? duration : duration * 1000) : 60000);
  const currentOffsetMs = currentTime > 1000 ? currentTime : currentTime * 1000;

  const pct = totalDurationMs > 0
    ? Math.min(100, Math.max(0, (currentOffsetMs / totalDurationMs) * 100))
    : 0;

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onSeek) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickPct = Math.max(0, Math.min(1, clickX / rect.width));
    onSeek(clickPct * totalDurationMs);
  };

  const getPercent = (offsetMs: number): number => {
    if (totalDurationMs <= 0) return 0;
    return Math.min(100, Math.max(0, (offsetMs / totalDurationMs) * 100));
  };

  return (
    <div
      className="relative h-full w-full select-none overflow-hidden bg-hud-surface p-2 cursor-pointer border border-hud-border rounded-sm"
      onClick={handleClick}
      role="region"
      aria-label="Session timeline"
      tabIndex={0}
    >
      {/* Background track & tick lines */}
      <div className="absolute inset-0 flex justify-between pointer-events-none opacity-20 px-2">
        {Array.from({ length: 11 }).map((_, i) => (
          <div key={i} className="h-full border-r border-hud-muted-foreground" style={{ width: '10%' }} />
        ))}
      </div>

      {/* Degradation Intervals */}
      {degradationIntervals.map((interval, idx) => {
        const left = getPercent(interval.startOffset);
        const width = Math.max(0.5, getPercent(interval.endOffset) - left);
        return (
          <div
            key={`deg-${idx}`}
            className="absolute top-0 bottom-0 bg-warning/20 border-l border-r border-warning/40 pointer-events-none"
            style={{ left: `${left}%`, width: `${width}%` }}
            title={`Degradation: ${interval.reason ?? 'Unknown'}`}
          />
        );
      })}

      {/* Pause Gaps */}
      {gaps.map((gap, idx) => {
        const left = getPercent(gap.startOffset);
        const width = Math.max(0.5, getPercent(gap.endOffset) - left);
        return (
          <div
            key={`gap-${idx}`}
            className="absolute top-0 bottom-0 bg-hud-border/60 border-l border-r border-hud-muted-foreground/50 pointer-events-none repeating-linear-gradient"
            style={{ left: `${left}%`, width: `${width}%` }}
            title={`Pause gap: ${gap.reason ?? 'Paused'}`}
          />
        );
      })}

      {/* Console Severity Markers */}
      {consoleEvents.map((evt) => {
        const left = getPercent(evt.offset);
        const color = evt.level === 'error' ? 'bg-destructive' : evt.level === 'warn' ? 'bg-warning' : 'bg-primary';
        return (
          <div
            key={evt.id}
            className={`absolute top-1 w-1.5 h-1.5 rounded-full ${color} shadow-xs`}
            style={{ left: `${left}%` }}
            title={`Console ${evt.level}: ${evt.title}`}
          />
        );
      })}

      {/* Network Outcome Markers */}
      {networkEvents.map((evt) => {
        const left = getPercent(evt.offset);
        const isError = evt.status >= 400 || evt.status === 0;
        const color = isError ? 'bg-destructive' : 'bg-success';
        return (
          <div
            key={evt.id}
            className={`absolute bottom-3 w-1.5 h-1.5 rounded-xs ${color}`}
            style={{ left: `${left}%` }}
            title={`Network ${evt.method} ${evt.url} (${evt.status})`}
          />
        );
      })}

      {/* User Actions */}
      {actions.map((act) => {
        const left = getPercent(act.offset);
        return (
          <div
            key={act.id}
            className="absolute bottom-1 w-2 h-2 rounded-xs bg-focus opacity-80"
            style={{ left: `${left}%` }}
            title={`Action: ${act.title}`}
          />
        );
      })}

      {/* Markers / Pins */}
      {markers.map((m) => {
        const left = getPercent(m.offset);
        return (
          <div
            key={m.id}
            className="absolute top-0 bottom-0 w-0.5 bg-warning z-10"
            style={{ left: `${left}%` }}
            title={`Marker: ${m.label}`}
          >
            <div className="w-2 h-2 bg-warning rotate-45 -ml-[3px] top-0 absolute rounded-xs" />
          </div>
        );
      })}

      {/* Current Playhead Cursor */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-recording z-20 pointer-events-none shadow-sm"
        style={{ left: `${pct}%` }}
        data-testid="timeline-cursor"
        aria-label={`Playback position: ${Math.round(currentOffsetMs)}ms`}
      >
        <div className="w-2.5 h-2.5 bg-recording rounded-full -ml-1 top-0 absolute shadow-xs" />
      </div>
    </div>
  );
}
