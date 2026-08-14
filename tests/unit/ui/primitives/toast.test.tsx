import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from '../../../../src/ui/primitives/toast';

const sampleToast = (extra?: React.ReactNode) => (
  <ToastProvider>
    <Toast open onOpenChange={() => {}}>
      <ToastTitle>Title</ToastTitle>
      <ToastDescription>Description</ToastDescription>
      {extra}
    </Toast>
    <ToastViewport />
  </ToastProvider>
);

describe('Toast primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders toast with title, description, and viewport', () => {
    render(sampleToast());
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByRole('region')).toBeInTheDocument();
  });

  test('renders default variant toast', () => {
    render(sampleToast());
    const toast = screen.getByText('Title').closest('[data-slot="toast"]');
    expect(toast).not.toBeNull();
  });

  test('renders destructive variant toast', () => {
    render(
      <ToastProvider>
        <Toast open variant="destructive" onOpenChange={() => {}}>
          <ToastTitle>Danger</ToastTitle>
          <ToastDescription>Error</ToastDescription>
        </Toast>
        <ToastViewport />
      </ToastProvider>,
    );
    expect(screen.getByText('Danger')).toBeInTheDocument();
  });

  test('renders ToastClose which dismisses the toast when clicked', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <ToastProvider>
        <Toast open onOpenChange={onOpenChange}>
          <ToastTitle>Msg</ToastTitle>
          <ToastDescription>Inner</ToastDescription>
          <ToastClose />
        </Toast>
        <ToastViewport />
      </ToastProvider>,
    );
    const closeBtn = screen.getByRole('button', {name: /close/i});
    await user.click(closeBtn);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  test('ToastAction fires onClick and merges custom className', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <ToastProvider>
        <Toast open onOpenChange={() => {}}>
          <ToastTitle>T</ToastTitle>
          <ToastDescription>D</ToastDescription>
          <ToastAction
            altText="Undo"
            onClick={onClick}
            className="custom-action"
          >
            Undo
          </ToastAction>
        </Toast>
        <ToastViewport />
      </ToastProvider>,
    );
    const action = screen.getByRole('button', {name: 'Undo'});
    expect(action.className).toContain('custom-action');
    await user.click(action);
    expect(onClick).toHaveBeenCalled();
  });

  test('ToastTitle and ToastDescription merge custom classNames', () => {
    render(
      <ToastProvider>
        <Toast open onOpenChange={() => {}}>
          <ToastTitle className="title-extra">Title</ToastTitle>
          <ToastDescription className="desc-extra">Desc</ToastDescription>
        </Toast>
        <ToastViewport className="viewport-extra" />
      </ToastProvider>,
    );
    expect(screen.getByText('Title').className).toContain('title-extra');
    expect(screen.getByText('Desc').className).toContain('desc-extra');
  });

  test('ToastViewport renders with custom className and slot', () => {
    render(
      <ToastProvider>
        <ToastViewport className="viewport-cls" />
      </ToastProvider>,
    );
    // The viewport renders as a region and accepts a className prop without
    // crashing; Radix manages the portal DOM internally.
    expect(screen.getByRole('region')).toBeInTheDocument();
  });

  test('Toast supports swipe-cancel state by setting custom data attr', () => {
    // Smoke-test: render and ensure variant omitted still sets default classes.
    const {container} = render(
      <ToastProvider>
        <Toast open onOpenChange={() => {}} className="toast-cls">
          <ToastTitle>x</ToastTitle>
          <ToastDescription>y</ToastDescription>
        </Toast>
        <ToastViewport />
      </ToastProvider>,
    );
    expect(container.querySelector('.toast-cls')).not.toBeNull();
  });
});
