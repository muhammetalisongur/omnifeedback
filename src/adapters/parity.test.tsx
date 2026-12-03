/**
 * Option parity: every theme honours every option the built-in components
 * support.
 *
 * Visual options are checked by rendering the option on and off and
 * requiring different output (an ignored option renders the same markup).
 * Behavioural options are checked by what they do. Real colors, sizes and
 * positions are checked in a browser by tests/e2e/parity.spec.ts.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { createRef, type ReactElement } from 'react';
import { headlessAdapter } from './headless';
import { shadcnAdapter } from './shadcn';
import { mantineAdapter } from './mantine';
import { chakraAdapter } from './chakra';
import { muiAdapter } from './mui';
import { antdAdapter } from './antd';
import type {
  IFeedbackAdapter,
  IAdapterToastProps,
  IAdapterLoadingProps,
  IAdapterAlertProps,
  IAdapterProgressProps,
  IAdapterConfirmProps,
  IAdapterBannerProps,
  IAdapterDrawerProps,
  IAdapterPopconfirmProps,
  IAdapterPromptProps,
  IAdapterModalProps,
} from './types';

const ADAPTERS: [string, IFeedbackAdapter][] = [
  ['headless', headlessAdapter],
  ['shadcn', shadcnAdapter],
  ['mantine', mantineAdapter],
  ['chakra', chakraAdapter],
  ['mui', muiAdapter],
  ['antd', antdAdapter],
];

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
  document.body.style.position = '';
});

/** Markup of an element rendered alone */
function markup(element: ReactElement): string {
  const { container, unmount } = render(element);
  const html = document.body.innerHTML.length > container.innerHTML.length ? document.body.innerHTML : container.innerHTML;
  unmount();
  cleanup();
  return html;
}

/** Inline styles of every element currently in the document */
function allStyles(): string {
  return Array.from(document.body.querySelectorAll<HTMLElement>('[style]'))
    .map((el) => el.getAttribute('style') ?? '')
    .join(';');
}

/** All class names currently in the document */
function allClasses(): string {
  return Array.from(document.body.querySelectorAll('[class]'))
    .map((el) => el.getAttribute('class') ?? '')
    .join(' ');
}

