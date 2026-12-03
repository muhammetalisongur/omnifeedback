/**
 * ProgressRing - circular progress shared by every theme
 *
 * Themes pass their own stroke classes; `color` (a CSS color) overrides the
 * fill stroke. Indeterminate rings spin a fixed arc.
 */

import { memo, type JSX } from 'react';
import { cn } from '../../utils/cn';

export interface IProgressRingProps {
  /** Current value */
  value: number;
  /** Maximum value */
  max: number;
  /** Spin instead of showing a value */
  indeterminate: boolean;
  /** Diameter */
  size: 'sm' | 'md' | 'lg';
  /** Show the percentage in the middle */
  showPercentage: boolean;
  /** Text under the ring */
  label?: string;
  /** Theme stroke class of the fill, e.g. 'stroke-blue-500' */
  strokeClassName: string;
  /** Theme stroke class of the track, e.g. 'stroke-gray-200' */
  trackClassName: string;
  /** Theme text class for percentage and label */
  textClassName?: string;
  /** Custom CSS color of the fill */
  color?: string;
}

const DIAMETERS = { sm: 32, md: 48, lg: 64 } as const;
const STROKES = { sm: 3, md: 4, lg: 5 } as const;

export const ProgressRing = memo(function ProgressRing(props: IProgressRingProps): JSX.Element {
  const {
    value,
    max,
    indeterminate,
    size,
    showPercentage,
    label,
    strokeClassName,
    trackClassName,
    textClassName,
    color,
  } = props;

  const diameter = DIAMETERS[size];
  const stroke = STROKES[size];
  const radius = (diameter - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const offset = indeterminate ? circumference * 0.75 : circumference * (1 - percent / 100);

  return (
    <div className="inline-flex flex-col items-center gap-1" data-of-progress-type="circular">
      <div className="relative" style={{ width: diameter, height: diameter }}>
        <svg
          width={diameter}
          height={diameter}
          viewBox={`0 0 ${String(diameter)} ${String(diameter)}`}
          className={cn('-rotate-90', indeterminate && 'animate-spin')}
          aria-hidden="true"
        >
          <circle
            cx={diameter / 2}
            cy={diameter / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            className={trackClassName}
          />
          <circle
            cx={diameter / 2}
            cy={diameter / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={cn('transition-[stroke-dashoffset] duration-300', !color && strokeClassName)}
            style={color ? { stroke: color } : undefined}
          />
        </svg>
        {showPercentage && !indeterminate && (
          <span
            className={cn(
              'absolute inset-0 flex items-center justify-center text-xs font-medium',
              textClassName
            )}
          >
            {Math.round(percent)}%
          </span>
        )}
      </div>
      {label && <span className={cn('text-sm', textClassName)}>{label}</span>}
    </div>
  );
});
