/**
 * Inline paint for themed skeleton bones
 *
 * Theme skeletons draw their bones with their own classes; the optional
 * baseColor, highlightColor and duration override them inline so every theme
 * honours the same options the built-in Skeleton supports.
 */

import type { CSSProperties } from 'react';
import type { IAdapterSkeletonProps } from '../../adapters/types';

/**
 * Options that decide a bone's inline paint
 */
export interface ISkeletonPaintOptions {
  animate: IAdapterSkeletonProps['animate'];
  animationType: IAdapterSkeletonProps['animationType'];
  baseColor?: string | undefined;
  highlightColor?: string | undefined;
  duration?: number | undefined;
}

/**
 * Wave highlight band: a gradient twice the bone's width, swept by the
 * theme's wave animation
 */
export function getWaveGradient(highlightColor: string): string {
  return `linear-gradient(90deg, transparent 0%, ${highlightColor} 50%, transparent 100%)`;
}

/**
 * Inline style for one skeleton bone; empty when no option is set, so the
 * theme's own look is untouched
 */
export function getSkeletonPaintStyle(options: ISkeletonPaintOptions): CSSProperties {
  const { animate, animationType, baseColor, highlightColor, duration } = options;
  const animated = animate && animationType !== 'none';
  const isWave = animated && animationType === 'wave';

  // The highlight is also exposed as a custom property, so theme CSS (and
  // tests, as jsdom drops gradient values) can read it
  const highlightStyle: CSSProperties | undefined =
    isWave && highlightColor !== undefined
      ? ({
          '--of-skeleton-highlight': highlightColor,
          backgroundImage: getWaveGradient(highlightColor),
          backgroundSize: '200% 100%',
          backgroundRepeat: 'no-repeat',
        } as CSSProperties)
      : undefined;

  return {
    ...(baseColor !== undefined && { backgroundColor: baseColor }),
    ...highlightStyle,
    ...(animated && duration !== undefined && { animationDuration: `${String(duration)}ms` }),
  };
}
