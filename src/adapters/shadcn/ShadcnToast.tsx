/**
 * ShadcnToast - shadcn/ui adapter toast component
 * Tailwind CSS in the style of the shadcn/ui toast
 */

import { memo, forwardRef, useState, useEffect, useCallback, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { ToastProgressBar } from '../shared';
import type { IAdapterToastProps, FeedbackVariant } from '../types';
import type { ToastPosition, ToastAnimation } from '../../core/types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Variant styles matching shadcn/ui design language
 */
const variantStyles: Record<FeedbackVariant, string> = {
  default: 'border bg-background text-foreground',
  success: 'border-green-500 bg-green-50 text-green-900 dark:bg-green-900/20 dark:text-green-100',
  error: 'border-red-500 bg-red-50 text-red-900 dark:bg-red-900/20 dark:text-red-100',
  warning:
    'border-yellow-500 bg-yellow-50 text-yellow-900 dark:bg-yellow-900/20 dark:text-yellow-100',
  info: 'border-blue-500 bg-blue-50 text-blue-900 dark:bg-blue-900/20 dark:text-blue-100',
};

/**
 * Light theme: white card, the variant color only on icon and border
 */
const lightStyles: Record<FeedbackVariant, string> = {
  default: 'border-zinc-200 bg-white text-zinc-950',
  success: 'border-green-500 bg-white text-zinc-950',
  error: 'border-red-500 bg-white text-zinc-950',
  warning: 'border-yellow-500 bg-white text-zinc-950',
  info: 'border-blue-500 bg-white text-zinc-950',
};

/**
 * Dark theme: dark card regardless of the page theme
 */
const darkStyles: Record<FeedbackVariant, string> = {
  default: 'border-zinc-800 bg-zinc-950 text-zinc-50',
  success: 'border-green-500 bg-zinc-950 text-zinc-50',
  error: 'border-red-500 bg-zinc-950 text-zinc-50',
  warning: 'border-yellow-500 bg-zinc-950 text-zinc-50',
  info: 'border-blue-500 bg-zinc-950 text-zinc-50',
};

/**
 * Colored theme: solid variant background
 */
const coloredStyles: Record<FeedbackVariant, string> = {
  default: 'border-primary bg-primary text-primary-foreground',
  success: 'border-green-600 bg-green-600 text-white',
  error: 'border-destructive bg-destructive text-destructive-foreground',
  warning: 'border-yellow-500 bg-yellow-500 text-yellow-950',
  info: 'border-blue-600 bg-blue-600 text-white',
};

/**
 * Icon color by variant (light and dark themes)
 */
const iconStyles: Record<FeedbackVariant, string> = {
  default: 'text-muted-foreground',
  success: 'text-green-500',
  error: 'text-red-500',
  warning: 'text-yellow-500',
  info: 'text-blue-500',
};

/**
 * Leading border color by variant
 */
const leftBorderStyles: Record<FeedbackVariant, string> = {
  default: 'border-l-primary',
  success: 'border-l-green-500',
  error: 'border-l-red-500',
  warning: 'border-l-yellow-500',
  info: 'border-l-blue-500',
};

/**
 * Countdown bar color by variant
 */
const progressStyles: Record<FeedbackVariant, string> = {
  default: 'bg-primary',
  success: 'bg-green-500',
  error: 'bg-destructive',
  warning: 'bg-yellow-500',
  info: 'bg-blue-500',
};

/**
 * Card colors for a theme; undefined keeps the tinted shadcn look
 */
function getThemeStyles(theme: IAdapterToastProps['theme'], variant: FeedbackVariant): string {
  switch (theme) {
    case 'light':
      return lightStyles[variant];
    case 'dark':
      return darkStyles[variant];
    case 'colored':
      return coloredStyles[variant];
    default:
      return variantStyles[variant];
  }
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
 * Enter/exit state classes for an animation type and position
 */
function getAnimationClasses(
  position: ToastPosition,
  animation: ToastAnimation,
  isVisible: boolean
): string {
  switch (animation) {
    case 'none':
      return isVisible ? 'opacity-100' : 'opacity-0';
    case 'fade':
      return isVisible ? 'opacity-100' : 'opacity-0';
    case 'scale':
      return isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90';
    case 'bounce':
      return isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-50 translate-y-2';
    default:
      break;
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
 * Close icon component
 */
function CloseIcon({ className }: { className?: string }): JSX.Element {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/**
 * Spinner shown while the toast is loading (shadcn/ui `Loader2` style), in the
 * icon's current color
 */
function ToastSpinner(): JSX.Element {
  return (
    <svg
      data-of-toast-spinner=""
      aria-hidden="true"
      className="h-4 w-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

/**
 * ShadcnToast component
 * Renders toast with shadcn/ui styling
 */
export const ShadcnToast = memo(
  forwardRef<HTMLDivElement, IAdapterToastProps>(function ShadcnToast(props, ref): JSX.Element {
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

    const handleTransitionEnd = useCallback((): void => {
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
        data-state={isVisible ? 'open' : 'closed'}
        data-animation={animation}
        onTransitionEnd={handleTransitionEnd}
        className={cn(
          'group pointer-events-auto relative flex w-full items-center justify-between',
          'gap-4 overflow-hidden rounded-md border p-4 pr-8 shadow-lg',
          getTransitionClasses(animation),
          getOriginClass(position),
          getAnimationClasses(position, animation, isVisible),
          getThemeStyles(theme, variant),
          showLeftBorder && ['border-l-4', !isColored && leftBorderStyles[variant]],
          className
        )}
        style={style}
      >
        <div className="flex items-start gap-3">
          {isRenderable(displayIcon) && (
            <span className={cn('shrink-0', theme && !isColored && iconStyles[variant])}>
              {displayIcon}
            </span>
          )}
          <div className="grid gap-1">
            {title && <p className="text-sm font-semibold">{title}</p>}
            <p className="text-sm opacity-90">{message}</p>
          </div>
        </div>

        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className={cn(
              'inline-flex h-8 shrink-0 items-center justify-center rounded-md',
              'border bg-transparent px-3 text-sm font-medium',
              'transition-colors hover:bg-secondary focus:outline-hidden focus:ring-2 focus:ring-blue-500/50'
            )}
          >
            {action.label}
          </button>
        )}

        {dismissible && (
          <button
            type="button"
            onClick={onDismiss}
            className={cn(
              'absolute right-2 top-2 rounded-md p-1',
              'opacity-0 transition-opacity',
              isColored ? 'text-current' : 'text-foreground/50 hover:text-foreground',
              'focus:opacity-100 focus:outline-hidden',
              'group-hover:opacity-100'
            )}
            aria-label="Dismiss"
          >
            <CloseIcon className="h-4 w-4" />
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

ShadcnToast.displayName = 'ShadcnToast';
