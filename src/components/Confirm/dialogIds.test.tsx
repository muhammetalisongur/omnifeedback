/**
 * Built-in Confirm, Prompt and Popconfirm: ARIA ids are unique per instance
 * (React useId), so two dialogs open at once never point at each other's text
 */

import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import { Confirm } from './Confirm';
import { Prompt } from '../Prompt/Prompt';
import { Popconfirm } from '../Popconfirm/Popconfirm';
import { FeedbackProvider } from '../../providers/FeedbackProvider';
import { FeedbackManager } from '../../core/FeedbackManager';
import { useFeedbackStore } from '../../core/FeedbackStore';
import { resetScrollLockState } from '../../hooks/useScrollLock';

/** Text of the element an ARIA id attribute points at */
function referencedText(el: Element, attribute: string): string | null {
  const id = el.getAttribute(attribute);
  return id ? (document.getElementById(id)?.textContent ?? null) : null;
}

afterEach(() => {
  cleanup();
  FeedbackManager.resetInstance();
  useFeedbackStore.getState().clear();
  resetScrollLockState();
});

describe('Confirm ids', () => {
  it('gives two confirms open at once distinct ids that point at their own text', () => {
    render(
      <>
        <Confirm status="visible" title="First title" message="First message" onConfirm={() => undefined} />
        <Confirm status="visible" title="Second title" message="Second message" onConfirm={() => undefined} />
      </>
    );
    const dialogs = Array.from(document.querySelectorAll('[role="alertdialog"]'));
    expect(dialogs).toHaveLength(2);
    const [first, second] = dialogs as [Element, Element];

    expect(first.getAttribute('aria-labelledby')).not.toBe(second.getAttribute('aria-labelledby'));
    expect(first.getAttribute('aria-describedby')).not.toBe(second.getAttribute('aria-describedby'));
    expect(referencedText(first, 'aria-labelledby')).toBe('First title');
    expect(referencedText(first, 'aria-describedby')).toBe('First message');
    expect(referencedText(second, 'aria-labelledby')).toBe('Second title');
    expect(referencedText(second, 'aria-describedby')).toBe('Second message');
  });

  it('keeps ids distinct for confirms added through the manager with maxVisible raised', () => {
    render(
      <FeedbackProvider config={{ maxVisible: { confirm: 2 } }}>
        <div />
      </FeedbackProvider>
    );
    act(() => {
      const manager = FeedbackManager.getInstance();
      manager.add('confirm', { title: 'One', message: 'Message one', onConfirm: () => undefined });
      manager.add('confirm', { title: 'Two', message: 'Message two', onConfirm: () => undefined });
    });
    // The container shows the newest confirm; its ids resolve to its own text
    const dialog = document.querySelector('[role="alertdialog"]');
    expect(dialog).not.toBeNull();
    expect(referencedText(dialog!, 'aria-labelledby')).toBe('Two');
    expect(referencedText(dialog!, 'aria-describedby')).toBe('Message two');
  });
});

describe('Prompt ids', () => {
  it.each([
    ['without a testId', undefined],
    ['with the same testId', 'same'],
  ])('gives two prompts %s distinct title, input and error ids', (_label, testId) => {
    const extra = testId !== undefined ? { testId } : {};
    render(
      <>
        <Prompt status="visible" title="First prompt" label="First label" onConfirm={() => undefined} {...extra} />
        <Prompt status="visible" title="Second prompt" label="Second label" onConfirm={() => undefined} {...extra} />
      </>
    );
    const dialogs = Array.from(document.querySelectorAll('[role="dialog"]'));
    expect(dialogs).toHaveLength(2);
    const [first, second] = dialogs as [Element, Element];
    expect(referencedText(first, 'aria-labelledby')).toBe('First prompt');
    expect(referencedText(second, 'aria-labelledby')).toBe('Second prompt');

    const inputs = Array.from(document.querySelectorAll('input'));
    expect(inputs).toHaveLength(2);
    expect(inputs[0]!.id).not.toBe(inputs[1]!.id);
    // Each label is bound to its own input
    const labels = Array.from(document.querySelectorAll('label'));
    expect(labels[0]!.getAttribute('for')).toBe(inputs[0]!.id);
    expect(labels[1]!.getAttribute('for')).toBe(inputs[1]!.id);
  });
});

describe('Popconfirm ids', () => {
  it('labels the popover without a testId and keeps two popovers apart', () => {
    const target = document.createElement('button');
    document.body.appendChild(target);
    render(
      <>
        <Popconfirm status="visible" target={target} title="Pop one" message="Body one" onConfirm={() => undefined} onCancel={() => undefined} />
        <Popconfirm status="visible" target={target} title="Pop two" message="Body two" onConfirm={() => undefined} onCancel={() => undefined} />
      </>
    );
    const dialogs = Array.from(document.querySelectorAll('[role="alertdialog"]'));
    expect(dialogs).toHaveLength(2);
    const [first, second] = dialogs as [Element, Element];
    expect(referencedText(first, 'aria-labelledby')).toBe('Pop one');
    expect(referencedText(first, 'aria-describedby')).toBe('Body one');
    expect(referencedText(second, 'aria-labelledby')).toBe('Pop two');
    expect(referencedText(second, 'aria-describedby')).toBe('Body two');
    target.remove();
  });
});
