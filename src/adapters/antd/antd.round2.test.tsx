/**
 * Ant Design theme, round 2: unique dialog ids, Escape only while open, and
 * the popconfirm focus trap.
 */

import { describe, it, expect, vi, beforeAll, afterAll, afterEach } from 'vitest';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { createRef, type ReactElement, type JSX } from 'react';
import { AntdConfirm } from './AntdConfirm';
import { AntdPrompt } from './AntdPrompt';
import { AntdDrawer } from './AntdDrawer';
import { AntdPopconfirm } from './AntdPopconfirm';
import { AntdBanner } from './AntdBanner';
import type { BannerVariant, FeedbackStatus } from '../../core/types';
import type { IAdapterPopconfirmProps } from '../types';

// jsdom has no layout, so offsetParent is always null and the focus trap
// would see no focusable elements. Report every element as laid out.
const offsetParentDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetParent');

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'offsetParent', {
    configurable: true,
    get(): Element | null {
      return document.body;
    },
  });
});

afterAll(() => {
  if (offsetParentDescriptor) {
    Object.defineProperty(HTMLElement.prototype, 'offsetParent', offsetParentDescriptor);
  }
});

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
  document.body.style.position = '';
});

/** Let requestAnimationFrame / short timers run */
async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 30));
  });
}

/** Element an aria-* id reference points to */
function referenced(el: Element, attribute: string): HTMLElement | null {
  const id = el.getAttribute(attribute);
  return id ? document.getElementById(id) : null;
}

/** Two dialogs of the same kind open at once */
function renderTwice(make: (n: number) => ReactElement): Element[] {
  render(
    <>
      {make(1)}
      {make(2)}
    </>
  );
  return Array.from(document.querySelectorAll('[aria-labelledby]'));
}

describe('antd round 2: unique dialog ids', () => {
  it('two confirms label and describe themselves with different ids', () => {
    const dialogs = renderTwice((n) => (
      <AntdConfirm
        key={n}
        title={`Title ${String(n)}`}
        message={`Message ${String(n)}`}
        confirmText="Yes"
        cancelText="No"
        confirmVariant="primary"
        status="visible"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    ));
    expect(dialogs).toHaveLength(2);
    const [first, second] = dialogs as [Element, Element];
    expect(first.getAttribute('aria-labelledby')).not.toBe(second.getAttribute('aria-labelledby'));
    expect(first.getAttribute('aria-describedby')).not.toBe(second.getAttribute('aria-describedby'));
    expect(referenced(first, 'aria-labelledby')).toHaveTextContent('Title 1');
    expect(referenced(second, 'aria-labelledby')).toHaveTextContent('Title 2');
    expect(referenced(first, 'aria-describedby')).toHaveTextContent('Message 1');
    expect(referenced(second, 'aria-describedby')).toHaveTextContent('Message 2');
  });

  it('two prompts use different title and error ids', () => {
    const dialogs = renderTwice((n) => (
      <AntdPrompt
        key={n}
        title={`Prompt ${String(n)}`}
        inputType="text"
        confirmText="OK"
        cancelText="Cancel"
        value=""
        error={`Error ${String(n)}`}
        onValueChange={vi.fn()}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
        status="visible"
      />
    ));
    const [first, second] = dialogs as [Element, Element];
    expect(referenced(first, 'aria-labelledby')).toHaveTextContent('Prompt 1');
    expect(referenced(second, 'aria-labelledby')).toHaveTextContent('Prompt 2');
    const inputs = Array.from(document.querySelectorAll('input'));
    expect(inputs).toHaveLength(2);
    const [a, b] = inputs as [HTMLInputElement, HTMLInputElement];
    expect(referenced(a, 'aria-describedby')).toHaveTextContent('Error 1');
    expect(referenced(b, 'aria-describedby')).toHaveTextContent('Error 2');
  });

  it('two drawers use different title ids', () => {
    const dialogs = renderTwice((n) => (
      <AntdDrawer
        key={n}
        title={`Drawer ${String(n)}`}
        content={<p>Body</p>}
        placement="right"
        size="md"
        closable
        closeOnBackdropClick
        closeOnEscape
        status="visible"
        onRequestClose={vi.fn()}
      />
    ));
    const [first, second] = dialogs as [Element, Element];
    expect(referenced(first, 'aria-labelledby')).toHaveTextContent('Drawer 1');
    expect(referenced(second, 'aria-labelledby')).toHaveTextContent('Drawer 2');
  });

  it('two popconfirms use different title and message ids', () => {
    const triggerRef = createRef<HTMLButtonElement>();
    const dialogs = renderTwice((n) => (
      <div key={n}>
        {n === 1 && <button ref={triggerRef}>trigger</button>}
        <AntdPopconfirm
          title={`Pop ${String(n)}`}
          message={`Delete ${String(n)}?`}
          confirmText="Yes"
          cancelText="No"
          confirmVariant="danger"
          placement="top"
          triggerRef={triggerRef as React.RefObject<HTMLElement>}
          status="visible"
          onConfirm={vi.fn()}
          onCancel={vi.fn()}
        />
      </div>
    ));
    const [first, second] = dialogs as [Element, Element];
    expect(referenced(first, 'aria-labelledby')).toHaveTextContent('Pop 1');
    expect(referenced(second, 'aria-labelledby')).toHaveTextContent('Pop 2');
    expect(referenced(first, 'aria-describedby')).toHaveTextContent('Delete 1?');
    expect(referenced(second, 'aria-describedby')).toHaveTextContent('Delete 2?');
  });
});

