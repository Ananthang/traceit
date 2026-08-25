import React, { useState, useEffect, useRef } from 'react';
import { PlaybackControlBar } from '../../../ui/components/playback_control_bar';
import { TimelineLane } from '../../../ui/components/timeline_lane';
import type { TimelineMarker, TimelineAction, TimelineConsoleEvent, TimelineNetworkEvent } from '../../../ui/components/timeline_lane';
import { EvidenceRow } from '../../../ui/components/evidence_row';
import { Inspector } from '../../../ui/components/inspector';
import type { ReviewProjection } from '../../../use-cases/projections/contract';
import type { TraceEvent } from '../../../domain/evidence/events/model';

export interface ReviewWorkspaceProps {
  sessionId: string;
  projection?: ReviewProjection;
  loadProjection?: (sessionId: string) => Promise<ReviewProjection>;
  mediaSrc?: string;
}

export function ReviewWorkspace({
  sessionId,
  projection: initialProjection,
  loadProjection,
  mediaSrc,
}: ReviewWorkspaceProps) {
  const [projection, setProjection] = useState<ReviewProjection | null>(initialProjection ?? null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (initialProjection) {
      setProjection(initialProjection);
      return;
    }

    if (loadProjection) {
      loadProjection(sessionId)
        .then((proj) => setProjection(proj))
        .catch(() => {
          // fallback default projection
          setProjection(createDefaultProjection(sessionId));
        });
      return;
    }

    // Default canonical projection fallback
    setProjection(createDefaultProjection(sessionId));
  }, [sessionId, initialProjection, loadProjection]);

  if (!projection) return <div className="p-4 text-text">Loading review workspace...</div>;

  const { session, events, mediaMetadata, markers } = projection;

  const hasVideo = Boolean(
    mediaSrc ||
    (mediaMetadata && (mediaMetadata.totalBytes > 0 || mediaMetadata.chunkCount > 0)) ||
    (mediaMetadata && (mediaMetadata as any).mediaUrl)
  );

  const resolvedMediaSrc = mediaSrc || ((mediaMetadata as any)?.mediaUrl as string | undefined);

  // Derive timeline event items
  const timelineMarkers: TimelineMarker[] = (markers || []).map((m) => ({
    id: m.id,
    offset: m.timestamp,
    label: m.label,
  }));

  const timelineActions: TimelineAction[] = events
    .filter((e): e is Extract<TraceEvent, { type: 'action' }> => e.type === 'action')
    .map((e) => ({
      id: e.id,
      offset: e.metadata.sessionOffset,
      title: `Action: ${(e.payload as any)?.action ?? 'unknown'}`,
      kind: (e.payload as any)?.action,
    }));

  const timelineConsoleEvents: TimelineConsoleEvent[] = events
    .filter((e): e is Extract<TraceEvent, { type: 'console' }> => e.type === 'console')
    .map((e) => ({
      id: e.id,
      offset: e.metadata.sessionOffset,
      level: ((e.payload as any)?.level === 'error' ? 'error' : (e.payload as any)?.level === 'warn' ? 'warn' : 'info') as any,
      title: (e.payload as any)?.args?.map((a: any) => String(a.value ?? '')).join(' ') || 'Console event',
    }));

  const timelineNetworkEvents: TimelineNetworkEvent[] = events
    .filter((e): e is Extract<TraceEvent, { type: 'network' }> => e.type === 'network')
    .map((e) => ({
      id: e.id,
      offset: e.metadata.sessionOffset,
      status: (e.payload as any)?.status ?? 200,
      method: (e.payload as any)?.method ?? 'GET',
      url: (e.payload as any)?.url ?? '',
    }));

  const selectedEvent = events.find((e) => e.id === selectedEventId) ?? null;

  const inspectorEvent = selectedEvent
    ? {
        id: selectedEvent.id,
        type: selectedEvent.type,
        title: getEventTitle(selectedEvent),
        timestamp: selectedEvent.metadata.sessionOffset,
        data: (selectedEvent as any).payload,
        payload: (selectedEvent as any).payload,
      }
    : null;

  const handlePlay = () => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setIsPlaying(false);
  };

  const handleSeek = (timeSec: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = timeSec;
    }
    setCurrentTime(timeSec);
  };

  const handleTimelineSeek = (offsetMs: number) => {
    handleSeek(offsetMs / 1000);
  };

  const handleSelectEvent = (id: string) => {
    setSelectedEventId(id);
    const ev = events.find((e) => e.id === id);
    if (ev && ev.metadata.sessionOffset !== undefined) {
      handleSeek(ev.metadata.sessionOffset / 1000);
    }
  };

  const handleGridKeyDown = (e: React.KeyboardEvent) => {
    if (events.length === 0) return;
    const currentIndex = events.findIndex((ev) => ev.id === selectedEventId);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = currentIndex < events.length - 1 ? currentIndex + 1 : 0;
      handleSelectEvent(events[nextIndex]!.id);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = currentIndex > 0 ? currentIndex - 1 : events.length - 1;
      handleSelectEvent(events[prevIndex]!.id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleSelectEvent(events[0]!.id);
    } else if (e.key === 'End') {
      e.preventDefault();
      handleSelectEvent(events[events.length - 1]!.id);
    }
  };

  const totalDurationSec =
    duration > 0
      ? duration
      : mediaMetadata?.durationMs
      ? mediaMetadata.durationMs / 1000
      : 60;

  return (
    <div className="flex flex-col h-screen w-full bg-canvas text-foreground">
      {/* Header */}
      <header className="flex h-14 items-center justify-between px-4 border-b border-border bg-surface">
        <h1 className="text-lg font-semibold truncate">
          {(session as any)?.title || 'Review Session'}
        </h1>
        <div className="text-xs text-text-muted">
          Session ID: <span className="font-mono">{sessionId}</span>
        </div>
      </header>

      {/* Capture Health Banner for partial sessions per AC-20.8 */}
      {session.status === 'partial' && (
        <div
          role="status"
          aria-live="polite"
          className="bg-warning/10 border-b border-warning/30 px-4 py-2 text-xs text-warning font-medium flex items-center justify-between"
        >
          <span>
            Capture Health Notice: Partial session ({session.stopReason || 'evidence collection interrupted'}).
            All captured streams and timeline remain fully usable.
          </span>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Main media & timeline pane */}
        <main className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 p-4 flex items-center justify-center bg-hud-surface relative">
            <video
              ref={videoRef}
              className="max-h-full max-w-full"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onTimeUpdate={(e) => setCurrentTime((e.target as HTMLVideoElement).currentTime)}
              onLoadedMetadata={(e) => setDuration((e.target as HTMLVideoElement).duration)}
            >
              {hasVideo && resolvedMediaSrc && (
                <source src={resolvedMediaSrc} type={mediaMetadata?.mimeType || 'video/webm'} />
              )}
            </video>
            {!hasVideo && (
              <div
                data-testid="no-media-explanation"
                className="text-text-muted text-sm"
              >
                No media available for this session.
              </div>
            )}
          </div>

          <div className="h-48 border-t border-border bg-surface">
            <TimelineLane
              currentTime={currentTime}
              duration={totalDurationSec}
              markers={timelineMarkers}
              actions={timelineActions}
              consoleEvents={timelineConsoleEvents}
              networkEvents={timelineNetworkEvents}
              onSeek={handleTimelineSeek}
            />
          </div>

          <PlaybackControlBar
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={totalDurationSec}
            onPlay={handlePlay}
            onPause={handlePause}
            onSeek={handleSeek}
          />
        </main>

        {/* Evidence grid & Inspector sidebar */}
        <aside className="w-80 border-l border-border flex flex-col bg-surface overflow-y-auto">
          <div className="p-4 border-b border-border font-medium flex items-center justify-between">
            <span>Evidence</span>
            <span className="text-xs text-text-muted">{events.length} events</span>
          </div>

          <div
            className="flex-1 overflow-y-auto outline-none"
            role="grid"
            aria-label="Evidence"
            tabIndex={0}
            onKeyDown={handleGridKeyDown}
          >
            <div role="rowgroup">
              {events.map((evt, idx) => (
                <EvidenceRow
                  key={evt.id}
                  id={evt.id}
                  type={evt.type}
                  title={getEventTitle(evt)}
                  sessionOffset={evt.metadata?.sessionOffset}
                  isSelected={evt.id === selectedEventId}
                  onSelect={handleSelectEvent}
                  index={idx}
                  totalCount={events.length}
                />
              ))}
            </div>
          </div>

          <Inspector selectedEvent={inspectorEvent} onSeek={handleTimelineSeek} />
        </aside>
      </div>
    </div>
  );
}

