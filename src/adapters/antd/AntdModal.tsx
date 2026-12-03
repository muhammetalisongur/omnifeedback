/**
 * AntdModal - Ant Design adapter modal component
 * Tailwind dialog styled after the Ant Design Modal
 */

import { memo, forwardRef, useRef, useCallback, useId } from 'react';
import { cn } from '../../utils/cn';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import type { IAdapterModalProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Size styles following Ant Design modal widths
 */
const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-full h-full m-0 rounded-none',
};

/**
 * AntdModal component
 * Renders a modal dialog with Ant Design styling
 */
export const AntdModal = memo(
  forwardRef<HTMLDivElement, IAdapterModalProps>(function AntdModal(props, ref) {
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
      preventScroll = true,
      initialFocus,
      returnFocus = true,
      centered = true,
      scrollBehavior = 'inside',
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
          'of-antd-modal-wrapper',
          'fixed inset-0 flex p-4',
          'bg-black/45 dark:bg-black/65',
          'transition-opacity duration-200',
          centered && scrollBehavior !== 'outside' ? 'items-center justify-center' : 'items-start justify-center',
          !centered && 'pt-24',
          // Outside scrolling: the fixed layer scrolls, so tall content stays reachable
          scrollBehavior === 'outside' && 'overflow-y-auto',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{ zIndex: 1000, ...style }}
        onClick={handleBackdropClick}
      >
        <div
          ref={modalRef}
          className={cn(
            'of-antd-modal',
            'relative w-full bg-white dark:bg-[#1f1f1f]',
            'rounded-lg shadow-xl dark:shadow-black/50',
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
                <div className="of-antd-modal-header flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-[#303030]">
                  <h2
                    id={titleId}
                    className="of-antd-modal-title text-base font-semibold text-gray-900 dark:text-white/85"
                  >
                    {title}
                  </h2>
                  {closable && (
                    <button
                      type="button"
                      onClick={onRequestClose}
                      className="of-antd-modal-close p-1 -mr-1 text-gray-400 hover:text-gray-600 dark:text-white/45 dark:hover:text-white/85 rounded-sm transition-colors"
                      aria-label="Close modal"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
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
                className="of-antd-modal-close p-1 -mr-1 text-gray-400 hover:text-gray-600 dark:text-white/45 dark:hover:text-white/85 rounded-sm transition-colors"
                aria-label="Close modal"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                </svg>
              </button>
            </div>
          )}

          {/* Content */}
          <div
            className={cn(
              'of-antd-modal-body flex-1 px-6 py-4 dark:text-white/85',
              scrollBehavior === 'inside' && 'overflow-y-auto'
            )}
          >
            {content}
          </div>

          {/* Footer */}
          {footer !== undefined && footer !== null && (
            <div className="of-antd-modal-footer px-6 py-3 border-t border-gray-200 bg-gray-50 dark:border-[#303030] dark:bg-[#141414] rounded-b-lg flex justify-end gap-2">
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  })
);

AntdModal.displayName = 'AntdModal';
