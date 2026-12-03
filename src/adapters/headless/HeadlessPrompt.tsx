/**
 * HeadlessPrompt - Headless adapter prompt dialog component
 * Pure Tailwind CSS implementation with validation support
 */

import { memo, forwardRef, useEffect, useId, useRef, useState, useCallback, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterPromptProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/** Delay before focusing the input, after the focus trap's own initial focus */
const AUTO_FOCUS_DELAY_MS = 10;

/**
 * HeadlessPrompt component
 * Renders a prompt dialog for user input
 */
export const HeadlessPrompt = memo(
  forwardRef<HTMLDivElement, IAdapterPromptProps>(function HeadlessPrompt(props, ref): JSX.Element {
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
      required = false,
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
      initialFocus: autoFocus ? undefined : '[data-prompt-title]',
    });
    useScrollLock(isVisible);

    // Focus (and optionally select) the input when visible
    useEffect(() => {
      if (!isVisible || !autoFocus) {
        return undefined;
      }
      const timer = setTimeout(() => {
        const input = inputRef.current;
        if (!input) {
          return;
        }
        input.focus();
        if (selectOnFocus && latestValueRef.current.length > 0) {
          input.select();
        }
      }, AUTO_FOCUS_DELAY_MS);
      return () => clearTimeout(timer);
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
      'w-full px-3 py-2 rounded-lg',
      'border border-gray-300 dark:border-gray-600',
      'bg-white dark:bg-gray-800',
      'text-gray-900 dark:text-gray-100',
      'placeholder:text-gray-500 dark:placeholder:text-gray-400',
      'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
      'transition-colors',
      error && 'border-red-500 focus:ring-red-500'
    );

    return (
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid={testId}
        className={cn(
          'fixed inset-0 flex items-center justify-center p-4',
          'bg-black/50 backdrop-blur-sm',
          'transition-opacity duration-200',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{ zIndex: 10000, ...style }}
        onClick={onCancel}
      >
        <div
          ref={dialogRef}
          className={cn(
            'relative w-full max-w-md bg-white dark:bg-gray-900',
            'rounded-lg shadow-xl p-6',
            'transition-all duration-200',
            isVisible && !isExiting ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
            className
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Title */}
          <h2
            id={titleId}
            data-prompt-title=""
            tabIndex={-1}
            className={cn(
              'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 focus:outline-none',
              icon !== undefined && icon !== null && 'flex items-center gap-2'
            )}
          >
            {icon !== undefined && icon !== null && (
              <span className="flex-shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true">
                {icon}
              </span>
            )}
            <span>{title}</span>
          </h2>

          {/* Message */}
          {isRenderable(message) && (
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{message}</p>
          )}

          {/* Input */}
          <div className="mb-4">
            {label && (
              <label
                htmlFor={inputId}
                className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                {label}
                {required && (
                  <span className="ml-0.5 text-red-600 dark:text-red-400" aria-hidden="true">
                    *
                  </span>
                )}
              </label>
            )}
            {inputType === 'textarea' ? (
              <textarea
                ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                value={value}
                onChange={(e) => onValueChange(e.target.value)}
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
                onChange={(e) => onValueChange(e.target.value)}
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
              <p id={errorId} className="mt-2 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className={cn(
                'flex-1 px-4 py-2 rounded-lg',
                'border border-gray-300 dark:border-gray-600',
                'text-gray-700 dark:text-gray-300',
                'hover:bg-gray-50 dark:hover:bg-gray-800',
                'transition-colors disabled:opacity-50'
              )}
            >
              {cancelText}
            </button>

            <button
              type="button"
              onClick={() => void handleConfirm()}
              disabled={loading}
              className={cn(
                'flex-1 px-4 py-2 rounded-lg font-medium',
                'bg-blue-600 text-white hover:bg-blue-700',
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

HeadlessPrompt.displayName = 'HeadlessPrompt';
