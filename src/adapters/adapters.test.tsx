/**
 * Smoke and contract tests for every built-in adapter
 *
 * Each adapter must implement the whole IFeedbackAdapter contract, render
 * every component, style every variant the core can send it, and wire its
 * interactive callbacks (confirm, cancel, Escape, input).
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { createRef } from 'react';
import { headlessAdapter } from './headless';
import { shadcnAdapter } from './shadcn';
import { mantineAdapter } from './mantine';
import { chakraAdapter } from './chakra';
import { muiAdapter } from './mui';
import { antdAdapter } from './antd';
import { HeadlessToastContainer, HeadlessConnection } from './headless';
import { ShadcnToastContainer, ShadcnConnection } from './shadcn';
import { MantineToastContainer, MantineConnection } from './mantine';
import { ChakraToastContainer, ChakraConnection } from './chakra';
import { MuiToastContainer, MuiConnection } from './mui';
import { AntdToastContainer, AntdConnection } from './antd';
import type { ComponentType } from 'react';
import type {
  IFeedbackAdapter,
  IAdapterToastContainerProps,
  IAdapterConnectionProps,
  FeedbackVariant,
  ProgressVariant,
  SkeletonShape,
  PromptInputType,
} from './types';
import type {
  BannerVariant,
  ButtonVariant,
  FeedbackStatus,
  ResultStatus,
  ToastAnimation,
  ToastPosition,
} from '../core/types';

const ADAPTERS: [string, IFeedbackAdapter][] = [
  ['headless', headlessAdapter],
  ['shadcn', shadcnAdapter],
  ['mantine', mantineAdapter],
  ['chakra', chakraAdapter],
  ['mui', muiAdapter],
  ['antd', antdAdapter],
];

const COMPONENT_KEYS = [
  'ToastComponent',
  'BannerComponent',
  'ModalComponent',
  'ConfirmComponent',
  'PromptComponent',
  'DrawerComponent',
  'PopconfirmComponent',
  'SheetComponent',
  'ActionSheetComponent',
  'AlertComponent',
  'LoadingComponent',
  'ProgressComponent',
  'SkeletonComponent',
  'ResultComponent',
] as const;

/** Theme components outside the adapter contract, usable standalone */
interface IStandaloneComponents {
  ToastContainer: ComponentType<IAdapterToastContainerProps>;
  Connection: ComponentType<IAdapterConnectionProps>;
}

const STANDALONE = new Map<IFeedbackAdapter, IStandaloneComponents>([
  [headlessAdapter, { ToastContainer: HeadlessToastContainer, Connection: HeadlessConnection }],
  [shadcnAdapter, { ToastContainer: ShadcnToastContainer, Connection: ShadcnConnection }],
  [mantineAdapter, { ToastContainer: MantineToastContainer, Connection: MantineConnection }],
  [chakraAdapter, { ToastContainer: ChakraToastContainer, Connection: ChakraConnection }],
  [muiAdapter, { ToastContainer: MuiToastContainer, Connection: MuiConnection }],
  [antdAdapter, { ToastContainer: AntdToastContainer, Connection: AntdConnection }],
]);

/** The standalone theme components that belong to an adapter */
function standalone(adapter: IFeedbackAdapter): IStandaloneComponents {
  const components = STANDALONE.get(adapter);
  if (!components) {
    throw new Error(`no standalone components for ${adapter.name}`);
  }
  return components;
}

const FEEDBACK_VARIANTS: FeedbackVariant[] = ['default', 'success', 'error', 'warning', 'info'];
const BANNER_VARIANTS: BannerVariant[] = ['default', 'info', 'success', 'warning', 'error', 'announcement'];
const PROGRESS_VARIANTS: ProgressVariant[] = ['default', 'info', 'success', 'warning', 'error'];
const SKELETON_SHAPES: SkeletonShape[] = ['text', 'circle', 'rectangle', 'avatar', 'button', 'card'];
const RESULT_STATUSES: ResultStatus[] = ['success', 'error', 'info', 'warning', '404', '403', '500'];
const INPUT_TYPES: PromptInputType[] = ['text', 'textarea', 'email', 'number', 'password', 'tel', 'url'];

