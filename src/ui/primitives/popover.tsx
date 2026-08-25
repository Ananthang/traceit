import * as React from 'react';
import {Popover as PopoverPrimitive} from 'radix-ui';

import {cn} from './cn';

interface PopoverContextValue {
  titleId: string;
  descriptionId: string;
}

const PopoverContext = React.createContext<PopoverContextValue | undefined>(undefined);

function Popover({
  children,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  const id = React.useId();
  const titleId = `popover-title-${id}`;
  const descriptionId = `popover-desc-${id}`;

  return (
    <PopoverContext.Provider value={{ titleId, descriptionId }}>
      <PopoverPrimitive.Root data-slot="popover" {...props}>
        {children}
      </PopoverPrimitive.Root>
    </PopoverContext.Provider>
  );
}

function PopoverTrigger({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverContent({
  className,
  align = 'center',
  sideOffset = 4,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  const context = React.useContext(PopoverContext);
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        aria-labelledby={ariaLabelledby ?? context?.titleId}
        aria-describedby={ariaDescribedby ?? context?.descriptionId}
        className={cn(
          'z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

function PopoverAnchor({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

function PopoverHeader({className, ...props}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="popover-header"
      className={cn('flex flex-col gap-1 text-sm', className)}
      {...props}
    />
  );
}

function PopoverTitle({className, id, ...props}: React.ComponentProps<'h2'>) {
  const context = React.useContext(PopoverContext);
  return (
    <h2
      data-slot="popover-title"
      id={id ?? context?.titleId}
      className={cn('font-medium', className)}
      {...props}
    />
  );
}

function PopoverDescription({className, id, ...props}: React.ComponentProps<'p'>) {
  const context = React.useContext(PopoverContext);
  return (
    <p
      data-slot="popover-description"
      id={id ?? context?.descriptionId}
      className={cn('text-muted-foreground', className)}
      {...props}
    />
  );
}

export {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverAnchor,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
};

