/**
 * Drawer focus options: initialFocus and returnFocus behave the same on the
 * built-in drawer and under every theme (parity with modals)
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, act, cleanup, screen } from '@testing-library/react';
import { FeedbackProvider } from '../providers/FeedbackProvider';
import { FeedbackManager } from '../core/FeedbackManager';
import { useFeedbackStore } from '../core/FeedbackStore';
import { resetScrollLockState } from '../hooks/useScrollLock';
import { headlessAdapter } from './headless';
import { shadcnAdapter } from './shadcn';
import { mantineAdapter } from './mantine';
import { chakraAdapter } from './chakra';
import { muiAdapter } from './mui';
import { antdAdapter } from './antd';
import type { IFeedbackAdapter } from './types';
import type { IDrawerOptions } from '../core/types';

const THEMES: [string, IFeedbackAdapter | undefined][] = [
  ['built-in', undefined],
  ['headless', headlessAdapter],
  ['shadcn', shadcnAdapter],
  ['mantine', mantineAdapter],
  ['chakra', chakraAdapter],
  ['mui', muiAdapter],
  ['antd', antdAdapter],
];

afterEach(() => {
  cleanup();
  FeedbackManager.resetInstance();
  useFeedbackStore.getState().clear();
  resetScrollLockState();
  vi.useRealTimers();
});

const content = (
  <div>
    <input data-testid="first-field" />
    <input data-testid="second-field" />
  </div>
);

describe.each(THEMES)('drawer focus (%s)', (_name, adapter) => {
  function setup(): HTMLButtonElement {
    vi.useFakeTimers();
    render(
      <FeedbackProvider {...(adapter !== undefined && { adapter })}>
        <button data-testid="trigger">Open</button>
      </FeedbackProvider>
    );
    const trigger = screen.getByTestId<HTMLButtonElement>('trigger');
    trigger.focus();
    return trigger;
  }

  function openDrawer(options: Partial<IDrawerOptions>): string {
    let id = '';
    act(() => {
      id = FeedbackManager.getInstance().add('drawer', { title: 'Drawer', content, ...options });
    });
    act(() => {
      vi.advanceTimersByTime(400);
    });
    return id;
  }

  function closeDrawer(id: string): void {
    act(() => {
      FeedbackManager.getInstance().remove(id);
    });
    act(() => {
      vi.advanceTimersByTime(600);
    });
  }

  it('focuses the initialFocus element when it opens', () => {
    setup();
    openDrawer({ initialFocus: '[data-testid="second-field"]' });
    expect(screen.getByTestId('second-field')).toHaveFocus();
  });

  it('returns focus to the trigger when it closes (default)', () => {
    const trigger = setup();
    const id = openDrawer({ initialFocus: '[data-testid="first-field"]' });
    expect(trigger).not.toHaveFocus();
    closeDrawer(id);
    expect(trigger).toHaveFocus();
  });

  it('leaves focus alone with returnFocus: false', () => {
    const trigger = setup();
    const id = openDrawer({ initialFocus: '[data-testid="first-field"]', returnFocus: false });
    closeDrawer(id);
    expect(trigger).not.toHaveFocus();
  });
});
