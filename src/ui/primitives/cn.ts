import {type ClassValue, clsx} from 'clsx';
import {twMerge} from 'tailwind-merge';

/**
 * Owned `cn()` helper for the shadcn-derived primitives. Generated shadcn
 * components import this from `@/lib/utils`; rather than maintaining a
 * `src/lib` directory outside the UI layer, the alias resolves to this
 * primitives-internal module so `clsx` and `tailwind-merge` are consumed ONLY
 * inside `src/ui/primitives/` (AD-18, PRIMITIVE_INFRA_BOUNDARY).
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
