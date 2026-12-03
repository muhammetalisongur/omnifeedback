/**
 * MantineToast - Mantine adapter toast component
 * Styled with Mantine color variables and design patterns
 */

import { memo, forwardRef, useState, useEffect, useCallback, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { ToastProgressBar } from '../shared';
import type { IAdapterToastProps, FeedbackVariant } from '../types';
import type { ToastPosition, ToastAnimation } from '../../core/types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Variant styles for different toast types using Mantine color scheme
 */
const variantStyles: Record<FeedbackVariant, string> = {
  default:
    'bg-white dark:bg-[var(--mantine-color-dark-7)] border-[var(--mantine-color-gray-3)] dark:border-[var(--mantine-color-dark-4)] text-[var(--mantine-color-gray-9)] dark:text-[var(--mantine-color-gray-0)]',
  success:
    'bg-[var(--mantine-color-green-0)] dark:bg-[color-mix(in_srgb,var(--mantine-color-green-9)_20%,transparent)] border-[var(--mantine-color-green-4)] dark:border-[var(--mantine-color-green-8)] text-[var(--mantine-color-green-9)] dark:text-[var(--mantine-color-green-1)]',
  error:
    'bg-[var(--mantine-color-red-0)] dark:bg-[color-mix(in_srgb,var(--mantine-color-red-9)_20%,transparent)] border-[var(--mantine-color-red-4)] dark:border-[var(--mantine-color-red-8)] text-[var(--mantine-color-red-9)] dark:text-[var(--mantine-color-red-1)]',
  warning:
    'bg-[var(--mantine-color-yellow-0)] dark:bg-[color-mix(in_srgb,var(--mantine-color-yellow-9)_20%,transparent)] border-[var(--mantine-color-yellow-4)] dark:border-[var(--mantine-color-yellow-8)] text-[var(--mantine-color-yellow-9)] dark:text-[var(--mantine-color-yellow-1)]',
  info: 'bg-[var(--mantine-color-blue-0)] dark:bg-[color-mix(in_srgb,var(--mantine-color-blue-9)_20%,transparent)] border-[var(--mantine-color-blue-4)] dark:border-[var(--mantine-color-blue-8)] text-[var(--mantine-color-blue-9)] dark:text-[var(--mantine-color-blue-1)]',
};

/**
 * Light theme: white card, variant color only on icon and border
 */
const lightStyles =
  'bg-white border-[var(--mantine-color-gray-3)] text-[var(--mantine-color-gray-9)]';

/**
 * Dark theme: Mantine dark card regardless of the page theme
 */
const darkStyles =
  'bg-[var(--mantine-color-dark-7)] border-[var(--mantine-color-dark-4)] text-[var(--mantine-color-gray-0)]';

/**
 * Colored theme: filled variant background (Mantine filled notification)
 */
const coloredStyles: Record<FeedbackVariant, string> = {
  default:
    'bg-[var(--mantine-color-gray-7)] border-[var(--mantine-color-gray-7)] text-white',
  success:
    'bg-[var(--mantine-color-green-6)] border-[var(--mantine-color-green-6)] text-white',
  error: 'bg-[var(--mantine-color-red-6)] border-[var(--mantine-color-red-6)] text-white',
  warning:
    'bg-[var(--mantine-color-yellow-6)] border-[var(--mantine-color-yellow-6)] text-[var(--mantine-color-dark-9)]',
  info: 'bg-[var(--mantine-color-blue-6)] border-[var(--mantine-color-blue-6)] text-white',
};

/**
 * Leading border color by variant
 */
const leftBorderStyles: Record<FeedbackVariant, string> = {
  default: 'border-l-[var(--mantine-color-gray-5)]',
  success: 'border-l-[var(--mantine-color-green-6)]',
  error: 'border-l-[var(--mantine-color-red-6)]',
  warning: 'border-l-[var(--mantine-color-yellow-6)]',
  info: 'border-l-[var(--mantine-color-blue-6)]',
};

/**
 * Countdown bar color by variant
 */
const progressStyles: Record<FeedbackVariant, string> = {
  default: 'bg-[var(--mantine-color-gray-5)]',
  success: 'bg-[var(--mantine-color-green-6)]',
  error: 'bg-[var(--mantine-color-red-6)]',
  warning: 'bg-[var(--mantine-color-yellow-6)]',
  info: 'bg-[var(--mantine-color-blue-6)]',
};

/**
 * Icon styles for different variants
 */
const iconStyles: Record<FeedbackVariant, string> = {
  default: 'text-[var(--mantine-color-gray-5)]',
  success: 'text-[var(--mantine-color-green-6)]',
  error: 'text-[var(--mantine-color-red-6)]',
  warning: 'text-[var(--mantine-color-yellow-6)]',
  info: 'text-[var(--mantine-color-blue-6)]',
};

/**
 * Card colors for a theme; undefined keeps the tinted Mantine look
 */
function getThemeStyles(theme: IAdapterToastProps['theme'], variant: FeedbackVariant): string {
  if (theme === 'light') {
    return lightStyles;
  }
  if (theme === 'dark') {
    return darkStyles;
  }
  if (theme === 'colored') {
    return coloredStyles[variant];
  }
  return variantStyles[variant];
}

/**
 * Transition timing per animation type
 */
function getTransitionClasses(animation: ToastAnimation): string {
  switch (animation) {
    case 'none':
      return 'transition-none';
    case 'fade':
      return 'transition-opacity duration-300 ease-in-out';
    case 'scale':
      return 'transition-all duration-200 ease-out';
    case 'bounce':
      return 'transition-all duration-500 ease-out-back';
    default:
      return 'transition-all duration-200 ease-out';
  }
}

/**
 * Transform origin so scales grow from the toast's edge
 */
function getOriginClass(position: ToastPosition): string {
  if (position.endsWith('right')) {
    return 'origin-right';
  }
  if (position.endsWith('left')) {
    return 'origin-left';
  }
  return position.startsWith('top') ? 'origin-top' : 'origin-bottom';
}

/**
 * Enter/exit classes based on position and animation type
 */
function getAnimationClasses(
  position: ToastPosition,
  animation: ToastAnimation,
  isVisible: boolean
): string {
  if (animation === 'none') {
    return isVisible ? 'opacity-100' : 'opacity-0';
  }
  if (animation === 'fade') {
    return isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1';
  }
  if (animation === 'scale') {
    return isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90';
  }
  if (animation === 'bounce') {
    return isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-50';
  }

  // Slide: from the toast's edge
  if (isVisible) {
    return 'opacity-100 translate-x-0 translate-y-0';
  }
  if (position.endsWith('right')) {
    return 'opacity-0 translate-x-4';
  }
  if (position.endsWith('left')) {
    return 'opacity-0 -translate-x-4';
  }
  return position.startsWith('top') ? 'opacity-0 -translate-y-4' : 'opacity-0 translate-y-4';
}

/**
 * Spinner shown while the toast is loading (Mantine oval `Loader` style), in the
 * icon's current color
 */
function ToastSpinner(): JSX.Element {
  return (
    <span
      data-of-toast-spinner=""
      aria-hidden="true"
      className="inline-block h-[18px] w-[18px] animate-spin rounded-full border-2 border-current border-r-transparent"
    />
  );
}

/**
 * MantineToast component
 * Renders a toast notification with Mantine styling
 */
export const MantineToast = memo(
  forwardRef<HTMLDivElement, IAdapterToastProps>(function MantineToast(props, ref) {
    const {
      message,
      title,
      variant = 'default',
      dismissible = true,
      icon,
      loading = false,
      action,
      status,
      onDismiss,
      onRemove,
      position = 'top-right',
      animation = 'slide',
      showLeftBorder = false,
      theme,
      progress,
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

    const handleTransitionEnd = useCallback(() => {
      if (status === 'exiting') {
        onRemove?.();
      }
    }, [status, onRemove]);

    const isColored = theme === 'colored';

    // An explicit icon wins, else the spinner while loading
    const displayIcon = icon !== undefined ? icon : loading ? <ToastSpinner /> : null;

    return (
      <div
        ref={ref}
        role="alert"
        aria-live={variant === 'error' ? 'assertive' : 'polite'}
        aria-busy={loading || undefined}
        aria-atomic="true"
        data-testid={testId}
        onTransitionEnd={handleTransitionEnd}
        className={cn(
          'relative overflow-hidden flex items-start gap-3 w-full max-w-sm p-4',
          'border rounded-md shadow-md',
          'pointer-events-auto',
          getTransitionClasses(animation),
          getOriginClass(position),
          getAnimationClasses(position, animation, isVisible),
          getThemeStyles(theme, variant),
          showLeftBorder && ['border-l-4', !isColored && leftBorderStyles[variant]],
          className
        )}
        style={style}
      >
        {/* Icon */}
        {isRenderable(displayIcon) && (
          <span className={cn('flex-shrink-0 mt-0.5', isColored ? 'text-current' : iconStyles[variant])}>
            {displayIcon}
          </span>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          {title && (
            <p className="text-sm font-semibold mb-1 font-[var(--mantine-font-family)]">{title}</p>
          )}
          <p className="text-sm font-[var(--mantine-font-family)]">{message}</p>

          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className="mt-2 text-sm font-medium underline hover:no-underline font-[var(--mantine-font-family)]"
            >
              {action.label}
            </button>
          )}
        </div>

        {/* Close Button */}
        {dismissible && (
          <button
            type="button"
            onClick={onDismiss}
            className={cn(
              'flex-shrink-0 p-1 rounded',
              isColored
                ? 'hover:bg-black/10'
                : 'hover:bg-[var(--mantine-color-gray-1)] dark:hover:bg-[var(--mantine-color-dark-5)]',
              'transition-colors'
            )}
            aria-label="Dismiss"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}

        {progress && (
          <ToastProgressBar
            {...progress}
            colorClassName={isColored ? 'bg-white/70' : progressStyles[variant]}
          />
        )}
      </div>
    );
  })
);

MantineToast.displayName = 'MantineToast';
