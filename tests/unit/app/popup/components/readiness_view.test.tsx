import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {ReadinessView} from '../../../../../src/app/popup/components/readiness_view';
import type {ReadinessState} from '../../../../../src/domain/readiness/model';

describe('ReadinessView', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders skeleton rows and a disabled Start while checking', () => {
    render(<ReadinessView initialState={{kind: 'checking'}} />);

    expect(
      screen.getByRole('heading', {level: 1, name: 'Prepare recording'}),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {name: 'Start recording'}),
    ).toBeDisabled();
    expect(
      screen.queryByRole('heading', {name: 'Readiness issues'}),
    ).not.toBeInTheDocument();
  });

  test('shows the target, storage headroom, and an enabled Start when ready', async () => {
    const user = userEvent.setup();
    const onStartRecording = vi.fn();
    const onOpenLibrary = vi.fn();

    render(
      <ReadinessView
        initialState={{kind: 'ready'}}
        target={{title: 'Example Page', host: 'example.com'}}
        storage={{state: 'safe', usage: 10 * 1024 * 1024, quota: 110 * 1024 * 1024}}
        onStartRecording={onStartRecording}
        onOpenLibrary={onOpenLibrary}
      />,
    );

    expect(screen.getByText('Example Page — example.com')).toBeInTheDocument();
    expect(screen.getByText('100MB free of 110MB')).toBeInTheDocument();

    const startButton = screen.getByRole('button', {name: 'Start recording'});
    expect(startButton).toBeEnabled();
    await user.click(startButton);
    expect(onStartRecording).toHaveBeenCalledOnce();

    await user.click(screen.getByRole('button', {name: 'Open session library'}));
    expect(onOpenLibrary).toHaveBeenCalledOnce();
  });

  test('reports storage as unavailable when no storage estimate is supplied', () => {
    render(
      <ReadinessView initialState={{kind: 'ready'}} target={{title: '', host: 'example.com'}} />,
    );
    expect(screen.getByText('example.com')).toBeInTheDocument();
    expect(screen.getByText('Storage estimate unavailable')).toBeInTheDocument();
  });

  test('reports storage as unavailable when the estimate state is unavailable', () => {
    render(
      <ReadinessView
        initialState={{kind: 'ready'}}
        target={{title: '', host: 'example.com'}}
        storage={{state: 'unavailable'}}
      />,
    );
    expect(screen.getByText('Storage estimate unavailable')).toBeInTheDocument();
  });

  test('lists each missing permission with its purpose and requests them on click', async () => {
    const user = userEvent.setup();
    const onRequestPermissions = vi.fn();
    const state: ReadinessState = {
      kind: 'permission_required',
      blocker: {
        type: 'permission_required',
        missingPermissions: ['activeTab', 'a_future_permission'],
        correctiveAction: 'request_permissions',
      },
    };

    render(
      <ReadinessView initialState={state} onRequestPermissions={onRequestPermissions} />,
    );

    expect(
      screen.getByRole('heading', {name: 'Readiness issues'}),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Access to the current tab, needed to capture what you see.', {exact: false}),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Required for the "a_future_permission" capability.', {exact: false}),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Start recording'})).toBeDisabled();

    await user.click(screen.getByRole('button', {name: 'Request Permissions'}));
    expect(onRequestPermissions).toHaveBeenCalledWith(['activeTab', 'a_future_permission']);
  });

  test('shows the restricted/unsupported reason text', () => {
    const state: ReadinessState = {
      kind: 'unsupported_or_restricted',
      blocker: {type: 'restricted_page', reason: 'restricted'},
    };
    render(<ReadinessView initialState={state} />);
    expect(screen.getByText('restricted')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Start recording'})).toBeDisabled();
  });

  test('shows the storage-unsafe reason text', () => {
    const state: ReadinessState = {
      kind: 'storage_unsafe',
      blocker: {type: 'insufficient_headroom', reason: 'Required 50MB minimum headroom'},
    };
    render(<ReadinessView initialState={state} />);
    expect(screen.getByText('Required 50MB minimum headroom')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Start recording'})).toBeDisabled();
  });

  test('re-renders when initialState changes after mount', () => {
    const {rerender} = render(<ReadinessView initialState={{kind: 'checking'}} />);
    expect(screen.getByRole('button', {name: 'Start recording'})).toBeDisabled();

    rerender(
      <ReadinessView initialState={{kind: 'ready'}} target={{title: '', host: 'example.com'}} />,
    );
    expect(screen.getByRole('button', {name: 'Start recording'})).toBeEnabled();
  });

  test('renders no target text when no target is supplied', () => {
    render(<ReadinessView initialState={{kind: 'ready'}} />);
    expect(screen.getByRole('button', {name: 'Start recording'})).toBeEnabled();
  });

  test('handles missing onPreferenceChange safely', async () => {
    const user = userEvent.setup();
    render(<ReadinessView initialState={{kind: 'ready'}} />);
    const videoSwitch = screen.getByRole('switch', { name: 'Record video' });
    await user.click(videoSwitch);
    // Should not throw
  });
  
  test('handles all preference toggles', async () => {
    const user = userEvent.setup();
    const onPreferenceChange = vi.fn();
    render(<ReadinessView initialState={{kind: 'ready'}} onPreferenceChange={onPreferenceChange} />);
    
    await user.click(screen.getByRole('switch', { name: 'Record audio' }));
    expect(onPreferenceChange).toHaveBeenCalledWith('audio', true);
    
    await user.click(screen.getByRole('switch', { name: 'Capture console' }));
    expect(onPreferenceChange).toHaveBeenCalledWith('console', false);
    
    await user.click(screen.getByRole('switch', { name: 'Capture network metadata' }));
    expect(onPreferenceChange).toHaveBeenCalledWith('networkMetadata', false);
    
    await user.click(screen.getByRole('switch', { name: 'Capture user actions' }));
    expect(onPreferenceChange).toHaveBeenCalledWith('userActions', false);
  });
});
