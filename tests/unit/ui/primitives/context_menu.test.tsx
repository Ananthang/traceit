import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '../../../../src/ui/primitives/context_menu';

describe('ContextMenu primitive', () => {
  afterEach(() => {
    cleanup();
  });

  /** Helper: open the context menu via fireEvent (jsdom-safe). */
  function openMenu() {
    const target = screen.getByText('Target');
    fireEvent.contextMenu(target, {
      preventDefault: () => {},
      clientX: 0,
      clientY: 0,
    });
  }

  test('opens menu via right-click and closes on Escape', () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Target</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Cut</ContextMenuItem>
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    openMenu();
    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole('menu'), {key: 'Escape'});
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  test('ContextMenuItem onSelect fires and supports destructive variant & inset', () => {
    const onSelect = vi.fn();
    render(
      <ContextMenu>
        <ContextMenuTrigger>Target</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem variant="destructive" onSelect={onSelect}>
            Delete
          </ContextMenuItem>
          <ContextMenuItem inset>Select</ContextMenuItem>
          <ContextMenuItem>Top</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    openMenu();
    expect(screen.getByText('Delete').getAttribute('data-variant')).toBe(
      'destructive',
    );
    expect(screen.getByText('Select').getAttribute('data-inset')).toBe('');
    fireEvent.click(screen.getByText('Delete'));
    expect(onSelect).toHaveBeenCalled();
  });

  test('ContextMenuLabel with and without inset', () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Target</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuLabel>Heading</ContextMenuLabel>
          <ContextMenuLabel inset>Indented heading</ContextMenuLabel>
        </ContextMenuContent>
      </ContextMenu>,
    );
    openMenu();
    // `data-inset` is a presence flag: the `[data-inset]` selector that applies
    // the indent matches any value, so a non-inset label must omit it entirely
    // rather than render data-inset="false".
    expect(screen.getByText('Heading').getAttribute('data-inset')).toBeNull();
    expect(
      screen.getByText('Indented heading').getAttribute('data-inset'),
    ).toBe('');
  });

  test('ContextMenuSeparator and Shortcut render', () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Target</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>X</ContextMenuItem>
          <ContextMenuSeparator className="separator-class" />
          <ContextMenuItem>
            <span>Y</span>
            <ContextMenuShortcut>⌘K</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    openMenu();
    expect(screen.getByText('⌘K')).toBeInTheDocument();
    expect(
      screen.getByText('⌘K').closest('[data-slot="context-menu-shortcut"]'),
    ).not.toBeNull();
  });

  test('ContextMenuCheckboxItem renders checked state', () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Target</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuCheckboxItem checked>Show ruler</ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={false}>
            Without
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem>Controlled</ContextMenuCheckboxItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    openMenu();
    expect(screen.getByText('Show ruler')).toBeInTheDocument();
    expect(screen.getByText('Show ruler').getAttribute('data-state')).toBe(
      'checked',
    );
    expect(screen.getByText('Without').getAttribute('data-state')).toBe(
      'unchecked',
    );
  });

  test('ContextMenuRadioGroup and Items render active state', () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Target</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuRadioGroup value="left">
            <ContextMenuRadioItem value="left">Left</ContextMenuRadioItem>
            <ContextMenuRadioItem value="right">Right</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuContent>
      </ContextMenu>,
    );
    openMenu();
    expect(screen.getByText('Left')).toBeInTheDocument();
    expect(screen.getByText('Left').getAttribute('data-state')).toBe('checked');
    expect(screen.getByText('Right').getAttribute('data-state')).toBe(
      'unchecked',
    );
  });

  test('ContextMenuSub renders sub trigger and content', () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Target</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuSub>
            <ContextMenuSubTrigger inset>Submenu</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>Inner</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSub>
            <ContextMenuSubTrigger>Plain submenu</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>Inner</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>,
    );
    openMenu();
    const sub = screen.getByText('Submenu');
    expect(sub.getAttribute('data-inset')).toBe('');
    // The non-inset trigger must omit the attribute entirely: `[data-inset]`
    // matches on presence, so data-inset="false" would still indent it.
    expect(
      screen.getByText('Plain submenu').getAttribute('data-inset'),
    ).toBeNull();
  });

  test('ContextMenuRoot and Trigger render with data-slot attributes', () => {
    const {container} = render(
      <ContextMenu>
        <ContextMenuTrigger>Target</ContextMenuTrigger>
      </ContextMenu>,
    );
    expect(
      container.querySelector('[data-slot="context-menu-trigger"]'),
    ).not.toBeNull();
  });

  test('ContextMenuGroup inside content renders', () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Target</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuItem>One</ContextMenuItem>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>,
    );
    openMenu();
    expect(screen.getByText('One')).toBeInTheDocument();
  });

  test('ContextMenuPortal wraps content inside an open menu', () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Target</ContextMenuTrigger>
        <ContextMenuPortal>
          <ContextMenuContent>
            <ContextMenuItem>Portaled</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenuPortal>
      </ContextMenu>,
    );
    openMenu();
    expect(screen.getByText('Portaled')).toBeInTheDocument();
  });

  test('ContextMenuItem without explicit variant defaults to default', () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Target</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Item</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    openMenu();
    const item = screen.getByText('Item');
    expect(item.getAttribute('data-variant')).toBe('default');
  });

  test('ContextMenuContent custom className merges', () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Target</ContextMenuTrigger>
        <ContextMenuContent className="content-extra">
          <ContextMenuItem>x</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    openMenu();
    expect(screen.getByRole('menu').className).toContain('content-extra');
  });
});
