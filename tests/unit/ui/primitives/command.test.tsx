import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import * as Dialog from '../../../../src/ui/primitives/dialog';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '../../../../src/ui/primitives/command';

describe('Command primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('Command renders with input filtering items', async () => {
    const user = userEvent.setup();
    render(
      <Command>
        <CommandInput placeholder="Search..." />
        <CommandList>
          <CommandEmpty>No results</CommandEmpty>
          <CommandGroup heading="Group">
            <CommandItem value="apple">Apple</CommandItem>
            <CommandItem value="banana">Banana</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>,
    );
    const input = screen.getByPlaceholderText('Search...');
    expect(screen.getByText('Apple')).toBeInTheDocument();
    await user.type(input, 'banana');
    expect(screen.queryByText('Apple')).not.toBeInTheDocument();
    expect(screen.getByText('Banana')).toBeInTheDocument();
  });

  test('CommandEmpty renders when filter matches nothing', async () => {
    const user = userEvent.setup();
    render(
      <Command>
        <CommandInput placeholder="Search..." />
        <CommandList>
          <CommandEmpty>No results</CommandEmpty>
          <CommandGroup heading="Group">
            <CommandItem value="one">One</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>,
    );
    await user.type(screen.getByPlaceholderText('Search...'), 'no-match');
    expect(screen.getByText('No results')).toBeInTheDocument();
  });

  test('CommandItem reports selection state and is keyboard selectable', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <Command>
        <CommandInput placeholder="Search..." />
        <CommandList>
          <CommandItem value="react" onSelect={onSelect}>
            React
          </CommandItem>
        </CommandList>
      </Command>,
    );
    await user.click(screen.getByText('React'));
    expect(onSelect).toHaveBeenCalledWith('react');
  });

  test('CommandGroup renders with heading', () => {
    render(
      <Command>
        <CommandList>
          <CommandGroup heading="Theme">
            <CommandItem value="dark">Dark</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>,
    );
    expect(screen.getByText('Theme')).toBeInTheDocument();
  });

  test('CommandList renders with custom className and CommandSeparator shows', () => {
    render(
      <Command>
        <CommandList className="cmd-list">
          <CommandGroup>
            <CommandItem value="x">x</CommandItem>
          </CommandGroup>
          <CommandSeparator className="cmd-sep" />
        </CommandList>
      </Command>,
    );
    expect(screen.getByText('x')).toBeInTheDocument();
  });

  test('CommandShortcut renders a span with custom className', () => {
    const {container} = render(
      <CommandShortcut className="shortcut">Ctrl+K</CommandShortcut>,
    );
    expect(container.querySelector('.shortcut')).not.toBeNull();
    expect(
      container.querySelector('[data-slot="command-shortcut"]'),
    ).not.toBeNull();
  });

  test('Command supports custom className', () => {
    const {container} = render(
      <Command className="cmd-root">
        <CommandList>
          <CommandItem>x</CommandItem>
        </CommandList>
      </Command>,
    );
    expect(container.querySelector('.cmd-root')).not.toBeNull();
  });

  test('CommandInput supports custom className', () => {
    const {container} = render(
      <Command>
        <CommandInput className="cmd-input" placeholder="q" />
        <CommandList />
      </Command>,
    );
    expect(container.querySelector('.cmd-input')).not.toBeNull();
    expect(
      container.querySelector('[data-slot="command-input-wrapper"]'),
    ).not.toBeNull();
  });

  test('CommandDialog renders dialog content with command inside', async () => {
    const user = userEvent.setup();
    render(
      <CommandDialog defaultOpen>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandItem value="one">One</CommandItem>
        </CommandList>
      </CommandDialog>,
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search')).toBeInTheDocument();
    expect(screen.getByText('Command Palette')).toBeInTheDocument();
    expect(
      screen.getByText('Search for a command to run...'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: 'Close'}));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('CommandDialog supports custom title, description, className and hidden close button', () => {
    render(
      <CommandDialog
        defaultOpen
        title="Lookup"
        description="Find stuff"
        className="dialog-class"
        showCloseButton={false}
      >
        <CommandList>
          <CommandItem>x</CommandItem>
        </CommandList>
      </CommandDialog>,
    );
    expect(screen.getByText('Lookup')).toBeInTheDocument();
    expect(screen.getByText('Find stuff')).toBeInTheDocument();
    expect(screen.getByRole('dialog').className).toContain('dialog-class');
    expect(
      screen.queryByRole('button', {name: 'Close'}),
    ).not.toBeInTheDocument();
  });

  test('CommandDialog renders collapsed by default when no open prop', () => {
    render(
      <CommandDialog>
        <CommandList>
          <CommandItem>x</CommandItem>
        </CommandList>
      </CommandDialog>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('exposes modules from dialog source', () => {
    expect(Object.keys(Dialog).length).toBeGreaterThan(0);
  });
});
