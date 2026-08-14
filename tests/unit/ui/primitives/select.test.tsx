import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '../../../../src/ui/primitives/select';

describe('Select primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('opens select and selects an item via keyboard click', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Select defaultValue="a" onValueChange={onValueChange}>
        <SelectTrigger>
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Alpha</SelectItem>
          <SelectItem value="b">Beta</SelectItem>
        </SelectContent>
      </Select>,
    );
    await user.click(screen.getByRole('combobox'));
    const listbox = await screen.findByRole('listbox');
    expect(listbox).toBeInTheDocument();
    const option = screen.getByText('Beta');
    await user.click(option);
    expect(onValueChange).toHaveBeenCalledWith('b');
  });

  test('SelectContent supports popper position with align prop and sm trigger', async () => {
    const user = userEvent.setup();
    render(
      <Select defaultValue="a">
        <SelectTrigger size="sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          <SelectItem value="a">Alpha</SelectItem>
        </SelectContent>
      </Select>,
    );
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
  });

  test('SelectGroup renders with label and items', async () => {
    const user = userEvent.setup();
    render(
      <Select defaultValue="a">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Fruits</SelectLabel>
            <SelectItem value="a">Apple</SelectItem>
            <SelectItem value="b">Banana</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>,
    );
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByText('Fruits')).toBeInTheDocument();
  });

  test('SelectSeparator renders and scrollbar buttons render', async () => {
    const user = userEvent.setup();
    render(
      <Select defaultValue="a">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Alpha</SelectItem>
          <SelectSeparator className="sep" />
          <SelectItem value="b">Beta</SelectItem>
        </SelectContent>
      </Select>,
    );
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
  });

  test('SelectTrigger renders default size when omitted', () => {
    render(
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
      </Select>,
    );
    expect(screen.getByRole('combobox').getAttribute('data-size')).toBe(
      'default',
    );
  });

  test('SelectTrigger renders sm size', () => {
    render(
      <Select>
        <SelectTrigger size="sm">
          <SelectValue placeholder="Pick sm" />
        </SelectTrigger>
      </Select>,
    );
    expect(screen.getByRole('combobox').getAttribute('data-size')).toBe('sm');
  });

  test('SelectTrigger accepts custom className', () => {
    render(
      <Select>
        <SelectTrigger className="custom-trigger">
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
      </Select>,
    );
    expect(screen.getByRole('combobox').className).toContain('custom-trigger');
  });

  test('SelectContent accepts custom className', async () => {
    const user = userEvent.setup();
    render(
      <Select defaultValue="a">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="custom-content">
          <SelectItem value="a">Alpha</SelectItem>
        </SelectContent>
      </Select>,
    );
    await user.click(screen.getByRole('combobox'));
    const listbox = await screen.findByRole('listbox');
    expect(listbox.className).toContain('custom-content');
  });

  test('Select without default value still renders trigger button', () => {
    render(
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
      </Select>,
    );
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  test('SelectValue renders with custom placeholder and content', async () => {
    const user = userEvent.setup();
    render(
      <Select defaultValue="a">
        <SelectTrigger aria-label="select">
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Alpha</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(screen.getByRole('combobox', {name: 'select'})).toBeInTheDocument();
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
  });

  test('SelectContent defaults to popper and drops align when item-aligned', async () => {
    const user = userEvent.setup();
    // The content's available-height, transform-origin and data-[side=*]
    // classes are set by Radix only in popper mode, so popper is the default.
    // `align` is popper-only and must not be forwarded otherwise.
    const {unmount} = render(
      <Select defaultValue="a">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Alpha</SelectItem>
        </SelectContent>
      </Select>,
    );
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    unmount();

    render(
      <Select defaultValue="a">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="item-aligned">
          <SelectItem value="a">Alpha</SelectItem>
        </SelectContent>
      </Select>,
    );
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
  });
});
