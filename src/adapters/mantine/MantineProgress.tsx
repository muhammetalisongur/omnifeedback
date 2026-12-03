/**
 * MantineProgress - Mantine adapter progress component
 * Styled with Mantine color variables and indeterminate mode support
 */

import { memo, forwardRef } from 'react';
import { cn } from '../../utils/cn';
import { ProgressRing } from '../shared';
import type { IAdapterProgressProps } from '../types';

/**
 * Variant colors for progress bar using Mantine colors
 */
const variantColors = {
  default: 'bg-[var(--mantine-color-blue-6)]',
  info: 'bg-[var(--mantine-color-cyan-6)]',
  success: 'bg-[var(--mantine-color-green-6)]',
  warning: 'bg-[var(--mantine-color-yellow-5)]',
  error: 'bg-[var(--mantine-color-red-6)]',
};

/**
 * Ring fill stroke per variant using Mantine colors
 */
const ringStrokeColors = {
  default: 'stroke-[var(--mantine-color-blue-6)]',
  info: 'stroke-[var(--mantine-color-cyan-6)]',
  success: 'stroke-[var(--mantine-color-green-6)]',
  warning: 'stroke-[var(--mantine-color-yellow-5)]',
  error: 'stroke-[var(--mantine-color-red-6)]',
};

/**
 * Ring track stroke
 */
const ringTrackColor = 'stroke-[var(--mantine-color-gray-2)] dark:stroke-[var(--mantine-color-dark-5)]';

/**
 * Size styles for progress bar height
 */
const sizeStyles = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-4',
};

/**
 * MantineProgress component
 * Renders a progress bar with Mantine styling
 */
export const MantineProgress = memo(
  forwardRef<HTMLDivElement, IAdapterProgressProps>(function MantineProgress(props, ref) {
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
            'inline-flex transition-opacity duration-200 font-[var(--mantine-font-family)]',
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
            strokeClassName={ringStrokeColors[variant]}
            trackClassName={ringTrackColor}
            textClassName="text-[var(--mantine-color-gray-7)] dark:text-[var(--mantine-color-gray-3)]"
            {...(label !== undefined && { label })}
            {...(color !== undefined && { color })}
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
          <div className="flex justify-between mb-1 text-sm font-[var(--mantine-font-family)]">
            {label && (
              <span className="text-[var(--mantine-color-gray-7)] dark:text-[var(--mantine-color-gray-3)]">
                {label}
              </span>
            )}
            {showPercentage && !indeterminate && (
              <span className="text-[var(--mantine-color-gray-5)] dark:text-[var(--mantine-color-gray-4)]">
                {Math.round(percentage)}%
              </span>
            )}
          </div>
        )}

        <div
          className={cn(
            'w-full bg-[var(--mantine-color-gray-2)] dark:bg-[var(--mantine-color-dark-5)] rounded-full overflow-hidden',
            sizeStyles[size]
          )}
        >
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300 ease-out',
              !color && variantColors[variant],
              striped && 'bg-striped',
              striped && animated && 'animate-striped',
              indeterminate && 'animate-indeterminate'
            )}
            data-striped={striped || undefined}
            style={{
              width: indeterminate ? '50%' : `${String(percentage)}%`,
              ...(color && { backgroundColor: color }),
              ...(indeterminate && {
                animation: 'indeterminate 1.5s ease-in-out infinite',
              }),
            }}
          />
        </div>
      </div>
    );
  })
);

MantineProgress.displayName = 'MantineProgress';
