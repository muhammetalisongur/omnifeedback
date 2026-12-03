/**
 * ChakraDrawer - Chakra-style theme drawer component
 * Tailwind styling in the Chakra UI look with multiple placement options
 */

import { memo, forwardRef, useRef, useCallback, useId } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterDrawerProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Size styles for different drawer sizes (horizontal - Chakra UI sizing)
 */
const sizeStylesHorizontal = {
  sm: 'w-64',
  md: 'w-80',
  lg: 'w-96',
  xl: 'w-[32rem]',
  full: 'w-screen',
};

/**
 * Size styles for different drawer sizes (vertical)
 */
const sizeStylesVertical = {
  sm: 'h-48',
  md: 'h-64',
  lg: 'h-96',
  xl: 'h-[32rem]',
  full: 'h-screen',
};

/**
 * Placement styles
 */
const placementStyles = {
  left: 'left-0 top-0 bottom-0',
  right: 'right-0 top-0 bottom-0',
  top: 'top-0 left-0 right-0',
  bottom: 'bottom-0 left-0 right-0',
};

/**
 * Transform styles for animations
 */
const transformStyles = {
  left: { hidden: '-translate-x-full', visible: 'translate-x-0' },
  right: { hidden: 'translate-x-full', visible: 'translate-x-0' },
  top: { hidden: '-translate-y-full', visible: 'translate-y-0' },
  bottom: { hidden: 'translate-y-full', visible: 'translate-y-0' },
};

/**
 * ChakraDrawer component
 * Renders a drawer panel with Chakra UI styling
 */
export const ChakraDrawer = memo(
  forwardRef<HTMLDivElement, IAdapterDrawerProps>(function ChakraDrawer(props, ref) {
    const {
      title,
      content,
      placement = 'right',
      size = 'md',
      closable = true,
      closeOnBackdropClick = true,
      closeOnEscape = true,
      header,
      footer,
      status,
      onRequestClose,
      customSize,
      overlay = true,
      overlayOpacity,
      preventScroll = true,
      initialFocus,
      returnFocus,
      className,
      style,
      testId,
    } = props;

    const drawerRef = useRef<HTMLDivElement>(null);
    const isVisible = status === 'visible' || status === 'entering';
    const isExiting = status === 'exiting';
    const isHorizontal = placement === 'left' || placement === 'right';
    const titleId = `${useId()}-title`;
    // The built-in header carries the title; a custom header replaces it
    const hasTitleElement = header === undefined && Boolean(title);

    useFocusTrap(drawerRef, { enabled: isVisible, initialFocus, returnFocus });
    useScrollLock(preventScroll && isVisible);

    // Escape closes only the topmost open layer (modals, drawers, dialogs)
    useEscapeLayer(isVisible, closeOnEscape, onRequestClose);

    const handleBackdropClick = useCallback(
      (e: React.MouseEvent): void => {
        if (closeOnBackdropClick && e.target === e.currentTarget) {
          onRequestClose();
        }
      },
      [closeOnBackdropClick, onRequestClose]
    );

    const sizeStyles = isHorizontal ? sizeStylesHorizontal : sizeStylesVertical;
    const isOpen = isVisible && !isExiting;
    const customLength =
      customSize === undefined
        ? undefined
        : typeof customSize === 'number'
          ? `${String(customSize)}px`
          : customSize;
    const panelSizeStyle: React.CSSProperties | undefined =
      customLength === undefined
        ? undefined
        : isHorizontal
          ? { width: customLength }
          : { height: customLength };
    // Chakra's overlay is blackAlpha.600 (0.48) unless overlayOpacity is given
    const backdropStyle: React.CSSProperties = {
      ...(overlay && { backgroundColor: `rgba(0, 0, 0, ${String(overlayOpacity ?? 0.48)})` }),
      ...style,
    };

    return (
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={hasTitleElement ? titleId : undefined}
        data-testid={testId}
        className={cn(
          'chakra-drawer-overlay',
          'fixed inset-0 z-50',
          !overlay && 'pointer-events-none',
          'transition-opacity duration-200',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={backdropStyle}
        onClick={handleBackdropClick}
      >
        <div
          ref={drawerRef}
          className={cn(
            'chakra-drawer-content',
            'fixed bg-white dark:bg-gray-800',
            'shadow-xl flex flex-col',
            !overlay && isOpen && 'pointer-events-auto',
            'transition-transform duration-200 ease-out',
            placementStyles[placement],
            customLength === undefined && sizeStyles[size],
            isOpen ? transformStyles[placement].visible : transformStyles[placement].hidden,
            className
          )}
          style={panelSizeStyle}
          onClick={(e): void => { e.stopPropagation(); }}
        >
          {/* Header */}
          {header !== undefined
            ? header
            : isRenderable(title) && (
                <div className="chakra-drawer-header flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-600">
                  <h2
                    id={titleId}
                    className="text-lg font-semibold text-gray-900 dark:text-white"
                  >
                    {title}
                  </h2>
                  {closable && (
                    <button
                      type="button"
                      onClick={onRequestClose}
                      className={cn(
                        'chakra-drawer-close',
                        'p-2 rounded-md',
                        'hover:bg-gray-100 dark:hover:bg-gray-700',
                        'focus:outline-none focus:ring-2 focus:ring-blue-500',
                        'transition-colors'
                      )}
                      aria-label="Close drawer"
                    >
                      <svg
                        className="w-5 h-5 text-gray-500 dark:text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              )}

          {/* Content */}
          <div className="chakra-drawer-body flex-1 overflow-y-auto px-6 py-4">{content}</div>

          {/* Footer */}
          {footer !== undefined && footer !== null && (
            <div className="chakra-drawer-footer px-6 py-4 border-t border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900">
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  })
);

ChakraDrawer.displayName = 'ChakraDrawer';
