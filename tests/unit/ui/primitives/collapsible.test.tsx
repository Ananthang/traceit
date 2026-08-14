import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test} from 'vitest';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '../../../../src/ui/primitives/collapsible';

describe('Collapsible primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('toggles content visibility via trigger', async () => {
    const user = userEvent.setup();
    render(
      <Collapsible defaultOpen>
        <CollapsibleTrigger>Toggle</CollapsibleTrigger>
        <CollapsibleContent>Body</CollapsibleContent>
      </Collapsible>,
    );
    expect(screen.getByText('Body')).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: 'Toggle'}));
    expect(screen.queryByText('Body')).not.toBeInTheDocument();
  });

  test('opens content when starting closed', async () => {
    const user = userEvent.setup();
    render(
      <Collapsible>
        <CollapsibleTrigger>Toggle</CollapsibleTrigger>
        <CollapsibleContent>Body</CollapsibleContent>
      </Collapsible>,
    );
    expect(screen.queryByText('Body')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: 'Toggle'}));
    expect(screen.getByText('Body')).toBeInTheDocument();
  });

  test('CollapsibleRoot and children carry data-slot attributes', () => {
    const {container} = render(
      <Collapsible>
        <CollapsibleTrigger>Toggle</CollapsibleTrigger>
        <CollapsibleContent>Body</CollapsibleContent>
      </Collapsible>,
    );
    expect(container.querySelector('[data-slot="collapsible"]')).not.toBeNull();
    expect(
      container.querySelector('[data-slot="collapsible-trigger"]'),
    ).not.toBeNull();
  });

  test('renders CollapsibleContent when defaultOpen', () => {
    render(
      <Collapsible defaultOpen>
        <CollapsibleContent>Visible</CollapsibleContent>
      </Collapsible>,
    );
    expect(screen.getByText('Visible')).toBeInTheDocument();
  });
});
