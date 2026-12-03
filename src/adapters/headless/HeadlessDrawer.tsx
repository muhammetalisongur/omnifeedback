/**
 * HeadlessDrawer - Headless adapter drawer component
 * Pure Tailwind CSS implementation with multiple placement options
 */

import { memo, forwardRef, useId, useRef, useCallback, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterDrawerProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Size styles for different drawer sizes
 */
const sizeStylesHorizontal = {
  sm: 'w-64',
  md: 'w-80',
  lg: 'w-96',
  xl: 'w-[32rem]',
  full: 'w-screen',
};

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
 * HeadlessDrawer component
 * Renders a drawer panel with Tailwind CSS styling
 */
export const HeadlessDrawer = memo(
  forwardRef<HTMLDivElement, IAdapterDrawerProps>(function HeadlessDrawer(props, ref): JSX.Element {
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
    const titleId = useId();
    const isVisible = status === 'visible' || status === 'entering';
    const isExiting = status === 'exiting';
    const isHorizontal = placement === 'left' || placement === 'right';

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
    const backdropStyle: React.CSSProperties = {
      ...(overlay && overlayOpacity !== undefined && {
        backgroundColor: `rgba(0, 0, 0, ${String(overlayOpacity)})`,
      }),
      ...style,
    };

    return (
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={header === undefined && title ? titleId : undefined}
        data-testid={testId}
        className={cn(
          'fixed inset-0 z-50',
          overlay ? ['backdrop-blur-sm', overlayOpacity === undefined && 'bg-black/50'] : 'pointer-events-none',
          'transition-opacity duration-300',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={backdropStyle}
        onClick={handleBackdropClick}
      >
        <div
          ref={drawerRef}
          className={cn(
            'fixed bg-white dark:bg-gray-900',
            'shadow-xl flex flex-col',
            !overlay && isVisible && !isExiting && 'pointer-events-auto',
            'transition-transform duration-300 ease-out',
            placementStyles[placement],
            customLength === undefined && sizeStyles[size],
            isVisible && !isExiting
              ? transformStyles[placement].visible
              : transformStyles[placement].hidden,
            className
          )}
          style={panelSizeStyle}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          {header !== undefined
            ? header
            : isRenderable(title) && (
                <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
                  <h2
                    id={titleId}
                    className="text-lg font-semibold text-gray-900 dark:text-gray-100"
                  >
                    {title}
                  </h2>
                  {closable && (
                    <button
                      type="button"
                      onClick={onRequestClose}
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      aria-label="Close drawer"
                    >
                      <svg
                        className="w-5 h-5"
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
          <div className="flex-1 overflow-y-auto p-4">{content}</div>

          {/* Footer */}
          {footer !== undefined && footer !== null && (
            <div className="p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  })
);

HeadlessDrawer.displayName = 'HeadlessDrawer';