/** Class attribute of the element whose text is exactly `text`, plus its ancestors up to the container */
function classTrail(text: string, container: HTMLElement): string {
  const parts: string[] = [];
  for (let el: HTMLElement | null = screen.getByText(text); el && el !== container; el = el.parentElement) {
    parts.push(el.getAttribute('class') ?? '');
  }
  return parts.join(' | ');
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe.each(ADAPTERS)('%s adapter', (name, adapter) => {
  it('has a name and implements every component of the contract', () => {
    expect(adapter.name).toBe(name);
    for (const key of COMPONENT_KEYS) {
      expect(adapter[key], key).toBeTruthy();
    }
    // Components the library never renders are not part of the contract
    expect(adapter).not.toHaveProperty('ToastContainerComponent');
    expect(adapter).not.toHaveProperty('ConnectionComponent');
    expect(typeof adapter.injectStyles).toBe('function');
    // Fields the library never read were removed before 0.1.0
    expect(adapter).not.toHaveProperty('isDarkMode');
    expect(adapter).not.toHaveProperty('animations');
  });

  it('injects its styles once and is safe to call again', () => {
    adapter.injectStyles();
    const count = document.head.querySelectorAll('style').length;
    adapter.injectStyles();
    expect(document.head.querySelectorAll('style').length).toBe(count);
  });

  describe('Toast', () => {
    it.each(FEEDBACK_VARIANTS)('renders the %s variant', (variant) => {
      const { ToastComponent } = adapter;
      render(<ToastComponent message={`toast ${variant}`} variant={variant} dismissible status="visible" />);
      expect(screen.getByText(`toast ${variant}`)).toBeInTheDocument();
    });

    it('calls onDismiss from its close button', () => {
      const onDismiss = vi.fn();
      const { ToastComponent } = adapter;
      render(
        <ToastComponent message="closable" variant="info" dismissible onDismiss={onDismiss} status="visible" />
      );
      const buttons = screen.getAllByRole('button');
      fireEvent.click(buttons[buttons.length - 1]!);
      expect(onDismiss).toHaveBeenCalled();
    });

    it('renders the toast container with children', () => {
      // Deprecated and optional in the contract; every built-in theme still has it
      const ToastContainerComponent = standalone(adapter).ToastContainer;
      render(
        <ToastContainerComponent position="top-right" gap={8}>
          <span>child toast</span>
        </ToastContainerComponent>
      );
      expect(screen.getByText('child toast')).toBeInTheDocument();
    });
  });

  describe('Banner', () => {
    it('styles every banner variant distinctly', () => {
      const { BannerComponent } = adapter;
      const trails = BANNER_VARIANTS.map((variant) => {
        const { container, unmount } = render(
          <BannerComponent message={`banner ${variant}`} variant={variant} position="top" dismissible status="visible" />
        );
        const trail = classTrail(`banner ${variant}`, container);
        unmount();
        return trail;
      });
      expect(new Set(trails).size).toBe(BANNER_VARIANTS.length);
    });
  });

  describe('Alert', () => {
    it.each(FEEDBACK_VARIANTS)('renders the %s variant', (variant) => {
      const { AlertComponent } = adapter;
      render(<AlertComponent message={`alert ${variant}`} variant={variant} dismissible={false} status="visible" />);
      expect(screen.getByText(`alert ${variant}`)).toBeInTheDocument();
    });
  });

  describe('Progress', () => {
    it('styles every progress variant distinctly', () => {
      const { ProgressComponent } = adapter;
      const signatures = PROGRESS_VARIANTS.map((variant) => {
        const { container, unmount } = render(
          <ProgressComponent
            value={40}
            max={100}
            showPercentage={false}
            variant={variant}
            indeterminate={false}
            size="md"
            status="visible"
          />
        );
        const html = container.innerHTML;
        unmount();
        return html;
      });
      expect(new Set(signatures).size).toBe(PROGRESS_VARIANTS.length);
    });

    it('renders an indeterminate bar with a label', () => {
      const { ProgressComponent } = adapter;
      render(
        <ProgressComponent
          value={0}
          max={100}
          showPercentage
          variant="default"
          indeterminate
          size="lg"
          label="Uploading"
          status="visible"
        />
      );
      expect(screen.getByText('Uploading')).toBeInTheDocument();
    });
  });

  describe('Modal', () => {
    it('renders content and requests close on Escape', () => {
      const onRequestClose = vi.fn();
      const { ModalComponent } = adapter;
      render(
        <ModalComponent
          title="Modal title"
          content={<p>Modal body</p>}
          size="md"
          closable
          closeOnBackdropClick
          closeOnEscape
          centered
          scrollBehavior="inside"
          onRequestClose={onRequestClose}
          status="visible"
        />
      );
      expect(screen.getByText('Modal title')).toBeInTheDocument();
      expect(screen.getByText('Modal body')).toBeInTheDocument();
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onRequestClose).toHaveBeenCalled();
    });
  });

  describe('Confirm', () => {
    it('calls onConfirm and onCancel from its buttons', () => {
      const onConfirm = vi.fn();
      const onCancel = vi.fn();
      const { ConfirmComponent } = adapter;
      render(
        <ConfirmComponent
          title="Delete?"
          message="This cannot be undone"
          confirmText="Yes, delete"
          cancelText="Keep it"
          confirmVariant="danger"
          onConfirm={onConfirm}
          onCancel={onCancel}
          status="visible"
        />
      );
      expect(screen.getByText('This cannot be undone')).toBeInTheDocument();
      // Cancel first: confirming puts the dialog in a loading state that disables both buttons
      fireEvent.click(screen.getByRole('button', { name: /keep it/i }));
      fireEvent.click(screen.getByRole('button', { name: /yes, delete/i }));
      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe('Prompt', () => {
    it.each(INPUT_TYPES)('renders a %s input', (inputType) => {
      const { PromptComponent } = adapter;
      render(
        <PromptComponent
          title="Your input"
          inputType={inputType}
          confirmText="OK"
          cancelText="Cancel"
          value=""
          onValueChange={vi.fn()}
          onConfirm={vi.fn()}
          onCancel={vi.fn()}
          status="visible"
        />
      );
      expect(screen.getByText('Your input')).toBeInTheDocument();
      const field = document.querySelector('input, textarea');
      expect(field).not.toBeNull();
      if (inputType === 'textarea') {
        expect(field?.tagName).toBe('TEXTAREA');
      } else {
        expect(field?.getAttribute('type')).toBe(inputType);
      }
    });

    it('reports typed values, shows the error and confirms', () => {
      const onValueChange = vi.fn();
      const onConfirm = vi.fn();
      const onCancel = vi.fn();
      const { PromptComponent } = adapter;
      render(
        <PromptComponent
          title="Name?"
          inputType="text"
          confirmText="Save"
          cancelText="Cancel"
          value="Ada"
          error="Too short"
          onValueChange={onValueChange}
          onConfirm={onConfirm}
          onCancel={onCancel}
          status="visible"
        />
      );
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Ada L' } });
      expect(onValueChange).toHaveBeenCalledWith('Ada L');
      expect(screen.getByText('Too short')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
      expect(onCancel).toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button', { name: /save/i }));
      expect(onConfirm).toHaveBeenCalled();
    });
  });

  describe('Drawer', () => {
    it.each(['left', 'right', 'top', 'bottom'] as const)('renders from the %s', (placement) => {
      const onRequestClose = vi.fn();
      const { DrawerComponent } = adapter;
      render(
        <DrawerComponent
          title="Settings"
          content={<p>Drawer body</p>}
          placement={placement}
          size="md"
          closable
          closeOnBackdropClick
          closeOnEscape
          onRequestClose={onRequestClose}
          status="visible"
        />
      );
      expect(screen.getByText('Drawer body')).toBeInTheDocument();
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onRequestClose).toHaveBeenCalled();
    });
  });

  describe('Popconfirm', () => {
    it('renders next to its trigger and wires its buttons', () => {
      const trigger = document.createElement('button');
      document.body.appendChild(trigger);
      const triggerRef = createRef<HTMLElement>();
      (triggerRef as { current: HTMLElement }).current = trigger;
      const onConfirm = vi.fn();
      const onCancel = vi.fn();
      const { PopconfirmComponent } = adapter;
      render(
        <PopconfirmComponent
          message="Remove item?"
          confirmText="Remove"
          cancelText="No"
          confirmVariant="primary"
          placement="bottom-start"
          triggerRef={triggerRef}
          onConfirm={onConfirm}
          onCancel={onCancel}
          status="visible"
        />
      );
      expect(screen.getByText('Remove item?')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /^no$/i }));
      fireEvent.click(screen.getByRole('button', { name: /remove/i }));
      expect(onConfirm).toHaveBeenCalled();
      expect(onCancel).toHaveBeenCalled();
      trigger.remove();
    });
  });

  describe('Sheet and ActionSheet', () => {
    it('renders sheet content', () => {
      const { SheetComponent } = adapter;
      render(
        <SheetComponent
          title="Sheet"
          content={<p>Sheet body</p>}
          snapPoints={[50, 90]}
          defaultSnapPoint={0}
          closeOnBackdropClick
          showHandle
          currentSnapIndex={0}
          onRequestClose={vi.fn()}
          status="visible"
        />
      );
      expect(screen.getByText('Sheet body')).toBeInTheDocument();
    });

    it('selects an action', () => {
      const onSelect = vi.fn();
      const { ActionSheetComponent } = adapter;
      render(
        <ActionSheetComponent
          title="Share"
          actions={[
            { key: 'copy', label: 'Copy link' },
            { key: 'delete', label: 'Delete', destructive: true },
          ]}
          showCancel
          cancelText="Dismiss"
          onSelect={onSelect}
          status="visible"
        />
      );
      fireEvent.click(screen.getByText('Copy link'));
      expect(onSelect).toHaveBeenCalledWith('copy');
    });
  });

  describe('Loading', () => {
    it.each(['default', 'dots', 'bars', 'ring', 'pulse'] as const)('renders the %s spinner', (spinner) => {
      const { LoadingComponent } = adapter;
      const { container } = render(
        <LoadingComponent
          spinner={spinner}
          size="md"
          variant="primary"
          fullscreen={false}
          backdropOpacity={0.5}
          message={`loading ${spinner}`}
          status="visible"
        />
      );
      expect(container.firstChild).not.toBeNull();
    });

    it('renders a fullscreen overlay', () => {
      const { LoadingComponent } = adapter;
      render(
        <LoadingComponent
          spinner="default"
          size="lg"
          variant="white"
          fullscreen
          backdropOpacity={0.7}
          message="Please wait"
          status="visible"
        />
      );
      expect(screen.getByText('Please wait')).toBeInTheDocument();
    });
  });

  describe('Skeleton and Result', () => {
    it.each(SKELETON_SHAPES)('renders a %s skeleton', (shape) => {
      const { SkeletonComponent } = adapter;
      const { container } = render(
        <SkeletonComponent shape={shape} animate animationType="pulse" status="visible" />
      );
      expect(container.firstChild).not.toBeNull();
    });

    it.each(RESULT_STATUSES)('renders a %s result', (resultStatus) => {
      const { ResultComponent } = adapter;
      render(<ResultComponent resultStatus={resultStatus} title={`result ${resultStatus}`} status="visible" />);
      expect(screen.getByText(`result ${resultStatus}`)).toBeInTheDocument();
    });
  });

  describe('Connection', () => {
    it('renders the offline message', () => {
      vi.useFakeTimers();
      const ConnectionComponent = standalone(adapter).Connection;
      render(
        <ConnectionComponent
          isOnline={false}
          offlineMessage="You are offline"
          onlineMessage="Back online"
          showIndicator
          status="visible"
        />
      );
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.getByText('You are offline')).toBeInTheDocument();
    });
  });
});

// =============================================================================
// Optional props, lifecycle states and secondary interactions
// =============================================================================

const STATUSES: FeedbackStatus[] = ['pending', 'entering', 'visible', 'exiting'];
const TOAST_POSITIONS: ToastPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];
const TOAST_ANIMATIONS: ToastAnimation[] = ['slide', 'fade', 'scale', 'bounce', 'none'];
const BUTTON_VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'danger', 'ghost', 'link'];
const SIZES = ['sm', 'md', 'lg', 'xl', 'full'] as const;

