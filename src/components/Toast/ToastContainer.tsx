/**
 * ToastContainer - Portal-based container for toast notifications
 * Renders toasts grouped by position with proper stacking
 */

import { memo, useMemo, useCallback, useReducer, useRef, useState } from 'react';
import { createFeedbackPortal } from '../../utils/portal';
import { useFeedbackStore } from '../../core/FeedbackStore';
import { FeedbackManager } from '../../core/FeedbackManager';
import { useAdapter } from '../../hooks/useAdapter';
import { cn } from '../../utils/cn';
import { Z_INDEX, TOAST_DEFAULTS, MAX_VISIBLE } from '../../utils/constants';
import { Toast } from './Toast';
import { AdapterToastFrame } from './AdapterToastFrame';
import type { ToastPosition, IFeedbackItem } from '../../core/types';
import type { IAdapterToastProps } from '../../adapters/types';
import { useShallow } from 'zustand/react/shallow';

/**
 * ToastContainer props
 */
export interface IToastContainerProps {
  /** Default position for toasts without explicit position */
  position?: ToastPosition;
  /** Gap between toasts in pixels */
  gap?: number;
  /** Enable stacked/collapsed mode (staircase effect) - auto-enables expandOnHover */
  stacked?: boolean;
  /** Expand stacked toasts on hover (requires stacked=true) - deprecated, always true when stacked */
  expandOnHover?: boolean;
  /** Maximum number of visible toasts per position */
  maxVisibleToasts?: number;
  /** Custom container className */
  className?: string;
  /** Custom Toast component (for adapters) */
  ToastComponent?: typeof Toast;
  /** Container element to render portal into */
  container?: Element | null;
}

/**
 * Position to CSS class mapping
 */
const positionStyles: Record<ToastPosition, string> = {
  'top-left': 'top-4 left-4 items-start',
  'top-center': 'top-4 left-1/2 -translate-x-1/2 items-center',
  'top-right': 'top-4 right-4 items-end',
  'bottom-left': 'bottom-4 left-4 items-start',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2 items-center',
  'bottom-right': 'bottom-4 right-4 items-end',
};

/**
 * ToastContainer component
 *
 * Features:
 * - Groups toasts by position
 * - Renders via portal to document.body
 * - Proper z-index layering
 * - Reverses order for bottom positions
 * - SSR safe
 */