describe.each(ADAPTERS)('%s: option parity', (_name, adapter) => {
  // ---------------------------------------------------------------- Toast
  describe('toast', () => {
    const Toast = adapter.ToastComponent;
    const base: IAdapterToastProps = { message: 'Hi', variant: 'success', dismissible: true, status: 'entering' };

    it('animation: every type renders differently', () => {
      const types = ['slide', 'fade', 'scale', 'bounce', 'none'] as const;
      const outputs = types.map((animation) => markup(<Toast {...base} position="top-right" animation={animation} />));
      expect(new Set(outputs).size).toBe(types.length);
    });

    it('position: slide direction follows the edge', () => {
      expect(markup(<Toast {...base} animation="slide" position="top-left" />)).not.toBe(
        markup(<Toast {...base} animation="slide" position="top-right" />)
      );
      expect(markup(<Toast {...base} animation="slide" position="top-center" />)).not.toBe(
        markup(<Toast {...base} animation="slide" position="bottom-center" />)
      );
    });

    it('showLeftBorder changes the toast', () => {
      expect(markup(<Toast {...base} showLeftBorder />)).not.toBe(markup(<Toast {...base} showLeftBorder={false} />));
    });

    it('theme: light, dark and colored all differ', () => {
      const outputs = (['light', 'dark', 'colored'] as const).map((theme) => markup(<Toast {...base} theme={theme} />));
      expect(new Set(outputs).size).toBe(3);
    });

    it('progress: draws the countdown bar at the requested edge and color', () => {
      render(<Toast {...base} status="visible" progress={{ duration: 3000, paused: false, position: 'top', color: 'rgb(255, 0, 0)' }} />);
      expect(document.querySelector('[data-of-toast-progress="top"]')).not.toBeNull();
      expect(allStyles()).toContain('rgb(255, 0, 0)');
      cleanup();
      render(<Toast {...base} status="visible" progress={{ duration: 3000, paused: true, position: 'bottom' }} />);
      expect(document.querySelector('[data-of-toast-progress="bottom"][data-paused="true"]')).not.toBeNull();
      cleanup();
      render(<Toast {...base} status="visible" />);
      expect(document.querySelector('[data-of-toast-progress]')).toBeNull();
    });
  });

  // -------------------------------------------------------------- Loading
  describe('loading', () => {
    const Loading = adapter.LoadingComponent;
    const base: IAdapterLoadingProps = {
      spinner: 'default',
      size: 'md',
      variant: 'primary',
      fullscreen: true,
      backdropOpacity: 0.5,
      status: 'visible',
      message: 'Wait',
    };

    it('spinner: every type renders differently', () => {
      const types = ['default', 'dots', 'bars', 'ring', 'pulse'] as const;
      const outputs = types.map((spinner) => markup(<Loading {...base} spinner={spinner} />));
      expect(new Set(outputs).size).toBe(types.length);
    });

    it('variant: primary, secondary and white differ', () => {
      const outputs = (['primary', 'secondary', 'white'] as const).map((variant) => markup(<Loading {...base} variant={variant} />));
      expect(new Set(outputs).size).toBe(3);
    });

    it('size: sm, md and lg differ', () => {
      const outputs = (['sm', 'md', 'lg'] as const).map((size) => markup(<Loading {...base} size={size} />));
      expect(new Set(outputs).size).toBe(3);
    });

    it('backdropOpacity changes the overlay', () => {
      expect(markup(<Loading {...base} backdropOpacity={0.2} />)).not.toBe(markup(<Loading {...base} backdropOpacity={0.8} />));
    });

    it('blur-sm and blurAmount blur-sm the backdrop', () => {
      render(<Loading {...base} blur />);
      expect(allStyles()).toMatch(/backdrop-filter:\s*blur\(4px\)/);
      cleanup();
      render(<Loading {...base} blur blurAmount="10px" />);
      expect(allStyles()).toMatch(/backdrop-filter:\s*blur\(10px\)/);
      cleanup();
      render(<Loading {...base} />);
      expect(allStyles()).not.toMatch(/backdrop-filter:\s*blur/);
    });

    it('cancellable shows a working cancel button', () => {
      const onCancel = vi.fn();
      render(<Loading {...base} cancellable cancelText="Stop" onCancel={onCancel} />);
      fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
      expect(onCancel).toHaveBeenCalledTimes(1);
      cleanup();
      render(<Loading {...base} cancellable onCancel={onCancel} />);
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
      cleanup();
      render(<Loading {...base} onCancel={onCancel} />);
      expect(screen.queryByRole('button')).toBeNull();
    });
  });

  // ---------------------------------------------------------------- Alert
  describe('alert', () => {
    const Alert = adapter.AlertComponent;
    const base: IAdapterAlertProps = { message: 'Note', variant: 'warning', dismissible: false, status: 'visible' };

    it('bordered changes the alert', () => {
      expect(markup(<Alert {...base} bordered />)).not.toBe(markup(<Alert {...base} bordered={false} />));
    });

    it('filled changes the alert', () => {
      expect(markup(<Alert {...base} filled />)).not.toBe(markup(<Alert {...base} filled={false} />));
    });
  });

  // ------------------------------------------------------------- Progress
  describe('progress', () => {
    const Progress = adapter.ProgressComponent;
    const base: IAdapterProgressProps = {
      value: 40,
      max: 100,
      showPercentage: true,
      variant: 'default',
      indeterminate: false,
      size: 'md',
      status: 'visible',
      label: 'Upload',
    };

    it('type circular draws a ring-3', () => {
      render(<Progress {...base} type="circular" />);
      expect(document.querySelector('[data-of-progress-type="circular"] svg circle')).not.toBeNull();
      expect(screen.getByText('40%')).toBeInTheDocument();
      expect(screen.getByText('Upload')).toBeInTheDocument();
      cleanup();
      render(<Progress {...base} type="linear" />);
      expect(document.querySelector('[data-of-progress-type="circular"]')).toBeNull();
    });

    it('circular follows variant, size and indeterminate', () => {
      expect(markup(<Progress {...base} type="circular" variant="success" />)).toContain('data-of-progress-type="circular"');
      expect(markup(<Progress {...base} type="circular" size="lg" indeterminate />)).toContain('data-of-progress-type="circular"');
      const variants = (['default', 'success', 'error'] as const).map((variant) => markup(<Progress {...base} type="circular" variant={variant} />));
      expect(new Set(variants).size).toBe(3);
      const sizes = (['sm', 'md', 'lg'] as const).map((size) => markup(<Progress {...base} type="circular" size={size} />));
      expect(new Set(sizes).size).toBe(3);
      expect(markup(<Progress {...base} type="circular" indeterminate />)).not.toBe(markup(<Progress {...base} type="circular" />));
    });

    it('striped and animated stripe the fill', () => {
      render(<Progress {...base} striped />);
      expect(allClasses()).toContain('bg-striped');
      expect(allClasses()).not.toContain('animate-striped');
      cleanup();
      render(<Progress {...base} striped animated />);
      expect(allClasses()).toContain('animate-striped');
      cleanup();
      render(<Progress {...base} />);
      expect(allClasses()).not.toContain('bg-striped');
    });

    it('color paints the fill, linear and circular', () => {
      render(<Progress {...base} color="rgb(1, 2, 3)" />);
      expect(allStyles()).toContain('rgb(1, 2, 3)');
      cleanup();
      render(<Progress {...base} type="circular" color="rgb(1, 2, 3)" />);
      expect(allStyles()).toContain('rgb(1, 2, 3)');
    });
  });

  // -------------------------------------------------------------- Confirm
  describe('confirm', () => {
    const Confirm = adapter.ConfirmComponent;
    const base: IAdapterConfirmProps = {
      message: 'Sure?',
      title: 'Confirm',
      confirmText: 'Yes',
      cancelText: 'No',
      confirmVariant: 'primary',
      status: 'visible',
      onConfirm: vi.fn(),
      onCancel: vi.fn(),
    };

    it('confirmLoading starts the confirm button in its loading state', () => {
      render(<Confirm {...base} confirmLoading />);
      expect(screen.getByRole('button', { name: /yes/i })).toBeDisabled();
      cleanup();
      render(<Confirm {...base} />);
      expect(screen.getByRole('button', { name: /yes/i })).not.toBeDisabled();
    });
  });

  // --------------------------------------------------------------- Banner
  describe('banner', () => {
    const Banner = adapter.BannerComponent;
    const base: IAdapterBannerProps = { message: 'News', variant: 'info', position: 'top', dismissible: false, status: 'visible' };

    it('renders every action and each one works', () => {
      const first = vi.fn();
      const second = vi.fn();
      render(
        <Banner
          {...base}
          actions={[
            { label: 'Accept', onClick: first, variant: 'primary' },
            { label: 'Details', onClick: second, variant: 'link' },
          ]}
        />
      );
      fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
      fireEvent.click(screen.getByRole('button', { name: 'Details' }));
      expect(first).toHaveBeenCalledTimes(1);
      expect(second).toHaveBeenCalledTimes(1);
    });

    it('action variants render differently', () => {
      const outputs = (['primary', 'secondary', 'link'] as const).map((variant) =>
        markup(<Banner {...base} actions={[{ label: 'Go', onClick: vi.fn(), variant }]} />)
      );
      expect(new Set(outputs).size).toBe(3);
    });

    it('hideIcon removes the icon', () => {
      render(<Banner {...base} icon={<span data-testid="banner-icon" />} />);
      expect(screen.getByTestId('banner-icon')).toBeInTheDocument();
      cleanup();
      render(<Banner {...base} icon={<span data-testid="banner-icon" />} hideIcon />);
      expect(screen.queryByTestId('banner-icon')).toBeNull();
      expect(markup(<Banner {...base} hideIcon />)).not.toBe(markup(<Banner {...base} />));
    });

    it('sticky, fullWidth and centered change the banner', () => {
      expect(markup(<Banner {...base} sticky />)).not.toBe(markup(<Banner {...base} sticky={false} />));
      expect(markup(<Banner {...base} fullWidth />)).not.toBe(markup(<Banner {...base} fullWidth={false} />));
      expect(markup(<Banner {...base} centered />)).not.toBe(markup(<Banner {...base} centered={false} />));
    });
  });

  // --------------------------------------------------------------- Drawer
  describe('drawer', () => {
    const Drawer = adapter.DrawerComponent;
    const base: IAdapterDrawerProps = {
      content: <p>Body</p>,
      placement: 'right',
      size: 'md',
      closable: true,
      closeOnBackdropClick: true,
      closeOnEscape: true,
      status: 'visible',
      onRequestClose: vi.fn(),
    };

    it('customSize sets the width (left/right) or height (top/bottom)', () => {
      render(<Drawer {...base} customSize={333} />);
      expect(allStyles()).toMatch(/width:\s*333px/);
      cleanup();
      render(<Drawer {...base} placement="bottom" customSize="40vh" />);
      expect(allStyles()).toMatch(/height:\s*40vh/);
    });

    it('overlay false drops the dimmed backdrop', () => {
      expect(markup(<Drawer {...base} overlay={false} />)).not.toBe(markup(<Drawer {...base} overlay />));
    });

    it('overlayOpacity changes the backdrop', () => {
      expect(markup(<Drawer {...base} overlayOpacity={0.1} />)).not.toBe(markup(<Drawer {...base} overlayOpacity={0.9} />));
    });

    it('preventScroll false leaves page scrolling alone', () => {
      render(<Drawer {...base} preventScroll={false} />);
      expect(document.body.style.overflow).not.toBe('hidden');
      cleanup();
      render(<Drawer {...base} />);
      expect(document.body.style.overflow).toBe('hidden');
    });
  });

  // ----------------------------------------------------------- Popconfirm
  describe('popconfirm', () => {
    const Popconfirm = adapter.PopconfirmComponent;

    function renderPop(extra: Partial<IAdapterPopconfirmProps> = {}, onCancel = vi.fn()): void {
      const triggerRef = createRef<HTMLButtonElement>();
      render(
        <div>
          <button ref={triggerRef}>trigger</button>
          <span data-testid="outside">outside</span>
          <Popconfirm
            message="Delete?"
            confirmText="Yes"
            cancelText="No"
            confirmVariant="danger"
            placement="top"
            triggerRef={triggerRef as React.RefObject<HTMLElement>}
            status="visible"
            onConfirm={vi.fn()}
            onCancel={onCancel}
            {...extra}
          />
        </div>
      );
    }

    function popMarkup(extra: Partial<IAdapterPopconfirmProps>): string {
      renderPop(extra);
      const html = document.body.innerHTML;
      cleanup();
      return html;
    }

    it('showArrow toggles the arrow', () => {
      expect(popMarkup({ showArrow: true })).not.toBe(popMarkup({ showArrow: false }));
    });

    it('offset moves the popover', () => {
      expect(popMarkup({ offset: 4 })).not.toBe(popMarkup({ offset: 40 }));
    });

    it('closes on an outside click unless closeOnClickOutside is false', () => {
      const onCancel = vi.fn();
      renderPop({}, onCancel);
      fireEvent.mouseDown(screen.getByTestId('outside'));
      expect(onCancel).toHaveBeenCalledTimes(1);
      cleanup();

      const kept = vi.fn();
      renderPop({ closeOnClickOutside: false }, kept);
      fireEvent.mouseDown(screen.getByTestId('outside'));
      expect(kept).not.toHaveBeenCalled();
    });

    it('a click inside the popover does not cancel', () => {
      const onCancel = vi.fn();
      renderPop({}, onCancel);
      fireEvent.mouseDown(screen.getByText('Delete?'));
      expect(onCancel).not.toHaveBeenCalled();
    });
  });

  // --------------------------------------------------------------- Prompt
  describe('prompt', () => {
    const Prompt = adapter.PromptComponent;
    const base: IAdapterPromptProps = {
      title: 'Name',
      inputType: 'text',
      confirmText: 'OK',
      cancelText: 'Cancel',
      value: 'Ada Lovelace',
      onValueChange: vi.fn(),
      onConfirm: vi.fn(),
      onCancel: vi.fn(),
      status: 'visible',
    };

    async function flushFocus(): Promise<void> {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
    }

    it('label labels the input', () => {
      render(<Prompt {...base} label="Full name" />);
      expect(screen.getByLabelText('Full name')).toBeInTheDocument();
    });

    it('icon is shown', () => {
      render(<Prompt {...base} icon={<span data-testid="prompt-icon" />} />);
      expect(screen.getByTestId('prompt-icon')).toBeInTheDocument();
    });

    it('rows sets the textarea height', () => {
      render(<Prompt {...base} inputType="textarea" rows={7} />);
      expect(document.querySelector('textarea')).toHaveAttribute('rows', '7');
      cleanup();
      render(<Prompt {...base} inputType="textarea" />);
      expect(document.querySelector('textarea')).toHaveAttribute('rows', '4');
    });

    it('maxLength and required reach the input', () => {
      render(<Prompt {...base} maxLength={5} required />);
      const input = document.querySelector('input');
      expect(input).toHaveAttribute('maxlength', '5');
      expect(input?.required === true || input?.getAttribute('aria-required') === 'true').toBe(true);
    });

    it('autoFocus focuses the input; false leaves it', async () => {
      render(<Prompt {...base} />);
      await flushFocus();
      expect(document.activeElement?.tagName).toBe('INPUT');
      cleanup();
      render(<Prompt {...base} autoFocus={false} />);
      await flushFocus();
      expect(document.activeElement?.tagName).not.toBe('INPUT');
    });

    it('selectOnFocus selects the value', async () => {
      render(<Prompt {...base} selectOnFocus />);
      await flushFocus();
      const input = document.activeElement as HTMLInputElement;
      expect(input.tagName).toBe('INPUT');
      expect([input.selectionStart, input.selectionEnd]).toEqual([0, 'Ada Lovelace'.length]);
    });
  });

  // ---------------------------------------------------------------- Modal
  describe('modal', () => {
    const Modal = adapter.ModalComponent;
    const base: IAdapterModalProps = {
      content: (
        <div>
          <button>first</button>
          <button id="second">second</button>
        </div>
      ),
      size: 'md',
      closable: false,
      closeOnBackdropClick: true,
      closeOnEscape: true,
      centered: true,
      scrollBehavior: 'inside',
      status: 'visible',
      onRequestClose: vi.fn(),
    };

    it('preventScroll false leaves page scrolling alone', () => {
      render(<Modal {...base} preventScroll={false} />);
      expect(document.body.style.overflow).not.toBe('hidden');
      cleanup();
      render(<Modal {...base} />);
      expect(document.body.style.overflow).toBe('hidden');
    });

    it('initialFocus focuses the matching element', async () => {
      render(<Modal {...base} initialFocus="#second" />);
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
      expect(document.activeElement?.id).toBe('second');
    });

    it('returnFocus false keeps focus from jumping back', async () => {
      const outside = document.createElement('button');
      document.body.appendChild(outside);
      outside.focus();
      const { unmount } = render(<Modal {...base} returnFocus={false} />);
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
      unmount();
      expect(document.activeElement).not.toBe(outside);

      outside.focus();
      const second = render(<Modal {...base} />);
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
      second.unmount();
      expect(document.activeElement).toBe(outside);
      outside.remove();
    });
  });
});
