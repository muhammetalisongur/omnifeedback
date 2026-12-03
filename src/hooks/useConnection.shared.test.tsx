/**
 * @vitest-environment jsdom
 */

/**
 * useConnection: several instances under one provider share the automatic
 * connection banners (one offline banner, one online banner per change).
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, act } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import type { ReactNode, ReactElement } from 'react';
import { useConnection } from './useConnection';
import { useFeedback } from './useFeedback';
import { FeedbackProvider } from '../providers/FeedbackProvider';
import { FeedbackManager } from '../core/FeedbackManager';
import { useFeedbackStore } from '../core/FeedbackStore';
import type { IConnectionOptions, IFeedbackItem } from '../core/types';

function Provider({ children }: { children: ReactNode }): ReactElement {
  return (
    <FeedbackProvider
      renderToasts={false}
      renderModals={false}
      renderLoadings={false}
      renderConfirms={false}
      renderBanners={false}
      renderDrawers={false}
      renderPopconfirms={false}
    >
      {children}
    </FeedbackProvider>
  );
}

function mockOnlineStatus(online: boolean): void {
  Object.defineProperty(navigator, 'onLine', {
    value: online,
    writable: true,
    configurable: true,
  });
}

function goOffline(): void {
  act(() => {
    mockOnlineStatus(false);
    window.dispatchEvent(new Event('offline'));
  });
}

function goOnline(): void {
  act(() => {
    mockOnlineStatus(true);
    window.dispatchEvent(new Event('online'));
  });
}

/** Banners that are visible (not leaving or gone) */
function activeBanners(): IFeedbackItem[] {
  return Array.from(useFeedbackStore.getState().items.values()).filter(
    (item) => item.type === 'banner' && item.status !== 'exiting' && item.status !== 'removed'
  );
}

/**
 * Banners added through the manager, by variant. The manager shows one banner
 * at a time (each add evicts the previous one), so counting the visible ones
 * would hide duplicates.
 */
let addSpy: { mock: { calls: unknown[][] } };

function addedBanners(variant: string): number {
  return addSpy.mock.calls.filter(
    ([type, options]) =>
      type === 'banner' && (options as { variant?: string }).variant === variant
  ).length;
}

function bannersWithVariant(variant: string): IFeedbackItem[] {
  return activeBanners().filter(
    (item) => (item.options as { variant?: string }).variant === variant
  );
}

interface IStatusProps {
  id: string;
  options?: IConnectionOptions;
}

function FeedbackUser({ id, options }: IStatusProps): ReactElement {
  const { connection } = useFeedback(options ? { connection: options } : undefined);
  return <span data-testid={id}>{connection.isOnline ? 'online' : 'offline'}</span>;
}

function ConnectionUser({ id, options }: IStatusProps): ReactElement {
  const connection = useConnection(options);
  return <span data-testid={id}>{connection.isOnline ? 'online' : 'offline'}</span>;
}

