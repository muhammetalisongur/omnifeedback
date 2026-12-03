/**
 * AntdProgress - Ant Design adapter progress component
 * Tailwind progress styled after the Ant Design Progress
 */

import { memo, forwardRef } from 'react';
import { cn } from '../../utils/cn';
import { ProgressRing } from '../shared';
import type { IAdapterProgressProps } from '../types';

/**
 * Variant colors following Ant Design progress colors
 */
const variantColors = {
  default: 'bg-blue-500 dark:bg-[#1668dc]',
  info: 'bg-blue-500 dark:bg-[#1668dc]',
  success: 'bg-green-500 dark:bg-[#49aa19]',
  warning: 'bg-yellow-500 dark:bg-[#d89614]',
  error: 'bg-red-500 dark:bg-[#dc4446]',
};

/**
 * Track colors
 */
const trackColors = {
  default: 'bg-gray-200 dark:bg-white/10',
  info: 'bg-blue-100 dark:bg-[#111a2c]',
  success: 'bg-green-100 dark:bg-[#162312]',
  warning: 'bg-yellow-100 dark:bg-[#2b2111]',
  error: 'bg-red-100 dark:bg-[#2c1618]',
};

/**
 * Ring fill strokes
 */
const strokeColors = {
  default: 'stroke-blue-500 dark:stroke-[#1668dc]',
  info: 'stroke-blue-500 dark:stroke-[#1668dc]',
  success: 'stroke-green-500 dark:stroke-[#49aa19]',
  warning: 'stroke-yellow-500 dark:stroke-[#d89614]',
  error: 'stroke-red-500 dark:stroke-[#dc4446]',
};

/**
 * Ring track strokes
 */
const trackStrokeColors = {
  default: 'stroke-gray-200 dark:stroke-white/10',
  info: 'stroke-blue-100 dark:stroke-[#111a2c]',
  success: 'stroke-green-100 dark:stroke-[#162312]',
  warning: 'stroke-yellow-100 dark:stroke-[#2b2111]',
  error: 'stroke-red-100 dark:stroke-[#2c1618]',
};

/**
 * Size styles for progress bar height following Ant Design
 */
const sizeStyles = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

/**
 * AntdProgress component
 * Renders a progress bar with Ant Design styling
 */
export const AntdProgress = memo(
  forwardRef<HTMLDivElement, IAdapterProgressProps>(function AntdProgress(props, ref) {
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
          'of-antd-progress',
          'w-full transition-opacity duration-200',
          isVisible ? 'opacity-100' : 'opacity-0',
          className
        )}
        style={style}
      >
        {type === 'circular' ? (
          <ProgressRing
            value={value}
            max={max}
            indeterminate={indeterminate}
            size={size}
            showPercentage={showPercentage}
            {...(label !== undefined && { label })}
            {...(color !== undefined && { color })}
            strokeClassName={strokeColors[variant]}
            trackClassName={trackStrokeColors[variant]}
            textClassName="text-gray-700 dark:text-white/85"
          />
        ) : (
          <>
            {(label ?? showPercentage) && (
              <div className="of-antd-progress-info flex justify-between mb-2 text-sm">
                {label && <span className="of-antd-progress-label text-gray-700 dark:text-white/85">{label}</span>}
                {showPercentage && !indeterminate && (
                  <span className="of-antd-progress-text text-gray-500 dark:text-white/45 font-medium">
                    {Math.round(percentage)}%
                  </span>
                )}
              </div>
            )}

            <div
              className={cn(
                'of-antd-progress-outer',
                'w-full rounded-full overflow-hidden',
                trackColors[variant],
                sizeStyles[size]
              )}
            >
              <div
                className={cn(
                  'of-antd-progress-inner',
                  'h-full rounded-full transition-all duration-300 ease-out',
                  variantColors[variant],
                  striped && 'bg-striped',
                  striped && animated && 'animate-striped',
                  indeterminate && 'of-antd-progress-indeterminate'
                )}
                style={{
                  width: indeterminate ? '30%' : `${String(percentage)}%`,
                  ...(color !== undefined && { backgroundColor: color }),
                  ...(indeterminate && {
                    animation: 'antd-progress-indeterminate 1.5s ease-in-out infinite',
                  }),
                }}
              />
            </div>
          </>
        )}
      </div>
    );
  })
);

AntdProgress.displayName = 'AntdProgress';
