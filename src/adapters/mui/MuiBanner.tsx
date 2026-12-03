/**
 * MuiBanner - Material UI adapter banner component
 * Material Design app bar / banner style notifications
 */

import { memo, forwardRef, useState, useEffect, type JSX } from 'react';
import { cn } from '../../utils/cn';
import type { IAdapterBannerProps } from '../types';
import type { BannerVariant, IBannerAction } from '../../core/types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Variant styles for different banner types (MUI palette)
 */
const variantStyles: Record<BannerVariant, string> = {
  default: 'bg-gray-800 text-white',
  success: 'bg-green-600 text-white',
  error: 'bg-red-600 text-white',
  warning: 'bg-orange-600 text-white',
  info: 'bg-blue-600 text-white',
  announcement: 'bg-gradient-to-r from-purple-700 to-blue-600 text-white',
};

/**
 * Position styles
 */
const positionStyles = {
  top: 'top-0',
  bottom: 'bottom-0',
};

/**
 * MUI Button styles on a colored app bar: contained, outlined, text
 */
const actionStyles: Record<NonNullable<IBannerAction['variant']>, string> = {
  primary: 'bg-white text-gray-900 shadow hover:bg-white/90 hover:shadow-md',
  secondary: 'border border-white/60 hover:bg-white/10',
  link: 'underline underline-offset-2 hover:bg-white/10',
};

const infoIcon = (
  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
  </svg>
);

/**
 * Default icons per variant (Material icons)
 */
const defaultIcons: Record<BannerVariant, JSX.Element> = {
  default: infoIcon,
  info: infoIcon,
  success: (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
    </svg>
  ),
  error: (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
    </svg>
  ),
  warning: (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
    </svg>
  ),
  announcement: (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.65 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v4h2v-4h1l5 3V6L8 9H4zm11.5 3c0-1.33-.58-2.53-1.5-3.35v6.69c.92-.81 1.5-2.01 1.5-3.34z" />
    </svg>
  ),
};

/**
 * MuiBanner component
 * Renders a banner notification with Material Design styling
 */
export const MuiBanner = memo(
  forwardRef<HTMLDivElement, IAdapterBannerProps>(function MuiBanner(props, ref) {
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

    // Warnings and errors interrupt; everything else is announced politely
    const isUrgent = variant === 'warning' || variant === 'error';
    const displayIcon = hideIcon ? null : (icon ?? defaultIcons[variant]);
    const hasButtons = (actions !== undefined && actions.length > 0) || dismissible;

    return (
      <div
        ref={ref}
        role={isUrgent ? 'alert' : 'status'}
        aria-live={isUrgent ? 'assertive' : 'polite'}
        data-testid={testId}
        className={cn(
          'w-full z-[1400]',
          // Sticky (default) holds its edge inside the banner stack; false flows
          sticky ? 'sticky' : 'relative',
          'shadow-md',
          'transition-transform duration-300 ease-out',
          positionStyles[position],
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
        <div className={cn('px-6 py-3', fullWidth ? 'max-w-screen-xl mx-auto' : 'max-w-3xl mx-auto')}>
          <div
            className={cn(
              'flex items-center gap-4',
              centered ? 'justify-center' : 'justify-between'
            )}
          >
            <div
              className={cn(
                'flex items-center gap-4 min-w-0',
                centered ? 'justify-center text-center' : 'flex-1'
              )}
            >
              {isRenderable(displayIcon) && <span className="flex-shrink-0">{displayIcon}</span>}

              <div className={cn('min-w-0', !centered && 'flex-1')}>
                {title && <p className="font-medium text-sm">{title}</p>}
                <p className="text-sm opacity-90 truncate">{message}</p>
              </div>
            </div>

            {hasButtons && (
              <div className="flex items-center gap-3 flex-shrink-0">
                {actions?.map((action, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={action.onClick}
                    className={cn(
                      'px-3 py-1.5 text-sm font-medium uppercase tracking-wide rounded',
                      'transition-colors duration-150',
                      actionStyles[action.variant ?? 'link']
                    )}
                  >
                    {action.label}
                  </button>
                ))}

                {dismissible && (
                  <button
                    type="button"
                    onClick={onDismiss}
                    className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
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

MuiBanner.displayName = 'MuiBanner';
