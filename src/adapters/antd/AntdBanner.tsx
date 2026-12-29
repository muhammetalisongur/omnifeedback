/**
 * AntdBanner - Ant Design adapter banner component
 * Tailwind banner styled after Ant Design colors
 */

import { memo, forwardRef, useState, useEffect, type JSX } from 'react';
import { cn } from '../../utils/cn';
import type { IAdapterBannerProps } from '../types';
import type { BannerVariant, IBannerAction } from '../../core/types';

/**
 * Variant styles following Ant Design banner colors
 */
const variantStyles = {
  default: 'of-antd-banner-default bg-gray-100 text-gray-900 dark:bg-[#1f1f1f] dark:text-white/85',
  success: 'of-antd-banner-success bg-green-500 text-white dark:bg-[#49aa19]',
  error: 'of-antd-banner-error bg-red-500 text-white dark:bg-[#dc4446]',
  warning: 'of-antd-banner-warning bg-yellow-500 text-gray-900 dark:bg-[#d89614]',
  info: 'of-antd-banner-info bg-blue-500 text-white dark:bg-[#1668dc]',
  announcement: 'of-antd-banner-announcement bg-linear-to-r from-[#722ed1] to-[#1677ff] text-white',
};

/**
 * Position styles
 */
const positionStyles = {
  top: 'top-0',
  bottom: 'bottom-0',
};

/**
 * Default icons per variant (Ant Design outlined style)
 */
const defaultIcons: Record<BannerVariant, JSX.Element> = {
  default: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
    </svg>
  ),
  info: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
    </svg>
  ),
  success: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
    </svg>
  ),
  error: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z" />
    </svg>
  ),
  warning: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
    </svg>
  ),
  announcement: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.65 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v4h2v-4h1l5 3V6L8 9H4zm11.5 3c0-1.33-.58-2.53-1.5-3.35v6.69c.92-.81 1.5-2.01 1.5-3.34z" />
    </svg>
  ),
};

/**
 * Action button styles (Ant Design button types on a colored bar)
 */
function getActionClasses(actionVariant: IBannerAction['variant'], variant: BannerVariant): string {
  const onLight = variant === 'default' || variant === 'warning';
  if (actionVariant === 'primary') {
    return onLight
      ? 'of-antd-btn-primary px-3 py-1 rounded-sm bg-[#1677ff] text-white hover:bg-[#4096ff] dark:bg-[#1668dc] dark:hover:bg-[#3c89e8]'
      : 'of-antd-btn-primary px-3 py-1 rounded-sm bg-white text-gray-900 hover:bg-white/90';
  }
  if (actionVariant === 'link') {
    return 'of-antd-btn-link px-1 py-1 underline underline-offset-2 hover:no-underline';
  }
  return onLight
    ? 'of-antd-btn-default px-3 py-1 rounded-sm border border-gray-400 hover:border-[#1677ff] hover:text-[#1677ff] dark:border-[#424242] dark:hover:border-[#3c89e8] dark:hover:text-[#3c89e8]'
    : 'of-antd-btn-default px-3 py-1 rounded-sm border border-white/60 bg-white/10 hover:bg-white/20';
}

/**
 * Layout classes for the sticky option; undefined keeps the fixed bar
 */
function getStickyClasses(sticky: boolean | undefined, position: 'top' | 'bottom'): string {
  if (sticky === true) {
    return cn('sticky z-1001', positionStyles[position]);
  }
  if (sticky === false) {
    return 'relative';
  }
  return cn('fixed left-0 right-0 z-1001', positionStyles[position]);
}

/**
 * Content column classes: the Ant Design container by default (fullWidth true),
 * a narrower centered column when fullWidth is false
 */
function getWidthClasses(fullWidth: boolean | undefined): string {
  if (fullWidth === false) {
    return 'max-w-3xl mx-auto px-4';
  }
  return 'container mx-auto px-4';
}

/**
 * AntdBanner component
 * Renders a sticky banner notification with Ant Design styling
 */
export const AntdBanner = memo(
  forwardRef<HTMLDivElement, IAdapterBannerProps>(function AntdBanner(props, ref) {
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
      centered = true,
      onDismiss,
      status,
      className,
      style,
      testId,
    } = props;

    const [isVisible, setIsVisible] = useState(false);
    // Warnings and errors interrupt; everything else is announced politely
    const isUrgent = variant === 'warning' || variant === 'error';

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

    return (
      <div
        ref={ref}
        role={isUrgent ? 'alert' : 'status'}
        aria-live={isUrgent ? 'assertive' : 'polite'}
        data-testid={testId}
        className={cn(
          'of-antd-banner',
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
        <div className={cn('of-antd-banner-content py-3', getWidthClasses(fullWidth))}>
          <div className={cn('flex items-center gap-4', centered ? 'justify-center' : 'justify-between')}>
            <div
              className={cn(
                'of-antd-banner-message flex items-center gap-3 min-w-0',
                centered ? 'justify-center' : 'flex-1'
              )}
            >
              {!hideIcon && (
                <span className="of-antd-banner-icon shrink-0">{icon ?? defaultIcons[variant]}</span>
              )}

              <div className={cn('min-w-0', centered ? 'text-center' : 'flex-1')}>
                {title && (
                  <p className="of-antd-banner-title font-semibold text-sm">{title}</p>
                )}
                <p className="of-antd-banner-text text-sm break-words">{message}</p>
              </div>
            </div>

            <div className="of-antd-banner-extra flex items-center gap-3 shrink-0">
              {actions?.map((item, index) => (
                <button
                  key={`${item.label}-${String(index)}`}
                  type="button"
                  onClick={item.onClick}
                  className={cn(
                    'of-antd-banner-action text-sm font-medium transition-colors',
                    getActionClasses(item.variant, variant)
                  )}
                >
                  {item.label}
                </button>
              ))}

              {dismissible && (
                <button
                  type="button"
                  onClick={onDismiss}
                  className="of-antd-banner-close p-1 rounded-sm hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                  aria-label="Close banner"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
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

AntdBanner.displayName = 'AntdBanner';
