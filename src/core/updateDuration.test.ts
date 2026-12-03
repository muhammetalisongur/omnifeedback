/**
 * update({ duration }) restarts the auto-dismiss timer from the update
 * (toast, alert, banner)
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { FeedbackManager } from './FeedbackManager';
import { useFeedbackStore } from './FeedbackStore';

const ENTER = 200;

function statusOf(id: string): string | undefined {
  return useFeedbackStore.getState().get(id)?.status;
}

describe('update({ duration }) reschedules auto-dismiss', () => {
  let manager: FeedbackManager;

  beforeEach(() => {
    vi.useFakeTimers();
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
    manager = FeedbackManager.getInstance({ enterAnimationDuration: ENTER });
  });

  afterEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
    vi.useRealTimers();
  });

  it.each(['toast', 'alert'] as const)('%s: a longer duration counts from the update', (type) => {
    const id = manager.add(type, { message: 'Hi', duration: 1000 });
    vi.advanceTimersByTime(ENTER + 800);
    manager.update(id, { duration: 3000 });

    // The old timer (1000 ms) must not fire
    vi.advanceTimersByTime(2900);
    expect(statusOf(id)).toBe('visible');
    vi.advanceTimersByTime(200);
    expect(statusOf(id)).toBe('exiting');
  });

  it('toast: a shorter duration counts from the update', () => {
    const id = manager.add('toast', { message: 'Hi', duration: 10000 });
    vi.advanceTimersByTime(ENTER + 1000);
    manager.update(id, { duration: 500 });
    vi.advanceTimersByTime(499);
    expect(statusOf(id)).toBe('visible');
    vi.advanceTimersByTime(2);
    expect(statusOf(id)).toBe('exiting');
  });

  it('toast: duration 0 makes it persistent, and a later duration dismisses it', () => {
    const id = manager.add('toast', { message: 'Hi', duration: 1000 });
    vi.advanceTimersByTime(ENTER);
    manager.update(id, { duration: 0 });
    vi.advanceTimersByTime(60000);
    expect(statusOf(id)).toBe('visible');

    manager.update(id, { duration: 700 });
    vi.advanceTimersByTime(701);
    expect(statusOf(id)).toBe('exiting');
  });

  it('toast: a persistent toast (loading) gets a timer from update', () => {
    const id = manager.add('toast', { message: 'Saving', duration: 0 });
    vi.advanceTimersByTime(ENTER);
    manager.update(id, { message: 'Saved', duration: 1500 });
    vi.advanceTimersByTime(1499);
    expect(statusOf(id)).toBe('visible');
    vi.advanceTimersByTime(2);
    expect(statusOf(id)).toBe('exiting');
  });

  it('toast with pauseOnHover: the manager leaves the timer to the component', () => {
    const id = manager.add('toast', { message: 'Hi', duration: 0, pauseOnHover: true });
    vi.advanceTimersByTime(ENTER);
    manager.update(id, { duration: 500 });
    vi.advanceTimersByTime(5000);
    expect(statusOf(id)).toBe('visible');
  });

  it('banner: update({ duration }) starts and restarts its timer', () => {
    const id = manager.add('banner', { message: 'News' });
    vi.advanceTimersByTime(ENTER + 5000);
    manager.update(id, { duration: 2000 });
    vi.advanceTimersByTime(1999);
    expect(statusOf(id)).toBe('visible');
    manager.update(id, { duration: 1000 });
    vi.advanceTimersByTime(999);
    expect(statusOf(id)).toBe('visible');
    vi.advanceTimersByTime(2);
    expect(statusOf(id)).toBe('exiting');
  });

  it('an update without duration keeps the running timer', () => {
    const id = manager.add('toast', { message: 'Hi', duration: 1000 });
    vi.advanceTimersByTime(ENTER + 600);
    manager.update(id, { message: 'Changed' });
    vi.advanceTimersByTime(401);
    expect(statusOf(id)).toBe('exiting');
  });

  it('updating a leaving item does not bring back a timer', () => {
    const id = manager.add('toast', { message: 'Hi', duration: 1000 });
    vi.advanceTimersByTime(ENTER);
    manager.remove(id);
    manager.update(id, { duration: 50000 });
    vi.advanceTimersByTime(1000);
    expect(statusOf(id)).toBeUndefined();
  });
});
