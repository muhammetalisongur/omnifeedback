/**
 * Portal helper for feedback containers
 */

import { createPortal } from 'react-dom';
import type { ReactNode, ReactPortal } from 'react';

/**
 * Attribute that marks OmniFeedback's DOM. The shipped stylesheet scopes its
 * small reset (and reduced-motion rules) to elements carrying it.
 */
export const FEEDBACK_ROOT_ATTRIBUTE = 'data-omnifeedback';

/**
 * Props that mark an element as an OmniFeedback root
 */
export const FEEDBACK_ROOT_PROPS = { [FEEDBACK_ROOT_ATTRIBUTE]: '' } as const;

/**
 * createPortal wrapper that puts the children inside a `display: contents`
 * element marked with `data-omnifeedback`, so the portal adds no box of its
 * own and the scoped stylesheet reset applies.
 *
 * @param children - Content to render
 * @param container - DOM node to render into
 * @returns React portal
 */
export function createFeedbackPortal(children: ReactNode, container: Element | DocumentFragment): ReactPortal {
  return createPortal(
    <div {...FEEDBACK_ROOT_PROPS} style={{ display: 'contents' }}>
      {children}
    </div>,
    container
  );
}
