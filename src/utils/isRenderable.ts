import type { ReactNode } from 'react';

/**
 * Whether a React node draws something, for conditional rendering.
 *
 * `{title && <h2>{title}</h2>}` breaks for `0`: React prints the bare `0` and
 * drops the heading. This check is false only for the values React renders
 * as nothing (`null`, `undefined`, booleans) and for the empty string, so
 * `0` and `NaN` keep their element.
 */
export function isRenderable(node: ReactNode): boolean {
  return node !== null && node !== undefined && typeof node !== 'boolean' && node !== '';
}