describe('antd round 2: Escape only while open', () => {
  function confirm(status: FeedbackStatus, onCancel: () => void): ReactElement {
    return (
      <AntdConfirm
        title="Sure"
        message="Sure?"
        confirmText="Yes"
        cancelText="No"
        confirmVariant="primary"
        status={status}
        onConfirm={vi.fn()}
        onCancel={onCancel}
      />
    );
  }

  function prompt(status: FeedbackStatus, onCancel: () => void): ReactElement {
    return (
      <AntdPrompt
        title="Name"
        inputType="text"
        confirmText="OK"
        cancelText="Cancel"
        value=""
        onValueChange={vi.fn()}
        onConfirm={vi.fn()}
        onCancel={onCancel}
        status={status}
      />
    );
  }

  it.each([
    ['confirm', confirm],
    ['prompt', prompt],
  ] as const)('%s ignores Escape while exiting and reacts while visible', (_name, make) => {
    const exiting = vi.fn();
    render(make('exiting', exiting));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(exiting).not.toHaveBeenCalled();
    cleanup();

    const visible = vi.fn();
    render(make('visible', visible));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(visible).toHaveBeenCalledTimes(1);
  });
});

describe('antd round 2: popconfirm focus trap', () => {
  function Harness(props: { status: FeedbackStatus; extra?: Partial<IAdapterPopconfirmProps> }): JSX.Element {
    const triggerRef = createRef<HTMLButtonElement>();
    return (
      <div>
        <button ref={triggerRef} data-testid="trigger">
          trigger
        </button>
        <button data-testid="outside">outside</button>
        <AntdPopconfirm
          message="Delete?"
          confirmText="Yes"
          cancelText="No"
          confirmVariant="danger"
          placement="top"
          triggerRef={triggerRef as React.RefObject<HTMLElement>}
          status={props.status}
          onConfirm={vi.fn()}
          onCancel={vi.fn()}
          {...props.extra}
        />
      </div>
    );
  }

  it('focuses the confirm button, keeps Tab inside and returns focus to the trigger', async () => {
    const { rerender, getByText, getByTestId } = render(<Harness status="visible" />);
    await flush();
    const yes = getByText('Yes');
    const no = getByText('No');
    expect(document.activeElement).toBe(yes);

    // Tab from the last button wraps to the first, Shift+Tab back again
    fireEvent.keyDown(yes, { key: 'Tab' });
    expect(document.activeElement).toBe(no);
    fireEvent.keyDown(no, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(yes);

    rerender(<Harness status="exiting" />);
    await flush();
    expect(document.activeElement).toBe(getByTestId('trigger'));
  });

  it('keeps Escape and outside clicks working', async () => {
    const onCancel = vi.fn();
    const { getByTestId } = render(<Harness status="visible" extra={{ onCancel }} />);
    await flush();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
    fireEvent.mouseDown(getByTestId('outside'));
    expect(onCancel).toHaveBeenCalledTimes(2);
  });
});

describe('antd round 2: banner live region', () => {
  it.each([
    ['default', 'status', 'polite'],
    ['info', 'status', 'polite'],
    ['success', 'status', 'polite'],
    ['announcement', 'status', 'polite'],
    ['warning', 'alert', 'assertive'],
    ['error', 'alert', 'assertive'],
  ] as const)('%s uses role=%s with aria-live=%s', (variant: BannerVariant, role, live) => {
    const { getByRole } = render(
      <AntdBanner message="News" variant={variant} position="top" dismissible={false} status="visible" />
    );
    expect(getByRole(role)).toHaveAttribute('aria-live', live);
    expect(document.querySelector('[role="banner"]')).toBeNull();
  });
});
