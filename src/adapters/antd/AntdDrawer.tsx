/**
 * AntdDrawer - Ant Design adapter drawer component
 * Tailwind drawer styled after the Ant Design Drawer
 */

import { memo, forwardRef, useId, useRef, useCallback } from 'react';
import { cn } from '../../utils/cn';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import type { IAdapterDrawerProps } from '../types';
import { isRenderable } from '../../utils/isRenderable';

/**
 * Size styles for horizontal drawers following Ant Design widths
 */
const sizeStylesHorizontal = {
  sm: 'w-64',
  md: 'w-80',
  lg: 'w-96',
  xl: 'w-[480px]',
  full: 'w-screen',
};

/**
 * Size styles for vertical drawers
 */
const sizeStylesVertical = {
  sm: 'h-48',
  md: 'h-64',
  lg: 'h-96',
  xl: 'h-[480px]',
  full: 'h-screen',
};

/**
 * Placement styles
 */
const placementStyles = {
  left: 'left-0 top-0 bottom-0',
  right: 'right-0 top-0 bottom-0',
  top: 'top-0 left-0 right-0',
  bottom: 'bottom-0 left-0 right-0',
};

/**
 * Transform styles for animations
 */
const transformStyles = {
  left: { hidden: '-translate-x-full', visible: 'translate-x-0' },
  right: { hidden: 'translate-x-full', visible: 'translate-x-0' },
  top: { hidden: '-translate-y-full', visible: 'translate-y-0' },
  bottom: { hidden: 'translate-y-full', visible: 'translate-y-0' },
};

/**
 * AntdDrawer component
 * Renders a drawer panel with Ant Design styling
 */
export const AntdDrawer = memo(
  forwardRef<HTMLDivElement, IAdapterDrawerProps>(function AntdDrawer(props, ref) {
    const {
      title,
      content,
      placement = 'right',
      size = 'md',
      closable = true,
      closeOnBackdropClick = true,
      closeOnEscape = true,
      header,
      footer,
      status,
      onRequestClose,
      customSize,
      overlay = true,
      overlayOpacity,
      preventScroll = true,
      initialFocus,
      returnFocus,
      className,
      style,
      testId,
    } = props;

    const drawerRef = useRef<HTMLDivElement>(null);
    const titleId = useId();
    const isVisible = status === 'visible' || status === 'entering';
    const isExiting = status === 'exiting';
    const isHorizontal = placement === 'left' || placement === 'right';

    useFocusTrap(drawerRef, { enabled: isVisible, initialFocus, returnFocus });
    useScrollLock(preventScroll && isVisible);

    // Escape closes only the topmost open layer (modals, drawers, dialogs)
    useEscapeLayer(isVisible, closeOnEscape, onRequestClose);

    const handleBackdropClick = useCallback(
      (e: React.MouseEvent): void => {
        if (closeOnBackdropClick && e.target === e.currentTarget) {
          onRequestClose();
        }
      },
      [closeOnBackdropClick, onRequestClose]
    );

    const sizeStyles = isHorizontal ? sizeStylesHorizontal : sizeStylesVertical;
    const open = isVisible && !isExiting;
    const customLength = typeof customSize === 'number' ? `${String(customSize)}px` : customSize;
    const panelStyle: React.CSSProperties | undefined =
      customLength === undefined
        ? undefined
        : isHorizontal
          ? { width: customLength, maxWidth: '100vw' }
          : { height: customLength, maxHeight: '100vh' };

    return (
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title && header === undefined ? titleId : undefined}
        data-testid={testId}
        className={cn(
          'of-antd-drawer-wrapper',
          'fixed inset-0 z-1000',
          overlay ? overlayOpacity === undefined && 'bg-black/45 dark:bg-black/65' : 'pointer-events-none',
          'transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{
          ...(overlay &&
            overlayOpacity !== undefined && {
              backgroundColor: `rgba(0, 0, 0, ${String(overlayOpacity)})`,
            }),
          ...style,
        }}
        onClick={handleBackdropClick}
      >
        <div
          ref={drawerRef}
          className={cn(
            'of-antd-drawer',
            'fixed bg-white dark:bg-[#1f1f1f]',
            'shadow-xl flex flex-col',
            'transition-transform duration-300 ease-out',
            placementStyles[placement],
            customLength === undefined && sizeStyles[size],
            !overlay && open && 'pointer-events-auto',
            open ? transformStyles[placement].visible : transformStyles[placement].hidden,
            className
          )}
          style={panelStyle}
          onClick={(e: React.MouseEvent): void => { e.stopPropagation(); }}
        >
          {/* Header */}
          {header !== undefined
            ? header
            : isRenderable(title) && (
                <div className="of-antd-drawer-header flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-[#303030]">
                  <h2
                    id={titleId}
                    className="of-antd-drawer-title text-base font-semibold text-gray-900 dark:text-white/85"
                  >
                    {title}
                  </h2>
                  {closable && (
                    <button
                      type="button"
                      onClick={onRequestClose}
                      className="of-antd-drawer-close p-1 -mr-1 text-gray-400 hover:text-gray-600 dark:text-white/45 dark:hover:text-white/85 rounded-sm transition-colors"
                      aria-label="Close drawer"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                      </svg>
                    </button>
                  )}
                </div>
              )}

          {/* Content */}
          <div className="of-antd-drawer-body flex-1 overflow-y-auto px-6 py-4 dark:text-white/85">
            {content}
          </div>

          {/* Footer */}
          {footer !== undefined && footer !== null && (
            <div className="of-antd-drawer-footer px-6 py-4 border-t border-gray-200 bg-gray-50 dark:border-[#303030] dark:bg-[#141414]">
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  })
);

AntdDrawer.displayName = 'AntdDrawer';
