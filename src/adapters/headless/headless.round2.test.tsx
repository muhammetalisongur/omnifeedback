/**
 * Headless theme, round 2: unique dialog ids, Escape only while open,
 * popconfirm focus trap, colored toast, default toast icons, injected CSS.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { createRef, useRef, useState, type ReactElement, type JSX } from 'react';
import { headlessAdapter } from './index';
import type { IAdapterConfirmProps, IAdapterPromptProps, IAdapterPopconfirmProps } from '../types';

const { ConfirmComponent: Confirm, PromptComponent: Prompt, DrawerComponent: Drawer } = headlessAdapter;
const { PopconfirmComponent: Popconfirm, ToastComponent: Toast } = headlessAdapter;

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
  document.body.style.position = '';
});

async function flush(ms = 50): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

/** Ids referenced by aria-labelledby / aria-describedby must exist and be unique */
function expectAriaIdsResolve(): void {
  const referenced = Array.from(
    document.querySelectorAll('[aria-labelledby],[aria-describedby]')
  ).flatMap((el) =>
    [el.getAttribute('aria-labelledby'), el.getAttribute('aria-describedby')]
      .filter((v): v is string => v !== null)
      .flatMap((v) => v.split(/\s+/))
  );
  expect(referenced.length).toBeGreaterThan(0);
  for (const id of referenced) {
    expect(document.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
  }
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

describe('headless round 2', () => {
  describe('A: unique aria ids', () => {
    it('two open confirms get different, resolvable title ids', () => {
      render(
        <>
          <Confirm {...confirmBase} title="First" />
          <Confirm {...confirmBase} title="Second" />
        </>
      );
      const dialogs = screen.getAllByRole('alertdialog');
      const ids = dialogs.map((d) => d.getAttribute('aria-labelledby'));
      expect(new Set(ids).size).toBe(2);
      expect(document.getElementById(ids[0] ?? '')?.textContent).toBe('First');
      expect(document.getElementById(ids[1] ?? '')?.textContent).toBe('Second');
      expectAriaIdsResolve();
    });

    it('two open prompts get unique ids', () => {
      render(
        <>
          <Prompt {...promptBase} error="Bad" />
          <Prompt {...promptBase} error="Bad" />
        </>
      );
      expectAriaIdsResolve();
    });

    it('two open drawers get unique ids', () => {
      const props = {
        content: <p>Body</p>,
        title: 'Panel',
        placement: 'right',
        size: 'md',
        closable: true,
        closeOnBackdropClick: true,
        closeOnEscape: true,
        status: 'visible',
        onRequestClose: vi.fn(),
      } as const;
      render(
        <>
          <Drawer {...props} />
          <Drawer {...props} />
        </>
      );
      expectAriaIdsResolve();
    });

    it('two open popconfirms get unique ids', () => {
      const trigger = createRef<HTMLButtonElement>();
      const props: IAdapterPopconfirmProps = {
        message: 'Delete?',
        title: 'Careful',
        confirmText: 'Yes',
        cancelText: 'No',
        confirmVariant: 'danger',
        placement: 'top',
        triggerRef: trigger as React.RefObject<HTMLElement>,
        status: 'visible',
        onConfirm: vi.fn(),
        onCancel: vi.fn(),
      };
      render(
        <>
          <button ref={trigger}>trigger</button>
          <Popconfirm {...props} />
          <Popconfirm {...props} />
        </>
      );
      expectAriaIdsResolve();
    });
  });

  describe('B: Escape only while open', () => {
    it.each([
      ['confirm', (onCancel: () => void, status: 'visible' | 'exiting'): ReactElement => (
        <Confirm {...confirmBase} status={status} onCancel={onCancel} />
      )],
      ['prompt', (onCancel: () => void, status: 'visible' | 'exiting'): ReactElement => (
        <Prompt {...promptBase} status={status} onCancel={onCancel} />
      )],
    ])('%s ignores Escape while exiting', (_name, make) => {
      const onCancel = vi.fn();
      const { rerender } = render(make(onCancel, 'visible'));
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalledTimes(1);
      rerender(make(onCancel, 'exiting'));
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe('C: popconfirm focus trap', () => {
    function Harness({ onCancel }: { onCancel: () => void }): JSX.Element {
      const trigger = useRef<HTMLButtonElement>(null);
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button ref={trigger} onClick={() => setOpen(true)}>
            trigger
          </button>
          <button>after</button>
          {open && (
            <Popconfirm
              message="Delete?"
              confirmText="Yes"
              cancelText="No"
              confirmVariant="danger"
              placement="top"
              triggerRef={trigger as React.RefObject<HTMLElement>}
              status="visible"
              onConfirm={vi.fn()}
              onCancel={() => {
                onCancel();
                setOpen(false);
              }}
            />
          )}
        </div>
      );
    }

    it('focuses confirm, keeps Tab inside and returns focus to the trigger', async () => {
      const onCancel = vi.fn();
      render(<Harness onCancel={onCancel} />);
      const trigger = screen.getByRole('button', { name: 'trigger' });
      trigger.focus();
      fireEvent.click(trigger);
      await flush();

      const yes = screen.getByRole('button', { name: 'Yes' });
      const no = screen.getByRole('button', { name: 'No' });
      expect(document.activeElement).toBe(yes);

      // Tab from the last element wraps to the first
      fireEvent.keyDown(yes, { key: 'Tab' });
      expect(document.activeElement).toBe(no);
      fireEvent.keyDown(no, { key: 'Tab', shiftKey: true });
      expect(document.activeElement).toBe(yes);

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalledTimes(1);
      await flush();
      expect(document.activeElement).toBe(trigger);
    });

    it('outside click still cancels', async () => {
      const onCancel = vi.fn();
      render(<Harness onCancel={onCancel} />);
      fireEvent.click(screen.getByRole('button', { name: 'trigger' }));
      await flush();
      fireEvent.mouseDown(screen.getByRole('button', { name: 'after' }));
      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe('E/G: toast', () => {
    const base = { message: 'Hi', dismissible: true, status: 'visible' } as const;

    it('colored toast is a solid variant card with white text', () => {
      render(<Toast {...base} variant="success" theme="colored" />);
      const cls = screen.getByRole('alert').className;
      expect(cls).toContain('bg-green-700');
      expect(cls).toContain('text-white');
    });

    it.each(['success', 'error', 'warning', 'info'] as const)('%s has a default icon', (variant) => {
      render(<Toast {...base} variant={variant} />);
      expect(screen.getByRole('alert').querySelector('svg[data-of-toast-icon]')).not.toBeNull();
    });

    it('a custom icon replaces the default one', () => {
      render(<Toast {...base} variant="success" icon={<span data-testid="mine" />} />);
      expect(screen.getByTestId('mine')).toBeInTheDocument();
      expect(document.querySelector('svg[data-of-toast-icon]')).toBeNull();
    });
  });

  describe('G (banner): notification role, not a landmark', () => {
    const Banner = headlessAdapter.BannerComponent;
    const base = { message: 'News', position: 'top', dismissible: false, status: 'visible' } as const;

    it.each(['default', 'info', 'success', 'announcement'] as const)('%s is a polite status', (variant) => {
      render(<Banner {...base} variant={variant} />);
      const el = screen.getByRole('status');
      expect(el).toHaveAttribute('aria-live', 'polite');
      expect(document.querySelector('[role="banner"]')).toBeNull();
    });

    it.each(['warning', 'error'] as const)('%s is an assertive alert', (variant) => {
      render(<Banner {...base} variant={variant} />);
      const el = screen.getByRole('alert');
      expect(el).toHaveAttribute('aria-live', 'assertive');
      expect(document.querySelector('[role="banner"]')).toBeNull();
    });
  });

  describe('D: animations and injected CSS', () => {
    it('injects only the skeleton wave rule', () => {
      document.getElementById('omnifeedback-headless-styles')?.remove();
      headlessAdapter.injectStyles();
      const css = document.getElementById('omnifeedback-headless-styles')?.textContent ?? '';
      expect(css).toContain('.animate-shimmer');
      expect(css).not.toContain('indeterminate');
    });
  });
});
