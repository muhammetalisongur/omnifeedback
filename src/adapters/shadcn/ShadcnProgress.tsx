/**
 * ShadcnProgress - shadcn/ui adapter progress component
 */

import { memo, forwardRef, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { ProgressRing } from '../shared';
import type { IAdapterProgressProps, ProgressVariant } from '../types';

/**
 * Variant colors
 */
const variantColors = {
  default: 'bg-primary',
  info: 'bg-blue-500',
  success: 'bg-green-500',
  warning: 'bg-yellow-500',
  error: 'bg-destructive',
};

/**
 * Ring stroke colors by variant
 */
const ringStrokes: Record<ProgressVariant, string> = {
  default: 'stroke-primary',
  info: 'stroke-blue-500',
  success: 'stroke-green-500',
  warning: 'stroke-yellow-500',
  error: 'stroke-destructive',
};

/**
 * Size styles
 */
const sizeStyles = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-4',
};

/**
 * ShadcnProgress component
 */
export const ShadcnProgress = memo(
  forwardRef<HTMLDivElement, IAdapterProgressProps>(
    function ShadcnProgress(props, ref): JSX.Element {
      const {
        value,
        max = 100,
        label,
        showPercentage,
        variant = 'default',
        indeterminate,
        size = 'md',
        type = 'linear',
        striped = false,
        animated = false,
        color,
        status,
        className,
        style,
        testId,
      } = props;

      const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
      const isVisible = status === 'visible' || status === 'entering';

      if (type === 'circular') {
        return (
          <div
            ref={ref}
            role="progressbar"
            aria-valuenow={indeterminate ? undefined : value}
            aria-valuemin={0}
            aria-valuemax={max}
            aria-label={label ?? 'Progress'}
            data-testid={testId}
            className={cn(
              'inline-flex transition-opacity duration-200',
              isVisible ? 'opacity-100' : 'opacity-0',
              className
            )}
            style={style}
          >
            <ProgressRing
              value={value}
              max={max}
              indeterminate={indeterminate}
              size={size}
              showPercentage={showPercentage}
              {...(label !== undefined && { label })}
              {...(color !== undefined && { color })}
              strokeClassName={ringStrokes[variant]}
              trackClassName="stroke-secondary"
              textClassName="text-muted-foreground"
            />
          </div>
        );
      }

      return (
        <div
          ref={ref}
          role="progressbar"
          aria-valuenow={indeterminate ? undefined : value}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-label={label ?? 'Progress'}
          data-testid={testId}
          className={cn(
            'w-full transition-opacity duration-200',
            isVisible ? 'opacity-100' : 'opacity-0',
            className
          )}
          style={style}
        >
          {(label ?? showPercentage) && (
            <div className="flex justify-between mb-2 text-sm">
              {label && <span className="text-muted-foreground">{label}</span>}
              {showPercentage && !indeterminate && (
                <span className="text-muted-foreground">{Math.round(percentage)}%</span>
              )}
            </div>
          )}

          <div
            className={cn(
              'relative w-full overflow-hidden rounded-full bg-secondary',
              sizeStyles[size]
            )}
          >
            <div
              className={cn(
                'h-full w-full flex-1 transition-all',
                !color && variantColors[variant],
                indeterminate && 'animate-indeterminate',
                striped && 'bg-striped',
                striped && animated && !indeterminate && 'animate-striped'
              )}
              style={{
                transform: indeterminate ? undefined : `translateX(-${String(100 - percentage)}%)`,
                backgroundColor: color,
              }}
            />
          </div>
        </div>
      );
    }
  )
);

ShadcnProgress.displayName = 'ShadcnProgress';
