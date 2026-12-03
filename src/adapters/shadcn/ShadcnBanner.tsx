/**
 * ShadcnBanner - shadcn/ui adapter banner component
 */

import { memo, forwardRef, useState, useEffect, type JSX } from 'react';
import { cn } from '../../utils/cn';
import type { IAdapterBannerProps } from '../types';
import type { BannerVariant, IBannerAction } from '../../core/types';

/**
 * Variant styles
 */
const variantStyles = {
  default: 'bg-background border-b',
  success: 'bg-green-500 text-white',
  error: 'bg-destructive text-destructive-foreground',
  warning: 'bg-yellow-500 text-black',
  info: 'bg-blue-500 text-white',
  announcement: 'bg-primary text-primary-foreground',
};

/**
 * Action button styles by variant; buttons sit on the banner's own color
 */
const actionStyles: Record<NonNullable<IBannerAction['variant']>, string> = {
  primary: 'bg-background text-foreground shadow-sm hover:bg-background/90',
  secondary: 'border border-white/30 bg-white/20 hover:bg-white/30',
  link: 'underline-offset-4 hover:underline',
};

/**
 * SVG path of the default icon per variant (lucide-style, 24px grid)
 */
const iconPaths: Record<BannerVariant, string> = {
  default: 'M12 16v-4M12 8h.01',
  info: 'M12 16v-4M12 8h.01',
  success: 'M9 12l2 2 4-4',
  error: 'M15 9l-6 6M9 9l6 6',
  warning: 'M12 8v4M12 16h.01',
  announcement: 'M12 7v5l3 3',
};

/**
 * Default variant icon: a circle with a variant glyph
 */
function DefaultIcon({ variant }: { variant: BannerVariant }): JSX.Element {
  return (
    <svg
      className="h-5 w-5"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-banner-icon={variant}
    >
      <circle cx="12" cy="12" r="10" />
      <path d={iconPaths[variant]} />
    </svg>
  );
}

/**
 * Positioning: fixed when unspecified (legacy), sticky or in normal flow
 */
function getPositionClasses(sticky: boolean | undefined, position: 'top' | 'bottom'): string {
  const edge = position === 'top' ? 'top-0' : 'bottom-0';
  if (sticky === undefined) {
    return cn('fixed left-0 right-0 z-40', edge);
  }
  return sticky ? cn('sticky z-40 w-full', edge) : 'relative w-full';
}

/**
 * Width of the content row
 */
function getWidthClasses(fullWidth: boolean | undefined): string {
  if (fullWidth === undefined) {
    return 'container';
  }
  return fullWidth ? 'w-full' : 'mx-auto w-full max-w-7xl';
}

/**
 * Close icon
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
 * ShadcnBanner component
 */
export const ShadcnBanner = memo(
  forwardRef<HTMLDivElement, IAdapterBannerProps>(function ShadcnBanner(props, ref): JSX.Element {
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

    // A notification, not the page's banner landmark: warnings and errors
    // interrupt, everything else is announced politely
    const isUrgent = variant === 'warning' || variant === 'error';

    return (
      <div
        ref={ref}
        role={isUrgent ? 'alert' : 'status'}
        aria-live={isUrgent ? 'assertive' : 'polite'}
        data-testid={testId}
        className={cn(
          getPositionClasses(sticky, position),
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
        <div
          className={cn(
            'flex items-center gap-4 px-4 py-3',
            getWidthClasses(fullWidth),
            centered ? 'justify-center' : 'justify-between'
          )}
        >
          <div
            className={cn(
              'flex items-center gap-3 min-w-0',
              centered ? 'justify-center' : 'flex-1'
            )}
          >
            {!hideIcon && (
              <span className="flex-shrink-0">{icon ?? <DefaultIcon variant={variant} />}</span>
            )}

            <div className={cn('min-w-0', centered ? 'text-center' : 'flex-1')}>
              {title && <p className="font-semibold text-sm">{title}</p>}
              <p className="text-sm truncate">{message}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {actions?.map((action, index) => (
              <button
                key={`${action.label}-${String(index)}`}
                type="button"
                onClick={action.onClick}
                data-variant={action.variant ?? 'secondary'}
                className={cn(
                  'inline-flex h-8 items-center justify-center rounded-md px-3',
                  'text-sm font-medium transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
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
                className="rounded-md p-1 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                aria-label="Dismiss banner"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  })
);

ShadcnBanner.displayName = 'ShadcnBanner';