describe('useConnection shared banners', () => {
  beforeEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
    mockOnlineStatus(true);
    vi.useFakeTimers();
    addSpy = vi.spyOn(FeedbackManager.prototype, 'add');
  });

  afterEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
    mockOnlineStatus(true);
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows one offline and one online banner for three useFeedback instances', () => {
    const view = render(
      <Provider>
        <FeedbackUser id="a" />
        <FeedbackUser id="b" />
        <FeedbackUser id="c" />
      </Provider>
    );

    goOffline();
    expect(addedBanners('warning')).toBe(1);
    expect(bannersWithVariant('warning')).toHaveLength(1);
    expect(activeBanners()).toHaveLength(1);
    for (const id of ['a', 'b', 'c']) {
      expect(view.getByTestId(id).textContent).toBe('offline');
    }

    goOnline();
    expect(addedBanners('success')).toBe(1);
    expect(bannersWithVariant('warning')).toHaveLength(0);
    expect(bannersWithVariant('success')).toHaveLength(1);
    expect(activeBanners()).toHaveLength(1);
    for (const id of ['a', 'b', 'c']) {
      expect(view.getByTestId(id).textContent).toBe('online');
    }
  });

  it('shows one banner per change with a mix of useConnection and useFeedback', () => {
    render(
      <Provider>
        <ConnectionUser id="a" />
        <FeedbackUser id="b" />
        <ConnectionUser id="c" />
        <FeedbackUser id="d" />
      </Provider>
    );

    goOffline();
    expect(addedBanners('warning')).toBe(1);
    expect(bannersWithVariant('warning')).toHaveLength(1);

    goOnline();
    expect(addedBanners('success')).toBe(1);
    expect(bannersWithVariant('warning')).toHaveLength(0);
    expect(bannersWithVariant('success')).toHaveLength(1);

    // A second round trip still gives exactly one of each
    goOffline();
    expect(bannersWithVariant('warning')).toHaveLength(1);
    expect(bannersWithVariant('success')).toHaveLength(0);

    goOnline();
    expect(addedBanners('warning')).toBe(2);
    expect(addedBanners('success')).toBe(2);
    expect(bannersWithVariant('warning')).toHaveLength(0);
    expect(bannersWithVariant('success')).toHaveLength(1);
  });

  it('keeps the offline banner while instances remain and removes it with the last one', () => {
    function Tree({ count }: { count: number }): ReactElement {
      return (
        <Provider>
          {count > 0 && <FeedbackUser id="a" />}
          {count > 1 && <ConnectionUser id="b" />}
          {count > 2 && <FeedbackUser id="c" />}
        </Provider>
      );
    }

    const view = render(<Tree count={3} />);
    goOffline();
    expect(bannersWithVariant('warning')).toHaveLength(1);

    view.rerender(<Tree count={1} />);
    expect(bannersWithVariant('warning')).toHaveLength(1);

    view.rerender(<Tree count={0} />);
    expect(activeBanners()).toHaveLength(0);
  });

  it('removes the online banner when every instance unmounts', () => {
    const view = render(
      <Provider>
        <FeedbackUser id="a" />
        <FeedbackUser id="b" />
      </Provider>
    );

    goOffline();
    goOnline();
    expect(bannersWithVariant('success')).toHaveLength(1);

    view.unmount();
    expect(activeBanners()).toHaveLength(0);
  });

  it('fires each instance callback once per change', () => {
    const onOfflineA = vi.fn();
    const onOfflineB = vi.fn();
    const onOfflineC = vi.fn();
    const onOnlineA = vi.fn();
    const onOnlineB = vi.fn();

    render(
      <Provider>
        <FeedbackUser id="a" options={{ onOffline: onOfflineA, onOnline: onOnlineA }} />
        <ConnectionUser id="b" options={{ onOffline: onOfflineB, onOnline: onOnlineB }} />
        <FeedbackUser id="c" options={{ onOffline: onOfflineC }} />
      </Provider>
    );

    goOffline();
    expect(onOfflineA).toHaveBeenCalledTimes(1);
    expect(onOfflineB).toHaveBeenCalledTimes(1);
    expect(onOfflineC).toHaveBeenCalledTimes(1);

    goOnline();
    expect(onOnlineA).toHaveBeenCalledTimes(1);
    expect(onOnlineB).toHaveBeenCalledTimes(1);
  });

  it('shows the banners when only some instances have them enabled', () => {
    render(
      <Provider>
        <FeedbackUser id="a" options={{ enabled: false }} />
        <ConnectionUser id="b" />
        <FeedbackUser id="c" options={{ enabled: false }} />
      </Provider>
    );

    goOffline();
    expect(addedBanners('warning')).toBe(1);
    expect(bannersWithVariant('warning')).toHaveLength(1);

    goOnline();
    expect(addedBanners('success')).toBe(1);
    expect(bannersWithVariant('warning')).toHaveLength(0);
    expect(bannersWithVariant('success')).toHaveLength(1);
  });

  it('shows no banner when every instance has them disabled', () => {
    render(
      <Provider>
        <FeedbackUser id="a" options={{ enabled: false }} />
        <ConnectionUser id="b" options={{ enabled: false }} />
      </Provider>
    );

    goOffline();
    goOnline();
    expect(activeBanners()).toHaveLength(0);
  });

  it('shows one online banner when the ping of several instances finds the connection', async () => {
    render(
      <Provider>
        <ConnectionUser id="a" options={{ pingInterval: 1000 }} />
        <ConnectionUser id="b" options={{ pingInterval: 1000 }} />
        <FeedbackUser id="c" options={{ pingInterval: 1000 }} />
      </Provider>
    );

    goOffline();
    expect(bannersWithVariant('warning')).toHaveLength(1);

    // Connection comes back without an `online` event; every instance pings
    mockOnlineStatus(true);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });

    expect(addedBanners('warning')).toBe(1);
    expect(addedBanners('success')).toBe(1);
    expect(bannersWithVariant('warning')).toHaveLength(0);
    expect(bannersWithVariant('success')).toHaveLength(1);
  });

  it('removes a visible online banner when the connection drops again', () => {
    render(
      <Provider>
        <ConnectionUser id="a" options={{ onlineDismissDelay: 0 }} />
      </Provider>
    );

    goOffline();
    goOnline();
    expect(bannersWithVariant('success')).toHaveLength(1);

    goOffline();
    expect(bannersWithVariant('success')).toHaveLength(0);
    expect(bannersWithVariant('warning')).toHaveLength(1);
  });

  it('adds the offline banner again if something else removed it', () => {
    render(
      <Provider>
        <ConnectionUser id="a" />
        <ConnectionUser id="b" />
      </Provider>
    );

    goOffline();
    act(() => {
      FeedbackManager.getInstance().removeAll('banner');
    });
    expect(bannersWithVariant('warning')).toHaveLength(0);

    goOffline();
    expect(bannersWithVariant('warning')).toHaveLength(1);
  });

  it('keeps the manual banner methods independent of the shared banners', () => {
    let api: ReturnType<typeof useConnection> | null = null;
    function Manual(): null {
      api = useConnection();
      return null;
    }

    render(
      <Provider>
        <Manual />
        <ConnectionUser id="b" />
      </Provider>
    );

    act(() => {
      api?.showOffline('manual offline');
      api?.showOnline('manual online');
      api?.showReconnecting('manual reconnecting');
    });

    // The manager shows one banner at a time; all three were added
    expect(addedBanners('warning')).toBe(1);
    expect(addedBanners('success')).toBe(1);
    expect(addedBanners('info')).toBe(1);
    expect(activeBanners()).toHaveLength(1);
  });

  describe('reconnection checks', () => {
    function renderApi(options: IConnectionOptions): { current: ReturnType<typeof useConnection> | null } {
      const ref: { current: ReturnType<typeof useConnection> | null } = { current: null };
      function Probe(): null {
        ref.current = useConnection(options);
        return null;
      }
      render(
        <Provider>
          <Probe />
        </Provider>
      );
      return ref;
    }

    it('sets isReconnecting, calls onReconnecting and stays offline after a failed ping', async () => {
      const onReconnecting = vi.fn();
      const ref = renderApi({ pingInterval: 1000, onReconnecting });

      goOffline();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });

      expect(onReconnecting).toHaveBeenCalledTimes(1);
      expect(ref.current?.isOnline).toBe(false);
      expect(ref.current?.isReconnecting).toBe(false);
      // The reconnecting option drives state only; no reconnecting banner
      expect(addedBanners('info')).toBe(0);
    });

    it('does not report reconnecting when showReconnecting is off', async () => {
      const onReconnecting = vi.fn();
      renderApi({ pingInterval: 1000, showReconnecting: false, onReconnecting });

      goOffline();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });

      expect(onReconnecting).not.toHaveBeenCalled();
    });

    it('uses pingUrl and treats a failed or thrown request as offline', async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce({ ok: false })
        .mockRejectedValueOnce(new Error('network'))
        .mockResolvedValueOnce({ ok: true });
      vi.stubGlobal('fetch', fetchMock);

      const ref = renderApi({ pingUrl: '/health' });

      let result: boolean | undefined;
      await act(async () => {
        result = await ref.current?.checkConnection();
      });
      expect(result).toBe(false);
      expect(ref.current?.isOnline).toBe(false);
      expect(addedBanners('warning')).toBe(1);

      await act(async () => {
        result = await ref.current?.checkConnection();
      });
      expect(result).toBe(false);

      await act(async () => {
        result = await ref.current?.checkConnection();
      });
      expect(result).toBe(true);
      expect(ref.current?.isOnline).toBe(true);
      expect(addedBanners('success')).toBe(1);
      expect(fetchMock).toHaveBeenCalledWith('/health', { method: 'HEAD', cache: 'no-store' });

      vi.unstubAllGlobals();
    });

    it('falls back to the default texts when options are explicitly undefined', async () => {
      // Plain JS callers can pass undefined; the types forbid it
      const ref = renderApi({
        offlineMessage: undefined,
        onlineMessage: undefined,
        reconnectingMessage: undefined,
        position: undefined,
        onlineDismissDelay: undefined,
        pingInterval: undefined,
        maxQueueSize: undefined,
      } as unknown as IConnectionOptions);

      goOffline();
      act(() => {
        ref.current?.queueAction(() => Promise.resolve());
      });
      expect(ref.current?.getQueueSize()).toBe(1);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(5000);
      });
      goOnline();

      act(() => {
        ref.current?.showOffline();
        ref.current?.showOnline();
        ref.current?.showReconnecting();
      });

      const messages = addSpy.mock.calls.map(
        ([, options]) => (options as { message?: string; position?: string }).message
      );
      expect(messages).toEqual([
        'You are offline.',
        'Connection restored!',
        'You are offline.',
        'Connection restored!',
        'Reconnecting...',
      ]);
      for (const [, options] of addSpy.mock.calls) {
        expect((options as { position?: string }).position).toBe('top');
      }
    });
  });

  describe('offline at mount', () => {
    it('shows one offline banner and calls each onOffline when the page starts offline', () => {
      mockOnlineStatus(false);
      const onOfflineA = vi.fn();
      const onOfflineB = vi.fn();
      const onOfflineC = vi.fn();

      const view = render(
        <Provider>
          <FeedbackUser id="a" options={{ onOffline: onOfflineA }} />
          <ConnectionUser id="b" options={{ onOffline: onOfflineB }} />
          <FeedbackUser id="c" options={{ onOffline: onOfflineC }} />
        </Provider>
      );

      expect(addedBanners('warning')).toBe(1);
      expect(bannersWithVariant('warning')).toHaveLength(1);
      expect(onOfflineA).toHaveBeenCalledTimes(1);
      expect(onOfflineB).toHaveBeenCalledTimes(1);
      expect(onOfflineC).toHaveBeenCalledTimes(1);
      for (const id of ['a', 'b', 'c']) {
        expect(view.getByTestId(id).textContent).toBe('offline');
      }

      goOnline();
      expect(bannersWithVariant('warning')).toHaveLength(0);
      expect(addedBanners('success')).toBe(1);
    });

    it('does not add a second banner for an instance mounted later while offline', () => {
      mockOnlineStatus(false);
      const onOfflineLate = vi.fn();

      function Tree({ late }: { late: boolean }): ReactElement {
        return (
          <Provider>
            <ConnectionUser id="a" />
            {late && <ConnectionUser id="b" options={{ onOffline: onOfflineLate }} />}
          </Provider>
        );
      }

      const view = render(<Tree late={false} />);
      view.rerender(<Tree late />);

      expect(addedBanners('warning')).toBe(1);
      expect(onOfflineLate).toHaveBeenCalledTimes(1);
      expect(view.getByTestId('b').textContent).toBe('offline');
    });

    it('starts the ping at mount and comes back online through pingUrl', async () => {
      mockOnlineStatus(false);
      const fetchMock = vi.fn().mockResolvedValue({ ok: true });
      vi.stubGlobal('fetch', fetchMock);

      const view = render(
        <Provider>
          <ConnectionUser id="a" options={{ pingUrl: '/health', pingInterval: 1000 }} />
        </Provider>
      );
      expect(view.getByTestId('a').textContent).toBe('offline');

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });

      expect(fetchMock).toHaveBeenCalledWith('/health', { method: 'HEAD', cache: 'no-store' });
      expect(view.getByTestId('a').textContent).toBe('online');
      expect(bannersWithVariant('warning')).toHaveLength(0);
      expect(addedBanners('success')).toBe(1);

      vi.unstubAllGlobals();
    });

    it('shows no banner at mount when banners are disabled', () => {
      mockOnlineStatus(false);
      const onOffline = vi.fn();

      render(
        <Provider>
          <ConnectionUser id="a" options={{ enabled: false, onOffline }} />
        </Provider>
      );

      expect(addedBanners('warning')).toBe(0);
      expect(onOffline).toHaveBeenCalledTimes(1);
    });

    it('renders on the server as online without touching banners', () => {
      mockOnlineStatus(false);
      const onOffline = vi.fn();

      const html = renderToString(
        <Provider>
          <ConnectionUser id="a" options={{ onOffline }} />
        </Provider>
      );

      // Render does not read navigator: the server markup is always "online"
      expect(html).toContain('online');
      expect(html).not.toContain('offline');
      expect(addedBanners('warning')).toBe(0);
      expect(onOffline).not.toHaveBeenCalled();
    });
  });
});
