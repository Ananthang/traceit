export interface PlaybackControlBarProps {
  isPlaying?: boolean;
  currentTime?: number;
  duration?: number;
  onPlay?: () => void;
  onPause?: () => void;
  onSeek?: (time: number) => void;
  onPreviousEvent?: () => void;
  onNextEvent?: () => void;
  playbackRate?: number;
  onPlaybackRateChange?: (rate: number) => void;
  volume?: number;
  onVolumeChange?: (volume: number) => void;
  onToggleFullscreen?: () => void;
  hasCaptions?: boolean;
}

export function PlaybackControlBar({
  isPlaying = false,
  currentTime = 0,
  duration = 0,
  onPlay,
  onPause,
  onSeek,
  onPreviousEvent,
  onNextEvent,
  playbackRate = 1,
  onPlaybackRateChange,
  volume = 1,
  onVolumeChange,
  onToggleFullscreen,
  hasCaptions = false,
}: PlaybackControlBarProps) {
  return (
    <div
      className="h-12 border-t border-border flex items-center px-4 gap-3 bg-surface text-foreground"
      role="toolbar"
      aria-label="Playback controls"
    >
      <button
        type="button"
        onClick={isPlaying ? onPause : onPlay}
        aria-label={isPlaying ? 'Pause' : 'Play'}
        className="h-8 px-3 rounded-md hover:bg-muted font-medium text-sm transition-colors"
      >
        {isPlaying ? 'Pause' : 'Play'}
      </button>

      <button
        type="button"
        onClick={onPreviousEvent}
        aria-label="Previous event"
        title="Previous event"
        className="h-8 px-2 rounded-md hover:bg-muted text-sm transition-colors"
      >
        Previous event
      </button>

      <button
        type="button"
        onClick={onNextEvent}
        aria-label="Next event"
        title="Next event"
        className="h-8 px-2 rounded-md hover:bg-muted text-sm transition-colors"
      >
        Next event
      </button>

      <div className="flex-1 flex items-center gap-2">
        <label htmlFor="playback-seek" className="sr-only">
          Seek
        </label>
        <input
          id="playback-seek"
          type="range"
          min={0}
          max={duration > 0 ? duration : 100}
          step={0.1}
          value={currentTime}
          onChange={(e) => onSeek?.(Number(e.target.value))}
          aria-label="Seek"
          className="w-full cursor-pointer"
        />
      </div>

      <output name="Playback position" aria-label="Playback position" className="font-mono text-sm whitespace-nowrap">
        {currentTime.toFixed(1)}s{duration > 0 ? ` / ${duration.toFixed(1)}s` : ''}
      </output>

      <div className="flex items-center gap-1">
        <label htmlFor="playback-speed" className="sr-only">
          Speed
        </label>
        <select
          id="playback-speed"
          aria-label="Speed"
          value={playbackRate}
          onChange={(e) => onPlaybackRateChange?.(Number(e.target.value))}
          className="h-8 rounded-md bg-muted px-2 text-sm"
        >
          <option value={0.5}>0.5x</option>
          <option value={1}>1x</option>
          <option value={1.5}>1.5x</option>
          <option value={2}>2x</option>
        </select>
      </div>

      <div className="flex items-center gap-1">
        <label htmlFor="playback-volume" className="sr-only">
          Volume
        </label>
        <input
          id="playback-volume"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => onVolumeChange?.(Number(e.target.value))}
          aria-label="Volume"
          className="w-16 cursor-pointer"
        />
      </div>

      <button
        type="button"
        onClick={onToggleFullscreen}
        aria-label="Full screen"
        title="Full screen"
        className="h-8 px-2 rounded-md hover:bg-muted text-sm transition-colors whitespace-nowrap"
      >
        Full screen
      </button>

      <div
        className="text-xs text-muted-foreground whitespace-nowrap"
        aria-label="Captions and transcripts"
      >
        {hasCaptions ? 'Captions available' : 'No captions/transcripts'}
      </div>
    </div>
  );
}

