/**
 * Chakra theme, round 2: unique dialog ids, Escape only while open,
 * focus trap in the popconfirm, real animation classes.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { createRef, type JSX } from 'react';
import { chakraAdapter } from './index';
import type { IAdapterConfirmProps, IAdapterPromptProps, IAdapterPopconfirmProps } from '../types';

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

const confirmBase: IAdapterConfirmProps = {
  message: 'Sure?',
  title: 'Confirm',
  confirmText: 'Yes',
  cancelText: 'No',
  confirmVariant: 'primary',
  status: 'visible',
  onConfirm: vi.fn(),
  onCancel: vi.fn(),
};

const promptBase: IAdapterPromptProps = {
  title: 'Name',
  message: 'Your name',
  inputType: 'text',
  confirmText: 'OK',
  cancelText: 'Cancel',
  value: '',
  error: 'Required',
  onValueChange: vi.fn(),
  onConfirm: vi.fn(),
  onCancel: vi.fn(),
  status: 'visible',
};

/** Every id referenced by aria-labelledby / aria-describedby resolves to one element */
function expectAriaIdsUniqueAndResolved(): string[] {
  const refs = Array.from(document.querySelectorAll('[aria-labelledby],[aria-describedby]')).flatMap((el) =>
    [el.getAttribute('aria-labelledby'), el.getAttribute('aria-describedby')]
      .filter((v): v is string => v !== null)
      .flatMap((v) => v.split(' '))
  );
  for (const id of refs) {
    expect(document.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
  }
  return refs;
}

async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
}

