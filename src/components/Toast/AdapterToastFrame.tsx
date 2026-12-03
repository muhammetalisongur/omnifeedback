/**
 * AdapterToastFrame - toast timing for adapter toasts
 *
 * The built-in Toast owns its countdown when pauseOnHover is on, and draws a
 * progress bar. Adapter toasts only draw; this frame gives them the same
 * behaviour: it pauses on hover (pauseOnHover) and while the tab is hidden
 * (pauseOnFocusLoss), dismisses when the time runs out (when it owns the
 * timer, as the built-in toast does), and hands the theme a `progress`
 * description for its countdown bar.
 */

import { memo, useCallback, useEffect, useRef, useState, type ComponentType, type JSX } from 'react';
import type { FeedbackStatus, IToastOptions } from '../../core/types';
import type { IAdapterToastProps } from '../../adapters/types';
import { resolveToastTheme } from './resolveToastTheme';

export interface IAdapterToastFrameProps {
  /** The theme's toast component */
  component: ComponentType<IAdapterToastProps>;
  /** Props already mapped for the theme */
  adapterProps: IAdapterToastProps;
  /** The caller's toast options */
  options: IToastOptions;
  /** Resolved duration in ms (0 = no auto-dismiss) */
  duration: number;
  /** Lifecycle status */
  status: FeedbackStatus;
  /** Ask the container to dismiss this toast */
  onDismissRequest: () => void;
}


export const AdapterToastFrame = memo(function AdapterToastFrame(
  props: IAdapterToastFrameProps
): JSX.Element {
  const { component: Component, adapterProps, options, duration, status, onDismissRequest } = props;
  const {
    pauseOnHover = false,
    pauseOnFocusLoss = false,
    showProgress = false,
    progressPosition = 'bottom',
    progressColor,
    showLeftBorder,
    theme,
  } = options;

  const [isHovered, setIsHovered] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const paused = (pauseOnHover && isHovered) || (pauseOnFocusLoss && isHidden);

  const onDismissRef = useRef(onDismissRequest);
  onDismissRef.current = onDismissRequest;

  // The frame owns the dismiss timer exactly when the built-in toast would:
  // with pauseOnHover the manager leaves dismissal to the toast
  const ownsTimer = pauseOnHover && duration > 0;
  const remainingRef = useRef(duration);

  useEffect(() => {
    if (!ownsTimer || status !== 'visible' || paused) {
      return undefined;
    }
    const startedAt = Date.now();
    const timer = setTimeout(() => {
      remainingRef.current = 0;
      onDismissRef.current();
    }, remainingRef.current);
    return () => {
      clearTimeout(timer);
      remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startedAt));
    };
  }, [ownsTimer, status, paused]);

  useEffect(() => {
    if (!pauseOnFocusLoss || typeof document === 'undefined') {
      return undefined;
    }
    const handleVisibilityChange = (): void => {
      setIsHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [pauseOnFocusLoss]);

  const handleMouseEnter = useCallback((): void => setIsHovered(true), []);
  const handleMouseLeave = useCallback((): void => setIsHovered(false), []);

  const showBar = showProgress && duration > 0 && status !== 'exiting';

  return (
    <div onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave} data-paused={paused ? 'true' : undefined}>
      <Component
        {...adapterProps}
        {...(showLeftBorder !== undefined && { showLeftBorder })}
        {...(theme !== undefined && { theme: resolveToastTheme(theme) })}
        {...(showBar && {
          progress: {
            duration,
            paused: paused || status !== 'visible',
            position: progressPosition,
            ...(progressColor !== undefined && { color: progressColor }),
          },
        })}
      />
    </div>
  );
});

AdapterToastFrame.displayName = 'AdapterToastFrame';
