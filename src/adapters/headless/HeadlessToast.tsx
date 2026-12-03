/**
 * HeadlessToast - Headless adapter toast component
 * Pure Tailwind CSS implementation with dark mode support
 */

import { memo, forwardRef, useState, useEffect, useCallback, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { ToastProgressBar } from '../shared';
import type { IAdapterToastProps, FeedbackVariant } from '../types';
import type { ToastPosition, ToastAnimation } from '../../core/types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Tinted card per variant: the look without a theme
 */
const variantStyles = {
  default:
    'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100',
  success:
    'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200',
  error:
    'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200',
  warning:
    'bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200',
  info: 'bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200',
};

/**
 * Colored theme: solid variant card with white text (AA contrast shades)
 */
const coloredStyles: Record<FeedbackVariant, string> = {
  default: 'bg-gray-800 border-gray-800 text-white',
  success: 'bg-green-700 border-green-700 text-white',
  error: 'bg-red-600 border-red-600 text-white',
  warning: 'bg-yellow-700 border-yellow-700 text-white',
  info: 'bg-blue-600 border-blue-600 text-white',
};

/**
 * Light theme: white card, variant color only on icon and border
 */
const lightStyles = 'bg-white border-gray-200 text-gray-900';

/**
 * Dark theme: dark card regardless of the page theme
 */
const darkStyles = 'bg-gray-900 border-gray-700 text-gray-100';

/**
 * Leading border color by variant
 */
const leftBorderStyles: Record<FeedbackVariant, string> = {
  default: 'border-l-gray-400',
  success: 'border-l-green-500',
  error: 'border-l-red-500',
  warning: 'border-l-yellow-500',
  info: 'border-l-blue-500',
};

/**
 * Countdown bar color by variant
 */
const progressStyles: Record<FeedbackVariant, string> = {
  default: 'bg-gray-400',
  success: 'bg-green-500',
  error: 'bg-red-500',
  warning: 'bg-yellow-500',
  info: 'bg-blue-500',
};

/**
 * Card colors for a theme; undefined keeps the tinted look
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
 * Inline SVG wrapper for the default icons
 */
function ToastIcon({ d }: { d: string }): JSX.Element {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
      data-of-toast-icon=""
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
    </svg>
  );
}

/**
 * Default icon per variant; the default variant has none
 */
const defaultIcons: Record<FeedbackVariant, JSX.Element | null> = {
  default: null,
  success: <ToastIcon d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />,
  error: <ToastIcon d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />,
  warning: (
    <ToastIcon d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  ),
  info: <ToastIcon d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
};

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
      return 'transition-all duration-300 ease-out';
  }
}

/**
 * Transform origin so slides and scales grow from the toast's edge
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
 * Icon styles for different variants
 */
const iconStyles = {
  default: 'text-gray-400',
  success: 'text-green-500',
  error: 'text-red-500',
  warning: 'text-yellow-500',
  info: 'text-blue-500',
};

/**
 * Get animation classes based on position and animation type
 * Slide animation includes scale effect for smoother appearance
 */
function getAnimationClasses(
  position: ToastPosition,
  animation: ToastAnimation,
  isVisible: boolean
): string {
  // No animation
  if (animation === 'none') {
    return isVisible ? 'opacity-100' : 'opacity-0';
  }

  // Fade animation - slight vertical drift
  if (animation === 'fade') {
    return isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2';
  }

  // Scale animation
  if (animation === 'scale') {
    return isVisible
      ? 'opacity-100 scale-100'
      : 'opacity-0 scale-75';
  }

  // Bounce animation - overshoot timing from getTransitionClasses
  if (animation === 'bounce') {
    return isVisible
      ? 'opacity-100 scale-100'
      : 'opacity-0 scale-50';
  }

  // Slide animation (default) - position-based with scale effect
  if (isVisible) {
    return 'opacity-100 translate-x-0 translate-y-0 scale-100';
  }

  // Determine slide direction based on position (with scale for smoother effect)
  if (position.includes('right')) {
    return 'opacity-0 translate-x-full scale-95';
  }
  if (position.includes('left')) {
    return 'opacity-0 -translate-x-full scale-95';
  }
  if (position.startsWith('top')) {
    return 'opacity-0 -translate-y-full scale-95';
  }
  if (position.startsWith('bottom')) {
    return 'opacity-0 translate-y-full scale-95';
  }

  // Fallback
  return 'opacity-0 translate-x-full scale-95';
}

/**
 * Spinner shown while the toast is loading (the headless loading spinner style), in the
 * icon's current color
 */
function ToastSpinner(): JSX.Element {
  return (
    <svg data-of-toast-spinner="" aria-hidden="true" className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

/**
 * HeadlessToast component
 * Renders a toast notification with Tailwind CSS styling
 */
export const HeadlessToast = memo(
  forwardRef<HTMLDivElement, IAdapterToastProps>(function HeadlessToast(props, ref) {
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

    const isColored = theme === 'colored';
    // An explicit null hides the default icon
    // An explicit icon wins, then the spinner while loading, then the variant icon
    const displayIcon =
      icon !== undefined ? icon : loading ? <ToastSpinner /> : defaultIcons[variant];

    const handleTransitionEnd = useCallback(() => {
      if (status === 'exiting') {
        onRemove?.();
      }
    }, [status, onRemove]);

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
          'border rounded-lg shadow-lg',
          'pointer-events-auto',
          getTransitionClasses(animation),
          getOriginClass(position),
          getAnimationClasses(position, animation, isVisible),
          getThemeStyles(theme, variant),
          showLeftBorder && ['border-l-4', isColored ? 'border-l-white/70' : leftBorderStyles[variant]],
          className
        )}
        style={style}
      >
        {/* Icon */}
        {isRenderable(displayIcon) && (
          <span className={cn('flex-shrink-0 mt-0.5', isColored ? 'text-white' : iconStyles[variant])}>
            {displayIcon}
          </span>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          {title && <p className="text-sm font-semibold mb-1">{title}</p>}
          <p className="text-sm">{message}</p>

          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className="mt-2 text-sm font-medium underline hover:no-underline"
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
              'hover:bg-black/5 dark:hover:bg-white/5',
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

        {progress && <ToastProgressBar {...progress} colorClassName={isColored ? 'bg-white/70' : progressStyles[variant]} />}
      </div>
    );
  })
);

HeadlessToast.displayName = 'HeadlessToast';
