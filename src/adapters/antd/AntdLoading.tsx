/**
 * AntdLoading - Ant Design adapter loading component
 * Tailwind spinners styled after the Ant Design Spin indicator
 */

import { memo, forwardRef, type CSSProperties, type JSX } from 'react';
import { cn } from '../../utils/cn';
import type { IAdapterLoadingProps, SpinnerType } from '../types';

/** CSS variable carrying the fullscreen backdrop opacity */
const BACKDROP_ALPHA_VAR = '--of-antd-backdrop-alpha';

/**
 * Size styles for spinner following Ant Design sizes
 */
const sizeStyles = {
  sm: 'w-4 h-4',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
};

/**
 * Text size styles
 */
const textSizeStyles = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

/**
 * Variant styles for spinner color following Ant Design theme
 */
const variantStyles = {
  primary: 'text-blue-500 dark:text-[#1668dc]',
  secondary: 'text-gray-500 dark:text-white/45',
  white: 'text-white',
};

/**
 * Ant Design style spinner SVG
 */
function AntdSpinner({ className }: { className?: string }): JSX.Element {
  return (
    <svg
      className={cn('animate-spin', className)}
      viewBox="0 0 1024 1024"
      fill="currentColor"
    >
      <path d="M988 548c-19.9 0-36-16.1-36-36 0-59.4-11.6-117-34.6-171.3a440.45 440.45 0 00-94.3-139.9 437.71 437.71 0 00-139.9-94.3C629 83.6 571.4 72 512 72c-19.9 0-36-16.1-36-36s16.1-36 36-36c69.1 0 136.2 13.5 199.3 40.3C772.3 66 827 103 874 150c47 47 84 101.7 109.7 162.7 26.7 63.1 40.3 130.2 40.3 199.3 0 19.9-16.1 36-36 36z" />
    </svg>
  );
}

/**
 * Dots spinner following Ant Design loading dots pattern
 */
function DotsSpinner({ className }: { className?: string }): JSX.Element {
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-2 h-2 rounded-full bg-current animate-bounce"
          style={{ animationDelay: `${String(i * 0.15)}s` }}
        />
      ))}
    </div>
  );
}

/**
 * Bars spinner
 */
function BarsSpinner({ className }: { className?: string }): JSX.Element {
  return (
    <div className={cn('flex items-end gap-1', className)}>
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="w-1 bg-current animate-pulse rounded-sm"
          style={{
            height: '16px',
            animationDelay: `${String(i * 0.1)}s`,
            animationDuration: '0.8s',
          }}
        />
      ))}
    </div>
  );
}

/**
 * Circle spinner (Ant Design default style)
 */
function CircleSpinner({ className }: { className?: string }): JSX.Element {
  return (
    <div className={cn('relative', className)}>
      <div className="absolute inset-0 border-2 border-current opacity-20 rounded-full" />
      <div className="absolute inset-0 border-2 border-current border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

/**
 * Pulse spinner: a solid dot with an expanding halo
 */
function PulseSpinner({ className }: { className?: string }): JSX.Element {
  return (
    <div className={cn('relative', className)}>
      <div className="absolute inset-0 rounded-full bg-current opacity-40 animate-ping" />
      <div className="absolute inset-[25%] rounded-full bg-current" />
    </div>
  );
}

/**
 * Map spinner types to components
 */
const spinnerComponents: Record<SpinnerType, React.FC<{ className?: string }>> = {
  default: AntdSpinner,
  dots: DotsSpinner,
  bars: BarsSpinner,
  ring: CircleSpinner,
  pulse: PulseSpinner,
};

/**
 * AntdLoading component
 * Renders a loading indicator with Ant Design styling
 */
export const AntdLoading = memo(
  forwardRef<HTMLDivElement, IAdapterLoadingProps>(function AntdLoading(props, ref) {
    const {
      message,
      spinner = 'default',
      size = 'md',
      variant = 'primary',
      fullscreen = false,
      backdropOpacity = 0.5,
      blur = false,
      blurAmount,
      cancellable = false,
      cancelText,
      onCancel,
      status,
      className,
      style,
      testId,
    } = props;

    const isVisible = status === 'visible' || status === 'entering';
    const SpinnerComponent = spinnerComponents[spinner];

    const content = (
      <div
        ref={ref}
        role="status"
        aria-live="polite"
        aria-busy="true"
        data-testid={testId}
        className={cn(
          'of-antd-loading',
          'inline-flex flex-col items-center justify-center gap-3',
          'transition-opacity duration-200',
          isVisible ? 'opacity-100' : 'opacity-0',
          !fullscreen && className
        )}
        style={!fullscreen ? style : undefined}
      >
        <SpinnerComponent className={cn(sizeStyles[size], variantStyles[variant])} />

        {message && (
          <span
            className={cn(
              'of-antd-loading-text',
              textSizeStyles[size],
              variant === 'white' ? 'text-white' : 'text-gray-600 dark:text-white/65'
            )}
          >
            {message}
          </span>
        )}

        {cancellable && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={cn(
              'of-antd-loading-cancel',
              'mt-1 h-8 px-4 text-sm rounded-md border transition-colors',
              variant === 'white'
                ? 'border-white/60 text-white hover:border-white bg-transparent'
                : 'border-gray-300 bg-white text-gray-700 hover:border-blue-500 hover:text-blue-500 dark:border-[#424242] dark:bg-transparent dark:text-white/85 dark:hover:border-[#3c89e8] dark:hover:text-[#3c89e8]'
            )}
          >
            {cancelText ?? 'Cancel'}
          </button>
        )}

        <span className="sr-only">Loading{message ? `: ${String(message)}` : ''}</span>
      </div>
    );

    if (fullscreen) {
      return (
        <div
          className={cn(
            'of-antd-loading-fullscreen',
            'fixed inset-0 flex items-center justify-center z-[1010]',
            'bg-[rgb(255_255_255/var(--of-antd-backdrop-alpha))]',
            'dark:bg-[rgb(20_20_20/var(--of-antd-backdrop-alpha))]',
            'transition-opacity duration-200',
            isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none',
            className
          )}
          style={{
            // White backdrop, Ant Design's dark container color in dark mode
            ...({ [BACKDROP_ALPHA_VAR]: String(backdropOpacity) } as CSSProperties),
            ...(blur
              ? {
                  backdropFilter: `blur(${blurAmount ?? '4px'})`,
                  WebkitBackdropFilter: `blur(${blurAmount ?? '4px'})`,
                }
              : {}),
            ...style,
          }}
        >
          {content}
        </div>
      );
    }

    return content;
  })
);

AntdLoading.displayName = 'AntdLoading';
