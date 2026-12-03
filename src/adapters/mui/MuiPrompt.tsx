/**
 * MuiPrompt - Material UI adapter prompt dialog component
 * Material Design text field and dialog styling with validation
 */

import { memo, forwardRef, useEffect, useId, useRef, useState, useCallback, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterPromptProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * MuiPrompt component
 * Renders a prompt dialog for user input with Material Design styling
 */
export const MuiPrompt = memo(
  forwardRef<HTMLDivElement, IAdapterPromptProps>(function MuiPrompt(props, ref): JSX.Element {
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
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    const isVisible = status === 'visible' || status === 'entering';
    const isExiting = status === 'exiting';

    const inputId = useId();
    const titleId = useId();
    const errorId = useId();

    // Without autoFocus the trap starts on the cancel button, not the input
    useFocusTrap(dialogRef, {
      enabled: isVisible,
      initialFocus: autoFocus ? '[data-mui-prompt-input]' : '[data-mui-prompt-cancel]',
    });
    useScrollLock(isVisible);

    // Focus (and optionally select) the input when visible
    useEffect(() => {
      if (!isVisible || !autoFocus) {
        return undefined;
      }
      const timer = setTimeout((): void => {
        const input = inputRef.current;
        if (!input) {
          return;
        }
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

    // MUI TextField outlined variant styling
    const inputClassName = cn(
      'w-full px-3.5 py-3 rounded-sm',
      'border-2',
      'bg-transparent',
      'text-gray-900 dark:text-gray-100',
      'placeholder:text-gray-500 dark:placeholder:text-gray-400',
      'transition-colors duration-150',
      'focus:outline-hidden',
      error
        ? 'border-red-500 focus:border-red-600'
        : isFocused
          ? 'border-blue-600 dark:border-blue-400'
          : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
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
            'relative w-full max-w-sm bg-white dark:bg-gray-900',
            'rounded-sm shadow-2xl',
            'transition-all duration-225 ease-out',
            isVisible && !isExiting ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
            className
          )}
          onClick={(e): void => e.stopPropagation()}
        >
          {/* Title - MUI DialogTitle */}
          <div className="flex items-center gap-3 px-6 pt-6 pb-2">
            {isRenderable(icon) && (
              <span className="shrink-0 text-blue-600 dark:text-blue-400">{icon}</span>
            )}
            <h2
              id={titleId}
              className="text-xl font-medium text-gray-900 dark:text-gray-100"
            >
              {title}
            </h2>
          </div>

          {/* Content - MUI DialogContent */}
          <div className="px-6 py-2">
            {/* Message */}
            {isRenderable(message) && (
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                {message}
              </p>
            )}

            {/* Input - MUI TextField */}
            <div className="relative">
              {label && (
                <label
                  htmlFor={inputId}
                  className={cn(
                    'block mb-1 text-xs font-medium',
                    error
                      ? 'text-red-600 dark:text-red-400'
                      : isFocused
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-gray-600 dark:text-gray-400'
                  )}
                >
                  {label}
                  {required && <span aria-hidden="true"> *</span>}
                </label>
              )}
              {inputType === 'textarea' ? (
                <textarea
                  ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                  value={value}
                  onChange={(e): void => onValueChange(e.target.value)}
                  onFocus={(): void => setIsFocused(true)}
                  onBlur={(): void => setIsFocused(false)}
                  id={inputId}
                  data-mui-prompt-input=""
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
                  onChange={(e): void => onValueChange(e.target.value)}
                  onFocus={(): void => setIsFocused(true)}
                  onBlur={(): void => setIsFocused(false)}
                  onKeyDown={handleKeyDown}
                  id={inputId}
                  data-mui-prompt-input=""
                  placeholder={placeholder}
                  maxLength={maxLength}
                  required={required}
                  className={inputClassName}
                  aria-invalid={!!error}
                  aria-describedby={error ? errorId : undefined}
                />
              )}

              {/* Error message - MUI FormHelperText */}
              {error && (
                <p
                  id={errorId}
                  className="mt-1 text-xs text-red-600 dark:text-red-400"
                >
                  {error}
                </p>
              )}
            </div>
          </div>

          {/* Actions - MUI DialogActions */}
          <div className="flex justify-end gap-2 px-6 pb-6 pt-4">
            <button
              type="button"
              data-mui-prompt-cancel=""
              onClick={onCancel}
              disabled={loading}
              className={cn(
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
              type="button"
              onClick={(): void => { void handleConfirm(); }}
              disabled={loading}
              className={cn(
                'px-4 py-2 min-w-[64px] rounded-sm',
                'text-sm font-medium uppercase tracking-wide',
                'bg-blue-600 text-white hover:bg-blue-700',
                'shadow-sm hover:shadow-md',
                'transition-all duration-150',
                'disabled:opacity-50'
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

MuiPrompt.displayName = 'MuiPrompt';
