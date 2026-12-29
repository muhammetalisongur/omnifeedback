/**
 * ChakraLoading - Chakra UI adapter loading component
 * Chakra UI-specific styling with multiple spinner types
 */

import { memo, forwardRef, type JSX } from 'react';
import { cn } from '../../utils/cn';
import type { IAdapterLoadingProps, SpinnerType } from '../types';

/**
 * Size styles for spinner (Chakra UI sizing)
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
 * Variant styles for spinner color (Chakra UI color scheme)
 */
const variantStyles = {
  primary: 'text-blue-500 dark:text-blue-300',
  secondary: 'text-gray-500 dark:text-gray-400',
  white: 'text-white',
};

/**
 * Default spinner SVG (Chakra UI style circular spinner)
 */
function DefaultSpinner({ className }: { className?: string }): JSX.Element {
  return (
    <svg className={cn('chakra-spinner animate-spin [animation-duration:0.65s]', className)} fill="none" viewBox="0 0 24 24">
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

/**
 * Dots spinner
 */
function DotsSpinner({ className }: { className?: string }): JSX.Element {
  return (
    <div className={cn('chakra-spinner-dots flex items-center gap-1', className)}>
      {[0, 1, 2].map((i): JSX.Element => (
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
    <div className={cn('chakra-spinner-bars flex items-end gap-1', className)}>
      {[0, 1, 2, 3].map((i): JSX.Element => (
        <div
          key={i}
          className="w-1 bg-current animate-pulse"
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
 * Circle spinner (Chakra UI style)
 */
function CircleSpinner({ className }: { className?: string }): JSX.Element {
  return (
    <div className={cn('chakra-spinner-circle relative', className)}>
      <div className="absolute inset-0 border-2 border-current opacity-25 rounded-full" />
      <div className="absolute inset-0 border-2 border-current border-t-transparent rounded-full animate-spin [animation-duration:0.65s]" />
    </div>
  );
}

/**
 * Pulse spinner: a filled circle with an expanding ping ring
 */
function PulseSpinner({ className }: { className?: string }): JSX.Element {
  return (
    <div className={cn('chakra-spinner-pulse relative', className)}>
      <div className="absolute inset-0 rounded-full bg-current opacity-75 animate-ping" />
      <div className="absolute inset-0 rounded-full bg-current" />
    </div>
  );
}

/**
 * Get spinner component based on type
 */
const spinnerComponents: Record<SpinnerType, React.FC<{ className?: string }>> = {
  default: DefaultSpinner,
  dots: DotsSpinner,
  bars: BarsSpinner,
  ring: CircleSpinner,
  pulse: PulseSpinner,
};

/**
 * Cancel button colors per spinner variant (Chakra outline button)
 */
const cancelStyles = {
  primary: 'border-blue-500 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40',
  secondary: 'border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-500 dark:text-gray-200 dark:hover:bg-gray-700',
  white: 'border-white text-white hover:bg-white/10',
};

/**
 * ChakraLoading component
 * Renders a loading indicator with Chakra UI styling
 */
export const ChakraLoading = memo(
  forwardRef<HTMLDivElement, IAdapterLoadingProps>(function ChakraLoading(props, ref) {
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
    const blurFilter = blur ? `blur(${blurAmount ?? '4px'})` : undefined;
    const SpinnerComponent = spinnerComponents[spinner];

    const content = (
      <div
        ref={ref}
        role="status"
        aria-live="polite"
        aria-busy="true"
        data-testid={testId}
        className={cn(
          'chakra-loading',
          'inline-flex flex-col items-center justify-center gap-3',
          'transition-opacity duration-200',
          isVisible ? 'opacity-100' : 'opacity-0',
          !fullscreen && className
        )}
        style={!fullscreen ? style : undefined}
      >
        <SpinnerComponent className={cn(sizeStyles[size], variantStyles[variant])} />

        {message && (
          <span className={cn('chakra-loading-text', textSizeStyles[size], fullscreen ? 'text-white' : variantStyles[variant])}>{message}</span>
        )}

        <span className="sr-only">Loading{message ? `: ${message}` : ''}</span>

        {cancellable && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={cn(
              'chakra-loading-cancel mt-1 px-4 h-8 text-sm font-semibold rounded-md border',
              'transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-400',
              cancelStyles[variant]
            )}
          >
            {cancelText ?? 'Cancel'}
          </button>
        )}
      </div>
    );

    if (fullscreen) {
      return (
        <div
          className={cn(
            'chakra-loading-overlay',
            'fixed inset-0 flex items-center justify-center z-50',
            'transition-opacity duration-200',
            isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none',
            className
          )}
          style={{
            backgroundColor: `rgba(0, 0, 0, ${String(backdropOpacity)})`,
            ...(blurFilter !== undefined && { backdropFilter: blurFilter, WebkitBackdropFilter: blurFilter }),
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

ChakraLoading.displayName = 'ChakraLoading';
