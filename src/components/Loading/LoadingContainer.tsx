/**
 * LoadingContainer component - Renders overlay loading indicators
 * Manages overlay loadings from the feedback store
 */

import { memo, useCallback } from 'react';
import type React from 'react';
import { useFeedbackStore } from '../../core/FeedbackStore';
import { useAdapter } from '../../hooks/useAdapter';
import { LoadingOverlay } from './LoadingOverlay';
import type { IFeedbackItem } from '../../core/types';
import type { IAdapterLoadingProps } from '../../adapters/types';
import { pickDefined } from '../../utils/pickDefined';
import { Z_INDEX } from '../../utils/constants';
import { createFeedbackPortal, FeedbackLayer } from '../../utils/portal';
import { useShallow } from 'zustand/react/shallow';

/**
 * LoadingContainer component
 *
 * Renders overlay loading indicators from the feedback store.
 * Non-overlay loadings are typically rendered inline where needed.
 *
 * @example
 * ```tsx
 * // Usually included in FeedbackProvider
 * <FeedbackProvider>
 *   <App />
 *   <ToastContainer />
 *   <ModalContainer />
 *   <LoadingContainer />
 * </FeedbackProvider>
 * ```
 */
export const LoadingContainer = memo(function LoadingContainer(): React.ReactElement | null {
  const { adapter } = useAdapter();

  // Get overlay loadings from store
  const loadings = useFeedbackStore(useShallow((state) =>
    Array.from(state.items.values()).filter(
      (item): item is IFeedbackItem<'loading'> =>
        item.type === 'loading' && item.status !== 'removed'
    )
  ));

  const store = useFeedbackStore();

  /**
   * Handle loading removal
   */
  const handleRemove = useCallback(
    (id: string) => {
      store.remove(id);
    },
    [store]
  );

  // Filter for overlay loadings only
  const overlayLoadings = loadings.filter((loading) => {
    const options = loading.options;
    return options.overlay === true;
  });

  // Don't render if no overlay loadings
  if (overlayLoadings.length === 0) {
    return null;
  }

  return (
    <>
      {overlayLoadings.map((loading) => {
        const options = loading.options;

        // Build props object, only including defined values for exactOptionalPropertyTypes
        const overlayProps = {
          status: loading.status,
          onRemove: () => handleRemove(loading.id),
          ...(options.message !== undefined && { message: options.message }),
          ...(options.spinner !== undefined && { spinner: options.spinner }),
          ...(options.size !== undefined && { size: options.size }),
          ...(options.variant !== undefined && { variant: options.variant }),
          ...(options.overlayOpacity !== undefined && { overlayOpacity: options.overlayOpacity }),
          ...(options.blur !== undefined && { blur: options.blur }),
          ...(options.blurAmount !== undefined && { blurAmount: options.blurAmount }),
          ...(options.cancellable !== undefined && { cancellable: options.cancellable }),
          ...(options.onCancel !== undefined && { onCancel: options.onCancel }),
          ...(options.cancelText !== undefined && { cancelText: options.cancelText }),
          ...(options.testId !== undefined && { testId: options.testId }),
          ...(options.className !== undefined && { className: options.className }),
          ...(options.style !== undefined && { style: options.style }),
        };

        if (adapter) {
          const AdapterLoading = adapter.LoadingComponent;
          const adapterProps: IAdapterLoadingProps = {
            spinner: options.spinner ?? 'default',
            size: options.size ?? 'md',
            variant: options.variant ?? 'primary',
            fullscreen: true,
            backdropOpacity: options.overlayOpacity ?? 0.5,
            status: loading.status,
            ...(options.message !== undefined && { message: options.message }),
            ...(options.className !== undefined && { className: options.className }),
            ...(options.style !== undefined && { style: options.style }),
            ...(options.testId !== undefined && { testId: options.testId }),
            ...pickDefined(options, ['blur', 'blurAmount', 'cancellable', 'cancelText', 'onCancel']),
          };
          // Portaled like the built-in overlay, on the loading layer, so the
          // theme's own z-index cannot reorder it against other layers
          return (
            <LoadingLayerPortal key={loading.id}>
              <AdapterLoading {...adapterProps} />
            </LoadingLayerPortal>
          );
        }

        return (
          <LoadingOverlay
            key={loading.id}
            {...overlayProps}
          />
        );
      })}
    </>
  );
});

LoadingContainer.displayName = 'LoadingContainer';

/**
 * Portal a theme loading overlay to document.body on the loading layer
 */
function LoadingLayerPortal({ children }: { children: React.ReactNode }): React.ReactElement | null {
  if (typeof document === 'undefined') {
    return null;
  }
  return createFeedbackPortal(
    <FeedbackLayer layer="loading" zIndex={Z_INDEX.LOADING}>
      {children}
    </FeedbackLayer>,
    document.body
  );
}
