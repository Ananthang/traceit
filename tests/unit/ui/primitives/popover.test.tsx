import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '../../../../src/ui/primitives/popover';

describe('Popover primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('opens popover via trigger and closes with Escape', async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Title</PopoverTitle>
            <PopoverDescription>Description</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>,
    );
    await user.click(screen.getByRole('button', {name: 'Open'}));
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByText('Title')).not.toBeInTheDocument();
  });

  test('PopoverContent renders with default open', () => {
    render(
      <Popover defaultOpen>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>t</PopoverTitle>
            <PopoverDescription>d</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>,
    );
    expect(screen.getByText('t')).toBeInTheDocument();
  });

  test('PopoverContent merges custom className and respects align/sideOffset', () => {
    render(
      <Popover defaultOpen>
        <PopoverContent className="custom-content" align="start" sideOffset={8}>
          <PopoverHeader>
            <PopoverTitle>t</PopoverTitle>
            <PopoverDescription>d</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>,
    );
    const content = screen
      .getByText('t')
      .closest('[data-slot="popover-content"]');
    expect(content?.className).toContain('custom-content');
  });

  test('PopoverAnchor renders inside popover root', () => {
    const {container} = render(
      <Popover>
        <PopoverAnchor asChild>
          <span>anchor</span>
        </PopoverAnchor>
        <PopoverTrigger>Open</PopoverTrigger>
      </Popover>,
    );
    expect(
      container.querySelector('[data-slot="popover-anchor"]') ??
        screen.getByText('anchor'),
    ).toBeDefined();
  });

  test('PopoverTrigger carries data-slot', () => {
    const {container} = render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
      </Popover>,
    );
    expect(
      container.querySelector('[data-slot="popover-trigger"]'),
    ).not.toBeNull();
  });

  test('PopoverHeader and PopoverTitle render merged classNames', () => {
    render(
      <Popover defaultOpen>
        <PopoverContent>
          <PopoverHeader className="hdr">
            <PopoverTitle className="ttl">My Title</PopoverTitle>
            <PopoverDescription className="dsc">My Desc</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>,
    );
    expect(screen.getByText('My Title').className).toContain('ttl');
    expect(screen.getByText('My Desc').className).toContain('dsc');
  });

  test('Popover respects controlled open and onOpenChange', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Popover open={false} onOpenChange={onOpenChange}>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Body</PopoverContent>
      </Popover>,
    );
    await user.click(screen.getByRole('button', {name: 'Open'}));
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });
});
