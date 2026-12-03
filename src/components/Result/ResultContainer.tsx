/**
 * ResultContainer - renders the store's result items (useResult) as
 * full-screen overlays
 *
 * Each result is drawn by the Result component, which uses the provider
 * adapter's ResultComponent when there is one and the built-in markup
 * otherwise. The overlay adds what a programmatic result needs: a portal,
 * fixed positioning, a focus trap, scroll lock, a close button and Escape.
 */

import { memo, useCallback, useRef, type JSX } from 'react';
import { createFeedbackPortal } from '../../utils/portal';
import { useFeedbackStore } from '../../core/FeedbackStore';
import { useFeedbackContext } from '../../providers/FeedbackContext';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useEscapeLayer } from '../../hooks/useEscapeLayer';
import { useScrollLock } from '../../hooks/useScrollLock';
import { Z_INDEX } from '../../utils/constants';
import { cn } from '../../utils/cn';
import { CloseIcon } from '../Toast/icons';
import { Result } from './Result';
import type { IResultAction } from './types';
import type { IFeedbackItem, IResultActionOptions } from '../../core/types';
import { useShallow } from 'zustand/react/shallow';

/**
 * Props of one result overlay
 */
interface IResultOverlayProps {
  /** Store item */
  item: IFeedbackItem<'result'>;
  /** Stack position, raises the z-index of later results */
  index: number;
  /** Remove the item from the store */
  onDismiss: (id: string) => void;
}

/**
 * Wrap an action so that clicking it also closes the result
 */
function closingAction(action: IResultActionOptions, close: () => void): IResultAction {
  return {
    ...action,
    onClick: () => {
      action.onClick();
      close();
    },
  };
}

/**
 * One result shown over the page
 */
const ResultOverlay = memo(function ResultOverlay({
  item,
  index,
  onDismiss,
}: IResultOverlayProps): JSX.Element {
  const options = item.options;
  const testId = options.testId ?? `result-${item.id}`;
  const panelRef = useRef<HTMLDivElement>(null);
  const isOpen = item.status === 'entering' || item.status === 'visible';

  useFocusTrap(panelRef, { enabled: isOpen });
  useScrollLock(isOpen);

  /** Close by the user: tell the caller, then remove */
  const handleClose = useCallback(() => {
    options.onClose?.();
    onDismiss(item.id);
  }, [options, onDismiss, item.id]);

  /** Close after an action, without onClose (the action was the answer) */
  const closeAfterAction = useCallback(() => {
    onDismiss(item.id);
  }, [onDismiss, item.id]);

  // Escape closes only the topmost open layer (result, modal, sheet...)
  useEscapeLayer(isOpen, true, handleClose);

  return (
    <div
      data-testid={`${testId}-overlay`}
      className={cn(
        'fixed inset-0 flex items-center justify-center p-4',
        'bg-black/50 transition-opacity duration-200',
        isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      )}
      style={{ zIndex: Z_INDEX.RESULT + index }}
      data-of-layer="result"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={options.title}
        className={cn(
          'relative w-full max-w-lg max-h-full overflow-y-auto',
          'rounded-lg bg-white dark:bg-gray-900 shadow-xl outline-hidden'
        )}
      >
        <button
          type="button"
          aria-label="Close"
          data-testid={`${testId}-close`}
          onClick={handleClose}
          className={cn(
            'absolute top-3 right-3 p-1 rounded-md',
            'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200',
            'focus:outline-hidden focus:ring-2 focus:ring-blue-500'
          )}
        >
          <CloseIcon className="w-5 h-5" />
        </button>
        <Result
          status={options.status}
          title={options.title}
          testId={testId}
          {...(options.description !== undefined && { description: options.description })}
          {...(options.icon !== undefined && { icon: options.icon })}
          {...(options.extra !== undefined && { extra: options.extra })}
          {...(options.size !== undefined && { size: options.size })}
          {...(options.className !== undefined && { className: options.className })}
          {...(options.style !== undefined && { style: options.style })}
          {...(options.primaryAction !== undefined && {
            primaryAction: closingAction(options.primaryAction, closeAfterAction),
          })}
          {...(options.secondaryAction !== undefined && {
            secondaryAction: closingAction(options.secondaryAction, closeAfterAction),
          })}
        />
      </div>
    </div>
  );
});

/**
 * ResultContainer component
 * Renders every active result item via portal; mounted by FeedbackProvider
 */
export const ResultContainer = memo(function ResultContainer() {
  const { manager } = useFeedbackContext();

  const results = useFeedbackStore(useShallow(
    useCallback(
      (state) =>
        Array.from(state.items.values()).filter(
          (item): item is IFeedbackItem<'result'> =>
            item.type === 'result' && item.status !== 'removed'
        ),
      []
    )
  ));

  const handleDismiss = useCallback(
    (id: string) => {
      manager.remove(id);
    },
    [manager]
  );

  if (results.length === 0 || typeof document === 'undefined') {
    return null;
  }

  return createFeedbackPortal(
    <>
      {results.map((item, index) => (
        <ResultOverlay key={item.id} item={item} index={index} onDismiss={handleDismiss} />
      ))}
    </>,
    document.body
  );
});

ResultContainer.displayName = 'ResultContainer';