export const ToastContainer = memo(function ToastContainer({
  position = 'top-right',
  gap = TOAST_DEFAULTS.GAP,
  stacked = false,
  expandOnHover: _expandOnHover, // Deprecated - always true when stacked
  maxVisibleToasts = MAX_VISIBLE.TOAST,
  className,
  ToastComponent = Toast,
  container,
}: IToastContainerProps) {
  const { adapter } = useAdapter();

  // Hover state for stack behavior - always enabled when stacked
  const [hoveredPosition, setHoveredPosition] = useState<ToastPosition | null>(null);

  // Track first toast height per position for card-stack overlap calculation
  const stackHeightsRef = useRef<Record<string, number>>({});
  const [, bumpHeightTick] = useReducer((tick: number) => tick + 1, 0);

  // Get toasts from store
  const toasts = useFeedbackStore(useShallow((state) =>
    Array.from(state.items.values()).filter(
      (item): item is IFeedbackItem<'toast'> =>
        item.type === 'toast' && item.status !== 'removed'
    )
  ));

  // Group toasts by position
  const groupedToasts = useMemo(() => {
    const groups: Record<ToastPosition, IFeedbackItem<'toast'>[]> = {
      'top-left': [],
      'top-center': [],
      'top-right': [],
      'bottom-left': [],
      'bottom-center': [],
      'bottom-right': [],
    };

    toasts.forEach((toast) => {
      const toastPosition = toast.options.position ?? position;
      groups[toastPosition].push(toast);
    });

    return groups;
  }, [toasts, position]);

  // Handle toast removal
  const handleRemove = useCallback((_id: string): void => {
    // FeedbackManager handles actual removal
    // This is called after exit animation completes
  }, []);

  // Handle dismiss request
  const handleDismissRequest = useCallback((id: string): void => {
    const manager = FeedbackManager.getInstance();
    manager.remove(id);
  }, []);

  // Close button of a theme toast: onDismiss once, then removal
  const handleUserDismiss = useCallback((id: string): void => {
    FeedbackManager.getInstance().dismiss(id);
  }, []);

  // Same default the manager uses to schedule dismissal, so a progress bar
  // and the actual dismissal always agree
  const resolveDuration = useCallback(
    (duration: number | undefined): number =>
      duration ?? FeedbackManager.getInstance().getConfig().defaultDuration,
    []
  );

  // Don't render if no toasts
  if (toasts.length === 0) {
    return null;
  }

  // SSR check
  if (typeof document === 'undefined') {
    return null;
  }

  const portalContainer = container ?? document.body;

  return createFeedbackPortal(
    <>
      {Object.entries(groupedToasts).map(([pos, positionToasts]) => {
        if (positionToasts.length === 0) {
          return null;
        }

        const isHovered = hoveredPosition === pos;
        // Enable hover detection when stacked (expandOnHover is always true when stacked)
        const shouldTrackHover = stacked;
        // Show collapsed (overlapped) when stacked and not hovering
        const isCollapsed = stacked && !isHovered;

        // Reverse so newest toast is at index 0 (closest to edge, highest z-index)
        const orderedToasts = [...positionToasts].reverse();
        // Limit visible toasts
        const visibleToasts = orderedToasts.slice(0, maxVisibleToasts);

        return (
          <div
            key={pos}
            data-position={pos}
            data-stacked={stacked}
            className={cn(
              'fixed flex flex-col',
              // Allow pointer events for the container when expandOnHover is enabled
              shouldTrackHover ? 'pointer-events-auto' : 'pointer-events-none',
              positionStyles[pos as ToastPosition],
              className
            )}
            style={{ zIndex: Z_INDEX.TOAST }}
            data-of-layer="toast"
            onMouseEnter={shouldTrackHover ? () => setHoveredPosition(pos as ToastPosition) : undefined}
            onMouseLeave={shouldTrackHover ? () => setHoveredPosition(null) : undefined}
          >
            {visibleToasts.map((toast, index) => {
              const shouldApplyStack = isCollapsed;

              // Card-stack: progressive scale and opacity for depth effect
              const scaleValue = shouldApplyStack
                ? 1 - index * TOAST_DEFAULTS.STACK_SCALE_STEP
                : 1;
              const opacityValue = shouldApplyStack
                ? 1 - index * TOAST_DEFAULTS.STACK_OPACITY_STEP
                : 1;

              // Card-stack overlap: negative margin pulls background toasts behind the front one
              // Each background toast peeks by STACK_PEEK pixels
              const firstHeight = stackHeightsRef.current[pos] ?? TOAST_DEFAULTS.STACK_FALLBACK_HEIGHT;
              const marginTop = index === 0
                ? 0
                : shouldApplyStack && firstHeight > 0
                  ? -(firstHeight - TOAST_DEFAULTS.STACK_PEEK)
                  : gap;

              // Scale origin based on position: top positions shrink upward, bottom shrink downward
              const isBottom = pos.startsWith('bottom');

              return (
                <div
                  key={toast.id}
                  ref={index === 0 && stacked ? (el: HTMLDivElement | null) => {
                    if (el) {
                      const h = el.offsetHeight;
                      if (stackHeightsRef.current[pos] !== h) {
                        stackHeightsRef.current[pos] = h;
                        bumpHeightTick();
                      }
                    }
                  } : undefined}
                  className="transition-all duration-300 ease-out"
                  style={{
                    marginTop,
                    // Z-index: newest toast on top
                    zIndex: visibleToasts.length - index,
                    // Progressive scale and opacity (card-stack depth effect)
                    transform: `scale(${String(scaleValue)})`,
                    transformOrigin: isBottom ? 'bottom center' : 'top center',
                    opacity: opacityValue,
                  }}
                >
                  {adapter ? (() => {
                    const adapterProps: IAdapterToastProps = {
                      message: toast.options.message,
                      variant: toast.options.variant ?? 'default',
                      dismissible: toast.options.dismissible ?? true,
                      status: toast.status,
                      // The theme's close button: same as the built-in one,
                      // calls the toast's onDismiss once, then removes it
                      onDismiss: () => handleUserDismiss(toast.id),
                      onRemove: () => handleRemove(toast.id),
                      ...(toast.options.title !== undefined && { title: toast.options.title }),
                      ...(toast.options.icon !== undefined && { icon: toast.options.icon }),
                      ...(toast.options.loading !== undefined && { loading: toast.options.loading }),
                      ...(toast.options.action !== undefined && { action: toast.options.action }),
                      // The group's position, so the theme slides in from the right edge
                      position: toast.options.position ?? (pos as ToastPosition),
                      ...(toast.options.animation !== undefined && { animation: toast.options.animation }),
                      ...(toast.options.className !== undefined && { className: toast.options.className }),
                      ...(toast.options.style !== undefined && { style: toast.options.style }),
                      ...(toast.options.testId !== undefined && { testId: toast.options.testId }),
                    };
                    return (
                      <AdapterToastFrame
                        component={adapter.ToastComponent}
                        adapterProps={adapterProps}
                        options={toast.options}
                        duration={resolveDuration(toast.options.duration)}
                        status={toast.status}
                        onDismissRequest={() => handleDismissRequest(toast.id)}
                      />
                    );
                  })() : (
                    <ToastComponent
                      {...toast.options}
                      duration={resolveDuration(toast.options.duration)}
                      status={toast.status}
                      onRemove={() => handleRemove(toast.id)}
                      onDismissRequest={() => handleDismissRequest(toast.id)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </>,
    portalContainer
  );
});

ToastContainer.displayName = 'ToastContainer';
