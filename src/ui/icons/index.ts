import {createElement, type ComponentType} from 'react';
import {
  CheckIcon,
  PauseIcon,
  PlayIcon,
  SquareIcon,
  MapPinIcon,
  ActivityIcon,
  MoreVerticalIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CircleCheckIcon,
  CircleIcon,
  SearchIcon,
  XIcon,
  type LucideProps,
} from 'lucide-react';

/*
 * Tracet icon catalog (AD-18). Lucide React is the sole general UI icon family
 * and enters the product only through this module. Imports are named and
 * tree-shaken; no other layer imports `lucide-react` directly (enforced by the
 * ICON_CATALOG_BOUNDARY boundary rule).
 *
 * Two contracts:
 *   - Decorative icons (clarify adjacent text / decoration) are rendered with
 *     `DecorativeIcon`, which hides them from the a11y tree.
 *   - Meaningful icon-only controls receive their accessible name from the
 *     control, never from the icon alone; state always includes text/pattern.
 *
 * Chrome extension / store BRAND icons are separate local assets under
 * `public/icons` and `assets/brand` and are never re-exported here.
 */

/** Curated named re-exports for tree-shaken use across surfaces and primitives. */
export {
  CheckIcon,
  PauseIcon,
  PlayIcon,
  SquareIcon,
  MapPinIcon,
  ActivityIcon,
  MoreVerticalIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CircleCheckIcon,
  CircleIcon,
  SearchIcon,
  XIcon,
};

/** Props shared by every Lucide icon component. */
export type {LucideProps};

/**
 * Render a Lucide icon as decorative: hidden from assistive technology and not
 * focusable. Use this whenever the icon only clarifies adjacent visible text.
 * A meaningful icon-only control must instead receive its accessible name from
 * the control and use the raw named icon export directly.
 */
export function DecorativeIcon({
  icon: Icon,
  ...properties
}: {icon: ComponentType<LucideProps>} & LucideProps): React.ReactElement {
  // The accessibility contract is the point of this wrapper, so it is applied
  // AFTER the caller's props rather than before. Spreading last would let
  // `aria-hidden={false}` or an `aria-label` expose the icon to assistive
  // technology while `data-decorative` still claimed otherwise — the guarantee
  // would be overridable while the cosmetic marker was not. A named icon
  // belongs on the control; use the raw icon export directly for that.
  const safeProperties: LucideProps = {...properties};
  delete safeProperties['aria-hidden'];
  delete safeProperties['aria-label'];
  delete safeProperties['aria-labelledby'];
  delete safeProperties.role;
  delete safeProperties.focusable;

  const merged: LucideProps & Record<string, unknown> = {
    ...safeProperties,
    'aria-hidden': true,
    focusable: false,
    'data-decorative': true,
  };
  return createElement(Icon, merged);
}
