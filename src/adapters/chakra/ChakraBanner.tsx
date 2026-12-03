/**
 * ChakraBanner - Chakra-style theme banner component
 * Tailwind styling in the Chakra UI look for sticky announcements
 */

import { memo, forwardRef, useState, useEffect, type JSX } from 'react';
import { cn } from '../../utils/cn';
import type { IAdapterBannerProps } from '../types';
import type { BannerVariant, IBannerAction } from '../../core/types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Variant styles for different banner types (Chakra UI color scheme)
 */
const variantStyles = {
  default: 'chakra-banner-default bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white',
  success: 'chakra-banner-success bg-green-500 text-white',
  error: 'chakra-banner-error bg-red-500 text-white',
  warning: 'chakra-banner-warning bg-orange-500 text-white',
  info: 'chakra-banner-info bg-blue-500 text-white',
  announcement: 'chakra-banner-announcement bg-gradient-to-r from-purple-500 to-blue-500 text-white',
};

/**
 * Position styles
 */
const positionStyles = {
  top: 'top-0',
  bottom: 'bottom-0',
};

/**
 * Action button styles per variant (Chakra solid / outline / link buttons)
 */
const actionStyles: Record<NonNullable<IBannerAction['variant']>, string> = {
  primary: 'chakra-btn-solid px-3 h-8 rounded-md font-semibold bg-white text-gray-800 hover:bg-gray-100 shadow-sm',
  secondary: 'chakra-btn-outline px-3 h-8 rounded-md font-semibold border border-current hover:bg-white/20',
  link: 'chakra-btn-link px-1 h-8 font-semibold underline-offset-2 hover:underline',
};

/**
 * Default icon per variant (Chakra alert-style icons)
 */
const defaultIcons: Record<BannerVariant, JSX.Element> = {
  default: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
    </svg>
  ),
  info: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
        clipRule="evenodd"
      />
    </svg>
  ),
  success: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
        clipRule="evenodd"
      />
    </svg>
  ),
  warning: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
        clipRule="evenodd"
      />
    </svg>
  ),
  error: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
        clipRule="evenodd"
      />
    </svg>
  ),
  announcement: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M18 3a1 1 0 00-1.447-.894L8.763 6H5a3 3 0 000 6h.28l1.771 5.316A1 1 0 008 18h1a1 1 0 001-1v-4.382l6.553 3.276A1 1 0 0018 15V3z"
        clipRule="evenodd"
      />
    </svg>
  ),
};

/**
 * Layout for the sticky option: sticky (the default) is Chakra's fixed bar
 * at its edge, false puts the banner in the normal flow
 */
function getStickyClasses(sticky: boolean, position: 'top' | 'bottom'): string {
  return sticky ? cn('fixed left-0 right-0 z-40', positionStyles[position]) : 'relative';
}

/**
 * Content column: fullWidth (the default) is Chakra's page container,
 * false a narrower centered column
 */
function getWidthClasses(fullWidth: boolean): string {
  return fullWidth ? 'container mx-auto px-4' : 'max-w-3xl mx-auto px-4';
}

/**
 * ChakraBanner component
 * Renders a sticky banner notification with Chakra UI styling
 */
export const ChakraBanner = memo(
  forwardRef<HTMLDivElement, IAdapterBannerProps>(function ChakraBanner(props, ref) {
    const {
      message,
      title,
      variant = 'default',
      position = 'top',
      dismissible = true,
      icon,
      actions,
      hideIcon = false,
      sticky = true,
      fullWidth = true,
      centered = true,
      onDismiss,
      status,
      className,
      style,
      testId,
    } = props;

    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
      if (status === 'entering' || status === 'visible') {
        const raf = requestAnimationFrame(() => setIsVisible(true));
        return () => cancelAnimationFrame(raf);
      }
      if (status === 'exiting') {
        setIsVisible(false);
      }
      return undefined;
    }, [status]);

    // A notification, not a page landmark: warnings and errors interrupt
    const isUrgent = variant === 'warning' || variant === 'error';
    const displayIcon = hideIcon ? null : (icon ?? defaultIcons[variant]);

    return (
      <div
        ref={ref}
        role={isUrgent ? 'alert' : 'status'}
        aria-live={isUrgent ? 'assertive' : 'polite'}
        data-testid={testId}
        className={cn(
          'chakra-banner',
          getStickyClasses(sticky, position),
          'transition-transform duration-300 ease-out',
          isVisible
            ? 'translate-y-0'
            : position === 'top'
              ? '-translate-y-full'
              : 'translate-y-full',
          variantStyles[variant],
          className
        )}
        style={style}
      >
        <div className={cn('chakra-banner-container py-3', getWidthClasses(fullWidth))}>
          <div
            className={cn(
              'chakra-banner-content flex items-center gap-4',
              centered ? 'justify-center' : 'justify-between'
            )}
          >
            <div
              className={cn(
                'flex items-center gap-3 min-w-0',
                centered ? 'justify-center text-center' : 'flex-1'
              )}
            >
              {isRenderable(displayIcon) && <span className="chakra-banner-icon flex-shrink-0">{displayIcon}</span>}

              <div className={cn('chakra-banner-text min-w-0', !centered && 'flex-1')}>
                {title && <p className="chakra-banner-title font-semibold text-sm">{title}</p>}
                <p className={cn('chakra-banner-message text-sm', !centered && 'truncate')}>{message}</p>
              </div>
            </div>

            <div className="chakra-banner-actions flex items-center gap-2 flex-shrink-0">
              {actions?.map((item, index) => (
                <button
                  key={`${item.label}-${String(index)}`}
                  type="button"
                  onClick={item.onClick}
                  className={cn(
                    'chakra-banner-action text-sm',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60',
                    'transition-colors',
                    actionStyles[item.variant ?? 'secondary']
                  )}
                >
                  {item.label}
                </button>
              ))}

              {dismissible && (
                <button
                  type="button"
                  onClick={onDismiss}
                  className={cn(
                    'chakra-banner-close',
                    'p-1.5 rounded-md',
                    'hover:bg-black/10 dark:hover:bg-white/10',
                    'focus:outline-none focus:ring-2 focus:ring-white/50',
                    'transition-colors'
                  )}
                  aria-label="Dismiss banner"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  })
);

ChakraBanner.displayName = 'ChakraBanner';
