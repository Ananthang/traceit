import * as React from 'react';
import {cva, type VariantProps} from 'class-variance-authority';
import {Toast as ToastPrimitives} from 'radix-ui';
import {XIcon} from '../icons';

import {cn} from './cn';

const ToastProvider = ToastPrimitives.Provider;

const ToastViewport = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({className, ...properties}, reference) => (
  <ToastPrimitives.Viewport
    ref={reference}
    data-slot="toast-viewport"
    className={cn(
      'fixed top-0 right-0 flex max-h-screen w-full flex-col-reverse gap-2 p-4 sm:max-w-100',
      className,
    )}
    {...properties}
  />
));
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;

const toastVariants = cva(
  'group pointer-events-auto relative flex w-full flex-col gap-2 overflow-hidden rounded-md border p-4 pr-6 shadow-xs transition-all data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[swipe=end]:animate-out data-[swipe=cancel]:translate-x-0 data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=end]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:slide-in-from-right-full',
  {
    variants: {
      variant: {
        default: 'bg-background text-foreground border-border',
        // `text-foreground` on `bg-destructive` is ~1.6:1 in light and ~1.7:1
        // in dark — both fail WCAG 2.2 AA. The destructive surface carries its
        // own paired foreground token.
        destructive:
          'bg-destructive text-destructive-foreground border-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

const Toast = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> &
    VariantProps<typeof toastVariants>
>(({className, variant, ...properties}, reference) => {
  return (
    <ToastPrimitives.Root
      ref={reference}
      data-slot="toast"
      data-variant={variant}
      className={cn(toastVariants({variant}), className)}
      {...properties}
    />
  );
});
Toast.displayName = ToastPrimitives.Root.displayName;

const ToastAction = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitives.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>(({className, ...properties}, reference) => (
  <ToastPrimitives.Action
    ref={reference}
    data-slot="toast-action"
    className={cn(
      'inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-md border border-border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-secondary focus:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50',
      className,
    )}
    {...properties}
  />
));
ToastAction.displayName = ToastPrimitives.Action.displayName;

const ToastClose = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({className, ...properties}, reference) => (
  <ToastPrimitives.Close
    ref={reference}
    aria-label="Close"
    data-slot="toast-close"
    className={cn(
      'absolute right-1 top-1 rounded-md p-1 text-foreground opacity-60 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50',
      className,
    )}
    {...properties}
  >
    <XIcon className="size-4" aria-hidden="true" />
  </ToastPrimitives.Close>
));
ToastClose.displayName = ToastPrimitives.Close.displayName;

const ToastTitle = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitives.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>(({className, ...properties}, reference) => (
  <ToastPrimitives.Title
    ref={reference}
    data-slot="toast-title"
    className={cn('text-sm font-medium leading-none', className)}
    {...properties}
  />
));
ToastTitle.displayName = ToastPrimitives.Title.displayName;

const ToastDescription = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitives.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({className, ...properties}, reference) => (
  <ToastPrimitives.Description
    ref={reference}
    data-slot="toast-description"
    className={cn('text-sm opacity-90', className)}
    {...properties}
  />
));
ToastDescription.displayName = ToastPrimitives.Description.displayName;

type ToastActionElement = React.ReactElement;

type ToastProperties = React.ComponentPropsWithoutRef<typeof Toast>;

export {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  type ToastActionElement,
  type ToastProperties,
};
