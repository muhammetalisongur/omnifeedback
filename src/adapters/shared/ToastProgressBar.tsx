/**
 * ToastProgressBar - countdown bar shared by every theme's toast
 *
 * The bar empties over `duration` ms and freezes while `paused`. It uses the
 * Web Animations API, so it needs no keyframes in the app's CSS. Themes pass
 * their own color class; `color` (a CSS color) overrides it.
 */

import { memo, useEffect, useRef, type JSX } from 'react';
import { cn } from '../../utils/cn';
import type { IAdapterToastProgress } from '../types';

export interface IToastProgressBarProps extends IAdapterToastProgress {
  /** Theme color class for the bar, e.g. 'bg-blue-500' */
  colorClassName?: string;
  /** Extra classes (height, opacity…) */
  className?: string;
}

export const ToastProgressBar = memo(function ToastProgressBar(
  props: IToastProgressBarProps
): JSX.Element {
  const { duration, paused, position, color, colorClassName, className } = props;
  const barRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<Animation | null>(null);

  // One animation per duration; it is paused and resumed, never restarted
  useEffect(() => {
    const bar = barRef.current;
    if (!bar || typeof bar.animate !== 'function') {
      return undefined;
    }
    const animation = bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], {
      duration,
      easing: 'linear',
      fill: 'forwards',
    });
    animationRef.current = animation;
    // cancel() rejects `finished` with an AbortError. Browsers mark that
    // rejection as handled; some environments (happy-dom) do not, so catch it
    animation.finished.catch(() => undefined);
    return () => {
      animation.cancel();
      animationRef.current = null;
    };
  }, [duration]);

  useEffect(() => {
    const animation = animationRef.current;
    if (!animation) {
      return;
    }
    if (paused) {
      animation.pause();
    } else {
      animation.play();
    }
  }, [paused]);

  return (
    <div
      aria-hidden="true"
      data-of-toast-progress={position}
      data-paused={paused ? 'true' : undefined}
      className={cn(
        'absolute left-0 right-0 h-1 overflow-hidden pointer-events-none',
        position === 'top' ? 'top-0' : 'bottom-0'
      )}
    >
      <div
        ref={barRef}
        className={cn('h-full w-full origin-left', !color && colorClassName, className)}
        style={color ? { backgroundColor: color } : undefined}
      />
    </div>
  );
});
