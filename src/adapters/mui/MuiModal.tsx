/**
 * MuiModal - Material UI adapter modal component
 * Material Design dialog with elevation and proper focus management
 */

import { memo, forwardRef, useRef, useCallback, useId, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import type { IAdapterModalProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Size styles for modal (MUI dialog widths)
 */
const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-full h-full m-0 rounded-none',
};

/**
 * MuiModal component
 * Renders a modal dialog with Material Design styling
 */
export const MuiModal = memo(
  forwardRef<HTMLDivElement, IAdapterModalProps>(function MuiModal(props, ref): JSX.Element {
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
          'fixed inset-0 flex p-4',
          // MUI Modal backdrop
          'bg-black/50',
          'transition-opacity duration-225',
          centered && scrollBehavior !== 'outside' ? 'items-center justify-center' : 'items-start justify-center',
          !centered && 'pt-20',
          // Outside scrolling: the fixed layer scrolls, so tall content stays reachable
          scrollBehavior === 'outside' && 'overflow-y-auto',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{ zIndex: 1300, ...style }}
        onClick={handleBackdropClick}
      >
        <div
          ref={modalRef}
          className={cn(
            // MUI Paper/Dialog styling
            'relative w-full bg-white dark:bg-gray-900',
            'rounded-sm shadow-2xl',
            'flex flex-col',
            // MUI-style transitions
            'transition-all duration-225 ease-out',
            isVisible && !isExiting ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
            scrollBehavior === 'inside' && 'max-h-[90vh]',
            // Centered while short, top-aligned once taller than the viewport
            scrollBehavior === 'outside' && centered && 'my-auto',
            sizeStyles[size],
            className
          )}
          onClick={(e): void => e.stopPropagation()}
        >
          {/* Header - MUI DialogTitle */}
          {header !== undefined
            ? header
            : isRenderable(title) && (
                <div className="flex items-center justify-between px-6 py-4">
                  <h2
                    id={titleId}
                    className="text-xl font-medium text-gray-900 dark:text-gray-100"
                  >
                    {title}
                  </h2>
                  {closable && (
                    <button
                      type="button"
                      onClick={onRequestClose}
                      className={cn(
                        'p-2 -mr-2 rounded-full',
                        'text-gray-500 dark:text-gray-400',
                        'hover:bg-gray-100 dark:hover:bg-gray-800',
                        'transition-colors duration-150'
                      )}
                      aria-label="Close modal"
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

          {/* Close button when there is no title row to hold it */}
          {closable && !hasTitleRow && (
            <div className="absolute top-3 right-3 z-10">
              <button
                type="button"
                onClick={onRequestClose}
                className={cn(
                  'p-2 -mr-2 rounded-full',
                  'text-gray-500 dark:text-gray-400',
                  'hover:bg-gray-100 dark:hover:bg-gray-800',
                  'transition-colors duration-150'
                )}
                aria-label="Close modal"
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
            </div>
          )}

          {/* Content - MUI DialogContent */}
          <div
            className={cn(
              'flex-1 px-6 py-2',
              scrollBehavior === 'inside' && 'overflow-y-auto',
              'text-gray-600 dark:text-gray-400'
            )}
          >
            {content}
          </div>

          {/* Footer - MUI DialogActions */}
          {footer !== undefined && footer !== null && (
            <div className="flex justify-end gap-2 px-6 py-4">
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  })
);

MuiModal.displayName = 'MuiModal';
