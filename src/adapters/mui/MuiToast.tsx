/**
 * MuiToast - Material UI adapter toast component
 * Material Design styling with elevation and paper-like appearance
 */

import { memo, forwardRef, useState, useEffect, useCallback, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { ToastProgressBar } from '../shared';
import type { IAdapterToastProps, FeedbackVariant } from '../types';
import type { ToastPosition, ToastAnimation } from '../../core/types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Default paper card (no theme set)
 */
const paperStyles = 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100';

/**
 * Light theme: white paper, variant color only on icon and border
 */
const lightStyles = 'bg-white text-gray-900';

/**
 * Dark theme: dark paper regardless of the page theme (MUI dark Snackbar)
 */
const darkStyles = 'bg-gray-800 text-gray-100';

/**
 * Colored theme: MUI "filled" alert backgrounds
 */
const coloredStyles: Record<FeedbackVariant, string> = {
  default: 'bg-gray-700 text-white',
  success: 'bg-green-600 text-white',
  error: 'bg-red-600 text-white',
  warning: 'bg-orange-500 text-white',
  info: 'bg-blue-600 text-white',
};

/**
 * Leading border color by variant
 */
const leftBorderStyles: Record<FeedbackVariant, string> = {
  default: 'border-l-gray-500',
  success: 'border-l-green-500',
  error: 'border-l-red-500',
  warning: 'border-l-orange-500',
  info: 'border-l-blue-500',
};

/**
 * Countdown bar color by variant
 */
const progressStyles: Record<FeedbackVariant, string> = {
  default: 'bg-gray-500',
  success: 'bg-green-500',
  error: 'bg-red-500',
  warning: 'bg-orange-500',
  info: 'bg-blue-500',
};

/**
 * Icon colors for different variants
 */
const iconColors: Record<FeedbackVariant, string> = {
  default: 'text-gray-500',
  success: 'text-green-500',
  error: 'text-red-500',
  warning: 'text-orange-500',
  info: 'text-blue-500',
};

/**
 * Card colors for a theme; undefined keeps the default paper look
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
  return paperStyles;
}

/**
 * Transition timing per animation type (MUI durations: 225ms enter)
 */
function getTransitionClasses(animation: ToastAnimation): string {
  switch (animation) {
    case 'none':
      return 'transition-none';
    case 'fade':
      return 'transition-opacity duration-225 ease-in-out';
    case 'scale':
      return 'transition-all duration-200 ease-out';
    case 'bounce':
      return 'transition-all duration-500 ease-out-back';
    default:
      return 'transition-all duration-225 ease-out';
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
    return isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75';
  }
  if (animation === 'bounce') {
    return isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-50';
  }
  // Slide: from the toast's own edge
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
 * Spinner shown while the toast is loading (MUI `CircularProgress` style), in the
 * icon's current color
 */
function ToastSpinner(): JSX.Element {
  return (
    <svg data-of-toast-spinner="" aria-hidden="true" className="w-5 h-5 animate-spin" viewBox="0 0 44 44" fill="none">
      <circle className="opacity-25" cx="22" cy="22" r="20" stroke="currentColor" strokeWidth="4" />
      <circle
        cx="22"
        cy="22"
        r="20"
        stroke="currentColor"
        strokeWidth="4"
        strokeDasharray="80, 200"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * MuiToast component
 * Renders a toast notification with Material Design styling
 */
export const MuiToast = memo(
  forwardRef<HTMLDivElement, IAdapterToastProps>(function MuiToast(props, ref) {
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
      showLeftBorder = true,
      theme,
      progress,
      className,
      style,
      testId,
    } = props;

    const [isVisible, setIsVisible] = useState(false);
    const isColored = theme === 'colored';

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
          // MUI Paper-like appearance
          'relative overflow-hidden flex items-start gap-3 w-full max-w-sm',
          'rounded shadow-md',
          'p-4',
          'pointer-events-auto',
          getTransitionClasses(animation),
          getOriginClass(position),
          getAnimationClasses(position, animation, isVisible),
          getThemeStyles(theme, variant),
          showLeftBorder && ['border-l-4', leftBorderStyles[variant]],
          className
        )}
        style={style}
      >
        {/* Icon */}
        {isRenderable(displayIcon) && (
          <span className={cn('flex-shrink-0 mt-0.5', isColored ? 'text-white' : iconColors[variant])}>
            {displayIcon}
          </span>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          {title && (
            <p
              className={cn(
                'text-sm font-medium mb-0.5',
                theme === undefined && 'text-gray-900 dark:text-gray-100'
              )}
            >
              {title}
            </p>
          )}
          <p
            className={cn(
              'text-sm',
              theme === undefined && 'text-gray-600 dark:text-gray-400',
              theme === 'light' && 'text-gray-600',
              theme === 'dark' && 'text-gray-300',
              isColored && 'text-white/90'
            )}
          >
            {message}
          </p>

          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className={cn(
                'mt-2 text-sm font-medium uppercase tracking-wide transition-colors',
                isColored
                  ? 'text-white hover:text-white/80'
                  : theme === 'dark'
                    ? 'text-blue-400 hover:text-blue-300'
                    : 'text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300'
              )}
            >
              {action.label}
            </button>
          )}
        </div>

        {/* Close Button - MUI IconButton style */}
        {dismissible && (
          <button
            type="button"
            onClick={onDismiss}
            className={cn(
              'flex-shrink-0 p-1 -mr-1 -mt-1 rounded-full',
              'transition-colors duration-150',
              isColored
                ? 'text-white/80 hover:bg-white/10'
                : theme === 'dark'
                  ? 'text-gray-400 hover:bg-gray-700'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            )}
            aria-label="Dismiss"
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

MuiToast.displayName = 'MuiToast';
