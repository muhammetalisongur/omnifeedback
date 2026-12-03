/**
 * Mantine theme, round 2: unique dialog ids, Escape only while open,
 * popconfirm focus trap, drawer close button without a title row
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { createRef, type JSX } from 'react';
import { MantineConfirm } from './MantineConfirm';
import { MantinePrompt } from './MantinePrompt';
import { MantineDrawer } from './MantineDrawer';
import { MantinePopconfirm } from './MantinePopconfirm';
import { MantineBanner } from './MantineBanner';
import { mantineAdapter } from './index';
import type {
  IAdapterConfirmProps,
  IAdapterPromptProps,
  IAdapterDrawerProps,
  IAdapterPopconfirmProps,
} from '../types';

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

async function flush(ms = 50): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

/** The element an aria attribute points at must exist and be unique */
function referenced(el: Element, attr: string): HTMLElement {
  const id = el.getAttribute(attr);
  expect(id).toBeTruthy();
  const matches = document.querySelectorAll(`[id="${String(id)}"]`);
  expect(matches).toHaveLength(1);
  return matches[0] as HTMLElement;
}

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
  inputType: 'text',
  confirmText: 'OK',
  cancelText: 'Cancel',
  value: '',
  onValueChange: vi.fn(),
  onConfirm: vi.fn(),
  onCancel: vi.fn(),
  status: 'visible',
};

const drawerBase: IAdapterDrawerProps = {
  title: 'Panel',
  content: <p>Body</p>,
  placement: 'right',
  size: 'md',
  closable: true,
  closeOnBackdropClick: true,
  closeOnEscape: true,
  status: 'visible',
  onRequestClose: vi.fn(),
};

