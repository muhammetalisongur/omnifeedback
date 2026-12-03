/**
 * useEscapeLayer and useFocusTrap are public building blocks: a custom
 * overlay built with them joins the same Escape and focus stack as the
 * library's own modals, drawers and sheets
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { useRef, type JSX } from 'react';
import * as packageRoot from '../index';
import { FeedbackProvider } from '../providers/FeedbackProvider';
import { FeedbackManager } from '../core/FeedbackManager';
import { useFeedbackStore } from '../core/FeedbackStore';
import { resetScrollLockState } from './useScrollLock';

const { useEscapeLayer, useFocusTrap } = packageRoot;

afterEach(() => {
  cleanup();
  FeedbackManager.resetInstance();
  useFeedbackStore.getState().clear();
  resetScrollLockState();
});

function CustomOverlay({ onClose }: { onClose: () => void }): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, { initialFocus: '[data-testid="custom-input"]' });
  useEscapeLayer(true, true, onClose);
  return (
    <div ref={ref} role="dialog" aria-label="Custom">
      <input data-testid="custom-input" />
    </div>
  );
}

describe('overlay building blocks', () => {
  it('are exported from the package root', () => {
    expect(typeof packageRoot.useEscapeLayer).toBe('function');
    expect(typeof packageRoot.useFocusTrap).toBe('function');
  });

  it('let a custom overlay opened over a modal take Escape and focus first', async () => {
    const onCustomClose = vi.fn();
    const onModalClose = vi.fn();
    const { rerender } = render(
      <FeedbackProvider>
        <div />
      </FeedbackProvider>
    );
    act(() => {
      FeedbackManager.getInstance().add('modal', { title: 'Modal', content: 'Body', onClose: onModalClose });
    });
    rerender(
      <FeedbackProvider>
        <CustomOverlay onClose={onCustomClose} />
      </FeedbackProvider>
    );
    // Initial focus runs in the next animation frame
    await waitFor(() => expect(screen.getByTestId('custom-input')).toHaveFocus());

    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    // Only the topmost layer (the custom overlay) closes
    expect(onCustomClose).toHaveBeenCalledTimes(1);
    expect(onModalClose).not.toHaveBeenCalled();
  });
});
