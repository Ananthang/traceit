import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test} from 'vitest';

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../../../../src/ui/primitives/sheet';

describe('Sheet primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('opens via trigger and closes with Escape', async () => {
    const user = userEvent.setup();
    render(
      <Sheet>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Title</SheetTitle>
            <SheetDescription>Description</SheetDescription>
          </SheetHeader>
          <SheetFooter>Footer</SheetFooter>
        </SheetContent>
      </Sheet>,
    );
    await user.click(screen.getByRole('button', {name: 'Open'}));
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByText('Title')).not.toBeInTheDocument();
  });

  test('SheetContent default side right', () => {
    render(
      <Sheet defaultOpen>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>t</SheetTitle>
            <SheetDescription>d</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>,
    );
    expect(screen.getByText('t')).toBeInTheDocument();
  });

  test('SheetContent renders each side variant', () => {
    for (const side of ['top', 'right', 'bottom', 'left'] as const) {
      const {unmount} = render(
        <Sheet defaultOpen>
          <SheetContent side={side} showCloseButton={false}>
            <SheetHeader>
              <SheetTitle>t</SheetTitle>
              <SheetDescription>d</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>,
      );
      expect(screen.getByText('t')).toBeInTheDocument();
      unmount();
    }
  });

  test('SheetContent hides close button when showCloseButton=false', () => {
    render(
      <Sheet defaultOpen>
        <SheetContent showCloseButton={false}>
          <SheetHeader>
            <SheetTitle>t</SheetTitle>
            <SheetDescription>d</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>,
    );
    expect(
      screen.queryByRole('button', {name: 'Close'}),
    ).not.toBeInTheDocument();
  });

  test('SheetContent renders close button by default which dismisses', async () => {
    const user = userEvent.setup();
    render(
      <Sheet defaultOpen>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>t</SheetTitle>
            <SheetDescription>d</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>,
    );
    await user.click(screen.getByRole('button', {name: 'Close'}));
    expect(screen.queryByText('t')).not.toBeInTheDocument();
  });

  test('SheetContent, Header, Footer, Title, Description merge classNames', () => {
    render(
      <Sheet defaultOpen>
        <SheetContent className="content-extra">
          <SheetHeader className="header-extra">
            <SheetTitle className="title-extra">t</SheetTitle>
            <SheetDescription className="desc-extra">d</SheetDescription>
          </SheetHeader>
          <SheetFooter className="footer-extra">f</SheetFooter>
        </SheetContent>
      </Sheet>,
    );
    expect(screen.getByText('t').className).toContain('title-extra');
    expect(screen.getByText('d').className).toContain('desc-extra');
    expect(screen.getByText('f').className).toContain('footer-extra');
  });

  test('SheetTrigger carries data-slot when inside Sheet', () => {
    const {container} = render(
      <Sheet>
        <SheetTrigger>Open</SheetTrigger>
      </Sheet>,
    );
    expect(
      container.querySelector('[data-slot="sheet-trigger"]'),
    ).not.toBeNull();
  });

  test('SheetClose renders and dismisses dialog when clicked', async () => {
    const user = userEvent.setup();
    render(
      <Sheet defaultOpen>
        <SheetContent showCloseButton={false}>
          <SheetHeader>
            <SheetTitle>t</SheetTitle>
            <SheetDescription>d</SheetDescription>
          </SheetHeader>
          <SheetClose asChild>
            <button type="button">Confirm close</button>
          </SheetClose>
        </SheetContent>
      </Sheet>,
    );
    await user.click(screen.getByRole('button', {name: 'Confirm close'}));
    expect(screen.queryByText('t')).not.toBeInTheDocument();
  });
});
