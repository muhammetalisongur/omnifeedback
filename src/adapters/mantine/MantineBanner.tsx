/**
 * MantineBanner - Mantine adapter banner component
 * Styled with Mantine color variables for sticky announcements
 */

import { memo, forwardRef, useState, useEffect, type JSX } from 'react';
import { cn } from '../../utils/cn';
import type { IAdapterBannerProps } from '../types';
import type { BannerVariant, IBannerAction } from '../../core/types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Variant styles for different banner types using Mantine colors
 */
const variantStyles: Record<BannerVariant, string> = {
  default:
    'bg-[var(--mantine-color-gray-1)] dark:bg-[var(--mantine-color-dark-6)] text-[var(--mantine-color-gray-9)] dark:text-[var(--mantine-color-gray-0)]',
  success: 'bg-[var(--mantine-color-green-6)] text-white',
  error: 'bg-[var(--mantine-color-red-6)] text-white',
  warning: 'bg-[var(--mantine-color-yellow-5)] text-[var(--mantine-color-dark-9)]',
  info: 'bg-[var(--mantine-color-blue-6)] text-white',
  announcement: 'bg-gradient-to-r from-[var(--mantine-color-violet-6)] to-[var(--mantine-color-blue-6)] text-white',
};

/**
 * Position styles
 */
const positionStyles = {
  top: 'top-0',
  bottom: 'bottom-0',
};

/**
 * Action button styles by action variant (Mantine white / default / subtle buttons)
 */
const actionStyles: Record<NonNullable<IBannerAction['variant']>, string> = {
  primary:
    'px-3 py-1 rounded bg-white text-[var(--mantine-color-dark-9)] hover:bg-[var(--mantine-color-gray-0)] shadow-sm',
  secondary: 'px-3 py-1 rounded bg-white/20 hover:bg-white/30',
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
 * Layout classes for the sticky option: the fixed bar is the normal look
 * (sticky true or undefined); false puts the banner in normal flow
 */
function getStickyClasses(sticky: boolean | undefined, position: 'top' | 'bottom'): string {
  if (sticky === false) {
    return 'relative';
  }
  return cn('fixed left-0 right-0 z-[var(--mantine-z-index-app)]', positionStyles[position]);
}

/**
 * Content column classes: the container is the normal look (fullWidth true
 * or undefined); false narrows the content to a centered column
 */
function getWidthClasses(fullWidth: boolean | undefined): string {
  if (fullWidth === false) {
    return 'max-w-3xl mx-auto px-4';
  }
  return 'container mx-auto px-4';
}

/**
 * MantineBanner component
 * Renders a sticky banner notification
 */
export const MantineBanner = memo(
  forwardRef<HTMLDivElement, IAdapterBannerProps>(function MantineBanner(props, ref) {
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
      fullWidth,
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

    const isUrgent = variant === 'warning' || variant === 'error';
    const displayIcon = hideIcon ? null : (icon ?? defaultIcons[variant]);

    return (
      <div
        ref={ref}
        role={isUrgent ? 'alert' : 'status'}
        aria-live={isUrgent ? 'assertive' : 'polite'}
        data-testid={testId}
        className={cn(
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
        <div className={cn(getWidthClasses(fullWidth), 'py-3')}>
          <div className={cn('flex items-center gap-4', centered ? 'justify-center' : 'justify-between')}>
            <div
              className={cn(
                'flex items-center gap-3 min-w-0',
                centered ? 'justify-center text-center' : 'flex-1'
              )}
            >
              {isRenderable(displayIcon) && <span className="flex-shrink-0">{displayIcon}</span>}

              <div className={cn('min-w-0', !centered && 'flex-1')}>
                {title && (
                  <p className="font-semibold text-sm font-[var(--mantine-font-family)]">{title}</p>
                )}
                <p className="text-sm truncate font-[var(--mantine-font-family)]">{message}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {actions?.map((action, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={action.onClick}
                  className={cn(
                    'text-sm font-medium transition-colors font-[var(--mantine-font-family)]',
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
                  className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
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

MantineBanner.displayName = 'MantineBanner';
