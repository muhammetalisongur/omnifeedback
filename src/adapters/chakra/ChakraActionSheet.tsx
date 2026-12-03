/**
 * ChakraActionSheet - Chakra UI adapter action sheet component
 * Chakra UI-specific styling for iOS-style action lists
 */

import { memo, forwardRef, useId, useRef, useCallback, type JSX } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterActionSheetProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * ChakraActionSheet component
 * Renders an iOS-style action sheet with Chakra UI styling
 */
export const ChakraActionSheet = memo(
  forwardRef<HTMLDivElement, IAdapterActionSheetProps>(function ChakraActionSheet(props, ref) {
    const {
      title,
      description,
      actions,
      showCancel = true,
      cancelText = 'Cancel',
      onSelect,
      status,
      className,
      style,
      testId,
    } = props;

    const sheetRef = useRef<HTMLDivElement>(null);

    // Unique per instance, so two open sheets never share an id

    const titleId = useId();

    const descriptionId = useId();
    const isVisible = status === 'visible' || status === 'entering';
    const isExiting = status === 'exiting';

    useFocusTrap(sheetRef, { enabled: isVisible });
    useScrollLock(isVisible);

    // Only the topmost open layer reacts to Escape
    useEscapeLayer(isVisible, true, () => onSelect(null));

    const handleBackdropClick = useCallback((): void => {
      onSelect(null);
    }, [onSelect]);

    const handleActionClick = useCallback(
      (key: string, disabled?: boolean): void => {
        if (!disabled) {
          onSelect(key);
        }
      },
      [onSelect]
    );

    return (
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        data-testid={testId}
        className={cn(
          'chakra-modal-overlay',
          'fixed inset-0 z-50',
          'transition-opacity duration-200',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={style}
      >
        {/* Backdrop */}
        <div
          className={cn(
            'chakra-modal-overlay-bg',
            'absolute inset-0',
            'transition-opacity duration-200',
            isVisible && !isExiting ? 'opacity-100' : 'opacity-0'
          )}
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.48)' }}
          onClick={handleBackdropClick}
        />

        {/* Sheet */}
        <div
          ref={sheetRef}
          className={cn(
            'chakra-action-sheet',
            'absolute bottom-0 left-0 right-0 p-3',
            'flex flex-col max-h-[85vh]',
            'transition-transform duration-200 ease-out',
            isVisible && !isExiting ? 'translate-y-0' : 'translate-y-full',
            className
          )}
        >
          {/* Actions container */}
          <div className="chakra-action-sheet-content bg-white dark:bg-gray-700 rounded-xl min-h-0 overflow-y-auto overscroll-contain mb-2">
            {/* Header */}
            {(title ?? description) && (
              <div className="chakra-action-sheet-header px-4 py-3 border-b border-gray-200 dark:border-gray-600 text-center">
                {title && (
                  <h2
                    id={titleId}
                    className="text-sm font-semibold text-gray-500 dark:text-gray-400"
                  >
                    {title}
                  </h2>
                )}
                {description && (
                  <p id={descriptionId} className="text-xs text-gray-400 dark:text-gray-500 mt-1">{description}</p>
                )}
              </div>
            )}

            {/* Action items */}
            {actions.map((action, index): JSX.Element => (
              <button
                key={action.key}
                type="button"
                onClick={(): void => { handleActionClick(action.key, action.disabled); }}
                disabled={action.disabled}
                className={cn(
                  'chakra-menu-item',
                  'w-full flex items-center justify-center gap-3 px-4 py-3',
                  'text-center text-lg',
                  'transition-colors',
                  index > 0 && 'border-t border-gray-200 dark:border-gray-600',
                  action.destructive
                    ? 'text-red-500 dark:text-red-400'
                    : 'text-blue-500 dark:text-blue-400',
                  action.disabled
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-600 active:bg-gray-200 dark:active:bg-gray-500',
                  'focus:outline-hidden focus:bg-gray-100 dark:focus:bg-gray-600'
                )}
              >
                {isRenderable(action.icon) && <span className="chakra-menu-icon w-5 h-5">{action.icon}</span>}
                <span>{action.label}</span>
              </button>
            ))}
          </div>

          {/* Cancel button */}
          {showCancel && (
            <button
              type="button"
              onClick={(): void => { onSelect(null); }}
              className={cn(
                'chakra-btn chakra-btn-cancel',
                'w-full px-4 py-3 rounded-xl',
                'bg-white dark:bg-gray-700',
                'text-center text-lg font-semibold',
                'text-blue-500 dark:text-blue-400',
                'transition-colors',
                'hover:bg-gray-100 dark:hover:bg-gray-600 active:bg-gray-200 dark:active:bg-gray-500',
                'focus:outline-hidden focus:ring-2 focus:ring-blue-500'
              )}
            >
              {cancelText}
            </button>
          )}
        </div>
      </div>
    );
  })
);

ChakraActionSheet.displayName = 'ChakraActionSheet';
