/**
 * AntdConfirm - Ant Design adapter confirm dialog component
 * Tailwind dialog styled after Ant Design Modal.confirm
 */

import { memo, forwardRef, useEffect, useId, useRef, useState, useCallback, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterConfirmProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Default warning icon (Ant Design style)
 */
const WarningIcon = (): JSX.Element => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
  </svg>
);

/**
 * AntdConfirm component
 * Renders a confirmation dialog with Ant Design styling
 */
export const AntdConfirm = memo(
  forwardRef<HTMLDivElement, IAdapterConfirmProps>(function AntdConfirm(props, ref) {
    const {
      message,
      title = 'Confirm',
      confirmText = 'OK',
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

    const [pending, setPending] = useState(false);
    const loading = pending || confirmLoading;
    const confirmButtonRef = useRef<HTMLButtonElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    const isVisible = status === 'visible' || status === 'entering';
    const isExiting = status === 'exiting';
    const titleId = useId();
    const messageId = useId();

    useFocusTrap(dialogRef, { enabled: isVisible });
    useScrollLock(isVisible);

    useEffect((): void => {
      if (isVisible) {
        confirmButtonRef.current?.focus();
      }
    }, [isVisible]);

    // Escape closes only the topmost open layer (modals, drawers, dialogs)
    useEscapeLayer(isVisible, true, onCancel);

    const handleConfirm = useCallback(async (): Promise<void> => {
      setPending(true);
      try {
        await onConfirm();
      } finally {
        setPending(false);
      }
    }, [onConfirm]);

    const displayIcon = icon ?? (
      <span className={confirmVariant === 'danger' ? 'text-red-500' : 'text-yellow-500'}>
        <WarningIcon />
      </span>
    );

    return (
      <div
        ref={ref}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        data-testid={testId}
        className={cn(
          'of-antd-confirm-wrapper',
          'fixed inset-0 flex items-center justify-center p-4',
          'bg-black/45 dark:bg-black/65',
          'transition-opacity duration-200',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{ zIndex: 1000, ...style }}
        onClick={onCancel}
      >
        <div
          ref={dialogRef}
          className={cn(
            'of-antd-confirm',
            'relative w-full max-w-md bg-white dark:bg-[#1f1f1f]',
            'rounded-lg shadow-xl p-6',
            'transition-all duration-200',
            isVisible && !isExiting ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
            className
          )}
          onClick={(e: React.MouseEvent): void => { e.stopPropagation(); }}
        >
          <div className="of-antd-confirm-body flex gap-4">
            {isRenderable(displayIcon) && (
              <div className="of-antd-confirm-icon shrink-0">{displayIcon}</div>
            )}

            <div className="of-antd-confirm-content flex-1">
              <h3
                id={titleId}
                className="of-antd-confirm-title text-base font-semibold text-gray-900 dark:text-white/85 mb-2"
              >
                {title}
              </h3>

              <div
                id={messageId}
                className="of-antd-confirm-message text-sm text-gray-500 dark:text-white/45"
              >
                {message}
              </div>
            </div>
          </div>

          <div className="of-antd-confirm-btns flex justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className={cn(
                'of-antd-btn of-antd-btn-default',
                'px-4 py-1.5 text-sm rounded-sm',
                'border border-gray-300 dark:border-[#424242]',
                'text-gray-700 bg-white dark:text-white/85 dark:bg-transparent',
                'hover:text-blue-500 hover:border-blue-500 dark:hover:text-[#3c89e8] dark:hover:border-[#3c89e8]',
                'transition-colors disabled:opacity-50'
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
                'of-antd-btn',
                'inline-flex items-center gap-2',
                'px-4 py-1.5 text-sm font-medium rounded-sm',
                'transition-colors disabled:opacity-50',
                confirmVariant === 'danger'
                  ? 'of-antd-btn-danger bg-red-500 text-white hover:bg-red-600 dark:bg-[#dc4446] dark:hover:bg-[#e86e6b]'
                  : 'of-antd-btn-primary bg-blue-500 text-white hover:bg-blue-600 dark:bg-[#1668dc] dark:hover:bg-[#3c89e8]'
              )}
            >
              {loading && (
                <svg
                  className="of-antd-btn-loading-icon w-3.5 h-3.5 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                  <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              )}
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    );
  })
);

AntdConfirm.displayName = 'AntdConfirm';