describe('chakra round 2', () => {
  describe('A: unique dialog ids', () => {
    it('two confirms get different title and message ids', () => {
      const Confirm = chakraAdapter.ConfirmComponent;
      render(
        <>
          <Confirm {...confirmBase} />
          <Confirm {...confirmBase} />
        </>
      );
      const dialogs = document.querySelectorAll('[role="alertdialog"]');
      expect(dialogs).toHaveLength(2);
      const [a, b] = Array.from(dialogs);
      expect(a?.getAttribute('aria-labelledby')).not.toBe(b?.getAttribute('aria-labelledby'));
      expect(a?.getAttribute('aria-describedby')).not.toBe(b?.getAttribute('aria-describedby'));
      expect(expectAriaIdsUniqueAndResolved().length).toBe(4);
    });

    it('two prompts get different title and error ids', () => {
      const Prompt = chakraAdapter.PromptComponent;
      render(
        <>
          <Prompt {...promptBase} />
          <Prompt {...promptBase} />
        </>
      );
      expect(expectAriaIdsUniqueAndResolved().length).toBeGreaterThanOrEqual(4);
    });

    it('two drawers get different title ids', () => {
      const Drawer = chakraAdapter.DrawerComponent;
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
          <Drawer {...props} />
          <Drawer {...props} />
        </>
      );
      expect(expectAriaIdsUniqueAndResolved()).toHaveLength(2);
    });

    it('two popconfirms get different title and message ids', () => {
      const Popconfirm = chakraAdapter.PopconfirmComponent;
      const triggerRef = createRef<HTMLButtonElement>();
      const props: IAdapterPopconfirmProps = {
        title: 'Delete',
        message: 'Delete?',
        confirmText: 'Yes',
        cancelText: 'No',
        confirmVariant: 'danger',
        placement: 'top',
        triggerRef: triggerRef as React.RefObject<HTMLElement>,
        status: 'visible',
        onConfirm: vi.fn(),
        onCancel: vi.fn(),
      };
      render(
        <>
          <button ref={triggerRef}>trigger</button>
          <Popconfirm {...props} />
          <Popconfirm {...props} />
        </>
      );
      expect(expectAriaIdsUniqueAndResolved()).toHaveLength(4);
    });
  });

  describe('B: Escape only while open', () => {
    it('confirm ignores Escape while exiting', () => {
      const Confirm = chakraAdapter.ConfirmComponent;
      const onCancel = vi.fn();
      const { rerender } = render(<Confirm {...confirmBase} onCancel={onCancel} status="exiting" />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).not.toHaveBeenCalled();
      rerender(<Confirm {...confirmBase} onCancel={onCancel} status="visible" />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it('prompt ignores Escape while exiting', () => {
      const Prompt = chakraAdapter.PromptComponent;
      const onCancel = vi.fn();
      const { rerender } = render(<Prompt {...promptBase} onCancel={onCancel} status="exiting" />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).not.toHaveBeenCalled();
      rerender(<Prompt {...promptBase} onCancel={onCancel} status="entering" />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe('C: popconfirm focus trap', () => {
    function Harness(props: { status: IAdapterPopconfirmProps['status']; onCancel?: () => void }): JSX.Element {
      const Popconfirm = chakraAdapter.PopconfirmComponent;
      const triggerRef = createRef<HTMLButtonElement>();
      return (
        <div>
          <button ref={triggerRef} data-testid="trigger">
            trigger
          </button>
          <button data-testid="other">other</button>
          {props.status !== 'removed' && (
            <Popconfirm
              message="Delete?"
              confirmText="Yes"
              cancelText="No"
              confirmVariant="danger"
              placement="top"
              triggerRef={triggerRef as React.RefObject<HTMLElement>}
              status={props.status}
              onConfirm={vi.fn()}
              onCancel={props.onCancel ?? vi.fn()}
            />
          )}
        </div>
      );
    }

    it('focuses the confirm button, keeps Tab inside and returns focus to the trigger', async () => {
      const { rerender, getByTestId, getByRole } = render(<Harness status="removed" />);
      getByTestId('trigger').focus();
      rerender(<Harness status="visible" />);
      await flush();

      const confirm = getByRole('button', { name: 'Yes' });
      const cancel = getByRole('button', { name: 'No' });
      expect(document.activeElement).toBe(confirm);

      // Tab from the last element wraps to the first, Shift+Tab back
      fireEvent.keyDown(confirm, { key: 'Tab' });
      expect(document.activeElement).toBe(cancel);
      fireEvent.keyDown(cancel, { key: 'Tab', shiftKey: true });
      expect(document.activeElement).toBe(confirm);

      rerender(<Harness status="removed" />);
      await flush();
      expect(document.activeElement).toBe(getByTestId('trigger'));
    });

    it('Escape and outside click still cancel', async () => {
      const onCancel = vi.fn();
      const { getByTestId } = render(<Harness status="visible" onCancel={onCancel} />);
      await flush();
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalledTimes(1);
      fireEvent.mouseDown(getByTestId('other'));
      expect(onCancel).toHaveBeenCalledTimes(2);
    });
  });

  describe('D/F: animation classes and injected CSS', () => {
    it('injected CSS does not override Tailwind animate-spin', () => {
      document.getElementById('omnifeedback-chakra-styles')?.remove();
      chakraAdapter.injectStyles();
      const css = document.getElementById('omnifeedback-chakra-styles')?.textContent ?? '';
      expect(css).not.toMatch(/\.chakra-spinner\b/);
      expect(css).not.toMatch(/@keyframes spin\b/);
      document.getElementById('omnifeedback-chakra-styles')?.remove();
    });
  });

  describe('G: banner role', () => {
    it('is a live status for calm variants and an alert for warning/error', () => {
      const Banner = chakraAdapter.BannerComponent;
      const roles = (['default', 'info', 'success', 'announcement', 'warning', 'error'] as const).map((variant) => {
        const { container, unmount } = render(
          <Banner message="News" variant={variant} position="top" dismissible={false} status="visible" />
        );
        const el = container.firstElementChild;
        const result = [el?.getAttribute('role'), el?.getAttribute('aria-live')].join(':');
        unmount();
        return result;
      });
      expect(roles).toEqual([
        'status:polite',
        'status:polite',
        'status:polite',
        'status:polite',
        'alert:assertive',
        'alert:assertive',
      ]);
      expect(document.querySelector('[role="banner"]')).toBeNull();
    });
  });
});
