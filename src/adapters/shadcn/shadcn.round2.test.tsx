/**
 * shadcn theme, round 2: unique dialog ids, Escape only while open,
 * popconfirm focus trap, notification roles, default alert icons and
 * injected CSS.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { createRef, type ReactElement } from 'react';
import { shadcnAdapter } from './index';
import type {
  IAdapterConfirmProps,
  IAdapterPromptProps,
  IAdapterDrawerProps,
  IAdapterPopconfirmProps,
} from '../types';
import type { BannerVariant } from '../../core/types';

const { ConfirmComponent, PromptComponent, DrawerComponent, PopconfirmComponent, BannerComponent, AlertComponent } =
  shadcnAdapter;

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
  document.body.style.position = '';
});

async function flushFrames(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 30));
  });
}

const confirmProps: IAdapterConfirmProps = {
  title: 'Delete?',
  message: 'Gone for good',
  confirmText: 'Yes',
  cancelText: 'No',
  confirmVariant: 'danger',
  status: 'visible',
  onConfirm: vi.fn(),
  onCancel: vi.fn(),
};

const promptProps: IAdapterPromptProps = {
  title: 'Name',
  message: 'Who are you?',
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

const drawerProps: IAdapterDrawerProps = {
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

/**
 * Every id that an aria-labelledby / aria-describedby of the given dialogs
 * points at must be unique in the document and resolve to an element
 */
