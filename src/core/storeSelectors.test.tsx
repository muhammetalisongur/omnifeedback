/**
 * Store selectors with zustand 5: selectors that build a new array are wrapped
 * in useShallow, so they neither loop nor re-render for other types' items.
 */

import { describe, it, expect, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { ReactNode } from 'react';
import { useModal } from '../hooks/useModal';
import { useAlert } from '../hooks/useAlert';
import { FeedbackManager } from './FeedbackManager';
import { useFeedbackStore } from './FeedbackStore';
import { FeedbackProvider } from '../providers/FeedbackProvider';

function wrapper({ children }: { children: ReactNode }): ReactNode {
  return <FeedbackProvider>{children}</FeedbackProvider>;
}

afterEach(() => {
  FeedbackManager.resetInstance();
  useFeedbackStore.getState().clear();
});

describe('store selectors', () => {
  it('a hook does not re-render when an item of another type changes', () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useModal();
    }, { wrapper });
    const before = renders;

    act(() => {
      FeedbackManager.getInstance().add('toast', { message: 'One' });
      FeedbackManager.getInstance().add('toast', { message: 'Two' });
    });

    expect(renders).toBe(before);
    expect(result.current.isOpen).toBe(false);
  });

  it('a hook re-renders when an item of its own type is added', () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useAlert();
    }, { wrapper });
    const before = renders;

    act(() => {
      FeedbackManager.getInstance().add('alert', { message: 'Saved', variant: 'success' });
    });

    expect(renders).toBeGreaterThan(before);
    expect(result.current.alerts).toHaveLength(1);
  });
});

