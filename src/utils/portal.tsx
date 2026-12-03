/**
 * Portal helper for feedback containers
 */

import { createPortal } from 'react-dom';
import type { ReactNode, ReactPortal, JSX } from 'react';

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

/**
 * Attribute that names the layer a wrapper belongs to (tests, debugging)
 */
export const FEEDBACK_LAYER_ATTRIBUTE = 'data-of-layer';

/**
 * Props for FeedbackLayer
 */
export interface IFeedbackLayerProps {
  /** Layer name, written to `data-of-layer` */
  layer: string;
  /** z-index from the Z_INDEX scale (plus a stack index where it applies) */
  zIndex: number;
  /** Layer content (built-in or theme component) */
  children: ReactNode;
}

/**
 * Positioned wrapper that puts its content on one layer of the z-index
 * scale. It creates a stacking context, so z-index classes inside it (a
 * theme's `z-50`, `z-[1300]`, ...) cannot reorder layers. It has no size of
 * its own and does not affect layout.
 *
 * @example
 * ```tsx
 * <FeedbackLayer layer="modal" zIndex={Z_INDEX.MODAL + index}>
 *   <AdapterModal {...props} />
 * </FeedbackLayer>
 * ```
 */
export function FeedbackLayer({ layer, zIndex, children }: IFeedbackLayerProps): JSX.Element {
  return (
    <div {...{ [FEEDBACK_LAYER_ATTRIBUTE]: layer }} style={{ position: 'relative', zIndex }}>
      {children}
    </div>
  );
}
