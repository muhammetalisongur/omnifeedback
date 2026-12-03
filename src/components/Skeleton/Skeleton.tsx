/**
 * Skeleton - Base skeleton loading placeholder component
 * Displays animated placeholder while content is loading
 */

import { memo, forwardRef, type CSSProperties } from 'react';
import { cn } from '../../utils/cn';
import type { SkeletonAnimation } from '../../core/types';
import { FEEDBACK_ROOT_PROPS } from '../../utils/portal';
import { useAdapter } from '../../hooks/useAdapter';

/**
 * Props for the Skeleton component
 */
export interface ISkeletonProps {
  /** Width of the skeleton */
  width?: string | number;
  /** Height of the skeleton */
  height?: string | number;
  /** Render as circle */
  circle?: boolean;
  /** Render inline (inline-block) */
  inline?: boolean;
  /** Animation type */
  animation?: SkeletonAnimation;
  /** Base color */
  baseColor?: string;
  /** Highlight color (for wave animation) */
  highlightColor?: string;
  /** Border radius */
  borderRadius?: string | number;
  /** Animation duration in ms (wave: default 1500; pulse: default 2s unless set) */
  duration?: number;
  /** Additional CSS classes */
  className?: string;
  /** Inline styles */
  style?: CSSProperties;
  /** Number of skeleton items to render */
  count?: number;
  /** Test ID for testing */
  testId?: string;
}

/**
 * Default skeleton colors
 */
const DEFAULT_BASE_COLOR = 'rgb(229 231 235)'; // gray-200
const DEFAULT_HIGHLIGHT_COLOR = 'rgb(243 244 246)'; // gray-100

/**
 * Default wave animation duration (ms)
 */
const DEFAULT_DURATION = 1500;

/**
 * Skeleton component
 * Base building block for skeleton loading placeholders
 *
 * @example
 * ```tsx
 * // Basic rectangle
 * <Skeleton width={200} height={20} />
 *
 * // Circle (avatar placeholder)
 * <Skeleton width={40} height={40} circle />
 *
 * // Multiple items
 * <Skeleton count={3} height={16} />
 *
 * // Wave animation
 * <Skeleton animation="wave" />
 * ```
 */
export const Skeleton = memo(
  forwardRef<HTMLSpanElement, ISkeletonProps>(function Skeleton(props, ref) {
    const {
      width,
      height = 16,
      circle = false,
      inline = false,
      animation = 'pulse',
      baseColor = DEFAULT_BASE_COLOR,
      highlightColor = DEFAULT_HIGHLIGHT_COLOR,
      borderRadius,
      duration: durationProp,
      className,
      style,
      count = 1,
      testId,
    } = props;

    const duration = durationProp ?? DEFAULT_DURATION;
    const { adapter } = useAdapter();

    /**
     * Calculate the final width
     */
    const computedWidth = width ?? (circle ? height : '100%');

    // Inside a FeedbackProvider with an adapter, draw the adapter's themed
    // skeleton (same size and shape); the wrapper keeps inline placement
    if (adapter) {
      const AdapterSkeleton = adapter.SkeletonComponent;
      return (
        <span
          {...FEEDBACK_ROOT_PROPS}
          ref={ref}
          className={cn(inline ? 'inline-block align-middle' : 'block', count > 1 && 'skeleton-group')}
          style={inline ? { width: computedWidth } : undefined}
          data-testid={testId}
        >
          {Array.from({ length: count }, (_, index) => (
            <AdapterSkeleton
              key={index}
              status="visible"
              shape={circle ? 'circle' : 'rectangle'}
              width={computedWidth}
              height={height}
              animate={animation !== 'none'}
              animationType={animation}
              {...(props.baseColor !== undefined && { baseColor: props.baseColor })}
              {...(props.highlightColor !== undefined && { highlightColor: props.highlightColor })}
              {...(durationProp !== undefined && { duration: durationProp })}
              style={{ ...(borderRadius !== undefined && !circle && { borderRadius }), ...style }}
              {...(className !== undefined && { className })}
              {...(testId !== undefined && count > 1 && { testId: `${testId}-${String(index)}` })}
            />
          ))}
        </span>
      );
    }

    /**
     * Calculate the final border radius
     */
    const computedBorderRadius = circle ? '50%' : (borderRadius ?? 4);

    /**
     * Wave: a highlight band sweeps across the base color. The keyframes
     * (`skeleton-wave`) ship in dist/styles.css and the Tailwind preset.
     */
    const isWave = animation === 'wave';
    const waveStyle: CSSProperties = isWave
      ? {
          backgroundImage: `linear-gradient(90deg, transparent 0%, ${highlightColor} 50%, transparent 100%)`,
          backgroundSize: '200% 100%',
          backgroundRepeat: 'no-repeat',
        }
      : {};

    /**
     * Duration drives the wave; for pulse only an explicit one overrides
     * the default 2s speed
     */
    const animationDuration =
      isWave || (animation === 'pulse' && durationProp !== undefined)
        ? `${String(duration)}ms`
        : undefined;

    /**
     * Build the style object
     */
    const skeletonStyle: CSSProperties = {
      width: computedWidth,
      height,
      borderRadius: computedBorderRadius,
      backgroundColor: baseColor,
      ...waveStyle,
      ...(animationDuration !== undefined && { animationDuration }),
      ...style,
    };

    /**
     * Build class names
     */
    const skeletonClassName = cn(
      // Base styles
      inline ? 'inline-block align-middle' : 'block',
      // Animation classes
      animation === 'pulse' && 'animate-pulse',
      isWave && 'animate-skeleton-wave',
      className
    );

    /**
     * Render multiple skeleton elements if count > 1
     */
    const elements = Array.from({ length: count }, (_, index) => (
      <span
        key={index}
        ref={index === 0 ? ref : undefined}
        className={skeletonClassName}
        style={skeletonStyle}
        aria-hidden="true"
        data-testid={testId ? `${testId}-${String(index)}` : undefined}
      />
    ));

    if (count === 1) {
      return (
        <span {...FEEDBACK_ROOT_PROPS}
          ref={ref}
          className={skeletonClassName}
          style={skeletonStyle}
          aria-hidden="true"
          data-testid={testId}
        />
      );
    }

    return (
      <span {...FEEDBACK_ROOT_PROPS} className="skeleton-group" data-testid={testId}>
        {elements}
      </span>
    );
  })
);

Skeleton.displayName = 'Skeleton';
