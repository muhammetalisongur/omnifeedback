/**
 * AntdPrompt - Ant Design adapter prompt dialog component
 * Tailwind prompt dialog styled after the Ant Design Modal
 */

import { memo, forwardRef, useEffect, useId, useRef, useState, useCallback } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterPromptProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/** Delay before focusing the input, so the enter transition has started */
const AUTO_FOCUS_DELAY_MS = 10;

/**
 * AntdPrompt component
 * Renders a prompt dialog for user input with Ant Design styling
 */
export const AntdPrompt = memo(
  forwardRef<HTMLDivElement, IAdapterPromptProps>(function AntdPrompt(props, ref) {
    const {
      title,
      message,
      inputType = 'text',
      placeholder,
      confirmText = 'OK',
      cancelText = 'Cancel',
      value,
      onValueChange,
      error,
      onConfirm,
      onCancel,
      label,
      icon,
      rows = 4,
      autoFocus = true,
      selectOnFocus = false,
      maxLength,
      required,
      status,
      className,
      style,
      testId,
    } = props;

    const [loading, setLoading] = useState(false);
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    const isVisible = status === 'visible' || status === 'entering';
    const isExiting = status === 'exiting';

    const inputId = useId();
    const titleId = useId();
    const errorId = useId();
    const latestValueRef = useRef(value);
    latestValueRef.current = value;

    // Without autoFocus the trap focuses the title instead of the input
    useFocusTrap(dialogRef, {
      enabled: isVisible,
      initialFocus: autoFocus ? undefined : '[data-antd-prompt-title]',
    });
    useScrollLock(isVisible);

    // Focus (and optionally select) the input when visible
    useEffect((): (() => void) | undefined => {
      if (!isVisible || !autoFocus) {
        return undefined;
      }
      const timer = setTimeout((): void => {
        const input = inputRef.current;
        if (!input) {
          return;
        }
        input.focus();
        if (selectOnFocus && latestValueRef.current.length > 0) {
          input.select();
        }
      }, AUTO_FOCUS_DELAY_MS);
      return (): void => { clearTimeout(timer); };
    }, [isVisible, autoFocus, selectOnFocus]);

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

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent): void => {
        if (e.key === 'Enter' && inputType !== 'textarea' && !loading) {
          e.preventDefault();
          void handleConfirm();
        }
      },
      [inputType, loading, handleConfirm]
    );

    const inputClassName = cn(
      'of-antd-input',
      'w-full px-3 py-2 rounded-sm',
      'border border-gray-300 dark:border-[#424242]',
      'bg-white text-gray-900 dark:bg-[#141414] dark:text-white/85',
      'placeholder:text-gray-400 dark:placeholder:text-white/25',
      'focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500',
      'transition-colors',
      error && 'border-red-500 focus:border-red-500 focus:ring-red-500'
    );

    return (
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid={testId}
        className={cn(
          'of-antd-prompt-wrapper',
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
            'of-antd-prompt',
            'relative w-full max-w-md bg-white dark:bg-[#1f1f1f]',
            'rounded-lg shadow-xl',
            'transition-all duration-200',
            isVisible && !isExiting ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
            className
          )}
          onClick={(e: React.MouseEvent): void => { e.stopPropagation(); }}
        >
          {/* Header */}
          <div className="of-antd-prompt-header px-6 py-4 border-b border-gray-200 dark:border-[#303030]">
            <h2
              id={titleId}
              data-antd-prompt-title=""
              tabIndex={-1}
              className="of-antd-prompt-title flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-white/85 focus:outline-hidden"
            >
              {isRenderable(icon) && (
                <span className="of-antd-prompt-icon shrink-0 text-blue-500 dark:text-[#3c89e8]" aria-hidden="true">
                  {icon}
                </span>
              )}
              <span>{title}</span>
            </h2>
          </div>

          {/* Body */}
          <div className="of-antd-prompt-body px-6 py-4">
            {/* Message */}
            {isRenderable(message) && (
              <p className="of-antd-prompt-message text-sm text-gray-500 dark:text-white/45 mb-4">{message}</p>
            )}

            {/* Input */}
            <div className="of-antd-prompt-input">
              {label && (
                <label
                  htmlFor={inputId}
                  className="of-antd-form-item-label block mb-2 text-sm text-gray-900 dark:text-white/85"
                >
                  {required && (
                    <span className="mr-1 text-red-500" aria-hidden="true">
                      *
                    </span>
                  )}
                  {label}
                </label>
              )}
              {inputType === 'textarea' ? (
                <textarea
                  ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                  value={value}
                  onChange={(e): void => { onValueChange(e.target.value); }}
                  placeholder={placeholder}
                  rows={rows}
                  id={inputId}
                  maxLength={maxLength}
                  required={required}
                  className={inputClassName}
                  aria-invalid={!!error}
                  aria-describedby={error ? errorId : undefined}
                />
              ) : (
                <input
                  ref={inputRef as React.RefObject<HTMLInputElement>}
                  type={inputType}
                  value={value}
                  onChange={(e): void => { onValueChange(e.target.value); }}
                  onKeyDown={handleKeyDown}
                  placeholder={placeholder}
                  id={inputId}
                  maxLength={maxLength}
                  required={required}
                  className={inputClassName}
                  aria-invalid={!!error}
                  aria-describedby={error ? errorId : undefined}
                />
              )}

              {/* Error message */}
              {error && (
                <p
                  id={errorId}
                  className="of-antd-prompt-error mt-2 text-sm text-red-500"
                >
                  {error}
                </p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="of-antd-prompt-footer px-6 py-3 border-t border-gray-200 bg-gray-50 dark:border-[#303030] dark:bg-[#141414] rounded-b-lg flex justify-end gap-2">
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
              type="button"
              onClick={(): void => { void handleConfirm(); }}
              disabled={loading}
              className={cn(
                'of-antd-btn of-antd-btn-primary',
                'px-4 py-1.5 text-sm font-medium rounded-sm',
                'bg-blue-500 text-white hover:bg-blue-600 dark:bg-[#1668dc] dark:hover:bg-[#3c89e8]',
                'transition-colors disabled:opacity-50'
              )}
            >
              {loading ? 'Loading...' : confirmText}
            </button>
          </div>
        </div>
      </div>
    );
  })
);

AntdPrompt.displayName = 'AntdPrompt';
