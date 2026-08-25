/**
 * @vitest-environment jsdom
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { ReviewWorkspace } from '../../../../../src/app/workspace/review';

describe('ReviewWorkspace', () => {
  afterEach(cleanup);

  test('renders review workspace components', () => {
    render(<ReviewWorkspace sessionId="test-session" />);
    
    // Checks that the video element exists without controls
    const video = document.querySelector('video');
    expect(video).toBeTruthy();
    expect(video?.hasAttribute('controls')).toBe(false);
    
    // Checks that the playback controls exist
    expect(screen.getByRole('toolbar', { name: 'Playback controls' })).toBeTruthy();
    
    // Checks that the evidence grid exists
    expect(screen.getByRole('grid', { name: 'Evidence' })).toBeTruthy();
  });
});
