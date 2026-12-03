/**
 * ShadcnModal - shadcn/ui adapter modal component
 * Styled like shadcn Dialog component
 */

import { memo, forwardRef, useRef, useCallback, useId, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import type { IAdapterModalProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Close icon component
 */
function CloseIcon({ className }: { className?: string }): JSX.Element {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/**
 * Size styles
 */
const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-full h-full',
};

/**
 * ShadcnModal component
 */
export const ShadcnModal = memo(
  forwardRef<HTMLDivElement, IAdapterModalProps>(function ShadcnModal(props, ref): JSX.Element {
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
        // The overlay and the layout wrapper cover the root, so a click
        // outside the panel never targets the root itself: close on any
        // click that does not land inside the panel.
        if (closeOnBackdropClick && !modalRef.current?.contains(e.target as Node)) {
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
        data-state={isVisible && !isExiting ? 'open' : 'closed'}
        className={cn(
          'fixed inset-0 z-50',
          'transition-opacity duration-200',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={style}
        onClick={handleBackdropClick}
      >
        {/* Overlay */}
        <div
          className={cn(
            'fixed inset-0 bg-black/80',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0'
          )}
          data-state={isVisible && !isExiting ? 'open' : 'closed'}
        />

        {/* Content */}
        <div
          className={cn(
            'fixed inset-0 flex p-4',
            centered && scrollBehavior !== 'outside' ? 'items-center justify-center' : 'items-start justify-center',
            !centered && 'pt-20',
            // Outside scrolling: the fixed layer scrolls, so tall content stays reachable
            scrollBehavior === 'outside' && 'overflow-y-auto'
          )}
        >
          <div
            ref={modalRef}
            data-state={isVisible && !isExiting ? 'open' : 'closed'}
            className={cn(
              'relative grid w-full gap-4 border bg-background p-6 shadow-lg',
              'duration-200 sm:rounded-lg',
              'data-[state=open]:animate-in data-[state=closed]:animate-out',
              'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
              'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
              scrollBehavior === 'inside' && 'max-h-[90vh] overflow-y-auto',
              // Centered while short, top-aligned once taller than the viewport
              scrollBehavior === 'outside' && centered && 'my-auto',
              sizeStyles[size],
              className
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            {header !== undefined
              ? header
              : isRenderable(title) && (
                  <div className="flex flex-col space-y-1.5 text-center sm:text-left">
                    <h2
                      id={titleId}
                      className="text-lg font-semibold leading-none tracking-tight"
                    >
                      {title}
                    </h2>
                  </div>
                )}

            {/* Content */}
            <div className="text-sm text-muted-foreground">{content}</div>

            {/* Footer */}
            {footer !== undefined && footer !== null && (
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">
                {footer}
              </div>
            )}

            {/* Close button */}
            {closable && (
              <button
                type="button"
                onClick={onRequestClose}
                className={cn(
                  'absolute right-4 top-4 rounded-xs opacity-70',
                  'ring-offset-background transition-opacity hover:opacity-100',
                  'focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2',
                  'disabled:pointer-events-none'
                )}
                aria-label="Close"
              >
                <CloseIcon className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  })
);

ShadcnModal.displayName = 'ShadcnModal';
