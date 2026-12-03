/**
 * ShadcnPopconfirm - shadcn/ui adapter popconfirm component
 * Styled like shadcn Popover
 */

import { memo, forwardRef, useEffect, useRef, useState, useCallback, useId, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import type { IAdapterPopconfirmProps, PopconfirmPlacement } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Calculate popconfirm position
 */
function calculatePosition(
  triggerRect: DOMRect,
  popoverRect: DOMRect,
  placement: PopconfirmPlacement,
  offset: number
): { top: number; left: number } {
  switch (placement) {
    case 'top':
      return {
        top: triggerRect.top - popoverRect.height - offset,
        left: triggerRect.left + triggerRect.width / 2 - popoverRect.width / 2,
      };
    case 'top-start':
      return {
        top: triggerRect.top - popoverRect.height - offset,
        left: triggerRect.left,
      };
    case 'top-end':
      return {
        top: triggerRect.top - popoverRect.height - offset,
        left: triggerRect.right - popoverRect.width,
      };
    case 'bottom':
      return {
        top: triggerRect.bottom + offset,
        left: triggerRect.left + triggerRect.width / 2 - popoverRect.width / 2,
      };
    case 'bottom-start':
      return {
        top: triggerRect.bottom + offset,
        left: triggerRect.left,
      };
    case 'bottom-end':
      return {
        top: triggerRect.bottom + offset,
        left: triggerRect.right - popoverRect.width,
      };
    case 'left':
      return {
        top: triggerRect.top + triggerRect.height / 2 - popoverRect.height / 2,
        left: triggerRect.left - popoverRect.width - offset,
      };
    case 'left-start':
      return {
        top: triggerRect.top,
        left: triggerRect.left - popoverRect.width - offset,
      };
    case 'left-end':
      return {
        top: triggerRect.bottom - popoverRect.height,
        left: triggerRect.left - popoverRect.width - offset,
      };
    case 'right':
      return {
        top: triggerRect.top + triggerRect.height / 2 - popoverRect.height / 2,
        left: triggerRect.right + offset,
      };
    case 'right-start':
      return {
        top: triggerRect.top,
        left: triggerRect.right + offset,
      };
    case 'right-end':
      return {
        top: triggerRect.bottom - popoverRect.height,
        left: triggerRect.right + offset,
      };
    default:
      return { top: 0, left: 0 };
  }
}

/** Viewport margin kept around the popover */
const VIEWPORT_MARGIN = 8;

type Side = 'top' | 'bottom' | 'left' | 'right';

/**
 * Main side of a placement ('top-start' -> 'top')
 */
function getSide(placement: PopconfirmPlacement): Side {
  return placement.split('-')[0] as Side;
}

/**
 * Same placement on the opposite side ('top-start' -> 'bottom-start')
 */
function flipPlacement(placement: PopconfirmPlacement): PopconfirmPlacement {
  const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const;
  const side = getSide(placement);
  return placement.replace(side, opposite[side]) as PopconfirmPlacement;
}

/**
 * Whether a position overflows the viewport on the placement's main axis
 */
function overflowsMainAxis(
  position: { top: number; left: number },
  popoverRect: DOMRect,
  placement: PopconfirmPlacement
): boolean {
  switch (getSide(placement)) {
    case 'top':
      return position.top < VIEWPORT_MARGIN;
    case 'bottom':
      return position.top + popoverRect.height > window.innerHeight - VIEWPORT_MARGIN;
    case 'left':
      return position.left < VIEWPORT_MARGIN;
    default:
      return position.left + popoverRect.width > window.innerWidth - VIEWPORT_MARGIN;
  }
}

/**
 * Arrow position per side; the arrow points at the trigger
 */
const arrowStyles: Record<Side, string> = {
  top: 'bottom-[-5px] left-1/2 -translate-x-1/2 border-r border-b',
  bottom: 'top-[-5px] left-1/2 -translate-x-1/2 border-l border-t',
  left: 'right-[-5px] top-1/2 -translate-y-1/2 border-t border-r',
  right: 'left-[-5px] top-1/2 -translate-y-1/2 border-b border-l',
};

/**
 * ShadcnPopconfirm component
 */
export const ShadcnPopconfirm = memo(
  forwardRef<HTMLDivElement, IAdapterPopconfirmProps>(
    function ShadcnPopconfirm(props, ref): JSX.Element {
      const {
        message,
        title,
        confirmText = 'Continue',
        cancelText = 'Cancel',
        confirmVariant = 'primary',
        icon,
        placement = 'top',
        triggerRef,
        onConfirm,
        onCancel,
        showArrow = true,
        offset = 8,
        closeOnClickOutside = true,
        status,
        className,
        style,
        testId,
      } = props;

      const [loading, setLoading] = useState(false);
      const [position, setPosition] = useState({ top: 0, left: 0 });
      const [actualPlacement, setActualPlacement] = useState<PopconfirmPlacement>(placement);
      const popoverRef = useRef<HTMLDivElement>(null);
      const isVisible = status === 'visible' || status === 'entering';
      const isExiting = status === 'exiting';
      const titleId = useId();
      const messageId = useId();

      // Modal popover: Tab stays inside, focus starts on the confirm button
      useFocusTrap(popoverRef, {
        enabled: isVisible,
        initialFocus: '[data-popconfirm-initial-focus]',
        returnFocus: false,
      });

      // Hand focus back to the trigger on close, unless the user already
      // moved it somewhere else
      useEffect((): (() => void) | undefined => {
        if (!isVisible) {
          return undefined;
        }
        const popover = popoverRef.current;
        const trigger = triggerRef.current;
        return (): void => {
          const active = document.activeElement;
          const focusWasInside =
            !active || active === document.body || (popover?.contains(active) ?? false);
          if (focusWasInside) {
            trigger?.focus({ preventScroll: true });
          }
        };
      }, [isVisible, triggerRef]);

      // Calculate position
      useEffect((): (() => void) | undefined => {
        if (!isVisible || !triggerRef.current || !popoverRef.current) {
          return undefined;
        }

        const triggerElement = triggerRef.current;
        const popoverElement = popoverRef.current;

        const updatePosition = (): void => {
          const triggerRect = triggerElement.getBoundingClientRect();
          const popoverRect = popoverElement.getBoundingClientRect();
          let usedPlacement = placement;
          let newPosition = calculatePosition(triggerRect, popoverRect, placement, offset);

          // Flip to the opposite side when the requested side has no room
          if (overflowsMainAxis(newPosition, popoverRect, placement)) {
            const flipped = flipPlacement(placement);
            const flippedPosition = calculatePosition(triggerRect, popoverRect, flipped, offset);
            if (!overflowsMainAxis(flippedPosition, popoverRect, flipped)) {
              usedPlacement = flipped;
              newPosition = flippedPosition;
            }
          }

          const viewportWidth = window.innerWidth;
          const viewportHeight = window.innerHeight;

          newPosition.left = Math.max(
            VIEWPORT_MARGIN,
            Math.min(newPosition.left, viewportWidth - popoverRect.width - VIEWPORT_MARGIN)
          );
          newPosition.top = Math.max(
            VIEWPORT_MARGIN,
            Math.min(newPosition.top, viewportHeight - popoverRect.height - VIEWPORT_MARGIN)
          );

          setPosition(newPosition);
          setActualPlacement(usedPlacement);
        };

        updatePosition();
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);

        return (): void => {
          window.removeEventListener('resize', updatePosition);
          window.removeEventListener('scroll', updatePosition, true);
        };
      }, [isVisible, triggerRef, placement, offset]);

      // Cancel on a mousedown outside the popover and its trigger
      useEffect((): (() => void) | undefined => {
        if (!isVisible || !closeOnClickOutside) {
          return undefined;
        }

        const handleMouseDown = (e: MouseEvent): void => {
          const target = e.target;
          if (!(target instanceof Node)) {
            return;
          }
          const insidePopover = popoverRef.current?.contains(target) ?? false;
          const onTrigger = triggerRef.current?.contains(target) ?? false;
          if (insidePopover || onTrigger) {
            return;
          }
          onCancel();
        };

        document.addEventListener('mousedown', handleMouseDown);
        return (): void => document.removeEventListener('mousedown', handleMouseDown);
      }, [isVisible, closeOnClickOutside, onCancel, triggerRef]);

      // Escape closes only the topmost open layer (modals, drawers, dialogs)
      useEscapeLayer(isVisible, true, onCancel);

      const handleConfirm = useCallback(async (): Promise<void> => {
        setLoading(true);
        try {
          await onConfirm();
        } finally {
          setLoading(false);
        }
      }, [onConfirm]);

      return (
        <div
          ref={ref}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-describedby={messageId}
          data-testid={testId}
          data-state={isVisible && !isExiting ? 'open' : 'closed'}
          className={cn(
            'fixed z-50',
            'transition-opacity duration-150',
            isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
          )}
          style={{
            top: position.top,
            left: position.left,
            ...style,
          }}
        >
          <div
            ref={popoverRef}
            data-state={isVisible && !isExiting ? 'open' : 'closed'}
            data-placement={actualPlacement}
            className={cn(
              'relative z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-hidden',
              'data-[state=open]:animate-in data-[state=closed]:animate-out',
              'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
              'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
              className
            )}
          >
            {showArrow && (
              <span
                aria-hidden="true"
                data-popconfirm-arrow=""
                className={cn(
                  'absolute h-2.5 w-2.5 rotate-45 border-border bg-popover',
                  arrowStyles[getSide(actualPlacement)]
                )}
              />
            )}

            <div className="flex gap-3">
              {isRenderable(icon) && <span className="shrink-0 text-yellow-500">{icon}</span>}

              <div className="flex-1">
                {title && (
                  <h3 id={titleId} className="font-medium leading-none mb-2">
                    {title}
                  </h3>
                )}
                <p id={messageId} className="text-sm text-muted-foreground mb-4">
                  {message}
                </p>

                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className={cn(
                      'inline-flex h-8 items-center justify-center rounded-md px-3',
                      'border border-input bg-background text-sm font-medium',
                      'ring-offset-background transition-colors',
                      'hover:bg-accent hover:text-accent-foreground',
                      'focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2',
                      'disabled:opacity-50'
                    )}
                  >
                    {cancelText}
                  </button>

                  <button
                    type="button"
                    data-popconfirm-initial-focus=""
                    onClick={(): void => {
                      void handleConfirm();
                    }}
                    disabled={loading}
                    className={cn(
                      'inline-flex h-8 items-center justify-center rounded-md px-3',
                      'text-sm font-medium ring-offset-background transition-colors',
                      'focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2',
                      'disabled:opacity-50',
                      confirmVariant === 'danger'
                        ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                        : 'bg-primary text-primary-foreground hover:bg-primary/90'
                    )}
                  >
                    {loading ? '...' : confirmText}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
  )
);

ShadcnPopconfirm.displayName = 'ShadcnPopconfirm';
