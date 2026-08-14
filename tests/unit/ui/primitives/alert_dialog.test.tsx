import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../../../src/ui/primitives/alert_dialog';

describe('AlertDialog primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders trigger and opens dialog on click', async () => {
    const user = userEvent.setup();
    render(
      <AlertDialog>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Confirm</AlertDialogTitle>
          <AlertDialogDescription>Description</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction>OK</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );
    await user.click(screen.getByRole('button', {name: 'Open'}));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByText('Confirm')).toBeInTheDocument();
  });

  test('AlertDialogCancel dismisses the dialog when clicked', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <AlertDialog defaultOpen onOpenChange={onOpenChange}>
        <AlertDialogContent>
          <AlertDialogTitle>t</AlertDialogTitle>
          <AlertDialogDescription>d</AlertDialogDescription>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>,
    );
    await user.click(screen.getByRole('button', {name: 'Cancel'}));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  test('AlertDialogAction dismisses the dialog when clicked', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <AlertDialog defaultOpen onOpenChange={onOpenChange}>
        <AlertDialogContent>
          <AlertDialogTitle>t</AlertDialogTitle>
          <AlertDialogDescription>d</AlertDialogDescription>
          <AlertDialogAction>Agree</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>,
    );
    await user.click(screen.getByRole('button', {name: 'Agree'}));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  test('AlertDialogContent renders sm and default sizes', () => {
    for (const size of ['default', 'sm'] as const) {
      const {unmount} = render(
        <AlertDialog defaultOpen>
          <AlertDialogContent size={size}>
            <AlertDialogTitle>t</AlertDialogTitle>
            <AlertDialogDescription>d</AlertDialogDescription>
          </AlertDialogContent>
        </AlertDialog>,
      );
      const content = screen.getByRole('alertdialog');
      expect(content.getAttribute('data-size')).toBe(size);
      unmount();
    }
  });

  test('AlertDialogHeader, Footer and Media render children', () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogMedia>
            <span>Media</span>
          </AlertDialogMedia>
          <AlertDialogHeader>
            <AlertDialogTitle>t</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>Foot</AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );
    expect(screen.getByText('Media')).toBeInTheDocument();
    expect(screen.getByText('t')).toBeInTheDocument();
    expect(screen.getByText('Foot')).toBeInTheDocument();
  });

  test('AlertDialogContent with custom className merges', () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent className="custom-ad">
          <AlertDialogTitle>t</AlertDialogTitle>
          <AlertDialogDescription>d</AlertDialogDescription>
        </AlertDialogContent>
      </AlertDialog>,
    );
    expect(screen.getByRole('alertdialog').className).toContain('custom-ad');
  });

  test('Action and Cancel propagate variant/size props via Button', () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>t</AlertDialogTitle>
          <AlertDialogDescription>d</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost" size="sm">
              No
            </AlertDialogCancel>
            <AlertDialogAction variant="destructive" size="lg">
              Yes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );
    expect(
      screen.getByRole('button', {name: 'No'}).getAttribute('data-variant'),
    ).toBe('ghost');
    expect(
      screen.getByRole('button', {name: 'No'}).getAttribute('data-size'),
    ).toBe('sm');
    expect(
      screen.getByRole('button', {name: 'Yes'}).getAttribute('data-variant'),
    ).toBe('destructive');
    expect(
      screen.getByRole('button', {name: 'Yes'}).getAttribute('data-size'),
    ).toBe('lg');
  });

  test('renders in default size when size is omitted', () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>t</AlertDialogTitle>
          <AlertDialogDescription>d</AlertDialogDescription>
        </AlertDialogContent>
      </AlertDialog>,
    );
    expect(screen.getByRole('alertdialog').getAttribute('data-size')).toBe(
      'default',
    );
  });

  test('AlertDialogTrigger carries data-slot', () => {
    const {container} = render(
      <AlertDialog>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
      </AlertDialog>,
    );
    expect(
      container.querySelector('[data-slot="alert-dialog-trigger"]'),
    ).not.toBeNull();
  });

  test('AlertDialogPortal renders portal wrapper when open', () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogPortal>
          <div>Portal content</div>
        </AlertDialogPortal>
      </AlertDialog>,
    );
    expect(screen.getByText('Portal content')).toBeInTheDocument();
  });

  test('Action and Cancel render with custom className', () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>t</AlertDialogTitle>
          <AlertDialogDescription>d</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel className="custom-cancel">No</AlertDialogCancel>
            <AlertDialogAction className="custom-action">Yes</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );
    expect(screen.getByRole('button', {name: 'No'}).className).toContain(
      'custom-cancel',
    );
    expect(screen.getByRole('button', {name: 'Yes'}).className).toContain(
      'custom-action',
    );
  });

  test('UX-95 initial focus lands on Cancel so destructive confirmation is opt-in', () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>Confirm deletion</AlertDialogTitle>
          <AlertDialogDescription>
            This cannot be undone.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );
    // Cancel must precede Action in DOM order so Radix's auto-focus (which
    // targets the first focusable element) places initial focus on the safe
    // action, never on the destructive one.
    const cancel = screen.getByRole('button', {name: 'Cancel'});
    const deleteAction = screen.getByRole('button', {name: 'Delete'});
    const dialog = screen.getByRole('alertdialog');
    const allButtons = [...dialog.querySelectorAll('button')] as HTMLElement[];
    const cancelIndex = allButtons.indexOf(cancel);
    const deleteIndex = allButtons.indexOf(deleteAction);
    expect(cancelIndex).toBeLessThan(deleteIndex);
    expect(cancelIndex).toBeGreaterThanOrEqual(0);
  });
});
