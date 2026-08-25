/**
 * @vitest-environment jsdom
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { CaptureHealthPopover } from '../../../../src/ui/components/capture_health';

describe('CaptureHealthPopover', () => {
  afterEach(cleanup);

  test('renders healthy state correctly', () => {
    render(<CaptureHealthPopover health={{ isHealthy: true, streams: [{ streamId: 'console', status: 'healthy', lastEventTimeMs: null }] }} />);
    expect(screen.getByRole('button', { name: 'Capture health' }).textContent).toContain('Healthy');
  });

  test('renders degraded state correctly', () => {
    render(<CaptureHealthPopover health={{ isHealthy: false, streams: [{ streamId: 'network', status: 'degraded', lastEventTimeMs: null }] }} />);
    expect(screen.getByRole('button', { name: 'Capture health' }).textContent).toContain('Degraded');
  });
  
  test('renders stopped state when any stream is stopped', () => {
    render(<CaptureHealthPopover health={{ isHealthy: false, streams: [
      { streamId: 'console', status: 'healthy', lastEventTimeMs: null },
      { streamId: 'network', status: 'stopped', lastEventTimeMs: null }
    ] }} />);
    expect(screen.getByRole('button', { name: 'Capture health' }).textContent).toContain('Stopped');
  });
});
