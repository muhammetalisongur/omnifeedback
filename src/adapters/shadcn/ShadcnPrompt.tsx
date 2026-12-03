/**
 * ShadcnPrompt - shadcn/ui adapter prompt dialog component
 */

import { memo, forwardRef, useEffect, useRef, useState, useCallback, useId, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterPromptProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * ShadcnPrompt component
 */
export const ShadcnPrompt = memo(
  forwardRef<HTMLDivElement, IAdapterPromptProps>(function ShadcnPrompt(props, ref): JSX.Element {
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

    // Without autoFocus the trap starts on the title, not on the input
    useFocusTrap(dialogRef, {
      enabled: isVisible,
      initialFocus: autoFocus ? '[data-prompt-input]' : '[data-prompt-title]',
    });
    useScrollLock(isVisible);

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
        if (selectOnFocus && input.value) {
          input.select();
        }
      }, 0);
      return (): void => clearTimeout(timer);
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
      'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm',
      'ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium',
      'placeholder:text-muted-foreground',
      'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
      'disabled:cursor-not-allowed disabled:opacity-50',
      error && 'border-destructive focus-visible:ring-destructive'
    );

    return (
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid={testId}
        data-state={isVisible && !isExiting ? 'open' : 'closed'}
        className={cn(
          'fixed inset-0 z-50',
          'transition-opacity duration-200',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={style}
        onClick={onCancel}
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
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <div
            ref={dialogRef}
            data-state={isVisible && !isExiting ? 'open' : 'closed'}
            className={cn(
              'relative grid w-full max-w-lg gap-4 border bg-background p-6 shadow-lg',
              'duration-200 sm:rounded-lg',
              'data-[state=open]:animate-in data-[state=closed]:animate-out',
              'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
              'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
              className
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Title */}
            <div className="flex flex-col space-y-1.5 text-center sm:text-left">
              <h2
                id={titleId}
                tabIndex={-1}
                data-prompt-title=""
                className="flex items-center justify-center gap-2 text-lg font-semibold leading-none tracking-tight outline-hidden sm:justify-start"
              >
                {isRenderable(icon) && <span className="shrink-0">{icon}</span>}
                {title}
              </h2>
              {isRenderable(message) && <p className="text-sm text-muted-foreground">{message}</p>}
            </div>

            {/* Input */}
            <div className="grid gap-2">
              {label && (
                <label htmlFor={inputId} className="text-sm font-medium leading-none">
                  {label}
                </label>
              )}
              {inputType === 'textarea' ? (
                <textarea
                  ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                  value={value}
                  onChange={(e) => onValueChange(e.target.value)}
                  id={inputId}
                  data-prompt-input=""
                  placeholder={placeholder}
                  rows={rows}
                  maxLength={maxLength}
                  required={required}
                  className={cn(inputClassName, 'min-h-[80px] py-2')}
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
                  id={inputId}
                  data-prompt-input=""
                  placeholder={placeholder}
                  maxLength={maxLength}
                  required={required}
                  className={inputClassName}
                  aria-invalid={!!error}
                  aria-describedby={error ? errorId : undefined}
                />
              )}

              {error && (
                <p id={errorId} className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </div>

            {/* Buttons */}
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className={cn(
                  'mt-2 sm:mt-0 inline-flex h-10 items-center justify-center rounded-md',
                  'border border-input bg-background px-4 py-2',
                  'text-sm font-medium ring-offset-background transition-colors',
                  'hover:bg-accent hover:text-accent-foreground',
                  'focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2',
                  'disabled:opacity-50'
                )}
              >
                {cancelText}
              </button>

              <button
                type="button"
                onClick={(): void => {
                  void handleConfirm();
                }}
                disabled={loading}
                className={cn(
                  'inline-flex h-10 items-center justify-center rounded-md px-4 py-2',
                  'bg-primary text-primary-foreground text-sm font-medium',
                  'ring-offset-background transition-colors hover:bg-primary/90',
                  'focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2',
                  'disabled:opacity-50'
                )}
              >
                {loading ? 'Loading...' : confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  })
);

ShadcnPrompt.displayName = 'ShadcnPrompt';
