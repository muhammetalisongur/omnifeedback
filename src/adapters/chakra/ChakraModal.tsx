/**
 * ChakraModal - Chakra UI adapter modal component
 * Chakra UI-specific styling with focus trap and scroll lock
 */

import { memo, forwardRef, useRef, useCallback, useId } from 'react';
import { cn } from '../../utils/cn';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import type { IAdapterModalProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Size styles for modal (Chakra UI sizing)
 */
const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-full h-full m-0 rounded-none',
};

/**
 * ChakraModal component
 * Renders a modal dialog with Chakra UI styling
 */
export const ChakraModal = memo(
  forwardRef<HTMLDivElement, IAdapterModalProps>(function ChakraModal(props, ref) {
    const {
      title,
      content,
      size = 'md',
      closable = true,
      closeOnBackdropClick = true,
      closeOnEscape = true,
      footer,
      header,
      status,
      onRequestClose,
      centered = true,
      scrollBehavior = 'inside',
      preventScroll = true,
      initialFocus,
      returnFocus = true,
      className,
      style,
      testId,
    } = props;

    const modalRef = useRef<HTMLDivElement>(null);
    // Unique per modal, so two open modals never share a title id
    const titleId = useId();
    const hasTitleRow = header === undefined && Boolean(title);
    const isVisible = status === 'visible' || status === 'entering';
    const isExiting = status === 'exiting';

    useFocusTrap(modalRef, { enabled: isVisible, initialFocus, returnFocus });
    useScrollLock(preventScroll && isVisible);

    // Escape closes only the topmost open modal
    useEscapeLayer(isVisible, closeOnEscape, onRequestClose);

    const handleBackdropClick = useCallback(
      (e: React.MouseEvent): void => {
        if (closeOnBackdropClick && e.target === e.currentTarget) {
          onRequestClose();
        }
      },
      [closeOnBackdropClick, onRequestClose]
    );

    return (
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={hasTitleRow ? titleId : undefined}
        data-testid={testId}
        className={cn(
          'chakra-modal-overlay',
          'fixed inset-0 flex p-4',
          // Chakra's blackAlpha.600 / blackAlpha.700
          'bg-black/48 dark:bg-black/60',
          'transition-opacity duration-150',
          centered && scrollBehavior !== 'outside' ? 'items-center justify-center' : 'items-start justify-center',
          !centered && 'pt-16',
          // Outside scrolling: the fixed layer scrolls, so tall content stays reachable
          scrollBehavior === 'outside' && 'overflow-y-auto',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{ zIndex: 1400, ...style }}
        onClick={handleBackdropClick}
      >
        <div
          ref={modalRef}
          className={cn(
            'chakra-modal-content',
            'relative w-full bg-white dark:bg-gray-800',
            'rounded-md shadow-xl',
            'flex flex-col',
            'transition-all duration-150',
            isVisible && !isExiting ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
            scrollBehavior === 'inside' && 'max-h-[85vh]',
            // Centered while short, top-aligned once taller than the viewport
            scrollBehavior === 'outside' && centered && 'my-auto',
            sizeStyles[size],
            className
          )}
          onClick={(e): void => { e.stopPropagation(); }}
        >
          {/* Header */}
          {header !== undefined
            ? header
            : isRenderable(title) && (
                <div className="chakra-modal-header flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-600">
                  <h2
                    id={titleId}
                    className="text-lg font-semibold text-gray-800 dark:text-white"
                  >
                    {title}
                  </h2>
                  {closable && (
                    <button
                      type="button"
                      onClick={onRequestClose}
                      className={cn(
                        'chakra-modal-close-btn',
                        'p-2 rounded-md',
                        'hover:bg-gray-100 dark:hover:bg-gray-700',
                        'focus:outline-hidden focus:ring-2 focus:ring-blue-500',
                        'transition-colors'
                      )}
                      aria-label="Close modal"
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

          {/* Close button when there is no title row to hold it */}
          {closable && !hasTitleRow && (
            <div className="absolute top-3 right-3 z-10">
              <button
                type="button"
                onClick={onRequestClose}
                className={cn(
                  'chakra-modal-close-btn',
                  'p-2 rounded-md',
                  'hover:bg-gray-100 dark:hover:bg-gray-700',
                  'focus:outline-hidden focus:ring-2 focus:ring-blue-500',
                  'transition-colors'
                )}
                aria-label="Close modal"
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
            </div>
          )}

          {/* Content */}
          <div className={cn('chakra-modal-body flex-1 px-6 py-4', scrollBehavior === 'inside' && 'overflow-y-auto')}>
            {content}
          </div>

          {/* Footer */}
          {footer !== undefined && footer !== null && (
            <div className="chakra-modal-footer px-6 py-4 border-t border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 rounded-b-md">
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  })
);

ChakraModal.displayName = 'ChakraModal';
