import {
  PauseIcon,
  PlayIcon,
  SquareIcon,
  MapPinIcon,
  MoreVerticalIcon,
} from '../icons';
import {Button} from '../primitives/button';
import {cn} from '../primitives/cn';

import { CaptureHealthPopover, type CaptureHealthSummary } from './capture_health';

export interface RecorderControlBarProps {
  health?: CaptureHealthSummary | null;
  elapsedTimeMs: number;
  isPaused: boolean;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onMarker: () => void;
  onMoreOptions?: () => void;
  className?: string;
}

function formatTime(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export function RecorderControlBar({
  elapsedTimeMs,
  isPaused,
  onPause,
  onResume,
  onStop,
  onMarker,
  onMoreOptions,
  health,
  className,
}: RecorderControlBarProps) {
  return (
    <div
      className={cn(
        "flex h-12 w-[320px] items-center justify-between rounded-full bg-hud-surface px-4 text-hud-foreground shadow-lg ring-1 ring-hud-border",
        className
      )}
      role="toolbar"
      aria-label="Recording controls"
    >
      <div className="flex items-center space-x-2">
        <CaptureHealthPopover health={health || null} />
        <output
          name="Elapsed recording time"
          aria-live="off"
          className="font-mono text-sm font-medium tabular-nums"
        >
          {formatTime(elapsedTimeMs)}
        </output>
      </div>

      <div className="flex items-center space-x-1">
        {isPaused ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full text-hud-muted-foreground hover:bg-hud-surface-subtle hover:text-hud-foreground"
            onClick={onResume}
            aria-label="Resume recording"
            title="Resume recording"
          >
            <PlayIcon className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full text-hud-muted-foreground hover:bg-hud-surface-subtle hover:text-hud-foreground"
            onClick={onPause}
            aria-label="Pause recording"
            title="Pause recording"
          >
            <PauseIcon className="h-4 w-4" />
          </Button>
        )}

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-full text-hud-muted-foreground hover:bg-hud-surface-subtle hover:text-hud-foreground"
          onClick={onMarker}
          aria-label="Add marker"
          title="Add marker"
        >
          <MapPinIcon className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-full text-hud-muted-foreground hover:bg-destructive/20 hover:text-destructive"
          onClick={onStop}
          aria-label="Stop recording"
          title="Stop recording"
        >
          <SquareIcon className="h-4 w-4 fill-current" />
        </Button>

        {onMoreOptions && (
          <>
            <div className="mx-1 h-4 w-px bg-hud-border" aria-hidden="true" />
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full text-hud-muted-foreground hover:bg-hud-surface-subtle hover:text-hud-foreground"
              onClick={onMoreOptions}
              aria-label="More options"
              title="More options"
            >
              <MoreVerticalIcon className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
