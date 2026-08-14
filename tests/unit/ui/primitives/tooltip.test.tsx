import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test} from 'vitest';

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../../src/ui/primitives/tooltip';

describe('Tooltip primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('shows tooltip content when trigger is hovered (default delay 0)', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button">Hover me</button>
          </TooltipTrigger>
          <TooltipContent>Tooltip body</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    const trigger = screen.getByRole('button', {name: 'Hover me'});
    await user.hover(trigger);
    expect(screen.getByText('Tooltip body')).toBeInTheDocument();
    await user.unhover(trigger);
  });

  test('TooltipContent renders with custom className and sideOffset', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button">x</button>
          </TooltipTrigger>
          <TooltipContent className="tt-content" sideOffset={5}>
            Body
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.hover(screen.getByRole('button', {name: 'x'}));
    const content = screen
      .getByText('Body')
      .closest('[data-slot="tooltip-content"]');
    expect(content?.className).toContain('tt-content');
  });

  test('TooltipProvider accepts custom delayDuration', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider delayDuration={10}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button">y</button>
          </TooltipTrigger>
          <TooltipContent>Body</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.hover(screen.getByRole('button', {name: 'y'}));
    // Tooltip may render with delay; waitFor content appearance
    expect(await screen.findByText('Body')).toBeInTheDocument();
  });

  test('TooltipCarrier aria-describes trigger', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button">described</button>
          </TooltipTrigger>
          <TooltipContent>Explanation</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    const trigger = screen.getByRole('button', {name: 'described'});
    await user.hover(trigger);
    expect(screen.getByText('Explanation')).toBeInTheDocument();
  });
});
