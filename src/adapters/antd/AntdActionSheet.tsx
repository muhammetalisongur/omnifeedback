/**
 * AntdActionSheet - Ant Design adapter action sheet component
 * Tailwind action sheet in Ant Design colors, laid out like a mobile action sheet
 */

import { memo, forwardRef, useId, useRef, useCallback } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterActionSheetProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * AntdActionSheet component
 * Renders an action sheet with Ant Design styling
 */
export const AntdActionSheet = memo(
  forwardRef<HTMLDivElement, IAdapterActionSheetProps>(function AntdActionSheet(props, ref) {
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
          'of-antd-action-sheet-wrapper',
          'fixed inset-0 z-[1000]',
          'transition-opacity duration-300',
          isVisible && !isExiting ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={style}
      >
        {/* Backdrop */}
        <div
          className={cn(
            'of-antd-action-sheet-mask',
            'absolute inset-0 bg-black/45 dark:bg-black/65',
            'transition-opacity duration-300',
            isVisible && !isExiting ? 'opacity-100' : 'opacity-0'
          )}
          onClick={handleBackdropClick}
        />

        {/* Sheet */}
        <div
          ref={sheetRef}
          className={cn(
            'of-antd-action-sheet',
            'absolute bottom-0 left-0 right-0 p-2',
            'flex flex-col max-h-[85vh]',
            'transition-transform duration-300 ease-out',
            isVisible && !isExiting ? 'translate-y-0' : 'translate-y-full',
            className
          )}
        >
          {/* Actions container */}
          <div className="of-antd-action-sheet-content bg-white dark:bg-[#1f1f1f] rounded-xl min-h-0 overflow-y-auto overscroll-contain mb-2">
            {/* Header */}
            {(title ?? description) && (
              <div className="of-antd-action-sheet-header px-4 py-3 border-b border-gray-100 text-center bg-gray-50 dark:border-[#303030] dark:bg-[#141414]">
                {title && (
                  <h3
                    id={titleId}
                    className="of-antd-action-sheet-title text-sm font-medium text-gray-500 dark:text-white/45"
                  >
                    {title}
                  </h3>
                )}
                {description && (
                  <p id={descriptionId} className="of-antd-action-sheet-message text-xs text-gray-400 dark:text-white/45 mt-1">
                    {description}
                  </p>
                )}
              </div>
            )}

            {/* Action items */}
            <div className="of-antd-action-sheet-button-list">
              {actions.map((action, index) => (
                <button
                  key={action.key}
                  type="button"
                  onClick={(): void => { handleActionClick(action.key, action.disabled); }}
                  disabled={action.disabled}
                  className={cn(
                    'of-antd-action-sheet-button',
                    'w-full flex items-center justify-center gap-3 px-4 py-3',
                    'text-center text-base',
                    'transition-colors',
                    index > 0 && 'border-t border-gray-100 dark:border-[#303030]',
                    action.destructive
                      ? 'text-red-500 dark:text-[#dc4446]'
                      : 'text-blue-500 dark:text-[#3c89e8]',
                    action.disabled
                      ? 'opacity-40 cursor-not-allowed'
                      : 'hover:bg-gray-50 active:bg-gray-100 dark:hover:bg-white/5 dark:active:bg-white/10'
                  )}
                >
                  {isRenderable(action.icon) && (
                    <span className="of-antd-action-sheet-button-icon w-5 h-5">
                      {action.icon}
                    </span>
                  )}
                  <span>{action.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Cancel button */}
          {showCancel && (
            <button
              type="button"
              onClick={(): void => { onSelect(null); }}
              className={cn(
                'of-antd-action-sheet-cancel',
                'w-full px-4 py-3 rounded-xl',
                'bg-white dark:bg-[#1f1f1f]',
                'text-center text-base font-medium',
                'text-blue-500 dark:text-[#3c89e8]',
                'transition-colors',
                'hover:bg-gray-50 active:bg-gray-100 dark:hover:bg-white/5 dark:active:bg-white/10'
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

AntdActionSheet.displayName = 'AntdActionSheet';
