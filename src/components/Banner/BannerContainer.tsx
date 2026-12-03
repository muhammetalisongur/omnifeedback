/**
 * BannerContainer - Renders banners via portal
 * Supports top and bottom positioning with separate containers
 */

import { memo, useContext } from 'react';
import { createFeedbackPortal } from '../../utils/portal';
import { useFeedbackStore } from '../../core/FeedbackStore';
import { FeedbackContext } from '../../providers/FeedbackContext';
import { useAdapter } from '../../hooks/useAdapter';
import { Banner } from './Banner';
import type { IBannerProps } from './Banner';
import type { IFeedbackItem } from '../../core/types';
import type { IAdapterBannerProps } from '../../adapters/types';
import { pickDefined } from '../../utils/pickDefined';
import { Z_INDEX } from '../../utils/constants';
import { useShallow } from 'zustand/react/shallow';

/**
 * Maximum visible banners per position
 */
const MAX_BANNERS_PER_POSITION = 3;

/**
 * BannerContainer component
 * Renders banners using portal to document body
 * Supports top and bottom positioning
 *
 * @example
 * ```tsx
 * // Used internally by FeedbackProvider
 * <FeedbackProvider>
 *   <App />
 *   <BannerContainer />
 * </FeedbackProvider>
 * ```
 */
export const BannerContainer = memo(function BannerContainer() {
  const context = useContext(FeedbackContext);
  const { adapter } = useAdapter();

  // Get all banner items from store
  const banners = useFeedbackStore(useShallow((state) =>
    Array.from(state.items.values()).filter(
      (item): item is IFeedbackItem<'banner'> =>
        item.type === 'banner' && item.status !== 'removed'
    )
  ));

  // Don't render if no banners or no context
  if (banners.length === 0 || !context) {
    return null;
  }

  // SSR safety check
  if (typeof document === 'undefined') {
    return null;
  }

  const { manager } = context;

  // Group by position
  const topBanners = banners
    .filter((b) => {
      const options = b.options;
      return options.position !== 'bottom';
    })
    .slice(0, MAX_BANNERS_PER_POSITION);

  const bottomBanners = banners
    .filter((b) => {
      const options = b.options;
      return options.position === 'bottom';
    })
    .slice(0, MAX_BANNERS_PER_POSITION);

  // Helper to build banner props with exactOptionalPropertyTypes compliance
  const buildBannerProps = (banner: IFeedbackItem<'banner'>): IBannerProps => {
    const options = banner.options;
    return {
      message: options.message,
      status: banner.status,
      onRequestDismiss: () => {
        // User dismissal: onDismiss once, then removal. A banner that is
        // already leaving is ignored, so a double click counts once.
        if (!manager.dismiss(banner.id)) {
          return;
        }
        // Handle rememberDismiss
        if (options.rememberDismiss) {
          try {
            localStorage.setItem(
              `omnifeedback_banner_dismissed_${options.rememberDismiss}`,
              'true'
            );
          } catch {
            // localStorage might not be available
          }
        }
      },
      testId: options.testId ?? `banner-${banner.id}`,
      ...(options.title !== undefined && { title: options.title }),
      ...(options.variant !== undefined && { variant: options.variant }),
      ...(options.position !== undefined && { position: options.position }),
      ...(options.sticky !== undefined && { sticky: options.sticky }),
      ...(options.dismissible !== undefined && { dismissible: options.dismissible }),
      ...(options.icon !== undefined && { icon: options.icon }),
      ...(options.hideIcon !== undefined && { hideIcon: options.hideIcon }),
      ...(options.actions !== undefined && { actions: options.actions }),
      ...(options.fullWidth !== undefined && { fullWidth: options.fullWidth }),
      ...(options.centered !== undefined && { centered: options.centered }),
      ...(options.className !== undefined && { className: options.className }),
      ...(options.style !== undefined && { style: options.style }),
    };
  };

  return (
    <>
      {/* Top Banners */}
      {topBanners.length > 0 &&
        createFeedbackPortal(
          <div
            className="fixed top-0 left-0 right-0 flex flex-col"
            style={{ zIndex: Z_INDEX.BANNER }}
            data-of-layer="banner"
            data-testid="banner-container-top"
          >
            {topBanners.map((banner) => {
              if (adapter) {
                const AdapterBanner = adapter.BannerComponent;
                const opts = banner.options;
                const adapterProps: IAdapterBannerProps = {
                  message: opts.message,
                  variant: opts.variant ?? 'info',
                  position: opts.position ?? 'top',
                  dismissible: opts.dismissible ?? true,
                  status: banner.status,
                  onDismiss: () => buildBannerProps(banner).onRequestDismiss(),
                  ...(opts.title !== undefined && { title: opts.title }),
                  ...(opts.icon !== undefined && { icon: opts.icon }),
                  ...(opts.className !== undefined && { className: opts.className }),
                  ...(opts.style !== undefined && { style: opts.style }),
                  ...(opts.testId !== undefined && { testId: opts.testId }),
                  ...pickDefined(opts, ['actions', 'hideIcon', 'sticky', 'fullWidth', 'centered']),
                };
                return <AdapterBanner key={banner.id} {...adapterProps} />;
              }
              return <Banner key={banner.id} {...buildBannerProps(banner)} />;
            })}
          </div>,
          document.body
        )}

      {/* Bottom Banners */}
      {bottomBanners.length > 0 &&
        createFeedbackPortal(
          <div
            className="fixed bottom-0 left-0 right-0 flex flex-col-reverse"
            style={{ zIndex: Z_INDEX.BANNER }}
            data-of-layer="banner"
            data-testid="banner-container-bottom"
          >
            {bottomBanners.map((banner) => {
              if (adapter) {
                const AdapterBanner = adapter.BannerComponent;
                const opts = banner.options;
                const adapterProps: IAdapterBannerProps = {
                  message: opts.message,
                  variant: opts.variant ?? 'info',
                  position: opts.position ?? 'bottom',
                  dismissible: opts.dismissible ?? true,
                  status: banner.status,
                  onDismiss: () => buildBannerProps(banner).onRequestDismiss(),
                  ...(opts.title !== undefined && { title: opts.title }),
                  ...(opts.icon !== undefined && { icon: opts.icon }),
                  ...(opts.className !== undefined && { className: opts.className }),
                  ...(opts.style !== undefined && { style: opts.style }),
                  ...(opts.testId !== undefined && { testId: opts.testId }),
                  ...pickDefined(opts, ['actions', 'hideIcon', 'sticky', 'fullWidth', 'centered']),
                };
                return <AdapterBanner key={banner.id} {...adapterProps} />;
              }
              return <Banner key={banner.id} {...buildBannerProps(banner)} />;
            })}
          </div>,
          document.body
        )}
    </>
  );
});

BannerContainer.displayName = 'BannerContainer';
