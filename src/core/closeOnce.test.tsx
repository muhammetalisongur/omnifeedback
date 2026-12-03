/**
 * Drawers and sheets: onClose runs once for every way the item leaves,
 * from the manager, like modals
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, renderHook, act, cleanup, fireEvent, screen } from '@testing-library/react';
import type { ReactNode, JSX } from 'react';
import { FeedbackProvider } from '../providers/FeedbackProvider';
import { FeedbackManager } from './FeedbackManager';
import { useFeedbackStore } from './FeedbackStore';
import { resetScrollLockState } from '../hooks/useScrollLock';
import { useDrawer } from '../hooks/useDrawer';
import { useSheet } from '../hooks/useSheet';
import { headlessAdapter } from '../adapters/headless';
import type { IFeedbackAdapter } from '../adapters/types';

afterEach(() => {
  cleanup();
  FeedbackManager.resetInstance();
  useFeedbackStore.getState().clear();
  resetScrollLockState();
  vi.useRealTimers();
});

function wrapperFor(adapter?: IFeedbackAdapter) {
  return function Wrapper({ children }: { children: ReactNode }): JSX.Element {
    return <FeedbackProvider {...(adapter !== undefined && { adapter })}>{children}</FeedbackProvider>;
  };
}

describe.each([
  ['built-in', undefined],
  ['headless', headlessAdapter],
])('drawer onClose (%s)', (_name, adapter) => {
  it('runs once when close() is called again during the exit animation', () => {
    const onClose = vi.fn();
    const { result } = renderHook(() => useDrawer(), { wrapper: wrapperFor(adapter) });
    let id = '';
    act(() => {
      id = result.current.open({ content: 'D', onClose });
    });
    act(() => {
      result.current.close(id);
      result.current.close(id);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('runs once when the user closes it twice (close button, then Escape)', () => {
    const onClose = vi.fn();
    const { result } = renderHook(() => useDrawer(), { wrapper: wrapperFor(adapter) });
    act(() => {
      result.current.open({ content: 'D', title: 'T', onClose, testId: 'dr' });
    });
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: /close/i }));
    });
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('runs on closeAll() and on removal through the manager', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { result } = renderHook(() => useDrawer(), { wrapper: wrapperFor(adapter) });
    let id = '';
    act(() => {
      FeedbackManager.getInstance().updateConfig({ maxVisible: { drawer: 2 } });
      id = result.current.open({ content: 'A', onClose: first });
      result.current.open({ content: 'B', onClose: second });
    });
    act(() => {
      FeedbackManager.getInstance().remove(id);
    });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).not.toHaveBeenCalled();
    act(() => {
      result.current.closeAll();
    });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });
});

describe.each([
  ['built-in', undefined],
  ['headless', headlessAdapter],
])('sheet onClose (%s)', (_name, adapter) => {
  it('runs once on close(), again close() and closeAll()', () => {
    const onClose = vi.fn();
    const { result } = renderHook(() => useSheet(), { wrapper: wrapperFor(adapter) });
    let id = '';
    act(() => {
      id = result.current.open({ content: 'S', onClose });
    });
    act(() => {
      result.current.close(id);
      result.current.close(id);
      result.current.closeAll();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('runs once when the user asks to close twice during the exit animation', () => {
    const onClose = vi.fn();
    render(
      <FeedbackProvider {...(adapter !== undefined && { adapter })}>
        <div />
      </FeedbackProvider>
    );
    act(() => {
      FeedbackManager.getInstance().add('sheet', { content: 'S', onClose });
    });
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('still resolves an action sheet with null on close', async () => {
    const { result } = renderHook(() => useSheet(), { wrapper: wrapperFor(adapter) });
    let pending: Promise<string | null> = Promise.resolve('x');
    act(() => {
      pending = result.current.showActions({ actions: [{ key: 'a', label: 'A' }] });
    });
    act(() => {
      result.current.closeAll();
    });
    await expect(pending).resolves.toBeNull();
  });
});
