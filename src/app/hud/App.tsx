import { useState, useEffect, useCallback } from 'react';
import { RecorderControlBar } from '../../ui/components';
import { HudClient, type HudState, type HudCommand } from '../../infrastructure/chrome/content-bridge/hud_client';

export function HudApp() {
  const [client] = useState(() => new HudClient());
  const [state, setState] = useState<HudState & { currentOffset?: number }>({
    isActive: false,
    isPaused: false,
    sessionOffsetAtCalibration: 0,
    sourceEpoch: Date.now(),
    health: null
  });
  
  const [position, setPosition] = useState({ x: 16, y: 16 });
  const [, setPendingCommand] = useState<HudCommand | null>(null);
  const [commandError, setCommandError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState<string>('');

  useEffect(() => {
    void client.getState().then(setState).catch(console.error);
    const unsubscribe = client.subscribe(setState);
    return unsubscribe;
  }, [client]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        setPosition(prev => {
          let newX = prev.x;
          let newY = prev.y;
          const step = e.shiftKey ? 10 : 1;
          if (e.key === 'ArrowLeft') newX -= step;
          if (e.key === 'ArrowRight') newX += step;
          if (e.key === 'ArrowUp') newY -= step;
          if (e.key === 'ArrowDown') newY += step;
          
          const hudWidth = 320;
          const hudHeight = 48;
          const safeMargin = 16;
          
          newX = Math.max(safeMargin, Math.min(newX, window.innerWidth - hudWidth - safeMargin));
          newY = Math.max(safeMargin, Math.min(newY, window.innerHeight - hudHeight - safeMargin));
          return { x: newX, y: newY };
        });
        e.preventDefault();
      } else if (e.key === 'Home') {
        setPosition({ x: 16, y: 16 });
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCommand = useCallback(async (cmd: HudCommand) => {
    setPendingCommand(cmd);
    setCommandError(null);
    setAnnouncement(`Executing ${cmd}...`);
    try {
      const success = await client.sendCommand(cmd);
      if (!success) {
        setCommandError(`Failed to execute ${cmd}. Please try again.`);
        setAnnouncement(`Error: ${cmd} action failed.`);
      } else {
        setAnnouncement(`${cmd} action successful.`);
      }
    } catch (err: any) {
      setCommandError(`Failed to execute ${cmd}: ${err?.message || 'Unknown error'}`);
      setAnnouncement(`Error: ${cmd} action failed.`);
    } finally {
      setPendingCommand(null);
    }
  }, [client]);

  if (!state.isActive) {
    return null;
  }

  const elapsed = state.currentOffset !== undefined 
    ? state.currentOffset
    : (state.isPaused ? state.sessionOffsetAtCalibration : state.sessionOffsetAtCalibration);

  return (
    <div 
      style={{ position: 'fixed', left: position.x, top: position.y, zIndex: 2147483647 }}
      role="region"
      aria-label="Recording controls overlay"
    >
      <RecorderControlBar
        elapsedTimeMs={Math.max(0, elapsed)}
        isPaused={state.isPaused}
        onPause={() => void handleCommand('PAUSE')}
        onResume={() => void handleCommand('RESUME')}
        onStop={() => void handleCommand('STOP')}
        onMarker={() => void handleCommand('MARKER')}
        health={state.health}
      />
      {commandError && (
        <div className="mt-2 rounded bg-destructive px-3 py-2 text-sm text-destructive-foreground shadow" role="alert">
          {commandError}
        </div>
      )}
      <div aria-live="assertive" className="sr-only">
        {announcement}
      </div>
    </div>
  );
}

