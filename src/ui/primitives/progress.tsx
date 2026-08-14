import * as React from 'react';
import {Progress as ProgressPrimitive} from 'radix-ui';

import {cn} from './cn';

function Progress({
  className,
  value,
  max,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  // `value` and `max` must reach Radix, otherwise the Root reports an
  // indeterminate progressbar with no `aria-valuenow` no matter what was
  // passed. The fill is then derived from the same pair — treating `value` as a
  // raw percentage makes the bar disagree with what assistive technology
  // announces as soon as `max` is anything but 100, and an out-of-range value
  // produces an invalid `translateX`.
  const resolvedMax = max ?? 100;
  const percent =
    value === null || value === undefined || resolvedMax <= 0
      ? 0
      : Math.min(100, Math.max(0, (value / resolvedMax) * 100));

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      max={resolvedMax}
      className={cn(
        'relative h-2 w-full overflow-hidden rounded-full bg-primary/20',
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="h-full w-full flex-1 bg-primary transition-all"
        style={{transform: `translateX(-${100 - percent}%)`}}
      />
    </ProgressPrimitive.Root>
  );
}

export {Progress};
