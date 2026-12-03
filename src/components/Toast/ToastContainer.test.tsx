/**
 * ToastContainer tests - the theme path behaves like the built-in path
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { FeedbackProvider } from '../../providers/FeedbackProvider';
import { FeedbackManager } from '../../core/FeedbackManager';
import { useFeedbackStore } from '../../core/FeedbackStore';
import { headlessAdapter } from '../../adapters/headless';
import type { IFeedbackAdapter, IAdapterToastProps } from '../../adapters/types';

describe('ToastContainer with a theme', () => {
  beforeEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
    document.documentElement.classList.remove('dark', 'light');
  });

  it("calls the toast's onDismiss once from the theme's close button", () => {
    const onDismiss = vi.fn();
    render(
      <FeedbackProvider adapter={headlessAdapter}>
        <div />
      </FeedbackProvider>
    );
    act(() => {
      FeedbackManager.getInstance().add('toast', { message: 'Saved', duration: 0, onDismiss });
      vi.advanceTimersByTime(500);
    });

    const closeButton = screen.getByRole('button', { name: /close|dismiss/i });
    act(() => {
      fireEvent.click(closeButton);
      fireEvent.click(closeButton);
    });

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("resolves theme 'auto' from the class on <html>, like the built-in toast", () => {
    const seen: (string | undefined)[] = [];
    const recordingAdapter: IFeedbackAdapter = {
      ...headlessAdapter,
      ToastComponent: (props: IAdapterToastProps) => {
        seen.push(props.theme);
        return <div>{props.message}</div>;
      },
    };
    document.documentElement.classList.add('dark');
    render(
      <FeedbackProvider adapter={recordingAdapter}>
        <div />
      </FeedbackProvider>
    );
    act(() => {
      FeedbackManager.getInstance().add('toast', { message: 'Auto', duration: 0, theme: 'auto' });
    });

    expect(screen.getByText('Auto')).toBeInTheDocument();
    expect(seen[seen.length - 1]).toBe('dark');
  });

  it('renders adapter toasts with ToastComponent alone (no container component in the contract)', () => {
    const adapter: IFeedbackAdapter = headlessAdapter;
    render(
      <FeedbackProvider adapter={adapter}>
        <div />
      </FeedbackProvider>
    );
    act(() => {
      FeedbackManager.getInstance().add('toast', { message: 'Plain', duration: 0 });
    });

    expect(screen.getByText('Plain')).toBeInTheDocument();
  });
});
