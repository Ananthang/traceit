import { render, screen, fireEvent } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { ActiveCaptureView } from '../../../../../src/app/popup/components/active_capture_view';

test('renders active capture details and handles clicks', () => {
  const session = { id: 's1', sourceType: 'display_picker' as const, startedAt: 1000, consentRevision: 1, coordinatorRevision: 1, limits: { maxDurationMs: 3600000, maxStorageBytes: 2147483648 } };
  const handleStop = vi.fn();
  const handleFocus = vi.fn();

  render(
    <ActiveCaptureView 
      session={session} 
      health={{ isHealthy: true, streams: [] }} 
      onStopRecording={handleStop} 
      onFocusControls={handleFocus} 
    />
  );

  expect(screen.getByText('Active Capture Session')).toBeDefined();
  expect(screen.getByText('display_picker')).toBeDefined();

  fireEvent.click(screen.getByText('Stop recording'));
  expect(handleStop).toHaveBeenCalled();

  fireEvent.click(screen.getByText('Focus recording controls'));
  expect(handleFocus).toHaveBeenCalled();
});
