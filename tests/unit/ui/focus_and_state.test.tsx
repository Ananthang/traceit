import {cleanup, render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test} from 'vitest';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../../src/ui/primitives/alert_dialog';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '../../../src/ui/primitives/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '../../../src/ui/primitives/popover';
import {Button} from '../../../src/ui/primitives/button';
import {Input} from '../../../src/ui/primitives/input';
import {Label} from '../../../src/ui/primitives/label';

/*
 * EXPERIENCE.md component contracts that the story's Tasks name explicitly:
 * focus return, safe initial focus, invalid values retained with a cause, and
 * a disabled control exposing its reason. These are behavioral, so they are
 * asserted through focus and accessible names rather than through markup.
 */
describe('focus movement and state exposure', () => {
  afterEach(() => {
    cleanup();
  });

  test('Dialog returns focus to its trigger on close', async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger>Open settings</DialogTrigger>
        <DialogContent>
          <DialogTitle>Settings</DialogTitle>
        </DialogContent>
      </Dialog>,
    );

    const trigger = screen.getByRole('button', {name: 'Open settings'});
    await user.click(trigger);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
    // Focus must land back where the user left it, not on <body>.
    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });

  test('Popover returns focus to its trigger on close', async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger>Show details</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Details</PopoverTitle>
        </PopoverContent>
      </Popover>,
    );

    const trigger = screen.getByRole('button', {name: 'Show details'});
    await user.click(trigger);
    expect(await screen.findByText('Details')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByText('Details')).toBeNull();
    });
    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });

  test('PopoverTitle renders a real heading', () => {
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Stream health</PopoverTitle>
        </PopoverContent>
      </Popover>,
    );
    // Typed as `h2` props, so it must actually be a heading — otherwise the
    // signature promises structure the popover does not have.
    expect(
      screen.getByRole('heading', {name: 'Stream health'}),
    ).toBeInTheDocument();
  });

  test('AlertDialog places initial focus on Cancel, not the destructive action', async () => {
    const user = userEvent.setup();
    render(
      <AlertDialog>
        <AlertDialogTrigger>Delete session</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete this session?</AlertDialogTitle>
          <AlertDialogDescription>
            Evidence is removed permanently.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );

    await user.click(screen.getByRole('button', {name: 'Delete session'}));
    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();

    // UX-95: the safe choice takes focus, so a stray Enter cannot destroy
    // evidence. This asserts focus, not DOM order — Radix focuses the cancel
    // element explicitly, so ordering alone would prove nothing.
    await waitFor(() => {
      expect(screen.getByRole('button', {name: 'Cancel'})).toHaveFocus();
    });
  });

  test('an invalid value is retained and its cause is announced', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Label htmlFor="session-name">Session name</Label>
        <Input
          id="session-name"
          defaultValue="!!"
          aria-invalid="true"
          aria-describedby="session-name-error"
        />
        <p id="session-name-error">Use letters, numbers, and dashes only.</p>
      </div>,
    );

    const field = screen.getByLabelText('Session name');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    // The rejected input is kept so the user can correct it rather than retype.
    expect(field).toHaveValue('!!');
    expect(field).toHaveAccessibleDescription(
      'Use letters, numbers, and dashes only.',
    );

    await user.clear(field);
    await user.type(field, 'run-42');
    expect(field).toHaveValue('run-42');
  });

  test('a disabled control exposes why it is unavailable', () => {
    render(
      <div>
        <Button disabled aria-describedby="start-reason">
          Start capture
        </Button>
        <p id="start-reason">Select at least one evidence stream first.</p>
      </div>,
    );

    const start = screen.getByRole('button', {name: 'Start capture'});
    expect(start).toBeDisabled();
    // A disabled control that gives no reason is a dead end for the user.
    expect(start).toHaveAccessibleDescription(
      'Select at least one evidence stream first.',
    );
  });

  test('asChild does not silently drop the disabled state', () => {
    render(
      <Button asChild disabled>
        <a href="/export">Export</a>
      </Button>,
    );
    const link = screen.getByRole('link', {name: 'Export'});
    // `disabled` is not a real attribute on an anchor, so without an ARIA
    // fallback the control would stay operable while appearing disabled.
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('data-disabled');
  });
});
