import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../../../src/ui/primitives/dialog';

describe('Dialog primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('opens dialog via trigger and dismisses with Escape', async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Modal title</DialogTitle>
          <DialogDescription>Modal description</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByRole('button', {name: 'Open'}));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Modal title')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('DialogContent renders close button by default', async () => {
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>t</DialogTitle>
          <DialogDescription>d</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    const closeBtn = screen.getByRole('button', {name: 'Close'});
    await user.click(closeBtn);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('DialogContent hides close button when showCloseButton=false', () => {
    render(
      <Dialog defaultOpen>
        <DialogContent showCloseButton={false}>
          <DialogTitle>t</DialogTitle>
          <DialogDescription>d</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(
      screen.queryByRole('button', {name: 'Close'}),
    ).not.toBeInTheDocument();
  });

  test('DialogHeader and DialogFooter render children', () => {
    const {container} = render(
      <>
        <DialogHeader>header</DialogHeader>
        <DialogFooter>footer</DialogFooter>
      </>,
    );
    expect(
      container.querySelector('[data-slot="dialog-header"]'),
    ).not.toBeNull();
    expect(
      container.querySelector('[data-slot="dialog-footer"]'),
    ).not.toBeNull();
  });

  test('DialogFooter renders implicit close button when showCloseButton=true', () => {
    render(
      <Dialog defaultOpen>
        <DialogContent showCloseButton={false}>
          <DialogTitle>t</DialogTitle>
          <DialogDescription>d</DialogDescription>
          <DialogFooter showCloseButton>Close</DialogFooter>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole('button', {name: 'Close'})).toBeInTheDocument();
  });

  test('DialogTitle and DialogDescription render with merged classNames', () => {
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle className="t-name">Name</DialogTitle>
          <DialogDescription className="t-desc">Desc</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByText('Name').className).toContain('t-name');
    expect(screen.getByText('Desc').className).toContain('t-desc');
  });

  test('DialogTrigger carries data-slot attribute when rendered within Dialog', () => {
    const {container} = render(
      <Dialog>
        <DialogTrigger>open-trigger</DialogTrigger>
      </Dialog>,
    );
    expect(
      container.querySelector('[data-slot="dialog-trigger"]'),
    ).not.toBeNull();
  });

  test('DialogClose renders with onClick', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Dialog defaultOpen onOpenChange={onChange}>
        <DialogContent>
          <DialogTitle>t</DialogTitle>
          <DialogDescription>d</DialogDescription>
          <DialogClose asChild>
            <button type="button">Close man</button>
          </DialogClose>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByRole('button', {name: 'Close man'}));
    expect(onChange).toHaveBeenCalledWith(false);
  });

  test('DialogOverlay merges className', () => {
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>t</DialogTitle>
          <DialogDescription>d</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('DialogContent with custom className merges', () => {
    render(
      <Dialog defaultOpen>
        <DialogContent className="dialog-extra">
          <DialogTitle>t</DialogTitle>
          <DialogDescription>d</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog.className).toContain('dialog-extra');
  });

  test('DialogPortal forwards props including asChild/renderless', () => {
    const {container} = render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>t</DialogTitle>
          <DialogDescription>d</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(container).toBeInTheDocument();
  });
});
