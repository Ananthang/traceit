/**
 * @vitest-environment jsdom
 */
import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
afterEach(cleanup);
import { RecorderControlBar } from '../../../../src/ui/components/recorder_control_bar';

describe('RecorderControlBar', () => {
  test('renders correctly when recording', () => {
    const onPause = vi.fn();
    render(
      <RecorderControlBar
        elapsedTimeMs={65000}
        isPaused={false}
        onPause={onPause}
        onResume={vi.fn()}
        onStop={vi.fn()}
        onMarker={vi.fn()}
      />
    );
    
    expect(screen.getByText('01:05')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Pause recording' })).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Resume recording' })).toBeNull();
    
    fireEvent.click(screen.getByRole('button', { name: 'Pause recording' }));
    expect(onPause).toHaveBeenCalled();
  });

  test('renders correctly when paused', () => {
    const onResume = vi.fn();
    render(
      <RecorderControlBar
        elapsedTimeMs={65000}
        isPaused={true}
        onPause={vi.fn()}
        onResume={onResume}
        onStop={vi.fn()}
        onMarker={vi.fn()}
      />
    );
    
    expect(screen.getByRole('button', { name: 'Resume recording' })).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Pause recording' })).toBeNull();
    
    fireEvent.click(screen.getByRole('button', { name: 'Resume recording' }));
    expect(onResume).toHaveBeenCalled();
  });
});
