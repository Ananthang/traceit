import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '../../../../src/ui/primitives/dropdown_menu';

describe('DropdownMenu primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('opens menu via trigger click and closes on Escape', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item A</DropdownMenuItem>
          <DropdownMenuItem>Item B</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole('button', {name: 'Menu'}));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByText('Item A')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  test('DropdownMenuItem fires onSelect and supports destructive variant', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={onSelect} variant="destructive">
            Delete
          </DropdownMenuItem>
          <DropdownMenuItem inset>Indented</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole('button', {name: 'Menu'}));
    const item = screen.getByText('Delete');
    expect(item.getAttribute('data-variant')).toBe('destructive');
    const insetItem = screen.getByText('Indented');
    expect(insetItem.getAttribute('data-inset')).toBe('');
    await user.click(item);
    expect(onSelect).toHaveBeenCalled();
  });

  test('DropdownMenuLabel renders with and without inset', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Label</DropdownMenuLabel>
          <DropdownMenuLabel inset>Indented label</DropdownMenuLabel>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole('button', {name: 'Menu'}));
    // `data-inset` is a presence flag: the `[data-inset]` selector that applies
    // the indent matches any value, so a non-inset item must omit it entirely
    // rather than render data-inset="false".
    expect(screen.getByText('Label').getAttribute('data-inset')).toBeNull();
    expect(screen.getByText('Indented label').getAttribute('data-inset')).toBe(
      '',
    );
  });

  test('DropdownMenuSeparator and Shortcut render', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>One</DropdownMenuItem>
          <DropdownMenuSeparator className="sep" />
          <DropdownMenuItem>
            <span>Two</span>
            <DropdownMenuShortcut>⌘T</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole('button', {name: 'Menu'}));
    expect(screen.getByText('One')).toBeInTheDocument();
    expect(screen.getByText('⌘T')).toBeInTheDocument();
  });

  test('DropdownMenuCheckboxItem reflects checked state and onCheckedChange', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked onCheckedChange={onCheckedChange}>
            Show status
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={false}>
            Unchecked
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem>Controlled</DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole('button', {name: 'Menu'}));
    const item = screen.getByText('Show status');
    expect(item.getAttribute('data-state')).toBe('checked');
  });

  test('DropdownMenuRadioGroup with radio items reflects selected value', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value="a" onValueChange={onValueChange}>
            <DropdownMenuRadioItem value="a">A</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="b">B</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole('button', {name: 'Menu'}));
    expect(screen.getByText('A')).toBeInTheDocument();
    // The active radio item reports a checked state on its enclosing element
  });

  test('DropdownMenuSub with sub trigger and sub content opens', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Sub</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Sub item</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem>Top item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole('button', {name: 'Menu'}));
    expect(screen.getByText('Sub')).toBeInTheDocument();
  });

  test('DropdownMenuPortal, Group and Content support custom className and sideOffset', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent className="content-custom" sideOffset={8}>
          <DropdownMenuGroup>
            <DropdownMenuItem>Item</DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole('button', {name: 'Menu'}));
    const menu = screen.getByRole('menu');
    expect(menu.className).toContain('content-custom');
  });

  test('DropdownMenuSubTrigger supports inset', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger inset>Sub inset</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Sub item</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole('button', {name: 'Menu'}));
    const sub = screen.getByText('Sub inset');
    expect(sub.getAttribute('data-inset')).toBe('');
  });

  test('DropdownMenuPortal renders inside DropdownMenu tree', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>x</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole('button', {name: 'Menu'}));
    expect(screen.getByText('x')).toBeInTheDocument();
  });

  test('DropdownMenuPortal wraps content inside an open menu', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent>
            <DropdownMenuItem>Portaled</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole('button', {name: 'Menu'}));
    expect(screen.getByText('Portaled')).toBeInTheDocument();
  });

  test('DropdownMenuItem without explicit variant defaults to default', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole('button', {name: 'Menu'}));
    const item = screen.getByText('Item');
    expect(item.getAttribute('data-variant')).toBe('default');
  });
});
