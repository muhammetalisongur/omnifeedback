/**
 * ConfirmContainer tests - built-in (no adapter) rendering path
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { FeedbackProvider } from '../../providers/FeedbackProvider';
import { FeedbackManager } from '../../core/FeedbackManager';
import { useFeedbackStore } from '../../core/FeedbackStore';

describe('ConfirmContainer', () => {
  beforeEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
  });

  afterEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
  });

  it('passes a custom icon to the built-in Confirm when no adapter is set', () => {
    render(
      <FeedbackProvider>
        <div />
      </FeedbackProvider>
    );

    act(() => {
      FeedbackManager.getInstance().add('confirm', {
        message: 'Delete?',
        icon: <span data-testid="custom-confirm-icon">!</span>,
        onConfirm: () => undefined,
        testId: 'confirm',
      });
    });

    expect(screen.getByTestId('custom-confirm-icon')).toBeInTheDocument();
  });
});
