/**
 * MUI theme, round 2: unique dialog ids, Escape only while open,
 * focus trap in the popconfirm.
 */

import { describe, it, expect, vi, afterEach, beforeAll, afterAll } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { createRef, type JSX } from 'react';
import { MuiConfirm } from './MuiConfirm';
import { MuiPrompt } from './MuiPrompt';
import { MuiDrawer } from './MuiDrawer';
import { MuiPopconfirm } from './MuiPopconfirm';
import { MuiBanner } from './MuiBanner';
import type { IAdapterPopconfirmProps } from '../types';

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 30));
  });
}

/** Ids referenced by aria attributes must exist exactly once */
function expectAriaRefsResolve(): void {
  const refs = Array.from(document.querySelectorAll('[aria-labelledby],[aria-describedby]')).flatMap((el) =>
    [el.getAttribute('aria-labelledby'), el.getAttribute('aria-describedby')].filter(
      (value): value is string => value !== null
    )
  );
  for (const id of refs) {
    expect(document.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
  }
}

describe('mui round 2: unique ids', () => {
  it('two open confirms get different title and message ids', () => {
    const props = {
      title: 'Confirm',
      confirmText: 'Yes',
      cancelText: 'No',
      confirmVariant: 'primary' as const,
      status: 'visible' as const,
      onConfirm: vi.fn(),
      onCancel: vi.fn(),
    };
    render(
      <>
        <MuiConfirm {...props} message="One" />
        <MuiConfirm {...props} message="Two" />
      </>
    );
    const dialogs = screen.getAllByRole('alertdialog');
    expect(dialogs[0]?.getAttribute('aria-labelledby')).not.toBe(dialogs[1]?.getAttribute('aria-labelledby'));
    expect(dialogs[0]?.getAttribute('aria-describedby')).not.toBe(dialogs[1]?.getAttribute('aria-describedby'));
    expect(dialogs[0]).toHaveAccessibleName('Confirm');
    expectAriaRefsResolve();
  });

  it('two open prompts get different ids', () => {
    const props = {
      title: 'Name',
      inputType: 'text' as const,
      confirmText: 'OK',
      cancelText: 'Cancel',
      value: '',
      error: 'Required',
      onValueChange: vi.fn(),
      onConfirm: vi.fn(),
      onCancel: vi.fn(),
      status: 'visible' as const,
    };
    render(
      <>
        <MuiPrompt {...props} />
        <MuiPrompt {...props} />
      </>
    );
    const dialogs = screen.getAllByRole('dialog');
    expect(dialogs[0]?.getAttribute('aria-labelledby')).not.toBe(dialogs[1]?.getAttribute('aria-labelledby'));
    expect(dialogs[0]).toHaveAccessibleName('Name');
    expectAriaRefsResolve();
  });

  it('two open drawers get different title ids', () => {
    const props = {
      title: 'Panel',
      content: <p>Body</p>,
      placement: 'right' as const,
      size: 'md' as const,
      closable: true,
      closeOnBackdropClick: true,
      closeOnEscape: true,
      status: 'visible' as const,
      onRequestClose: vi.fn(),
    };
    render(
      <>
        <MuiDrawer {...props} />
        <MuiDrawer {...props} />
      </>
    );
    const dialogs = screen.getAllByRole('dialog');
    expect(dialogs[0]?.getAttribute('aria-labelledby')).not.toBe(dialogs[1]?.getAttribute('aria-labelledby'));
    expect(dialogs[0]).toHaveAccessibleName('Panel');
    expectAriaRefsResolve();
  });

  it('two open popconfirms get different ids', () => {
    const triggerRef = createRef<HTMLButtonElement>();
    const props: IAdapterPopconfirmProps = {
      message: 'Delete?',
      title: 'Sure',
      confirmText: 'Yes',
      cancelText: 'No',
      confirmVariant: 'danger',
      placement: 'top',
      triggerRef: triggerRef as React.RefObject<HTMLElement>,
      status: 'visible',
      onConfirm: vi.fn(),
      onCancel: vi.fn(),
      closeOnClickOutside: false,
    };
    render(
      <>
        <button ref={triggerRef}>trigger</button>
        <MuiPopconfirm {...props} />
        <MuiPopconfirm {...props} />
      </>
    );
    const dialogs = screen.getAllByRole('alertdialog');
    expect(dialogs[0]?.getAttribute('aria-labelledby')).not.toBe(dialogs[1]?.getAttribute('aria-labelledby'));
    expect(dialogs[0]?.getAttribute('aria-describedby')).not.toBe(dialogs[1]?.getAttribute('aria-describedby'));
    expect(dialogs[0]).toHaveAccessibleName('Sure');
    expectAriaRefsResolve();
  });
});

describe('mui round 2: Escape only while open', () => {
  it('confirm ignores Escape while exiting', () => {
    const onCancel = vi.fn();
    const props = {
      message: 'Sure?',
      title: 'Confirm',
      confirmText: 'Yes',
      cancelText: 'No',
      confirmVariant: 'primary' as const,
      onConfirm: vi.fn(),
      onCancel,
    };
    const { rerender } = render(<MuiConfirm {...props} status="visible" />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
    rerender(<MuiConfirm {...props} status="exiting" />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('prompt ignores Escape while exiting', () => {
    const onCancel = vi.fn();
    const props = {
      title: 'Name',
      inputType: 'text' as const,
      confirmText: 'OK',
      cancelText: 'Cancel',
      value: '',
      onValueChange: vi.fn(),
      onConfirm: vi.fn(),
      onCancel,
    };
    const { rerender } = render(<MuiPrompt {...props} status="entering" />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
    rerender(<MuiPrompt {...props} status="exiting" />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe('mui round 2: popconfirm focus trap', () => {
  // jsdom has no layout, so offsetParent is always null; the trap needs it
  const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetParent');
  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'offsetParent', {
      configurable: true,
      get(this: HTMLElement) {
        return this.parentNode;
      },
    });
  });
  afterAll(() => {
    if (original) {
      Object.defineProperty(HTMLElement.prototype, 'offsetParent', original);
    }
  });

  function Harness(props: { status: IAdapterPopconfirmProps['status']; onCancel?: () => void; closeOnClickOutside?: boolean }): JSX.Element {
    const triggerRef = createRef<HTMLButtonElement>();
    return (
      <div>
        <button ref={triggerRef}>trigger</button>
        <span data-testid="outside">outside</span>
        <MuiPopconfirm
          message="Delete?"
          confirmText="Yes"
          cancelText="No"
          confirmVariant="danger"
          placement="top"
          triggerRef={triggerRef as React.RefObject<HTMLElement>}
          status={props.status}
          onConfirm={vi.fn()}
          onCancel={props.onCancel ?? vi.fn()}
          {...(props.closeOnClickOutside !== undefined && { closeOnClickOutside: props.closeOnClickOutside })}
        />
      </div>
    );
  }

  it('focuses the confirm button, keeps Tab inside and returns focus to the trigger', async () => {
    const { rerender } = render(<Harness status="visible" />);
    await flush();
    const confirm = screen.getByRole('button', { name: 'Yes' });
    const cancel = screen.getByRole('button', { name: 'No' });
    expect(document.activeElement).toBe(confirm);

    // Tab from the last button wraps to the first
    fireEvent.keyDown(confirm, { key: 'Tab' });
    expect(document.activeElement).toBe(cancel);
    // Shift+Tab from the first wraps to the last
    fireEvent.keyDown(cancel, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(confirm);

    rerender(<Harness status="exiting" />);
    await flush();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'trigger' }));
  });

  it('keeps Escape and outside clicks working', async () => {
    const onCancel = vi.fn();
    render(<Harness status="visible" onCancel={onCancel} />);
    await flush();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
    fireEvent.mouseDown(screen.getByTestId('outside'));
    expect(onCancel).toHaveBeenCalledTimes(2);
  });
});

describe('mui round 2: banner role', () => {
  it.each([
    ['default', 'status', 'polite'],
    ['info', 'status', 'polite'],
    ['success', 'status', 'polite'],
    ['announcement', 'status', 'polite'],
    ['warning', 'alert', 'assertive'],
    ['error', 'alert', 'assertive'],
  ] as const)('%s banner is a %s region', (variant, role, live) => {
    render(<MuiBanner message="News" variant={variant} position="top" dismissible={false} status="visible" />);
    const region = screen.getByRole(role);
    expect(region).toHaveAttribute('aria-live', live);
    expect(screen.queryByRole('banner')).toBeNull();
  });
});
