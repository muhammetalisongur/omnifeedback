/**
 * DrawerContainer - Portal-based container for rendering drawers
 * Supports multiple nested drawers with z-index stacking
 */

import { memo, useCallback } from 'react';
import { createFeedbackPortal, FeedbackLayer } from '../../utils/portal';
import { useFeedbackStore } from '../../core/FeedbackStore';
import { FeedbackManager } from '../../core/FeedbackManager';
import { useAdapter } from '../../hooks/useAdapter';
import { Drawer } from './Drawer';
import type { IDrawerProps } from './Drawer';
import type { IFeedbackItem } from '../../core/types';
import type { IAdapterDrawerProps } from '../../adapters/types';
import { pickDefined } from '../../utils/pickDefined';
import { AdapterDrawerFrame } from './AdapterDrawerFrame';
import { Z_INDEX } from '../../utils/constants';
import { useShallow } from 'zustand/react/shallow';

/**
 * Build drawer props from feedback item
 * Handles exactOptionalPropertyTypes compliance
 */
const buildDrawerProps = (drawer: IFeedbackItem<'drawer'>): IDrawerProps => {
  const options = drawer.options;

  return {
    content: options.content,
    status: drawer.status,
    // The manager calls onClose once when the drawer starts leaving
    onRequestClose: () => FeedbackManager.getInstance().remove(drawer.id),
    testId: options.testId ?? `drawer-${drawer.id}`,
    // Optional props - only include if defined
    ...(options.title !== undefined && { title: options.title }),
    ...(options.position !== undefined && { position: options.position }),
    ...(options.size !== undefined && { size: options.size }),
    ...(options.customSize !== undefined && { customSize: options.customSize }),
    ...(options.overlay !== undefined && { overlay: options.overlay }),
    ...(options.overlayOpacity !== undefined && { overlayOpacity: options.overlayOpacity }),
    ...(options.closeOnOverlayClick !== undefined && { closeOnOverlayClick: options.closeOnOverlayClick }),
    ...(options.closeOnEscape !== undefined && { closeOnEscape: options.closeOnEscape }),
    ...(options.closable !== undefined && { closable: options.closable }),
    ...(options.footer !== undefined && { footer: options.footer }),
    ...(options.preventScroll !== undefined && { preventScroll: options.preventScroll }),
    ...pickDefined(options, ['initialFocus', 'returnFocus']),
    ...(options.push !== undefined && { push: options.push }),
    ...(options.className !== undefined && { className: options.className }),
    ...(options.style !== undefined && { style: options.style }),
  };
};

/**
 * DrawerContainer component
 * Renders all active drawers via portal
 */
export const DrawerContainer = memo(function DrawerContainer() {
  const { adapter } = useAdapter();

  // Subscribe to drawer items from store
  const drawers = useFeedbackStore(useShallow(
    useCallback(
      (state) =>
        Array.from(state.items.values()).filter(
          (item): item is IFeedbackItem<'drawer'> =>
            item.type === 'drawer' && item.status !== 'removed'
        ),
      []
    )
  ));

  // Don't render if no drawers
  if (drawers.length === 0) {
    return null;
  }

  // SSR guard
  if (typeof document === 'undefined') {
    return null;
  }

  return createFeedbackPortal(
    <>
      {drawers.map((drawer, index) => {
        if (adapter) {
          const opts = drawer.options;
          const coreProps = buildDrawerProps(drawer);
          const adapterProps: IAdapterDrawerProps = {
            content: opts.content,
            placement: opts.position ?? 'right',
            size: opts.size ?? 'md',
            closable: opts.closable ?? true,
            closeOnBackdropClick: opts.closeOnOverlayClick ?? true,
            closeOnEscape: opts.closeOnEscape ?? true,
            status: drawer.status,
            onRequestClose: coreProps.onRequestClose,
            ...(opts.title !== undefined && { title: opts.title }),
            ...(opts.footer !== undefined && { footer: opts.footer }),
            ...(opts.className !== undefined && { className: opts.className }),
            ...(opts.style !== undefined && { style: opts.style }),
            ...(opts.testId !== undefined && { testId: opts.testId }),
            ...pickDefined(opts, ['customSize', 'overlay', 'overlayOpacity', 'preventScroll', 'initialFocus', 'returnFocus']),
          };
          return (
            <FeedbackLayer key={drawer.id} layer="drawer" zIndex={Z_INDEX.DRAWER + index}>
              <AdapterDrawerFrame
                component={adapter.DrawerComponent}
                adapterProps={adapterProps}
                push={opts.push ?? false}
              />
            </FeedbackLayer>
          );
        }
        return (
          <FeedbackLayer key={drawer.id} layer="drawer" zIndex={Z_INDEX.DRAWER + index}>
            <Drawer {...buildDrawerProps(drawer)} />
          </FeedbackLayer>
        );
      })}
    </>,
    document.body
  );
});

DrawerContainer.displayName = 'DrawerContainer';
