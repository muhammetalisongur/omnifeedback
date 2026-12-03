/**
 * MantinePrompt - Mantine adapter prompt dialog component
 * Styled with Mantine color variables and validation support
 */

import { memo, forwardRef, useEffect, useId, useRef, useState, useCallback } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterPromptProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * MantinePrompt component
 * Renders a prompt dialog for user input
 */
export const MantinePrompt = memo(
  forwardRef<HTMLDivElement, IAdapterPromptProps>(function MantinePrompt(props, ref) {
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
    const inputId = useId();
    const titleId = useId();
    const errorId = useId();
    const isVisible = status === 'visible' || status === 'entering';
    const isExiting = status === 'exiting';

    useFocusTrap(dialogRef, { enabled: isVisible, initialFocus: autoFocus ? undefined : '[data-prompt-cancel]' });
    useScrollLock(isVisible);

    // Focus (and optionally select) the input when visible
    useEffect((): (() => void) | undefined => {
      if (!isVisible || !autoFocus) {return undefined;}
      const timer = setTimeout((): void => {
        const input = inputRef.current;
        if (!input) {return;}
        input.focus();
        if (selectOnFocus) {
          input.select();
        }
      }, 10);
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
      'w-full px-3 py-2 rounded-md',
      'border border-[var(--mantine-color-gray-4)] dark:border-[var(--mantine-color-dark-4)]',
      'bg-white dark:bg-[var(--mantine-color-dark-6)]',
      'text-[var(--mantine-color-gray-9)] dark:text-[var(--mantine-color-gray-0)]',
      'placeholder:text-[var(--mantine-color-gray-5)] dark:placeholder:text-[var(--mantine-color-gray-5)]',
      'focus:outline-none focus:ring-2 focus:ring-[var(--mantine-color-blue-5)] focus:border-transparent',
      'transition-colors',
      'font-[var(--mantine-font-family)]',
      error && 'border-[var(--mantine-color-red-5)] focus:ring-[var(--mantine-color-red-5)]'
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
          'bg-[color-mix(in_srgb,var(--mantine-color-dark-9)_50%,transparent)] backdrop-blur-sm',
          'transition-opacity duration-200',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{ zIndex: 'var(--mantine-z-index-modal)', ...style }}
        onClick={onCancel}
      >
        <div
          ref={dialogRef}
          className={cn(
            'relative w-full max-w-md bg-white dark:bg-[var(--mantine-color-dark-7)]',
            'rounded-md shadow-xl p-6',
            'transition-all duration-200',
            isVisible && !isExiting ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
            className
          )}
          onClick={(e: React.MouseEvent): void => { e.stopPropagation(); }}
        >
          {/* Title */}
          <div className="flex items-center gap-2 mb-2">
            {isRenderable(icon) && (
              <span className="flex-shrink-0 text-[var(--mantine-color-blue-6)]">{icon}</span>
            )}
            <h2
              id={titleId}
              className="text-lg font-semibold text-[var(--mantine-color-gray-9)] dark:text-[var(--mantine-color-gray-0)] font-[var(--mantine-font-family)]"
            >
              {title}
            </h2>
          </div>

          {/* Message */}
          {isRenderable(message) && (
            <p className="text-[var(--mantine-color-gray-6)] dark:text-[var(--mantine-color-gray-4)] text-sm mb-4 font-[var(--mantine-font-family)]">
              {message}
            </p>
          )}

          {/* Input */}
          <div className="mb-4">
            {label && (
              <label
                htmlFor={inputId}
                className="block mb-1 text-sm font-medium text-[var(--mantine-color-gray-9)] dark:text-[var(--mantine-color-gray-0)] font-[var(--mantine-font-family)]"
              >
                {label}
                {required && (
                  <span className="ml-1 text-[var(--mantine-color-red-6)]" aria-hidden="true">
                    *
                  </span>
                )}
              </label>
            )}
            {inputType === 'textarea' ? (
              <textarea
                ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                value={value}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>): void => { onValueChange(e.target.value); }}
                id={inputId}
                placeholder={placeholder}
                rows={rows}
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
                onChange={(e: React.ChangeEvent<HTMLInputElement>): void => { onValueChange(e.target.value); }}
                onKeyDown={handleKeyDown}
                id={inputId}
                placeholder={placeholder}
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
                className="mt-2 text-sm text-[var(--mantine-color-red-6)] dark:text-[var(--mantine-color-red-4)] font-[var(--mantine-font-family)]"
              >
                {error}
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              data-prompt-cancel=""
              onClick={onCancel}
              disabled={loading}
              className={cn(
                'flex-1 px-4 py-2 rounded-md',
                'border border-[var(--mantine-color-gray-4)] dark:border-[var(--mantine-color-dark-4)]',
                'text-[var(--mantine-color-gray-7)] dark:text-[var(--mantine-color-gray-3)]',
                'hover:bg-[var(--mantine-color-gray-0)] dark:hover:bg-[var(--mantine-color-dark-6)]',
                'transition-colors disabled:opacity-50',
                'font-[var(--mantine-font-family)]'
              )}
            >
              {cancelText}
            </button>

            <button
              type="button"
              onClick={(): void => { void handleConfirm(); }}
              disabled={loading}
              className={cn(
                'flex-1 px-4 py-2 rounded-md font-medium',
                'bg-[var(--mantine-color-blue-6)] text-white hover:bg-[var(--mantine-color-blue-7)]',
                'transition-colors disabled:opacity-50',
                'font-[var(--mantine-font-family)]'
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

MantinePrompt.displayName = 'MantinePrompt';
