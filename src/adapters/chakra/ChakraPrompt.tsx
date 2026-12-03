/**
 * ChakraPrompt - Chakra-style theme prompt dialog component
 * Tailwind styling in the Chakra UI look with validation support
 */

import { memo, forwardRef, useEffect, useRef, useState, useCallback, useId } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterPromptProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * ChakraPrompt component
 * Renders a prompt dialog for user input with Chakra UI styling
 */
export const ChakraPrompt = memo(
  forwardRef<HTMLDivElement, IAdapterPromptProps>(function ChakraPrompt(props, ref) {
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

    // useId gives ':r1:'-style ids; strip the colons so the input id also
    // works as the '#id' selector passed to the focus trap
    const baseId = `chakra-prompt-${useId().replace(/:/g, '')}`;
    const inputId = `${baseId}-input`;
    const titleId = `${baseId}-title`;
    const messageId = `${baseId}-message`;
    const errorId = `${baseId}-error`;

    // The trap focuses the input, or the least destructive button when
    // autoFocus is off (Chakra AlertDialog's leastDestructiveRef)
    useFocusTrap(dialogRef, {
      enabled: isVisible,
      initialFocus: autoFocus ? `#${inputId}` : '[data-chakra-prompt-cancel]',
    });
    useScrollLock(isVisible);

    // Focus (and optionally select) the input when shown
    useEffect((): (() => void) | undefined => {
      if (!isVisible || !autoFocus) {return undefined;}
      const timer = setTimeout((): void => {
        const input = inputRef.current;
        if (!input) {return;}
        input.focus();
        if (selectOnFocus) {
          input.select();
        }
      }, 0);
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
      'chakra-input',
      'w-full px-4 py-2 rounded-md',
      'border-2 border-gray-200 dark:border-gray-600',
      'bg-white dark:bg-gray-800',
      'text-gray-900 dark:text-white',
      'placeholder:text-gray-400 dark:placeholder:text-gray-500',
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
        aria-describedby={message ? messageId : undefined}
        data-testid={testId}
        className={cn(
          'chakra-prompt-overlay',
          'fixed inset-0 flex items-center justify-center p-4',
          'transition-opacity duration-150',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{ zIndex: 1400, backgroundColor: 'rgba(0, 0, 0, 0.48)', ...style }}
        onClick={onCancel}
      >
        <div
          ref={dialogRef}
          className={cn(
            'chakra-prompt-content',
            'relative w-full max-w-md bg-white dark:bg-gray-800',
            'rounded-md shadow-xl p-6',
            'transition-all duration-150',
            isVisible && !isExiting ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
            className
          )}
          onClick={(e): void => { e.stopPropagation(); }}
        >
          {/* Title */}
          <div className="chakra-prompt-header flex items-center gap-3 mb-2">
            {isRenderable(icon) && <span className="chakra-prompt-icon shrink-0 text-blue-500">{icon}</span>}
            <h2
              id={titleId}
              className="text-lg font-semibold text-gray-900 dark:text-white"
            >
              {title}
            </h2>
          </div>

          {/* Message */}
          {isRenderable(message) && (
            <p id={messageId} className="chakra-prompt-message text-gray-600 dark:text-gray-300 text-sm mb-4">{message}</p>
          )}

          {/* Input */}
          <div className="chakra-form-control mb-4">
            {label && (
              <label
                htmlFor={inputId}
                className="chakra-form-label block mb-2 text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                {label}
                {required && (
                  <span className="chakra-form-required-indicator ml-1 text-red-500" aria-hidden="true">
                    *
                  </span>
                )}
              </label>
            )}
            {inputType === 'textarea' ? (
              <textarea
                ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                id={inputId}
                value={value}
                onChange={(e): void => { onValueChange(e.target.value); }}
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
                id={inputId}
                type={inputType}
                maxLength={maxLength}
                required={required}
                value={value}
                onChange={(e): void => { onValueChange(e.target.value); }}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className={inputClassName}
                aria-invalid={!!error}
                aria-describedby={error ? errorId : undefined}
              />
            )}

            {/* Error message */}
            {error && (
              <p id={errorId} className="chakra-form-error mt-2 text-sm text-red-500 dark:text-red-400">
                {error}
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="chakra-prompt-footer flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              data-chakra-prompt-cancel=""
              className={cn(
                'chakra-btn chakra-btn-outline',
                'flex-1 px-4 py-2 rounded-md',
                'border-2 border-gray-300 dark:border-gray-500',
                'text-gray-700 dark:text-gray-200',
                'hover:bg-gray-100 dark:hover:bg-gray-700',
                'focus:outline-hidden focus:ring-2 focus:ring-gray-500 focus:ring-offset-2',
                'transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            >
              {cancelText}
            </button>

            <button
              type="button"
              onClick={(): void => { void handleConfirm(); }}
              disabled={loading}
              className={cn(
                'chakra-btn chakra-btn-primary',
                'flex-1 px-4 py-2 rounded-md font-medium',
                'bg-blue-500 text-white hover:bg-blue-600',
                'focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                'transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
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

ChakraPrompt.displayName = 'ChakraPrompt';
