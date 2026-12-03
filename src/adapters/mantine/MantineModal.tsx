/**
 * MantineModal - Mantine adapter modal component
 * Styled with Mantine color variables and design patterns
 */

import { memo, forwardRef, useRef, useCallback, useId } from 'react';
import { cn } from '../../utils/cn';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import type { IAdapterModalProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Size styles for modal
 */
const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-full h-full m-0 rounded-none',
};

/**
 * MantineModal component
 * Renders a modal dialog with Mantine styling
 */
export const MantineModal = memo(
  forwardRef<HTMLDivElement, IAdapterModalProps>(function MantineModal(props, ref) {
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
          'bg-[color-mix(in_srgb,var(--mantine-color-dark-9)_50%,transparent)] backdrop-blur-sm',
          'transition-opacity duration-200',
          centered && scrollBehavior !== 'outside' ? 'items-center justify-center' : 'items-start justify-center',
          !centered && 'pt-20',
          // Outside scrolling: the fixed layer scrolls, so tall content stays reachable
          scrollBehavior === 'outside' && 'overflow-y-auto',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{ zIndex: 'var(--mantine-z-index-modal)', ...style }}
        onClick={handleBackdropClick}
      >
        <div
          ref={modalRef}
          className={cn(
            'relative w-full bg-white dark:bg-[var(--mantine-color-dark-7)]',
            'rounded-md shadow-xl',
            'flex flex-col',
            'transition-all duration-200',
            isVisible && !isExiting ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
            scrollBehavior === 'inside' && 'max-h-[90vh]',
            // Centered while short, top-aligned once taller than the viewport
            scrollBehavior === 'outside' && centered && 'my-auto',
            sizeStyles[size],
            className
          )}
          onClick={(e: React.MouseEvent): void => { e.stopPropagation(); }}
        >
          {/* Header */}
          {header !== undefined
            ? header
            : isRenderable(title) && (
                <div className="flex items-center justify-between p-4 border-b border-[var(--mantine-color-gray-3)] dark:border-[var(--mantine-color-dark-4)]">
                  <h2
                    id={titleId}
                    className="text-lg font-semibold text-[var(--mantine-color-gray-9)] dark:text-[var(--mantine-color-gray-0)] font-[var(--mantine-font-family)]"
                  >
                    {title}
                  </h2>
                  {closable && (
                    <button
                      type="button"
                      onClick={onRequestClose}
                      className="p-1 rounded hover:bg-[var(--mantine-color-gray-1)] dark:hover:bg-[var(--mantine-color-dark-5)] transition-colors"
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
                className="p-1 rounded hover:bg-[var(--mantine-color-gray-1)] dark:hover:bg-[var(--mantine-color-dark-5)] transition-colors"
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

          {/* Content */}
          <div className={cn('flex-1 p-4', scrollBehavior === 'inside' && 'overflow-y-auto')}>
            {content}
          </div>

          {/* Footer */}
          {footer !== undefined && footer !== null && (
            <div className="p-4 border-t border-[var(--mantine-color-gray-3)] dark:border-[var(--mantine-color-dark-4)] bg-[var(--mantine-color-gray-0)] dark:bg-[var(--mantine-color-dark-6)] rounded-b-md">
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  })
);

MantineModal.displayName = 'MantineModal';
