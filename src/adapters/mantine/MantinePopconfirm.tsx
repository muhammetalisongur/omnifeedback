/**
 * MantinePopconfirm - Mantine adapter popconfirm component
 * Styled with Mantine color variables and positioning
 */

import { memo, forwardRef, useEffect, useId, useRef, useState, useCallback } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import type { IAdapterPopconfirmProps, PopconfirmPlacement } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Calculate popconfirm position relative to trigger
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

/**
 * Main side of a placement ('top-start' -> 'top')
 */
function getSide(placement: PopconfirmPlacement): 'top' | 'bottom' | 'left' | 'right' {
  return placement.split('-')[0] as 'top' | 'bottom' | 'left' | 'right';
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
  const side = getSide(placement);
  if (side === 'top') {
    return position.top < VIEWPORT_MARGIN;
  }
  if (side === 'bottom') {
    return position.top + popoverRect.height > window.innerHeight - VIEWPORT_MARGIN;
  }
  if (side === 'left') {
    return position.left < VIEWPORT_MARGIN;
  }
  return position.left + popoverRect.width > window.innerWidth - VIEWPORT_MARGIN;
}

/**
 * Arrow position per side; the arrow points at the trigger (Mantine Popover arrow)
 */
const arrowStyles = {
  top: 'bottom-[-5px] left-1/2 -translate-x-1/2 border-r border-b',
  bottom: 'top-[-5px] left-1/2 -translate-x-1/2 border-l border-t',
  left: 'right-[-5px] top-1/2 -translate-y-1/2 border-t border-r',
  right: 'left-[-5px] top-1/2 -translate-y-1/2 border-b border-l',
};

/**
 * MantinePopconfirm component
 * Renders a positioned confirmation popover
 */
export const MantinePopconfirm = memo(
  forwardRef<HTMLDivElement, IAdapterPopconfirmProps>(function MantinePopconfirm(props, ref) {
    const {
      message,
      title,
      confirmText = 'Confirm',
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
    const confirmButtonRef = useRef<HTMLButtonElement>(null);
    const titleId = useId();
    const messageId = useId();
    const isVisible = status === 'visible' || status === 'entering';
    const isExiting = status === 'exiting';

    // Calculate position
    useEffect((): (() => void) | undefined => {
      if (!isVisible || !triggerRef.current || !popoverRef.current) {return undefined;}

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

        // Keep within viewport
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
      if (!isVisible || !closeOnClickOutside) {return undefined;}

      const handleMouseDown = (e: MouseEvent): void => {
        const target = e.target;
        if (!(target instanceof Node)) {return;}
        if (popoverRef.current?.contains(target) === true || triggerRef.current?.contains(target) === true) {return;}
        onCancel();
      };

      document.addEventListener('mousedown', handleMouseDown);
      return (): void => { document.removeEventListener('mousedown', handleMouseDown); };
    }, [isVisible, closeOnClickOutside, onCancel, triggerRef]);

    // Keep focus inside while open, starting on the confirm button
    useFocusTrap(popoverRef, {
      enabled: isVisible,
      initialFocus: '[data-popconfirm-confirm]',
      returnFocus: false,
    });

    // Give focus back to the trigger when the popover closes
    useEffect((): (() => void) | undefined => {
      if (!isVisible) {return undefined;}
      const trigger = triggerRef.current;
      return (): void => { trigger?.focus(); };
    }, [isVisible, triggerRef]);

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
        className={cn(
          'fixed z-[var(--mantine-z-index-popover)] transition-opacity duration-150',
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
          data-placement={actualPlacement}
          className={cn(
            'relative bg-white dark:bg-[var(--mantine-color-dark-6)] rounded-md shadow-lg border border-[var(--mantine-color-gray-3)] dark:border-[var(--mantine-color-dark-4)]',
            'p-4 min-w-[200px] max-w-[300px]',
            'transition-transform duration-150',
            isVisible && !isExiting ? 'scale-100' : 'scale-95',
            className
          )}
        >
          {showArrow && (
            <span
              aria-hidden="true"
              className={cn(
                'absolute w-2.5 h-2.5 rotate-45',
                'bg-white dark:bg-[var(--mantine-color-dark-6)] border-[var(--mantine-color-gray-3)] dark:border-[var(--mantine-color-dark-4)]',
                arrowStyles[getSide(actualPlacement)]
              )}
            />
          )}

          <div className="flex gap-3">
            {isRenderable(icon) && (
              <span className="flex-shrink-0 text-[var(--mantine-color-yellow-6)]">{icon}</span>
            )}

            <div className="flex-1">
              {title && (
                <h3
                  id={titleId}
                  className="text-sm font-semibold text-[var(--mantine-color-gray-9)] dark:text-[var(--mantine-color-gray-0)] mb-1 font-[var(--mantine-font-family)]"
                >
                  {title}
                </h3>
              )}
              <p
                id={messageId}
                className="text-sm text-[var(--mantine-color-gray-6)] dark:text-[var(--mantine-color-gray-4)] mb-4 font-[var(--mantine-font-family)]"
              >
                {message}
              </p>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={loading}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded',
                    'border border-[var(--mantine-color-gray-4)] dark:border-[var(--mantine-color-dark-4)]',
                    'text-[var(--mantine-color-gray-7)] dark:text-[var(--mantine-color-gray-3)]',
                    'hover:bg-[var(--mantine-color-gray-0)] dark:hover:bg-[var(--mantine-color-dark-5)]',
                    'transition-colors disabled:opacity-50',
                    'font-[var(--mantine-font-family)]'
                  )}
                >
                  {cancelText}
                </button>

                <button
                  ref={confirmButtonRef}
                  data-popconfirm-confirm=""
                  type="button"
                  onClick={(): void => { void handleConfirm(); }}
                  disabled={loading}
                  className={cn(
                    'px-3 py-1.5 text-sm font-medium rounded',
                    'transition-colors disabled:opacity-50',
                    'font-[var(--mantine-font-family)]',
                    confirmVariant === 'danger'
                      ? 'bg-[var(--mantine-color-red-6)] text-white hover:bg-[var(--mantine-color-red-7)]'
                      : 'bg-[var(--mantine-color-blue-6)] text-white hover:bg-[var(--mantine-color-blue-7)]'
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
  })
);

MantinePopconfirm.displayName = 'MantinePopconfirm';
