/**
 * AntdPopconfirm - Ant Design adapter popconfirm component
 * Tailwind popover styled after the Ant Design Popconfirm
 */

import { memo, forwardRef, useEffect, useId, useRef, useState, useCallback, type JSX } from 'react';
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

type PopconfirmSide = 'top' | 'bottom' | 'left' | 'right';

/**
 * Main side of a placement ('top-start' -> 'top')
 */
function getSide(placement: PopconfirmPlacement): PopconfirmSide {
  return placement.split('-')[0] as PopconfirmSide;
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
 * Arrow position per side; the arrow points at the trigger
 */
const arrowStyles: Record<PopconfirmSide, string> = {
  top: 'bottom-[-5px] left-1/2 -translate-x-1/2 border-r border-b',
  bottom: 'top-[-5px] left-1/2 -translate-x-1/2 border-l border-t',
  left: 'right-[-5px] top-1/2 -translate-y-1/2 border-t border-r',
  right: 'left-[-5px] top-1/2 -translate-y-1/2 border-b border-l',
};

/**
 * Default warning icon (Ant Design style)
 */
const WarningIcon = (): JSX.Element => (
  <svg className="w-4 h-4 text-yellow-500" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
  </svg>
);

/**
 * AntdPopconfirm component
 * Renders a positioned confirmation popover with Ant Design styling
 */
export const AntdPopconfirm = memo(
  forwardRef<HTMLDivElement, IAdapterPopconfirmProps>(function AntdPopconfirm(props, ref) {
    const {
      message,
      title,
      confirmText = 'OK',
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
        const insidePopover = popoverRef.current?.contains(target) ?? false;
        const onTrigger = triggerRef.current?.contains(target) ?? false;
        if (insidePopover || onTrigger) {return;}
        onCancel();
      };

      document.addEventListener('mousedown', handleMouseDown);
      return (): void => { document.removeEventListener('mousedown', handleMouseDown); };
    }, [isVisible, closeOnClickOutside, onCancel, triggerRef]);

    // Trap focus in the popover, starting on the confirm button
    useFocusTrap(popoverRef, {
      enabled: isVisible,
      initialFocus: '[data-antd-popconfirm-confirm]',
      returnFocus: false,
    });

    // Give focus back to the trigger once the popover closes
    useEffect((): (() => void) | undefined => {
      if (!isVisible) {return undefined;}
      const trigger = triggerRef.current;
      return (): void => {
        trigger?.focus();
      };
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

    const displayIcon = icon ?? <WarningIcon />;

    return (
      <div
        ref={ref}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={messageId}
        data-testid={testId}
        className={cn(
          'of-antd-popconfirm-wrapper',
          'fixed z-[1050] transition-opacity duration-150',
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
            'of-antd-popconfirm',
            'relative bg-white rounded-lg shadow-lg border border-gray-200 dark:bg-[#1f1f1f] dark:border-[#424242]',
            'p-3 min-w-[180px] max-w-[280px]',
            'transition-transform duration-150',
            isVisible && !isExiting ? 'scale-100' : 'scale-95',
            className
          )}
        >
          {showArrow && (
            <span
              aria-hidden="true"
              className={cn(
                'of-antd-popconfirm-arrow',
                'absolute w-2.5 h-2.5 rotate-45 bg-white border-gray-200 dark:bg-[#1f1f1f] dark:border-[#424242]',
                arrowStyles[getSide(actualPlacement)]
              )}
            />
          )}

          <div className="of-antd-popconfirm-inner flex gap-2">
            {isRenderable(displayIcon) && (
              <span className="of-antd-popconfirm-icon flex-shrink-0 mt-0.5">
                {displayIcon}
              </span>
            )}

            <div className="of-antd-popconfirm-message flex-1">
              {title && (
                <h4
                  id={titleId}
                  className="of-antd-popconfirm-title text-sm font-medium text-gray-900 dark:text-white/85 mb-1"
                >
                  {title}
                </h4>
              )}
              <p
                id={messageId}
                className="of-antd-popconfirm-description text-sm text-gray-500 dark:text-white/45"
              >
                {message}
              </p>

              <div className="of-antd-popconfirm-buttons flex gap-2 justify-end mt-3">
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={loading}
                  className={cn(
                    'of-antd-btn of-antd-btn-sm',
                    'px-2 py-1 text-xs rounded',
                    'border border-gray-300 dark:border-[#424242]',
                    'text-gray-700 bg-white dark:text-white/85 dark:bg-transparent',
                    'hover:text-blue-500 hover:border-blue-500 dark:hover:text-[#3c89e8] dark:hover:border-[#3c89e8]',
                    'transition-colors disabled:opacity-50'
                  )}
                >
                  {cancelText}
                </button>

                <button
                  data-antd-popconfirm-confirm=""
                  type="button"
                  onClick={(): void => { void handleConfirm(); }}
                  disabled={loading}
                  className={cn(
                    'of-antd-btn of-antd-btn-sm',
                    'px-2 py-1 text-xs font-medium rounded',
                    'transition-colors disabled:opacity-50',
                    confirmVariant === 'danger'
                      ? 'bg-red-500 text-white hover:bg-red-600 dark:bg-[#dc4446] dark:hover:bg-[#e86e6b]'
                      : 'bg-blue-500 text-white hover:bg-blue-600 dark:bg-[#1668dc] dark:hover:bg-[#3c89e8]'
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

AntdPopconfirm.displayName = 'AntdPopconfirm';
