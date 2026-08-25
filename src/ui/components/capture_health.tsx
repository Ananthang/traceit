import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../primitives/popover';
import { Button } from '../primitives/button';
import { CheckIcon, ActivityIcon, XIcon, CircleIcon } from '../icons';
import { cn } from '../primitives/cn';

export type StreamStatus = 'healthy' | 'degraded' | 'stopped' | 'not_started';

export interface StreamHealth {
  streamId: string; // 'console' | 'network' | 'action' | 'media' | etc.
  status: StreamStatus;
  lastEventTimeMs: number | null;
  failureCause?: string;
}

export interface CaptureHealthSummary {
  isHealthy: boolean;
  streams: StreamHealth[];
}

export interface CaptureHealthPopoverProps {
  health: CaptureHealthSummary | null;
}

export function StateIndicator({ status, className }: { status: StreamStatus, className?: string }) {
  switch (status) {
    case 'healthy':
      return <CheckIcon className={cn("text-success", className)} />;
    case 'degraded':
      return <ActivityIcon className={cn("text-warning", className)} />;
    case 'stopped':
      return <XIcon className={cn("text-destructive", className)} />;
    default:
      return <CircleIcon className={cn("text-muted-foreground", className)} />;
  }
}

function formatTime(ms: number | null) {
  if (ms === null) return 'No events';
  return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function CaptureHealthPopover({ health }: CaptureHealthPopoverProps) {
  if (!health) {
    return (
      <>
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          Capture health unavailable
        </div>
        <Button variant="ghost" size="sm" className="h-8 text-muted-foreground" disabled aria-label="Capture health unavailable">
          <CircleIcon className="h-4 w-4 mr-2" /> Unknown
        </Button>
      </>
    );
  }

  const overallStatus: StreamStatus = health.isHealthy ? 'healthy' : health.streams.some(s => s.status === 'stopped') ? 'stopped' : 'degraded';
  const liveAnnouncement = `Overall capture status: ${overallStatus}. ${health.streams.map(s => `${s.streamId} is ${s.status.replace('_', ' ')}`).join('. ')}`;

  return (
    <>
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>
      <Popover>
        <PopoverTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className={cn("h-8 px-2 font-medium",
              overallStatus === 'healthy' ? "text-success hover:text-success/80" :
              overallStatus === 'stopped' ? "text-destructive hover:text-destructive/80" :
              "text-warning hover:text-warning/80"
            )}
            aria-label="Capture health"
          >
            <StateIndicator status={overallStatus} className="h-4 w-4 mr-2" />
            <span>{overallStatus === 'healthy' ? 'Healthy' : overallStatus === 'degraded' ? 'Degraded' : 'Stopped'}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 bg-popover border-border text-popover-foreground" align="end" sideOffset={16}>
          <div className="space-y-4">
            <h4 className="font-semibold leading-none">Stream Status</h4>
            <div className="grid gap-3">
              {health.streams.length === 0 ? (
                <p className="text-sm text-muted-foreground">No streams configured</p>
              ) : (
                health.streams.map((s) => (
                  <div key={s.streamId} className="flex flex-col gap-1 rounded-sm border border-border bg-muted/40 p-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium capitalize flex items-center gap-2">
                        <StateIndicator status={s.status} className="h-4 w-4" />
                        <span>{s.streamId}</span>
                        <span className="text-xs text-muted-foreground capitalize">({s.status.replace('_', ' ')})</span>
                      </span>
                      <span className="text-xs text-muted-foreground">{formatTime(s.lastEventTimeMs)}</span>
                    </div>
                    {s.failureCause && (
                      <p className="text-xs text-warning pl-6">{s.failureCause}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
