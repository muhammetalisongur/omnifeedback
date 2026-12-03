/**
 * ShadcnLoading - shadcn/ui adapter loading component
 */

import { memo, forwardRef, type JSX } from 'react';
import { cn } from '../../utils/cn';
import type { IAdapterLoadingProps, LoadingVariant, SizeVariant, SpinnerType } from '../types';

/**
 * Size styles
 */
const sizeStyles: Record<SizeVariant, string> = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

/**
 * Dot size for the dots and pulse spinners
 */
const dotStyles: Record<SizeVariant, string> = {
  sm: 'h-1 w-1',
  md: 'h-1.5 w-1.5',
  lg: 'h-2 w-2',
};

/**
 * Bar size for the bars spinner
 */
const barStyles: Record<SizeVariant, string> = {
  sm: 'h-3 w-0.5',
  md: 'h-5 w-1',
  lg: 'h-7 w-1.5',
};

/**
 * Spinner color by variant (shadcn tokens)
 */
const variantStyles: Record<LoadingVariant, string> = {
  primary: 'text-primary',
  secondary: 'text-muted-foreground',
  white: 'text-white',
};

/**
 * Cancel button colors: white sits on the dark overlay
 */
const cancelStyles: Record<LoadingVariant, string> = {
  primary:
    'border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground',
  secondary: 'border-input bg-secondary text-secondary-foreground hover:bg-secondary/80',
  white: 'border-white/40 bg-transparent text-white hover:bg-white/10',
};

/**
 * Spinner props
 */
interface ISpinnerProps {
  type: SpinnerType;
  size: SizeVariant;
  colorClassName: string;
}

/**
 * Spinner drawn in the current text color
 */
function Spinner({ type, size, colorClassName }: ISpinnerProps): JSX.Element {
  switch (type) {
    case 'dots':
      return (
        <span
          className={cn('flex items-center gap-1', colorClassName)}
          aria-hidden="true"
          data-spinner="dots"
        >
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              className={cn('animate-bounce rounded-full bg-current', dotStyles[size])}
              style={{ animationDelay: `${String(delay)}ms` }}
            />
          ))}
        </span>
      );
    case 'bars':
      return (
        <span
          className={cn('flex items-center gap-0.5', colorClassName)}
          aria-hidden="true"
          data-spinner="bars"
        >
          {[0, 100, 200, 300].map((delay) => (
            <span
              key={delay}
              className={cn('animate-pulse rounded-xs bg-current', barStyles[size])}
              style={{ animationDelay: `${String(delay)}ms` }}
            />
          ))}
        </span>
      );
    case 'ring':
      return (
        <span
          className={cn(
            'inline-block animate-spin rounded-full border-2 border-current border-t-transparent',
            sizeStyles[size],
            colorClassName
          )}
          aria-hidden="true"
          data-spinner="ring"
        />
      );
    case 'pulse':
      return (
        <span
          className={cn('relative inline-flex', sizeStyles[size], colorClassName)}
          aria-hidden="true"
          data-spinner="pulse"
        >
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
          <span className="relative inline-flex h-full w-full rounded-full bg-current opacity-80" />
        </span>
      );
    default:
      return (
        <svg
          className={cn('animate-spin', sizeStyles[size], colorClassName)}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
          data-spinner="default"
        >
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
}

/**
 * ShadcnLoading component
 */
export const ShadcnLoading = memo(
  forwardRef<HTMLDivElement, IAdapterLoadingProps>(function ShadcnLoading(props, ref): JSX.Element {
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

    const content = (
      <div
        ref={fullscreen ? undefined : ref}
        role="status"
        aria-live="polite"
        aria-busy="true"
        data-testid={fullscreen ? undefined : testId}
        className={cn(
          'relative flex flex-col items-center justify-center gap-3',
          'transition-opacity duration-200',
          isVisible ? 'opacity-100' : 'opacity-0',
          !fullscreen && className
        )}
        style={!fullscreen ? style : undefined}
      >
        <Spinner type={spinner} size={size} colorClassName={variantStyles[variant]} />

        {message && (
          <span
            className={cn(
              'text-sm',
              fullscreen || variant === 'white' ? 'text-white' : 'text-muted-foreground'
            )}
          >
            {message}
          </span>
        )}

        <span className="sr-only">Loading{message ? `: ${message}` : ''}</span>
      </div>
    );

    const cancelButton =
      cancellable && onCancel ? (
        <button
          type="button"
          onClick={onCancel}
          className={cn(
            'relative inline-flex h-9 items-center justify-center rounded-md border px-4',
            'text-sm font-medium shadow-xs transition-colors',
            'focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring',
            cancelStyles[variant]
          )}
        >
          {cancelText ?? 'Cancel'}
        </button>
      ) : null;

    if (fullscreen) {
      return (
        <div
          ref={ref}
          data-testid={testId}
          className={cn(
            'fixed inset-0 z-50 flex flex-col items-center justify-center gap-4',
            'transition-opacity duration-200',
            isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none',
            className
          )}
          style={{
            backgroundColor: `rgba(0, 0, 0, ${String(backdropOpacity)})`,
            backdropFilter: blurFilter,
            WebkitBackdropFilter: blurFilter,
            ...style,
          }}
        >
          {content}
          {cancelButton}
        </div>
      );
    }

    if (cancelButton) {
      return (
        <div className="flex flex-col items-center gap-3">
          {content}
          {cancelButton}
        </div>
      );
    }

    return content;
  })
);

ShadcnLoading.displayName = 'ShadcnLoading';