describe('mantine round 2', () => {
  describe('A: unique aria ids', () => {
    it('two open confirms get different title and message ids', () => {
      render(
        <>
          <MantineConfirm {...confirmBase} title="First" />
          <MantineConfirm {...confirmBase} title="Second" />
        </>
      );
      const dialogs = screen.getAllByRole('alertdialog');
      expect(dialogs).toHaveLength(2);
      const [a, b] = dialogs as [HTMLElement, HTMLElement];
      expect(a.getAttribute('aria-labelledby')).not.toBe(b.getAttribute('aria-labelledby'));
      expect(referenced(a, 'aria-labelledby')).toHaveTextContent('First');
      expect(referenced(b, 'aria-labelledby')).toHaveTextContent('Second');
      expect(referenced(a, 'aria-describedby')).toHaveTextContent('Sure?');
      expect(referenced(b, 'aria-describedby')).toHaveTextContent('Sure?');
    });

    it('two open prompts get different title and error ids', () => {
      render(
        <>
          <MantinePrompt {...promptBase} title="One" error="Bad one" />
          <MantinePrompt {...promptBase} title="Two" error="Bad two" />
        </>
      );
      const [a, b] = screen.getAllByRole('dialog') as [HTMLElement, HTMLElement];
      expect(referenced(a, 'aria-labelledby')).toHaveTextContent('One');
      expect(referenced(b, 'aria-labelledby')).toHaveTextContent('Two');
      const [inputA, inputB] = screen.getAllByRole('textbox') as [HTMLElement, HTMLElement];
      expect(referenced(inputA, 'aria-describedby')).toHaveTextContent('Bad one');
      expect(referenced(inputB, 'aria-describedby')).toHaveTextContent('Bad two');
    });

    it('two open drawers get different title ids', () => {
      render(
        <>
          <MantineDrawer {...drawerBase} title="Left" />
          <MantineDrawer {...drawerBase} title="Right" />
        </>
      );
      const [a, b] = screen.getAllByRole('dialog') as [HTMLElement, HTMLElement];
      expect(referenced(a, 'aria-labelledby')).toHaveTextContent('Left');
      expect(referenced(b, 'aria-labelledby')).toHaveTextContent('Right');
    });

    it('two open popconfirms get different title and message ids', () => {
      const triggerRef = createRef<HTMLButtonElement>();
      const props: IAdapterPopconfirmProps = {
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
          <MantinePopconfirm {...props} title="P1" />
          <MantinePopconfirm {...props} title="P2" />
        </>
      );
      const [a, b] = screen.getAllByRole('alertdialog') as [HTMLElement, HTMLElement];
      expect(referenced(a, 'aria-labelledby')).toHaveTextContent('P1');
      expect(referenced(b, 'aria-labelledby')).toHaveTextContent('P2');
      expect(referenced(a, 'aria-describedby')).toHaveTextContent('Delete?');
      expect(referenced(b, 'aria-describedby')).toHaveTextContent('Delete?');
    });
  });

  describe('B: Escape only while open', () => {
    it('confirm ignores Escape while exiting', () => {
      const onCancel = vi.fn();
      render(<MantineConfirm {...confirmBase} status="exiting" onCancel={onCancel} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).not.toHaveBeenCalled();
    });

    it('confirm handles Escape while visible and entering', () => {
      const onCancel = vi.fn();
      const { rerender } = render(<MantineConfirm {...confirmBase} status="entering" onCancel={onCancel} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      rerender(<MantineConfirm {...confirmBase} status="visible" onCancel={onCancel} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalledTimes(2);
    });

    it('prompt ignores Escape while exiting', () => {
      const onCancel = vi.fn();
      render(<MantinePrompt {...promptBase} status="exiting" onCancel={onCancel} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).not.toHaveBeenCalled();
    });

    it('prompt handles Escape while visible', () => {
      const onCancel = vi.fn();
      render(<MantinePrompt {...promptBase} onCancel={onCancel} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe('C: popconfirm focus trap', () => {
    function Harness(props: { open: boolean; onCancel?: () => void }): JSX.Element {
      const triggerRef = createRef<HTMLButtonElement>();
      return (
        <div>
          <button ref={triggerRef}>trigger</button>
          <span data-testid="outside">outside</span>
          {props.open && (
            <MantinePopconfirm
              message="Delete?"
              confirmText="Yes"
              cancelText="No"
              confirmVariant="danger"
              placement="top"
              triggerRef={triggerRef as React.RefObject<HTMLElement>}
              status="visible"
              onConfirm={vi.fn()}
              onCancel={props.onCancel ?? vi.fn()}
            />
          )}
        </div>
      );
    }

    it('focuses the confirm button, keeps Tab inside, returns focus to the trigger', async () => {
      const { rerender } = render(<Harness open={false} />);
      const trigger = screen.getByRole('button', { name: 'trigger' });
      trigger.focus();

      rerender(<Harness open />);
      await flush();
      const yes = screen.getByRole('button', { name: 'Yes' });
      const no = screen.getByRole('button', { name: 'No' });
      expect(document.activeElement).toBe(yes);

      // Tab from the last element wraps to the first, Shift+Tab back again
      fireEvent.keyDown(yes, { key: 'Tab' });
      expect(document.activeElement).toBe(no);
      fireEvent.keyDown(no, { key: 'Tab', shiftKey: true });
      expect(document.activeElement).toBe(yes);

      rerender(<Harness open={false} />);
      await flush();
      expect(document.activeElement).toBe(trigger);
    });

    it('Escape and outside click still cancel', async () => {
      const onCancel = vi.fn();
      render(<Harness open onCancel={onCancel} />);
      await flush();
      fireEvent.keyDown(document, { key: 'Escape' });
      fireEvent.mouseDown(screen.getByTestId('outside'));
      expect(onCancel).toHaveBeenCalledTimes(2);
    });
  });

  describe('D: animations point at shipped classes', () => {
    it('injects no duplicate keyframes', () => {
      document.getElementById('omnifeedback-mantine-styles')?.remove();
      mantineAdapter.injectStyles();
      const css = document.getElementById('omnifeedback-mantine-styles')?.textContent ?? '';
      expect(css).not.toContain('@keyframes');
      expect(css).toContain('--mantine-color-blue-6');
    });
  });

  describe('E: drawer close button', () => {
    it('is shown without a title when closable', () => {
      render(<MantineDrawer {...drawerBase} title={undefined} />);
      expect(screen.getByRole('button', { name: 'Close drawer' })).toBeInTheDocument();
    });

    it('is shown with a custom header and closes the drawer', () => {
      const onRequestClose = vi.fn();
      render(<MantineDrawer {...drawerBase} header={<div>Custom</div>} onRequestClose={onRequestClose} />);
      fireEvent.click(screen.getByRole('button', { name: 'Close drawer' }));
      expect(onRequestClose).toHaveBeenCalledTimes(1);
    });

    it('is absent when not closable', () => {
      render(<MantineDrawer {...drawerBase} title={undefined} closable={false} />);
      expect(screen.queryByRole('button', { name: 'Close drawer' })).toBeNull();
    });
  });

  describe('G: banner role', () => {
    it.each(['default', 'info', 'success', 'announcement'] as const)('%s is a polite status', (variant) => {
      render(<MantineBanner message="News" variant={variant} position="top" dismissible={false} status="visible" />);
      expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
      expect(screen.queryByRole('banner')).toBeNull();
    });

    it.each(['warning', 'error'] as const)('%s is an assertive alert', (variant) => {
      render(<MantineBanner message="News" variant={variant} position="top" dismissible={false} status="visible" />);
      expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive');
    });
  });
});
