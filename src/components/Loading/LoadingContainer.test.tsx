/**
 * LoadingContainer tests - built-in (no adapter) overlay path
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { FeedbackProvider } from '../../providers/FeedbackProvider';
import { FeedbackManager } from '../../core/FeedbackManager';
import { useFeedbackStore } from '../../core/FeedbackStore';
import type { LoadingVariant } from '../../core/types';

function renderOverlay(variant: LoadingVariant): string {
  render(
    <FeedbackProvider>
      <div />
    </FeedbackProvider>
  );
  act(() => {
    FeedbackManager.getInstance().add('loading', { overlay: true, message: 'Wait', variant });
  });
  const html = screen.getByRole('status').innerHTML;
  cleanup();
  FeedbackManager.resetInstance();
  useFeedbackStore.getState().clear();
  return html;
}

describe('LoadingContainer', () => {
  beforeEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
  });

  afterEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
  });

  it('passes the variant to the built-in overlay', () => {
    expect(renderOverlay('primary')).toContain('text-blue-600');
    expect(renderOverlay('secondary')).toContain('text-gray-600');
    expect(renderOverlay('white')).toContain('text-white');
  });
});
