/**
 * AntdToast - Ant Design adapter toast component
 * Tailwind toast styled after the Ant Design notification
 */

import { memo, forwardRef, useState, useEffect, useCallback, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { ToastProgressBar } from '../shared';
import type { ToastAnimation, ToastPosition } from '../../core/types';
import type { FeedbackVariant, IAdapterToastProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Variant styles following Ant Design color palette
 */
const variantStyles = {
  default:
    'of-antd-toast-default bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-100',
  success:
    'of-antd-toast-success bg-green-50 dark:bg-green-950 border-green-300 dark:border-green-800 text-green-800 dark:text-green-200',
  error:
    'of-antd-toast-error bg-red-50 dark:bg-red-950 border-red-300 dark:border-red-800 text-red-800 dark:text-red-200',
  warning:
    'of-antd-toast-warning bg-yellow-50 dark:bg-yellow-950 border-yellow-300 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200',
  info:
    'of-antd-toast-info bg-blue-50 dark:bg-blue-950 border-blue-300 dark:border-blue-800 text-blue-800 dark:text-blue-200',
};

/**
 * Icon colors matching Ant Design theme
 */
const iconColors = {
  default: 'text-gray-400',
  success: 'text-green-500',
  error: 'text-red-500',
  warning: 'text-yellow-500',
  info: 'text-blue-500',
};

/**
 * Light theme: white card, variant color only on icon and accent
 */
const lightStyles = 'bg-white border-gray-200 text-gray-800';

/**
 * Dark theme: dark card
 */
const darkStyles = 'bg-gray-900 border-gray-700 text-gray-100';

/**
 * Colored theme: solid Ant Design variant color
 */
const coloredStyles: Record<FeedbackVariant, string> = {
  default: 'bg-gray-700 border-gray-700 text-white',
  success: 'bg-green-600 border-green-600 text-white',
  error: 'bg-red-500 border-red-500 text-white',
  warning: 'bg-yellow-500 border-yellow-500 text-white',
  info: 'bg-blue-500 border-blue-500 text-white',
};

/**
 * Leading accent border colors
 */
const leftBorderStyles: Record<FeedbackVariant, string> = {
  default: 'border-l-gray-400',
  success: 'border-l-green-500',
  error: 'border-l-red-500',
  warning: 'border-l-yellow-500',
  info: 'border-l-blue-500',
};

/**
 * Countdown bar colors
 */
const progressColors: Record<FeedbackVariant, string> = {
  default: 'bg-gray-400',
  success: 'bg-green-500',
  error: 'bg-red-500',
  warning: 'bg-yellow-500',
  info: 'bg-blue-500',
};

/**
 * Card colors for the requested theme; the tinted Ant Design look by default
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
function getTransitionClasses(animation: ToastAnimation | undefined): string {
  if (animation === 'none') {
    return 'transition-none';
  }
  if (animation === 'bounce') {
    return 'transition-all duration-500 ease-in-out-back';
  }
  return 'transition-all duration-300 ease-out';
}

/**
 * Enter/exit transforms per animation type; slide follows the toast's edge
 */
function getAnimationClasses(
  animation: ToastAnimation | undefined,
  position: ToastPosition | undefined,
  isVisible: boolean
): string {
  if (animation === undefined) {
    return isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8';
  }
  if (animation === 'none') {
    return isVisible ? 'opacity-100' : 'opacity-0';
  }
  if (animation === 'fade') {
    return isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2';
  }
  if (animation === 'scale') {
    return isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75';
  }
  if (animation === 'bounce') {
    return isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-50';
  }
  if (isVisible) {
    return 'opacity-100 translate-x-0 translate-y-0';
  }
  const edge = position ?? 'top-right';
  if (edge.endsWith('right')) {
    return 'opacity-0 translate-x-full';
  }
  if (edge.endsWith('left')) {
    return 'opacity-0 -translate-x-full';
  }
  if (edge.startsWith('bottom')) {
    return 'opacity-0 translate-y-full';
  }
  return 'opacity-0 -translate-y-full';
}

/**
 * Default icons for each variant (Ant Design style)
 */
const defaultIcons = {
  default: null,
  success: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
    </svg>
  ),
  error: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
    </svg>
  ),
  warning: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
    </svg>
  ),
  info: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
    </svg>
  ),
};

/**
 * Spinner shown while the toast is loading (Ant Design `LoadingOutlined` style), in the
 * icon's current color
 */
function ToastSpinner(): JSX.Element {
  return (
    <svg data-of-toast-spinner="" aria-hidden="true" className="w-4 h-4 animate-spin" viewBox="0 0 1024 1024" fill="currentColor">
      <path d="M988 548c-19.9 0-36-16.1-36-36 0-59.4-11.6-117-34.6-171.3a440.45 440.45 0 00-94.3-140.1 437.16 437.16 0 00-140.1-94.3C629 83.6 571.4 72 512 72c-19.9 0-36-16.1-36-36s16.1-36 36-36c69.1 0 136.2 13.5 199.3 40.3C772.3 66 827 103 874 150c47 47 83.9 101.8 109.7 162.7 26.7 63.1 40.2 130.2 40.2 199.3.1 19.9-16 36-35.9 36z" />
    </svg>
  );
}

/**
 * AntdToast component
 * Renders a toast notification with Ant Design styling
 */
export const AntdToast = memo(
  forwardRef<HTMLDivElement, IAdapterToastProps>(function AntdToast(props, ref) {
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
      position,
      animation,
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

    // An explicit icon wins, then the spinner while loading, then the variant icon
    const displayIcon =
      icon !== undefined ? icon : loading ? <ToastSpinner /> : defaultIcons[variant];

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
          'of-antd-toast',
          'relative overflow-hidden flex items-start gap-3 w-full max-w-sm p-4',
          'border rounded-lg shadow-md',
          'pointer-events-auto',
          getTransitionClasses(animation),
          getAnimationClasses(animation, position, isVisible),
          getThemeStyles(theme, variant),
          showLeftBorder === true && ['border-l-4', leftBorderStyles[variant]],
          className
        )}
        style={style}
      >
        {/* Icon */}
        {isRenderable(displayIcon) && (
          <span
            className={cn(
              'of-antd-toast-icon flex-shrink-0 mt-0.5',
              theme === 'colored' ? 'text-white' : iconColors[variant]
            )}
          >
            {displayIcon}
          </span>
        )}

        {/* Content */}
        <div className="of-antd-toast-content flex-1 min-w-0">
          {title && (
            <p className="of-antd-toast-title text-sm font-semibold mb-1">{title}</p>
          )}
          <p className="of-antd-toast-message text-sm">{message}</p>

          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className="of-antd-toast-action mt-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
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
              'of-antd-toast-close',
              'flex-shrink-0 p-1 rounded',
              theme === 'colored' || theme === 'dark'
                ? 'text-white/70 hover:text-white hover:bg-white/10'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100',
              'transition-colors'
            )}
            aria-label="Dismiss notification"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
        )}

        {/* Countdown */}
        {progress && (
          <ToastProgressBar
            {...progress}
            colorClassName={theme === 'colored' ? 'bg-white/60' : progressColors[variant]}
          />
        )}
      </div>
    );
  })
);

AntdToast.displayName = 'AntdToast';