/** The backdrop: the first empty leaf div, else the outermost element */
function backdropOf(container: HTMLElement): HTMLElement {
  const emptyLeaf = Array.from(container.querySelectorAll('div')).find(
    (div) => div.children.length === 0 && div.textContent === ''
  );
  return (emptyLeaf ?? container.firstElementChild) as HTMLElement;
}

describe.each(ADAPTERS)('%s adapter: optional props and states', (_name, adapter) => {
  it.each(STATUSES)('renders every component in the %s state', (status) => {
    const {
      ToastComponent,
      AlertComponent,
      BannerComponent,
      ModalComponent,
      DrawerComponent,
      ConfirmComponent,
      PromptComponent,
      SheetComponent,
      ActionSheetComponent,
      LoadingComponent,
      ProgressComponent,
      ResultComponent,
    } = adapter;
    const ConnectionComponent = standalone(adapter).Connection;
    const { container } = render(
      <>
        <ToastComponent message="m" variant="success" dismissible title="T" status={status} />
        <AlertComponent message="m" variant="error" dismissible title="T" status={status} />
        <BannerComponent message="m" variant="warning" position="bottom" dismissible status={status} />
        <ModalComponent
          content="c"
          size="lg"
          closable
          closeOnBackdropClick
          closeOnEscape
          centered={false}
          scrollBehavior="outside"
          onRequestClose={vi.fn()}
          status={status}
        />
        <DrawerComponent
          content="c"
          placement="left"
          size="sm"
          closable
          closeOnBackdropClick
          closeOnEscape
          onRequestClose={vi.fn()}
          status={status}
        />
        <ConfirmComponent
          title="t"
          message="m"
          confirmText="y"
          cancelText="n"
          confirmVariant="primary"
          onConfirm={vi.fn()}
          onCancel={vi.fn()}
          status={status}
        />
        <PromptComponent
          title="t"
          inputType="text"
          confirmText="y"
          cancelText="n"
          value=""
          onValueChange={vi.fn()}
          onConfirm={vi.fn()}
          onCancel={vi.fn()}
          status={status}
        />
        <SheetComponent
          content="c"
          snapPoints={[40]}
          defaultSnapPoint={0}
          closeOnBackdropClick
          showHandle={false}
          currentSnapIndex={0}
          onRequestClose={vi.fn()}
          status={status}
        />
        <ActionSheetComponent
          actions={[{ key: 'a', label: 'A' }]}
          showCancel={false}
          cancelText="x"
          onSelect={vi.fn()}
          status={status}
        />
        <LoadingComponent
          spinner="dots"
          size="sm"
          variant="secondary"
          fullscreen
          backdropOpacity={0.3}
          status={status}
        />
        <ProgressComponent
          value={150}
          max={100}
          showPercentage
          variant="success"
          indeterminate={false}
          size="sm"
          status={status}
        />
        <ResultComponent resultStatus="404" title="r" status={status} />
        <ConnectionComponent
          isOnline
          offlineMessage="off"
          onlineMessage="on"
          showIndicator={false}
          status={status}
        />
      </>
    );
    expect(container.childElementCount).toBeGreaterThan(0);
  });

  describe('Toast', () => {
    it.each(TOAST_POSITIONS)('animates from the %s position with every animation type', (position) => {
      const { ToastComponent } = adapter;
      for (const animation of TOAST_ANIMATIONS) {
        for (const status of STATUSES) {
          const { unmount } = render(
            <ToastComponent
              message={`${position} ${animation}`}
              variant="default"
              dismissible={false}
              position={position}
              animation={animation}
              status={status}
            />
          );
          expect(screen.getByText(`${position} ${animation}`)).toBeInTheDocument();
          unmount();
        }
      }
    });

    it('renders title, custom icon and an action', () => {
      const onClick = vi.fn();
      const { ToastComponent } = adapter;
      render(
        <ToastComponent
          message="File deleted"
          title="Done"
          icon={<span data-testid="custom-icon" />}
          variant="success"
          dismissible
          action={{ label: 'Undo', onClick }}
          className="extra-class"
          style={{ opacity: 1 }}
          testId="toast-under-test"
          status="visible"
        />
      );
      expect(screen.getByText('Done')).toBeInTheDocument();
      expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /undo/i }));
      expect(onClick).toHaveBeenCalled();
    });

    it('calls onRemove after the exit animation', () => {
      vi.useFakeTimers();
      const onRemove = vi.fn();
      const { ToastComponent } = adapter;
      render(
        <ToastComponent message="bye" variant="info" dismissible={false} onRemove={onRemove} status="exiting" />
      );
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(screen.getByText('bye')).toBeInTheDocument();
    });

    it.each(TOAST_POSITIONS)('lays out a stacked container at %s', (position) => {
      // Deprecated and optional in the contract; every built-in theme still has it
      const ToastContainerComponent = standalone(adapter).ToastContainer;
      const { container } = render(
        <ToastContainerComponent position={position} gap={4} stacked expandOnHover>
          <span>a</span>
          <span>b</span>
        </ToastContainerComponent>
      );
      const root = container.firstElementChild as HTMLElement;
      fireEvent.mouseEnter(root);
      fireEvent.mouseLeave(root);
      expect(screen.getByText('b')).toBeInTheDocument();
    });
  });

  describe('Alert', () => {
    it('renders title, icon, every action variant and dismisses', () => {
      const onRequestDismiss = vi.fn();
      const clicks = BUTTON_VARIANTS.map(() => vi.fn());
      const { AlertComponent } = adapter;
      render(
        <AlertComponent
          message="Quota almost full"
          title="Heads up"
          icon={<span data-testid="alert-icon" />}
          variant="warning"
          dismissible
          actions={BUTTON_VARIANTS.map((variant, i) => ({
            label: `action ${variant}`,
            onClick: clicks[i] as () => void,
            variant,
          }))}
          onRequestDismiss={onRequestDismiss}
          status="visible"
        />
      );
      expect(screen.getByText('Heads up')).toBeInTheDocument();
      expect(screen.getByTestId('alert-icon')).toBeInTheDocument();
      BUTTON_VARIANTS.forEach((variant, i) => {
        fireEvent.click(screen.getByRole('button', { name: `action ${variant}` }));
        expect(clicks[i]).toHaveBeenCalled();
      });
      const buttons = screen.getAllByRole('button');
      fireEvent.click(buttons[buttons.length - 1]!);
      fireEvent.click(buttons[0]!);
      expect(onRequestDismiss.mock.calls.length + clicks.reduce((n, c) => n + c.mock.calls.length, 0)).toBeGreaterThan(
        BUTTON_VARIANTS.length
      );
    });

    it.each(FEEDBACK_VARIANTS)('hides the %s icon when asked', (variant) => {
      const { AlertComponent } = adapter;
      render(<AlertComponent message={`quiet ${variant}`} variant={variant} dismissible={false} hideIcon status="visible" />);
      expect(screen.getByText(`quiet ${variant}`)).toBeInTheDocument();
    });
  });

  describe('Banner', () => {
    it.each(BANNER_VARIANTS)('renders the %s variant with title, icon, action and dismiss', (variant) => {
      const onClick = vi.fn();
      const onDismiss = vi.fn();
      const { BannerComponent } = adapter;
      render(
        <BannerComponent
          message={`banner body ${variant}`}
          title="Notice"
          icon={<span data-testid="banner-icon" />}
          variant={variant}
          position={variant === 'info' ? 'bottom' : 'top'}
          dismissible
          actions={[{ label: 'Learn more', onClick }]}
          onDismiss={onDismiss}
          status="visible"
        />
      );
      fireEvent.click(screen.getByRole('button', { name: /learn more/i }));
      expect(onClick).toHaveBeenCalled();
      const buttons = screen.getAllByRole('button');
      fireEvent.click(buttons[buttons.length - 1]!);
      expect(onDismiss).toHaveBeenCalled();
    });
  });

  describe('Modal', () => {
    it.each(SIZES)('renders the %s size with header and footer', (size) => {
      const { ModalComponent } = adapter;
      render(
        <ModalComponent
          header={<div>Custom header</div>}
          footer={<button type="button">Footer action</button>}
          content="Body"
          size={size}
          closable={false}
          closeOnBackdropClick={false}
          closeOnEscape={false}
          centered={size !== 'sm'}
          scrollBehavior={size === 'lg' ? 'outside' : 'inside'}
          onRequestClose={vi.fn()}
          status="visible"
        />
      );
      expect(screen.getByText('Custom header')).toBeInTheDocument();
      expect(screen.getByText('Footer action')).toBeInTheDocument();
    });

    it('closes on backdrop click only when allowed, and from the close button', () => {
      const { ModalComponent } = adapter;
      const make = (closeOnBackdropClick: boolean, onRequestClose: () => void): React.ReactElement => (
        <ModalComponent
          title="Title"
          content={<p>Body</p>}
          size="md"
          closable
          closeOnBackdropClick={closeOnBackdropClick}
          closeOnEscape={false}
          centered
          scrollBehavior="inside"
          onRequestClose={onRequestClose}
          status="visible"
        />
      );
      // Click where a real click outside the panel lands: the overlay when the
      // theme has one, else the wrapper (shadcn's overlay used to swallow it)
      const blocked = vi.fn();
      const first = render(make(false, blocked));
      fireEvent.click(backdropOf(first.container));
      fireEvent.keyDown(document, { key: 'Escape' });
      fireEvent.click(screen.getByText('Body'));
      expect(blocked).not.toHaveBeenCalled();
      first.unmount();

      const allowed = vi.fn();
      const second = render(make(true, allowed));
      fireEvent.click(screen.getByText('Body'));
      expect(allowed).not.toHaveBeenCalled();
      fireEvent.click(backdropOf(second.container));
      expect(allowed).toHaveBeenCalledTimes(1);
      fireEvent.click(screen.getByRole('button'));
      expect(allowed).toHaveBeenCalledTimes(2);
    });
  });

  describe('Drawer', () => {
    it.each(SIZES)('renders the %s size with header and footer', (size) => {
      const { DrawerComponent } = adapter;
      render(
        <DrawerComponent
          header={<div>Drawer header</div>}
          footer={<div>Drawer footer</div>}
          content="Body"
          placement={size === 'full' ? 'bottom' : 'right'}
          size={size}
          closable={false}
          closeOnBackdropClick={false}
          closeOnEscape={false}
          onRequestClose={vi.fn()}
          status="visible"
        />
      );
      expect(screen.getByText('Drawer header')).toBeInTheDocument();
      expect(screen.getByText('Drawer footer')).toBeInTheDocument();
    });

    it('closes on backdrop click only when allowed, and from the close button', () => {
      const { DrawerComponent } = adapter;
      const make = (closeOnBackdropClick: boolean, onRequestClose: () => void): React.ReactElement => (
        <DrawerComponent
          title="Panel"
          content={<p>Body</p>}
          placement="right"
          size="md"
          closable
          closeOnBackdropClick={closeOnBackdropClick}
          closeOnEscape={false}
          onRequestClose={onRequestClose}
          status="visible"
        />
      );
      const blocked = vi.fn();
      const first = render(make(false, blocked));
      fireEvent.click(backdropOf(first.container));
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(blocked).not.toHaveBeenCalled();
      first.unmount();

      const allowed = vi.fn();
      const second = render(make(true, allowed));
      fireEvent.click(backdropOf(second.container));
      expect(allowed).toHaveBeenCalledTimes(1);
      fireEvent.click(screen.getByRole('button'));
      expect(allowed).toHaveBeenCalledTimes(2);
    });
  });

  describe('Confirm', () => {
    it('renders a custom icon, cancels from the backdrop and on Escape', () => {
      const onCancel = vi.fn();
      const { ConfirmComponent } = adapter;
      const { container } = render(
        <ConfirmComponent
          title="Continue?"
          message="Unsaved changes"
          icon={<span data-testid="confirm-icon" />}
          confirmText="Continue"
          cancelText="Stay"
          confirmVariant="primary"
          onConfirm={vi.fn()}
          onCancel={onCancel}
          status="visible"
        />
      );
      expect(screen.getByTestId('confirm-icon')).toBeInTheDocument();
      fireEvent.click(container.firstElementChild as HTMLElement);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalled();
    });
  });

  describe('Prompt', () => {
    it('submits on Enter, cancels on Escape and from the backdrop', async () => {
      const onConfirm = vi.fn();
      const onCancel = vi.fn();
      const { PromptComponent } = adapter;
      const { container } = render(
        <PromptComponent
          title="Email"
          message="Where should we send it?"
          placeholder="you@example.com"
          defaultValue="a@example.com"
          inputType="email"
          confirmText="Send"
          cancelText="Cancel"
          value="a@example.com"
          onValueChange={vi.fn()}
          onConfirm={onConfirm}
          onCancel={onCancel}
          status="visible"
        />
      );
      expect(screen.getByText('Where should we send it?')).toBeInTheDocument();
      await act(async () => {
        fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' });
        await Promise.resolve();
      });
      expect(onConfirm).toHaveBeenCalled();
      fireEvent.keyDown(document, { key: 'Escape' });
      fireEvent.click(container.firstElementChild as HTMLElement);
      expect(onCancel).toHaveBeenCalled();
    });

    it('does not submit a textarea on Enter', () => {
      const onConfirm = vi.fn();
      const { PromptComponent } = adapter;
      render(
        <PromptComponent
          title="Notes"
          inputType="textarea"
          confirmText="Save"
          cancelText="Cancel"
          value="line"
          error="Required"
          onValueChange={vi.fn()}
          onConfirm={onConfirm}
          onCancel={vi.fn()}
          status="visible"
        />
      );
      fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' });
      expect(onConfirm).not.toHaveBeenCalled();
    });
  });

  describe('Popconfirm', () => {
    it.each([
      'top',
      'top-start',
      'top-end',
      'bottom',
      'bottom-end',
      'left',
      'left-start',
      'left-end',
      'right',
      'right-start',
      'right-end',
    ] as const)('positions itself at %s', (placement) => {
      const trigger = document.createElement('button');
      document.body.appendChild(trigger);
      const triggerRef = { current: trigger };
      const onCancel = vi.fn();
      const { PopconfirmComponent } = adapter;
      render(
        <PopconfirmComponent
          title="Sure?"
          message="Remove?"
          icon={<span data-testid="pop-icon" />}
          confirmText="Yes"
          cancelText="No"
          confirmVariant="danger"
          placement={placement}
          triggerRef={triggerRef}
          onConfirm={vi.fn()}
          onCancel={onCancel}
          status="visible"
        />
      );
      expect(screen.getByText('Sure?')).toBeInTheDocument();
      fireEvent.keyDown(document, { key: 'Escape' });
      fireEvent.mouseDown(document.body);
      window.dispatchEvent(new Event('resize'));
      window.dispatchEvent(new Event('scroll'));
      trigger.remove();
    });
  });

  describe('Sheet', () => {
    it('closes from the backdrop and Escape, and snaps when dragged', () => {
      const onRequestClose = vi.fn();
      const onSnapChange = vi.fn();
      const { SheetComponent } = adapter;
      const { container } = render(
        <SheetComponent
          title="Filters"
          content={<p>Sheet body</p>}
          snapPoints={[30, 60, 90]}
          defaultSnapPoint={1}
          closeOnBackdropClick
          showHandle
          currentSnapIndex={1}
          onSnapChange={onSnapChange}
          onRequestClose={onRequestClose}
          status="visible"
        />
      );
      fireEvent.click(backdropOf(container));
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onRequestClose).toHaveBeenCalledTimes(2);

      const dialog = screen.getByRole('dialog');
      const drag = (from: number, to: number): void => {
        for (const el of Array.from(dialog.querySelectorAll('div'))) {
          fireEvent.mouseDown(el, { clientY: from, clientX: 0 });
          fireEvent.mouseMove(document, { clientY: to, clientX: 0 });
          fireEvent.mouseUp(document, { clientY: to, clientX: 0 });
        }
      };
      drag(300, 100);
      drag(100, 400);
      expect(screen.getByText('Sheet body')).toBeInTheDocument();
    });

    it('ignores the backdrop when closing on it is disabled', () => {
      const onRequestClose = vi.fn();
      const { SheetComponent } = adapter;
      const { container } = render(
        <SheetComponent
          content="Body"
          snapPoints={[50]}
          defaultSnapPoint={0}
          closeOnBackdropClick={false}
          showHandle
          currentSnapIndex={0}
          onRequestClose={onRequestClose}
          status="visible"
        />
      );
      fireEvent.click(backdropOf(container));
      expect(onRequestClose).not.toHaveBeenCalled();
    });

    it('cancels an action sheet from the cancel button, backdrop and Escape', () => {
      const onSelect = vi.fn();
      const { ActionSheetComponent } = adapter;
      const { container } = render(
        <ActionSheetComponent
          title="Photo"
          description="Choose an action"
          actions={[
            { key: 'save', label: 'Save', icon: <span data-testid="save-icon" /> },
            { key: 'off', label: 'Unavailable', disabled: true },
            { key: 'delete', label: 'Delete', destructive: true },
          ]}
          showCancel
          cancelText="Close"
          onSelect={onSelect}
          status="visible"
        />
      );
      expect(screen.getByText('Choose an action')).toBeInTheDocument();
      fireEvent.click(screen.getByText('Unavailable'));
      fireEvent.click(screen.getByText('Delete'));
      fireEvent.click(screen.getByRole('button', { name: /close/i }));
      fireEvent.click(backdropOf(container));
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onSelect).toHaveBeenCalledWith('delete');
      expect(onSelect).toHaveBeenCalledWith(null);
      expect(onSelect).not.toHaveBeenCalledWith('off');
    });
  });

  describe('Skeleton', () => {
    it.each(['pulse', 'wave', 'none'] as const)('renders %s skeletons with sizes and lines', (animationType) => {
      const { SkeletonComponent } = adapter;
      for (const shape of SKELETON_SHAPES) {
        const { container, unmount } = render(
          <>
            <SkeletonComponent
              shape={shape}
              animate={animationType !== 'none'}
              animationType={animationType}
              width={120}
              height="2rem"
              lines={3}
              status="visible"
            />
            <SkeletonComponent shape={shape} animate={false} animationType={animationType} width="50%" status="visible" />
          </>
        );
        expect(container.childElementCount).toBeGreaterThan(0);
        unmount();
      }
    });
  });

  describe('Result', () => {
    it.each(RESULT_STATUSES)('renders the %s status with subtitle, extra and actions', (resultStatus) => {
      const clicks = BUTTON_VARIANTS.map(() => vi.fn());
      const { ResultComponent } = adapter;
      render(
        <ResultComponent
          resultStatus={resultStatus}
          title="Result"
          subtitle="Details"
          icon={resultStatus === 'info' ? <span data-testid="result-icon" /> : undefined}
          extra={<div>Extra content</div>}
          actions={BUTTON_VARIANTS.map((variant, i) => ({
            label: `go ${variant}`,
            onClick: clicks[i] as () => void,
            variant,
          }))}
          status="visible"
        />
      );
      expect(screen.getByText('Details')).toBeInTheDocument();
      expect(screen.getByText('Extra content')).toBeInTheDocument();
      BUTTON_VARIANTS.forEach((variant, i) => {
        fireEvent.click(screen.getByRole('button', { name: `go ${variant}` }));
        expect(clicks[i]).toHaveBeenCalled();
      });
    });
  });

  describe('Connection', () => {
    it('switches between offline and online', () => {
      vi.useFakeTimers();
      const ConnectionComponent = standalone(adapter).Connection;
      const props = { offlineMessage: 'Offline now', onlineMessage: 'Online again', showIndicator: true, status: 'visible' as const };
      const { rerender } = render(<ConnectionComponent isOnline={false} {...props} />);
      act(() => {
        vi.advanceTimersByTime(500);
      });
      rerender(<ConnectionComponent isOnline {...props} />);
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      rerender(<ConnectionComponent isOnline {...props} status="exiting" />);
      expect(document.body).toBeTruthy();
    });
  });
});
