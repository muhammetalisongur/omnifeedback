/**
 * SheetContainer - Container for rendering sheets via portal
 * Subscribes to FeedbackStore and renders active sheets
 */

import { memo, useCallback } from 'react';
import { createFeedbackPortal, FeedbackLayer } from '../../utils/portal';
import { Z_INDEX } from '../../utils/constants';
import { useFeedbackStore } from '../../core/FeedbackStore';
import { useFeedbackContext } from '../../providers/FeedbackContext';
import { useAdapter } from '../../hooks/useAdapter';
import { Sheet } from './Sheet';
import type { ISheetOptions } from '../../core/types';
import { pickDefined } from '../../utils/pickDefined';
import type { IAdapterSheetProps, IAdapterActionSheetProps } from '../../adapters/types';

/**
 * SheetContainer component
 * Renders all active sheets using React portal
 *
 * @example
 * ```tsx
 * // Typically used inside FeedbackProvider
 * <FeedbackProvider>
 *   <App />
 *   <SheetContainer />
 * </FeedbackProvider>
 * ```
 */
export const SheetContainer = memo(function SheetContainer() {
  const { manager } = useFeedbackContext();
  const { adapter } = useAdapter();
  const items = useFeedbackStore((state) => state.items);

  // Filter sheet items
  const sheets = Array.from(items.values()).filter(
    (item) => item.type === 'sheet' && item.status !== 'removed'
  );

  /**
   * Handle sheet close request. The manager calls the item's onClose once
   * when the sheet starts leaving.
   */
  const handleClose = useCallback(
    (id: string) => {
      manager.remove(id);
    },
    [manager]
  );

  // Don't render if no sheets or SSR
  if (sheets.length === 0 || typeof document === 'undefined') {
    return null;
  }

  return createFeedbackPortal(
    <>
      {sheets.map((item, index) => {
        const options = item.options as ISheetOptions;
        // Action sheets from useSheet().showActions use the theme's own
        // action sheet; Cancel, Escape and the backdrop go through onClose
        if (adapter && options.actionSheet) {
          const AdapterActionSheet = adapter.ActionSheetComponent;
          const sheet = options.actionSheet;
          const actionSheetProps: IAdapterActionSheetProps = {
            actions: sheet.actions,
            showCancel: sheet.showCancel,
            cancelText: sheet.cancelText,
            status: item.status,
            onSelect: (key) => {
              if (key === null) {
                handleClose(item.id);
              } else {
                sheet.onSelect(key);
              }
            },
            ...pickDefined(sheet, ['title', 'description']),
            ...pickDefined(options, ['className', 'style', 'testId']),
          };
          return (
            <FeedbackLayer key={item.id} layer="sheet" zIndex={Z_INDEX.SHEET + index}>
              <AdapterActionSheet {...actionSheetProps} />
            </FeedbackLayer>
          );
        }

        if (adapter) {
          const AdapterSheet = adapter.SheetComponent;
          const adapterProps: IAdapterSheetProps = {
            content: options.content,
            snapPoints: options.snapPoints ?? [50, 90],
            defaultSnapPoint: options.defaultSnapPoint ?? 0,
            closeOnBackdropClick: options.closeOnBackdropClick ?? true,
            showHandle: options.showHandle ?? true,
            currentSnapIndex: options.defaultSnapPoint ?? 0,
            status: item.status,
            onRequestClose: () => handleClose(item.id),
            ...(options.title !== undefined && { title: options.title }),
            ...(options.className !== undefined && { className: options.className }),
            ...(options.style !== undefined && { style: options.style }),
            ...(options.testId !== undefined && { testId: options.testId }),
            ...pickDefined(options, ['closeOnEscape', 'dismissThreshold', 'dismissVelocity']),
            ...(options.onSnapPointChange !== undefined && { onSnapChange: options.onSnapPointChange }),
          };
          return (
            <FeedbackLayer key={item.id} layer="sheet" zIndex={Z_INDEX.SHEET + index}>
              <AdapterSheet {...adapterProps} />
            </FeedbackLayer>
          );
        }

        return (
          <FeedbackLayer key={item.id} layer="sheet" zIndex={Z_INDEX.SHEET + index}>
            <Sheet
              content={options.content}
              status={item.status}
              onRequestClose={() => handleClose(item.id)}
              testId={options.testId ?? `sheet-${item.id}`}
              {...(options.title !== undefined && { title: options.title })}
              {...(options.snapPoints !== undefined && { snapPoints: options.snapPoints })}
              {...(options.defaultSnapPoint !== undefined && { defaultSnapPoint: options.defaultSnapPoint })}
              {...(options.closeOnBackdropClick !== undefined && { closeOnBackdropClick: options.closeOnBackdropClick })}
              {...(options.showHandle !== undefined && { showHandle: options.showHandle })}
              {...(options.className !== undefined && { className: options.className })}
              {...(options.style !== undefined && { style: options.style })}
              {...pickDefined(options, ['closeOnEscape', 'dismissThreshold', 'dismissVelocity', 'onSnapPointChange'])}
            />
          </FeedbackLayer>
        );
      })}
    </>,
    document.body
  );
});

SheetContainer.displayName = 'SheetContainer';
