/**
 * ChakraToast - Chakra-style theme toast component
 * Tailwind styling in the Chakra UI look, with dark mode support
 */

import { memo, forwardRef, useState, useEffect, useCallback, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { ToastProgressBar } from '../shared';
import type { IAdapterToastProps, FeedbackVariant } from '../types';
import type { ToastPosition, ToastAnimation } from '../../core/types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Variant styles for different toast types (Chakra UI "left-accent" look)
 */
const variantStyles: Record<FeedbackVariant, string> = {
  default:
    'chakra-toast-default bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-800 dark:text-white',
  success:
    'chakra-toast-success bg-green-100 dark:bg-green-900 border-green-500 dark:border-green-700 text-green-800 dark:text-green-200',
  error:
    'chakra-toast-error bg-red-100 dark:bg-red-900 border-red-500 dark:border-red-700 text-red-800 dark:text-red-200',
  warning:
    'chakra-toast-warning bg-orange-100 dark:bg-orange-900 border-orange-500 dark:border-orange-700 text-orange-800 dark:text-orange-200',
  info: 'chakra-toast-info bg-blue-100 dark:bg-blue-900 border-blue-500 dark:border-blue-700 text-blue-800 dark:text-blue-200',
};

/**
 * Light theme: white card, variant color only on icon and border
 */
const lightStyles = 'chakra-toast-light bg-white border-gray-200 text-gray-800';

/**
 * Dark theme: Chakra gray.700 card regardless of the page theme
 */
const darkStyles = 'chakra-toast-dark bg-gray-700 border-gray-600 text-white';

/**
 * Colored theme: Chakra "solid" variant, variant-colored background
 */
const coloredStyles: Record<FeedbackVariant, string> = {
  default: 'chakra-toast-solid bg-gray-600 border-gray-700 text-white',
  success: 'chakra-toast-solid bg-green-500 border-green-600 text-white',
  error: 'chakra-toast-solid bg-red-500 border-red-600 text-white',
  warning: 'chakra-toast-solid bg-orange-500 border-orange-600 text-white',
  info: 'chakra-toast-solid bg-blue-500 border-blue-600 text-white',
};

/**
 * Leading border color by variant
 */
const leftBorderStyles: Record<FeedbackVariant, string> = {
  default: 'border-l-gray-400',
  success: 'border-l-green-500',
  error: 'border-l-red-500',
  warning: 'border-l-orange-500',
  info: 'border-l-blue-500',
};

/**
 * Countdown bar color by variant
 */
const progressStyles: Record<FeedbackVariant, string> = {
  default: 'bg-gray-400',
  success: 'bg-green-500',
  error: 'bg-red-500',
  warning: 'bg-orange-500',
  info: 'bg-blue-500',
};

/**
 * Icon styles for different variants (Chakra UI color scheme)
 */
const iconStyles: Record<FeedbackVariant, string> = {
  default: 'text-gray-500',
  success: 'text-green-500',
  error: 'text-red-500',
  warning: 'text-orange-500',
  info: 'text-blue-500',
};

/**
 * Card colors for a theme; undefined keeps the tinted Chakra look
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
 * Leading border: undefined keeps Chakra's left accent, false drops it
 */
function getBorderStyles(showLeftBorder: boolean | undefined, variant: FeedbackVariant): string {
  if (showLeftBorder === false) {
    return 'border';
  }
  if (showLeftBorder === true) {
    return cn('border-l-4', leftBorderStyles[variant]);
  }
  return 'border-l-4';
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
 * Enter/exit state classes per animation type and position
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
    return isVisible ? 'opacity-100' : 'opacity-0';
  }
  if (animation === 'scale') {
    return isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90';
  }
  if (animation === 'bounce') {
    return isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-50 translate-y-2';
  }

  if (isVisible) {
    return 'opacity-100 translate-x-0 translate-y-0';
  }
  if (position.endsWith('right')) {
    return 'opacity-0 translate-x-full';
  }
  if (position.endsWith('left')) {
    return 'opacity-0 -translate-x-full';
  }
  return position.startsWith('top') ? 'opacity-0 -translate-y-full' : 'opacity-0 translate-y-full';
}

/**
 * Spinner shown while the toast is loading (Chakra `Spinner` style), in the
 * icon's current color
 */
function ToastSpinner(): JSX.Element {
  return (
    <span
      data-of-toast-spinner=""
      aria-hidden="true"
      className="chakra-spinner inline-block h-4 w-4 animate-spin [animation-duration:0.65s] rounded-full border-2 border-current border-b-transparent border-l-transparent"
    />
  );
}

/**
 * ChakraToast component
 * Renders a toast notification with Chakra UI styling
 */
export const ChakraToast = memo(
  forwardRef<HTMLDivElement, IAdapterToastProps>(function ChakraToast(props, ref) {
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
      showLeftBorder,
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
        data-animation={animation}
        onTransitionEnd={handleTransitionEnd}
        className={cn(
          'chakra-toast',
          'relative overflow-hidden flex items-start gap-3 w-full max-w-sm p-4',
          'rounded-md shadow-lg',
          'pointer-events-auto',
          getTransitionClasses(animation),
          getAnimationClasses(position, animation, isVisible),
          getThemeStyles(theme, variant),
          getBorderStyles(showLeftBorder, variant),
          className
        )}
        style={style}
      >
        {/* Icon */}
        {isRenderable(displayIcon) && (
          <span className={cn('chakra-toast-icon shrink-0 mt-0.5', isColored ? 'text-white' : iconStyles[variant])}>
            {displayIcon}
          </span>
        )}

        {/* Content */}
        <div className="chakra-toast-content flex-1 min-w-0">
          {title && <p className="chakra-toast-title text-sm font-semibold mb-1">{title}</p>}
          <p className="chakra-toast-message text-sm">{message}</p>

          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className="chakra-toast-action mt-2 text-sm font-medium underline hover:no-underline focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-current rounded-sm"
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
              'chakra-toast-close shrink-0 p-1 rounded-sm',
              'hover:bg-black/10 dark:hover:bg-white/10',
              'focus:outline-hidden focus:ring-2 focus:ring-current',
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
            colorClassName={isColored ? 'bg-white/60' : progressStyles[variant]}
          />
        )}
      </div>
    );
  })
);

ChakraToast.displayName = 'ChakraToast';
