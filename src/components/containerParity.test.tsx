/**
 * Containers hand every option the caller set to the adapter, and the
 * behaviour that lives outside a theme (toast timing, drawer push) works
 * with an adapter exactly as without one.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, act, cleanup } from '@testing-library/react';
import { useRef, type ReactElement, type ReactNode } from 'react';
import { FeedbackProvider } from '../providers/FeedbackProvider';
import { FeedbackManager } from '../core/FeedbackManager';
import { useFeedback, type IUseFeedbackReturn } from '../hooks/useFeedback';
import { headlessAdapter } from '../adapters/headless';
import type {
  IFeedbackAdapter,
  IAdapterToastProps,
  IAdapterLoadingProps,
  IAdapterAlertProps,
  IAdapterProgressProps,
  IAdapterBannerProps,
  IAdapterDrawerProps,
  IAdapterPopconfirmProps,
  IAdapterPromptProps,
  IAdapterModalProps,
} from '../adapters/types';

interface IRecorded {
  toast: IAdapterToastProps[];
  loading: IAdapterLoadingProps[];
  alert: IAdapterAlertProps[];
  progress: IAdapterProgressProps[];
  banner: IAdapterBannerProps[];
  drawer: IAdapterDrawerProps[];
  popconfirm: IAdapterPopconfirmProps[];
  prompt: IAdapterPromptProps[];
  modal: IAdapterModalProps[];
}

function recordingAdapter(): { adapter: IFeedbackAdapter; recorded: IRecorded } {
  const recorded: IRecorded = {
    toast: [],
    loading: [],
    alert: [],
    progress: [],
    banner: [],
    drawer: [],
    popconfirm: [],
    prompt: [],
    modal: [],
  };
  function recorder<P extends { testId?: string }>(list: P[], name: string) {
    return function Recorder(props: P): ReactElement {
      list.push(props);
      return <div data-testid={props.testId ?? `rec-${name}`} />;
    };
  }
  const adapter: IFeedbackAdapter = {
    ...headlessAdapter,
    ToastComponent: recorder(recorded.toast, 'toast'),
    LoadingComponent: recorder(recorded.loading, 'loading'),
    AlertComponent: recorder(recorded.alert, 'alert'),
    ProgressComponent: recorder(recorded.progress, 'progress'),
    BannerComponent: recorder(recorded.banner, 'banner'),
    DrawerComponent: recorder(recorded.drawer, 'drawer'),
    PopconfirmComponent: recorder(recorded.popconfirm, 'popconfirm'),
    PromptComponent: recorder(recorded.prompt, 'prompt'),
    ModalComponent: recorder(recorded.modal, 'modal'),
  };
  return { adapter, recorded };
}

function last<T>(list: T[]): T {
  const item = list[list.length - 1];
  if (item === undefined) {
    throw new Error('nothing rendered');
  }
  return item;
}

let api: IUseFeedbackReturn;
function Capture({ children }: { children?: ReactNode }): ReactElement {
  api = useFeedback();
  return <>{children}</>;
}

function setup(): IRecorded {
  const { adapter, recorded } = recordingAdapter();
  render(
    <FeedbackProvider adapter={adapter}>
      <Capture />
    </FeedbackProvider>
  );
  return recorded;
}

beforeEach(() => {
  FeedbackManager.resetInstance();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  FeedbackManager.resetInstance();
  document.body.style.transform = '';
});

describe('containers pass every option to the adapter', () => {
  it('toast: border, resolved theme and countdown', () => {
    const recorded = setup();
    act(() => {
      api.toast.show({
        message: 'm',
        showLeftBorder: true,
        theme: 'dark',
        showProgress: true,
        progressPosition: 'top',
        progressColor: 'red',
        duration: 3000,
        position: 'bottom-left',
      });
    });
    const props = last(recorded.toast);
    expect(props).toMatchObject({ showLeftBorder: true, theme: 'dark', position: 'bottom-left' });
    expect(props.progress).toMatchObject({ duration: 3000, position: 'top', color: 'red' });
  });

  it('toast: group position reaches the theme when the toast has none', () => {
    const recorded = setup();
    act(() => {
      api.toast.show({ message: 'm' });
    });
    expect(last(recorded.toast).position).toBe('top-right');
  });

  it('toast: theme auto resolves to light or dark', () => {
    const recorded = setup();
    act(() => {
      api.toast.show({ message: 'm', theme: 'auto' });
    });
    expect(['light', 'dark']).toContain(last(recorded.toast).theme);
  });

  it('toast: no progress unless showProgress', () => {
    const recorded = setup();
    act(() => {
      api.toast.show({ message: 'm' });
    });
    expect(last(recorded.toast).progress).toBeUndefined();
  });

  it('loading: variant, blur-sm and cancel', () => {
    const recorded = setup();
    const onCancel = vi.fn();
    act(() => {
      api.loading.show({ overlay: true, variant: 'white', blur: true, blurAmount: '8px', cancellable: true, cancelText: 'Stop', onCancel });
    });
    expect(last(recorded.loading)).toMatchObject({ variant: 'white', blur: true, blurAmount: '8px', cancellable: true, cancelText: 'Stop', onCancel });
  });

  it('alert: bordered and filled', () => {
    const recorded = setup();
    act(() => {
      api.alert.show({ message: 'm', bordered: false, filled: true });
    });
    expect(last(recorded.alert)).toMatchObject({ bordered: false, filled: true });
  });

  it('progress: type, stripes and color', () => {
    const recorded = setup();
    act(() => {
      api.progress.show({ value: 10, type: 'circular', striped: true, animated: true, color: 'teal' });
    });
    expect(last(recorded.progress)).toMatchObject({ type: 'circular', striped: true, animated: true, color: 'teal' });
  });


  it('banner: every action and layout options', () => {
    const recorded = setup();
    const actions = [
      { label: 'A', onClick: vi.fn() },
      { label: 'B', onClick: vi.fn(), variant: 'link' as const },
    ];
    act(() => {
      api.banner.show({ message: 'm', actions, hideIcon: true, sticky: false, fullWidth: false, centered: false });
    });
    expect(last(recorded.banner)).toMatchObject({ actions, hideIcon: true, sticky: false, fullWidth: false, centered: false });
  });

  it('drawer: size, overlay and scroll options', () => {
    const recorded = setup();
    act(() => {
      api.drawer.open({ content: 'c', customSize: 320, overlay: false, overlayOpacity: 0.3, preventScroll: false });
    });
    expect(last(recorded.drawer)).toMatchObject({ customSize: 320, overlay: false, overlayOpacity: 0.3, preventScroll: false });
  });

  it('modal: scroll and focus options', () => {
    const recorded = setup();
    act(() => {
      api.modal.open({ content: 'c', preventScroll: false, initialFocus: '#x', returnFocus: false });
    });
    expect(last(recorded.modal)).toMatchObject({ preventScroll: false, initialFocus: '#x', returnFocus: false });
  });

  it('prompt: label, icon, rows, focus and limits', () => {
    const recorded = setup();
    const icon = <span />;
    act(() => {
      void api.prompt.show({ title: 't', label: 'L', icon, rows: 6, autoFocus: false, selectOnFocus: true, maxLength: 9, required: true });
    });
    expect(last(recorded.prompt)).toMatchObject({ label: 'L', icon, rows: 6, autoFocus: false, selectOnFocus: true, maxLength: 9, required: true });
  });

  it('popconfirm: arrow, offset and outside click', () => {
    const { adapter, recorded } = recordingAdapter();
    let pop: IUseFeedbackReturn['popconfirm'] | undefined;
    function WithTarget(): ReactElement {
      const ref = useRef<HTMLButtonElement>(null);
      const feedback = useFeedback();
      pop = feedback.popconfirm;
      return (
        <button ref={ref} onClick={() => void feedback.popconfirm.show({ target: ref, message: 'm', showArrow: false, offset: 20, closeOnClickOutside: false })}>
          t
        </button>
      );
    }
    const { getByText } = render(
      <FeedbackProvider adapter={adapter}>
        <WithTarget />
      </FeedbackProvider>
    );
    expect(pop).toBeDefined();
    act(() => {
      fireEvent.click(getByText('t'));
    });
    expect(last(recorded.popconfirm)).toMatchObject({ showArrow: false, offset: 20, closeOnClickOutside: false });
  });

  it('leaves unset toast options out, so the theme keeps its own look', () => {
    const recorded = setup();
    act(() => {
      api.toast.show({ message: 'm' });
    });
    const props = last(recorded.toast);
    expect('showLeftBorder' in props).toBe(false);
    expect('theme' in props).toBe(false);
  });

  it('alert and banner get the built-in defaults the hooks fill in', () => {
    const recorded = setup();
    act(() => {
      api.alert.show({ message: 'm' });
      api.banner.show({ message: 'm' });
    });
    expect(last(recorded.alert)).toMatchObject({ bordered: true, filled: false });
    expect(last(recorded.banner)).toMatchObject({ sticky: true, fullWidth: true, centered: true });
  });
});

describe('toast timing with an adapter', () => {
  it('pauseOnHover: dismisses after the duration, holds while hovered', () => {
    vi.useFakeTimers();
    const recorded = setup();
    act(() => {
      api.toast.show({ message: 'm', duration: 1000, pauseOnHover: true, testId: 'hover-toast' });
    });
    act(() => {
      vi.advanceTimersByTime(400); // enter animation
    });
    const frame = document.querySelector('[data-testid="hover-toast"]')?.parentElement;
    expect(frame).toBeTruthy();

    act(() => {
      fireEvent.mouseEnter(frame as Element);
    });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(last(recorded.toast).status).toBe('visible');

    act(() => {
      fireEvent.mouseLeave(frame as Element);
    });
    act(() => {
      vi.advanceTimersByTime(1100);
    });
    const gone = document.querySelector('[data-testid="hover-toast"]') === null;
    expect(gone || last(recorded.toast).status === 'exiting').toBe(true);
  });

  it('without pauseOnHover the manager dismisses it', () => {
    vi.useFakeTimers();
    setup();
    act(() => {
      api.toast.show({ message: 'm', duration: 1000, testId: 'plain-toast' });
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(document.querySelector('[data-testid="plain-toast"]')).toBeNull();
  });

  it('pauses the countdown bar while hovered', () => {
    vi.useFakeTimers();
    const recorded = setup();
    act(() => {
      api.toast.show({ message: 'm', duration: 2000, pauseOnHover: true, showProgress: true, testId: 'bar-toast' });
    });
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(last(recorded.toast).progress?.paused).toBe(false);
    const frame = document.querySelector('[data-testid="bar-toast"]')?.parentElement as Element;
    act(() => {
      fireEvent.mouseEnter(frame);
    });
    expect(last(recorded.toast).progress?.paused).toBe(true);
  });

  it('pauseOnFocusLoss pauses while the tab is hidden', () => {
    vi.useFakeTimers();
    const recorded = setup();
    act(() => {
      api.toast.show({ message: 'm', duration: 2000, pauseOnFocusLoss: true, showProgress: true });
    });
    act(() => {
      vi.advanceTimersByTime(400);
    });
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(last(recorded.toast).progress?.paused).toBe(true);
    hidden.mockReturnValue(false);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(last(recorded.toast).progress?.paused).toBe(false);
    hidden.mockRestore();
  });
});

describe('drawer push with an adapter', () => {
  it('moves the page while open', () => {
    setup();
    act(() => {
      api.drawer.open({ content: 'c', push: true, position: 'left', customSize: 300 });
    });
    expect(document.body.style.transform).toBe('translateX(300px)');
  });
});