function expectUniqueAriaTargets(dialogs: HTMLElement[]): void {
  const referenced = dialogs.flatMap((dialog) =>
    Array.from(dialog.querySelectorAll<HTMLElement>('[aria-labelledby],[aria-describedby]'))
      .concat(dialog)
      .flatMap((el) => [el.getAttribute('aria-labelledby'), el.getAttribute('aria-describedby')])
      .filter((id): id is string => Boolean(id))
      .flatMap((id) => id.split(' '))
  );
  expect(referenced.length).toBeGreaterThan(0);
  for (const id of referenced) {
    expect(document.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
  }
}

describe('shadcn round 2', () => {
  // ------------------------------------------------------------------ A
  describe('A: unique ids per dialog', () => {
    it('two confirms get different, working title and description ids', () => {
      render(
        <>
          <ConfirmComponent {...confirmProps} title="First" />
          <ConfirmComponent {...confirmProps} title="Second" />
        </>
      );
      const dialogs = screen.getAllByRole('alertdialog');
      expect(dialogs[0]).toHaveAccessibleName('First');
      expect(dialogs[1]).toHaveAccessibleName('Second');
      expect(dialogs[0]).toHaveAccessibleDescription('Gone for good');
      expectUniqueAriaTargets(dialogs);
    });

    it('two prompts get different title and error ids', () => {
      render(
        <>
          <PromptComponent {...promptProps} title="First" />
          <PromptComponent {...promptProps} title="Second" />
        </>
      );
      const dialogs = screen.getAllByRole('dialog');
      expect(dialogs[0]).toHaveAccessibleName('First');
      expect(dialogs[1]).toHaveAccessibleName('Second');
      expect(screen.getAllByRole('textbox')[0]).toHaveAccessibleDescription('Required');
      expectUniqueAriaTargets(dialogs);
    });

    it('two drawers get different title ids', () => {
      render(
        <>
          <DrawerComponent {...drawerProps} title="First" />
          <DrawerComponent {...drawerProps} title="Second" />
        </>
      );
      const dialogs = screen.getAllByRole('dialog');
      expect(dialogs[0]).toHaveAccessibleName('First');
      expect(dialogs[1]).toHaveAccessibleName('Second');
      expectUniqueAriaTargets(dialogs);
    });

    it('two popconfirms get different title and message ids', () => {
      const triggerRef = createRef<HTMLButtonElement>();
      const pop = (title: string): ReactElement => (
        <PopconfirmComponent
          title={title}
          message="Remove it?"
          confirmText="Yes"
          cancelText="No"
          confirmVariant="danger"
          placement="top"
          triggerRef={triggerRef as React.RefObject<HTMLElement>}
          status="visible"
          onConfirm={vi.fn()}
          onCancel={vi.fn()}
        />
      );
      render(
        <>
          <button ref={triggerRef}>trigger</button>
          {pop('First')}
          {pop('Second')}
        </>
      );
      const dialogs = screen.getAllByRole('alertdialog');
      expect(dialogs[0]).toHaveAccessibleName('First');
      expect(dialogs[1]).toHaveAccessibleName('Second');
      expect(dialogs[0]).toHaveAccessibleDescription('Remove it?');
      expectUniqueAriaTargets(dialogs);
    });
  });

  // ------------------------------------------------------------------ B
  describe('B: Escape only while open', () => {
    it('confirm ignores Escape while exiting', () => {
      const onCancel = vi.fn();
      render(<ConfirmComponent {...confirmProps} status="exiting" onCancel={onCancel} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).not.toHaveBeenCalled();
    });

    it('confirm cancels on Escape while entering', () => {
      const onCancel = vi.fn();
      render(<ConfirmComponent {...confirmProps} status="entering" onCancel={onCancel} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it('prompt ignores Escape while exiting', () => {
      const onCancel = vi.fn();
      render(<PromptComponent {...promptProps} status="exiting" onCancel={onCancel} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).not.toHaveBeenCalled();
    });

    it('prompt cancels on Escape while visible', () => {
      const onCancel = vi.fn();
      render(<PromptComponent {...promptProps} onCancel={onCancel} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });

  // ------------------------------------------------------------------ C
  describe('C: popconfirm focus trap', () => {
    function renderPop(
      extra: Partial<IAdapterPopconfirmProps> = {}
    ): { trigger: HTMLButtonElement; rerender: (extra: Partial<IAdapterPopconfirmProps>) => void } {
      const trigger = document.createElement('button');
      trigger.textContent = 'trigger';
      document.body.appendChild(trigger);
      const triggerRef = { current: trigger };
      const element = (more: Partial<IAdapterPopconfirmProps>): ReactElement => (
        <PopconfirmComponent
          message="Delete?"
          confirmText="Yes"
          cancelText="No"
          confirmVariant="danger"
          placement="top"
          triggerRef={triggerRef}
          status="visible"
          onConfirm={vi.fn()}
          onCancel={vi.fn()}
          {...more}
        />
      );
      trigger.focus();
      const result = render(element(extra));
      return { trigger, rerender: (more) => result.rerender(element({ ...extra, ...more })) };
    }

    it('starts on the confirm button and keeps Tab inside', async () => {
      const { trigger } = renderPop();
      await flushFrames();
      const yes = screen.getByRole('button', { name: 'Yes' });
      const no = screen.getByRole('button', { name: 'No' });
      expect(document.activeElement).toBe(yes);

      fireEvent.keyDown(yes, { key: 'Tab' });
      expect(document.activeElement).toBe(no);
      fireEvent.keyDown(no, { key: 'Tab', shiftKey: true });
      expect(document.activeElement).toBe(yes);

      trigger.focus();
      expect(screen.getByRole('alertdialog').contains(document.activeElement)).toBe(true);
      trigger.remove();
    });

    it('returns focus to the trigger on close', async () => {
      const { trigger, rerender } = renderPop();
      await flushFrames();
      rerender({ status: 'exiting' });
      expect(document.activeElement).toBe(trigger);
      trigger.remove();
    });

    it('keeps Escape and outside clicks working', async () => {
      const onCancel = vi.fn();
      const { trigger } = renderPop({ onCancel });
      await flushFrames();
      fireEvent.keyDown(document, { key: 'Escape' });
      fireEvent.mouseDown(document.body);
      expect(onCancel).toHaveBeenCalledTimes(2);
      trigger.remove();
    });
  });

  // ------------------------------------------------------------------ D/E
  describe('D/E: injected CSS', () => {
    it('injects no unused CSS (every class ships in styles.css)', () => {
      const before = document.head.innerHTML;
      shadcnAdapter.injectStyles();
      expect(document.head.innerHTML).not.toContain('accordion');
      expect(document.head.innerHTML).toBe(before);
    });
  });

  // ------------------------------------------------------------------ F
  describe('F: alert default icons', () => {
    it.each(['default', 'success', 'error', 'warning', 'info'] as const)('draws a %s icon unless hidden', (variant) => {
      const { container, unmount } = render(
        <AlertComponent message="Note" variant={variant} dismissible={false} status="visible" />
      );
      const icon = container.querySelector(`[data-alert-icon="${variant}"]`);
      expect(icon).not.toBeNull();
      unmount();
      const hidden = render(<AlertComponent message="Note" variant={variant} dismissible={false} hideIcon status="visible" />);
      expect(hidden.container.querySelector('svg[data-alert-icon]')).toBeNull();
    });

    it('variants have distinct icons, and a custom icon replaces the default', () => {
      const shapes = (['success', 'error', 'warning', 'info'] as const).map((variant) => {
        const { container, unmount } = render(
          <AlertComponent message="Note" variant={variant} dismissible={false} status="visible" />
        );
        const html = container.querySelector('[data-alert-icon]')?.innerHTML ?? '';
        unmount();
        return html;
      });
      expect(new Set(shapes).size).toBe(4);
      render(<AlertComponent message="Note" variant="info" dismissible={false} icon={<span data-testid="mine" />} status="visible" />);
      expect(screen.getByTestId('mine')).toBeInTheDocument();
      expect(document.querySelector('svg[data-alert-icon]')).toBeNull();
    });
  });

  // ------------------------------------------------------------------ G
  describe('G: banner role', () => {
    const banner = (variant: BannerVariant): ReactElement => (
      <BannerComponent message="News" variant={variant} position="top" dismissible={false} status="visible" />
    );

    it('is not a page landmark', () => {
      render(banner('info'));
      expect(screen.queryByRole('banner')).toBeNull();
    });

    it.each(['default', 'info', 'success', 'announcement'] as const)('announces %s politely', (variant) => {
      render(banner(variant));
      expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
    });

    it.each(['warning', 'error'] as const)('announces %s assertively', (variant) => {
      render(banner(variant));
      expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive');
    });
  });
});