function getEventTitle(event: TraceEvent): string {
  if (event.type === 'network') {
    const payload = event.payload as any;
    return `${payload?.method ?? 'GET'} ${payload?.url ?? ''}`;
  }
  if (event.type === 'console') {
    const payload = event.payload as any;
    const args = payload?.args?.map((a: any) => String(a.value ?? '')).join(' ');
    return `${payload?.level ?? 'log'}: ${args || 'console message'}`;
  }
  if (event.type === 'action') {
    const payload = event.payload as any;
    return `User ${payload?.action ?? 'action'} on ${payload?.target?.nodeName ?? 'element'}`;
  }
  if (event.type === 'navigation') {
    const payload = event.payload as any;
    return `Navigated (${payload?.navigationType ?? 'load'}) to ${payload?.url ?? ''}`;
  }
  if (event.type === 'marker') {
    const payload = event.payload as any;
    return `Marker: ${payload?.note ?? 'Milestone'}`;
  }
  return event.type;
}

function createDefaultProjection(sessionId: string): ReviewProjection {
  return {
    session: {
      id: sessionId,
      sourceType: 'active_tab',
      startedAt: Date.now() - 60000,
      limits: { maxDurationMs: 3600000, maxStorageBytes: 104857600 },
      status: 'ready',
    },
    events: [
      {
        id: 'e1',
        type: 'network',
        metadata: {
          sessionId,
          sessionOffset: 1200,
          producerId: 'network',
          producerSequence: 0,
          calibrationId: 'cal-1',
          sourceEpoch: Date.now() - 58800,
          eventType: 'network',
        },
        payload: {
          api: 'fetch',
          method: 'GET',
          url: '/api/data',
          status: 200,
          outcome: 'success',
          requestHeaders: [],
          responseHeaders: [],
          startTime: 1000,
          endTime: 1200,
        },
      } as any,
      {
        id: 'e2',
        type: 'console',
        metadata: {
          sessionId,
          sessionOffset: 2500,
          producerId: 'console',
          producerSequence: 1,
          calibrationId: 'cal-1',
          sourceEpoch: Date.now() - 57500,
          eventType: 'console',
        },
        payload: {
          level: 'error',
          args: [{ type: 'string', value: 'Error: Not found' }],
          context: { available: false },
        },
      } as any,
    ],
    health: {
      isHealthy: true,
      streams: [],
    },
    mediaMetadata: undefined,
    markers: [],
    clockOffsetMs: 0,
  };
}
