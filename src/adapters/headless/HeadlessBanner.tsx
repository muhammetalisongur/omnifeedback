/**
 * HeadlessBanner - Headless adapter banner component
 * Pure Tailwind CSS implementation for sticky announcements
 */

import { memo, forwardRef, useState, useEffect, type JSX } from 'react';
import { cn } from '../../utils/cn';
import type { IAdapterBannerProps } from '../types';
import type { BannerVariant, IBannerAction } from '../../core/types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Variant styles for different banner types
 */
const variantStyles = {
  default: 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100',
  success: 'bg-green-500 text-white',
  error: 'bg-red-500 text-white',
  warning: 'bg-yellow-500 text-black',
  info: 'bg-blue-500 text-white',
  announcement: 'bg-linear-to-r from-purple-600 to-blue-600 text-white',
};

/**
 * Position styles
 */
const positionStyles = {
  top: 'top-0',
  bottom: 'bottom-0',
};

/**
 * Action button styles by action variant
 */
const actionStyles: Record<NonNullable<IBannerAction['variant']>, string> = {
  primary: 'px-3 py-1 rounded-sm bg-white/90 text-gray-900 hover:bg-white shadow-xs',
  secondary: 'px-3 py-1 rounded-sm border border-[color-mix(in_srgb,currentColor_40%,transparent)] bg-white/20 hover:bg-white/30',
  link: 'px-1 py-1 underline underline-offset-2 hover:no-underline',
};

/**
 * Inline SVG icon wrapper
 */
function BannerIcon({ d }: { d: string }): JSX.Element {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
    </svg>
  );
}

const INFO_PATH = 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z';

/**
 * Default icons for each banner variant
 */
const defaultIcons: Record<BannerVariant, JSX.Element> = {
  default: <BannerIcon d={INFO_PATH} />,
  info: <BannerIcon d={INFO_PATH} />,
  success: <BannerIcon d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />,
  warning: (
    <BannerIcon d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  ),
  error: <BannerIcon d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />,
  announcement: (
    <BannerIcon d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
  ),
};

/**
 * Layout classes for the sticky option; undefined keeps the fixed bar
 */
function getStickyClasses(sticky: boolean | undefined, position: 'top' | 'bottom'): string {
  if (sticky === true) {
    return cn('sticky z-40', positionStyles[position]);
  }
  if (sticky === false) {
    return 'relative';
  }
  return cn('fixed left-0 right-0 z-40', positionStyles[position]);
}

/**
 * Content column classes: the theme's container, or a narrower centered
 * column when fullWidth is false
 */
function getWidthClasses(fullWidth: boolean): string {
  return fullWidth ? 'container mx-auto px-4' : 'max-w-3xl mx-auto px-4';
}

/**
 * HeadlessBanner component
 * Renders a sticky banner notification
 */
export const HeadlessBanner = memo(
  forwardRef<HTMLDivElement, IAdapterBannerProps>(function HeadlessBanner(props, ref) {
    const {
      message,
      title,
      variant = 'default',
      position = 'top',
      dismissible = true,
      icon,
      actions,
      hideIcon = false,
      sticky,
      fullWidth = true,
      centered = false,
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

    const displayIcon = hideIcon ? null : (icon ?? defaultIcons[variant]);
    // A notification, not the page's banner landmark: warnings and errors
    // interrupt, everything else is announced politely
    const isUrgent = variant === 'warning' || variant === 'error';
    const hasActions = actions !== undefined && actions.length > 0;

    return (
      <div
        ref={ref}
        role={isUrgent ? 'alert' : 'status'}
        aria-live={isUrgent ? 'assertive' : 'polite'}
        data-testid={testId}
        className={cn(
          getStickyClasses(sticky, position),
          'w-full transition-transform duration-300 ease-out',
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
        <div className={cn(getWidthClasses(fullWidth), 'py-3')}>
          <div className="flex items-center justify-between gap-4">
            <div
              className={cn(
                'flex items-center gap-3 flex-1 min-w-0',
                centered && 'justify-center text-center'
              )}
            >
              {isRenderable(displayIcon) && <span className="shrink-0">{displayIcon}</span>}

              <div className={cn('min-w-0', !centered && 'flex-1')}>
                {title && <p className="font-semibold text-sm">{title}</p>}
                <p className="text-sm break-words">{message}</p>
              </div>
            </div>

            {(hasActions || dismissible) && (
              <div className="flex items-center gap-2 shrink-0">
                {actions?.map((action, index) => (
                  <button
                    key={`${action.label}-${String(index)}`}
                    type="button"
                    onClick={action.onClick}
                    className={cn(
                      'text-sm font-medium transition-colors',
                      'focus:outline-hidden focus-visible:ring-2 focus-visible:ring-white/70',
                      actionStyles[action.variant ?? 'secondary']
                    )}
                  >
                    {action.label}
                  </button>
                ))}

                {dismissible && (
                  <button
                    type="button"
                    onClick={onDismiss}
                    className="p-1 rounded-sm hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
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
            )}
          </div>
        </div>
      </div>
    );
  })
);

HeadlessBanner.displayName = 'HeadlessBanner';
