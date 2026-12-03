/**
 * MuiConfirm - Material UI adapter confirm dialog component
 * Material Design confirmation dialog with proper button styling
 */

import { memo, forwardRef, useEffect, useId, useRef, useState, useCallback, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterConfirmProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * MuiConfirm component
 * Renders a confirmation dialog with Material Design styling
 */
export const MuiConfirm = memo(
  forwardRef<HTMLDivElement, IAdapterConfirmProps>(function MuiConfirm(props, ref): JSX.Element {
    const {
      message,
      title = 'Confirm',
      confirmText = 'Confirm',
      cancelText = 'Cancel',
      confirmVariant = 'primary',
      icon,
      onConfirm,
      onCancel,
      confirmLoading = false,
      status,
      className,
      style,
      testId,
    } = props;

    const [loading, setLoading] = useState(confirmLoading);

    useEffect(() => {
      setLoading(confirmLoading);
    }, [confirmLoading]);
    const confirmButtonRef = useRef<HTMLButtonElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    const isVisible = status === 'visible' || status === 'entering';
    const isExiting = status === 'exiting';
    const titleId = useId();
    const messageId = useId();

    useFocusTrap(dialogRef, { enabled: isVisible });
    useScrollLock(isVisible);

    useEffect(() => {
      if (isVisible) {
        confirmButtonRef.current?.focus();
      }
    }, [isVisible]);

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
        aria-labelledby={titleId}
        aria-describedby={messageId}
        data-testid={testId}
        className={cn(
          'fixed inset-0 flex items-center justify-center p-4',
          'bg-black/50',
          'transition-opacity duration-225',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{ zIndex: 1300, ...style }}
        onClick={onCancel}
      >
        <div
          ref={dialogRef}
          className={cn(
            // MUI Dialog Paper
            'relative w-full max-w-sm bg-white dark:bg-gray-900',
            'rounded-sm shadow-2xl',
            'transition-all duration-225 ease-out',
            isVisible && !isExiting ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
            className
          )}
          onClick={(e): void => e.stopPropagation()}
        >
          {/* Content */}
          <div className="px-6 pt-6 pb-4">
            {isRenderable(icon) && (
              <div className="flex justify-center mb-4 text-gray-500">
                {icon}
              </div>
            )}

            <h2
              id={titleId}
              className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2"
            >
              {title}
            </h2>

            <div
              id={messageId}
              className="text-gray-600 dark:text-gray-400"
            >
              {message}
            </div>
          </div>

          {/* Actions - MUI DialogActions */}
          <div className="flex justify-end gap-2 px-6 pb-6">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className={cn(
                // MUI Button - text variant
                'px-4 py-2 min-w-[64px] rounded-sm',
                'text-sm font-medium uppercase tracking-wide',
                'text-blue-600 dark:text-blue-400',
                'hover:bg-blue-50 dark:hover:bg-blue-900/20',
                'transition-colors duration-150',
                'disabled:opacity-50'
              )}
            >
              {cancelText}
            </button>

            <button
              ref={confirmButtonRef}
              type="button"
              onClick={(): void => { void handleConfirm(); }}
              disabled={loading}
              aria-busy={loading || undefined}
              className={cn(
                // MUI Button - contained variant
                'px-4 py-2 min-w-[64px] rounded-sm',
                'text-sm font-medium uppercase tracking-wide',
                'transition-colors duration-150',
                'disabled:opacity-50',
                'shadow-sm hover:shadow-md',
                confirmVariant === 'danger'
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              )}
            >
              {/* MUI LoadingButton: spinner beside the label */}
              <span className="inline-flex items-center gap-2">
                {loading && (
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                )}
                {confirmText}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  })
);

MuiConfirm.displayName = 'MuiConfirm';
