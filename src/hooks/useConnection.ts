/**
 * useConnection hook
 * Provides connection status monitoring and offline action queue
 * Automatically detects online/offline state and shows banners
 */

import { useCallback, useContext, useEffect, useState, useRef } from 'react';
import { FeedbackContext } from '../providers/FeedbackProvider';
import type { FeedbackManager } from '../core/FeedbackManager';
import type { IConnectionOptions } from '../core/types';

/**
 * Queued action type
 */
export type QueuedAction = () => Promise<void>;

/**
 * Return type for useConnection hook
 */
export interface IUseConnectionReturn {
  /** Current connection status - true if online */
  isOnline: boolean;
  /** Is currently checking for reconnection */
  isReconnecting: boolean;
  /** Time since offline (ms), null if online */
  offlineDuration: number | null;
  /** Manually show offline banner */
  showOffline: (message?: string) => void;
  /** Manually show online banner */
  showOnline: (message?: string) => void;
  /** Manually show reconnecting state */
  showReconnecting: (message?: string) => void;
  /** Manually trigger reconnection check */
  checkConnection: () => Promise<boolean>;
  /** Queue an action to run when back online */
  queueAction: (action: QueuedAction) => void;
  /** Get current queue size */
  getQueueSize: () => number;
  /** Clear the action queue */
  clearQueue: () => void;
}

/**
 * Default connection options
 */
const DEFAULT_OPTIONS: IConnectionOptions = {
  enabled: true,
  offlineMessage: 'You are offline. Changes will be saved when connection is restored.',
  onlineMessage: 'Connection restored!',
  reconnectingMessage: 'Reconnecting...',
  position: 'top',
  onlineDismissDelay: 3000,
  showReconnecting: true,
  pingInterval: 5000,
  maxQueueSize: 100,
};

/**
 * Automatic connection banners shared by every hook instance of one manager.
 * `useFeedback()` runs `useConnection()` too, so many instances can be mounted
 * at once; they all hear the same `online` / `offline` events and must show a
 * single banner per change.
 */
interface ISharedConnectionBanners {
  /** Hook instances mounted for this manager */
  instances: number;
  /** Offline banner shown by an instance, if any */
  offlineBannerId: string | null;
  /** Online banner shown by an instance, if any */
  onlineBannerId: string | null;
  /** An offline banner was shown and its online banner is still owed */
  awaitingOnline: boolean;
}

const sharedBanners = new WeakMap<FeedbackManager, ISharedConnectionBanners>();

/**
 * Get (or create) the shared banner state for a manager
 */
function getSharedBanners(manager: FeedbackManager): ISharedConnectionBanners {
  let shared = sharedBanners.get(manager);
  if (!shared) {
    shared = { instances: 0, offlineBannerId: null, onlineBannerId: null, awaitingOnline: false };
    sharedBanners.set(manager, shared);
  }
  return shared;
}

/**
 * Whether a banner id still points at a banner that is on screen
 */
function isBannerActive(manager: FeedbackManager, id: string | null): boolean {
  if (!id) {
    return false;
  }
  const item = manager.get(id);
  return item !== undefined && item.status !== 'exiting' && item.status !== 'removed';
}

/**
 * Remove the shared banner stored under `key`, if any
 */
function removeSharedBanner(
  manager: FeedbackManager,
  shared: ISharedConnectionBanners,
  key: 'offlineBannerId' | 'onlineBannerId'
): void {
  const id = shared[key];
  if (id) {
    manager.remove(id);
    shared[key] = null;
  }
}

/**
 * useConnection hook
 * Monitors network connectivity and provides offline handling
 *
 * Every instance tracks the state and runs its own callbacks and queue, but
 * the automatic offline and online banners are shared per provider: however
 * many instances are mounted, one connection change shows one banner.
 *
 * @param options - Optional connection options (merged with provider options)
 * @returns Connection management methods
 * @throws Error if used outside FeedbackProvider
 *
 * @example
 * ```tsx
 * function SaveButton() {
 *   const { isOnline, queueAction } = useConnection();
 *
 *   const handleSave = async () => {
 *     if (!isOnline) {
 *       queueAction(async () => {
 *         await saveData();
 *       });
 *       return;
 *     }
 *     await saveData();
 *   };
 *
 *   return (
 *     <button onClick={handleSave}>
 *       {isOnline ? 'Save' : 'Save Offline'}
 *     </button>
 *   );
 * }
 * ```
 */
export function useConnection(options?: Partial<IConnectionOptions>): IUseConnectionReturn {
  const context = useContext(FeedbackContext);

  if (!context) {
    throw new Error('useConnection must be used within FeedbackProvider');
  }

  const { manager } = context;

  // Merge options with defaults — stored in ref to avoid cascading dependency changes
  const mergedOptionsRef = useRef<IConnectionOptions>({
    ...DEFAULT_OPTIONS,
    ...options,
  });
  mergedOptionsRef.current = { ...DEFAULT_OPTIONS, ...options };

  // State
  // Starts online on the server and on the client alike (no hydration
  // mismatch); the mount effect reads navigator.onLine and switches to offline.
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [offlineStartTime, setOfflineStartTime] = useState<number | null>(null);

  // Refs for cleanup and state persistence
  const actionQueueRef = useRef<QueuedAction[]>([]);
  const pingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isOnlineRef = useRef(isOnline);

  // Keep ref in sync with state for use in effects without re-subscribing
  isOnlineRef.current = isOnline;

  /**
   * Calculate offline duration
   */
  // Known limitation (design/14): computed at render, does not tick. Only
  // non-null after going offline in the browser, so it cannot differ on the server
  // eslint-disable-next-line @eslint-react/purity
  const offlineDuration = offlineStartTime ? Date.now() - offlineStartTime : null;

  /**
   * Clear ping interval
   */
  const clearPingInterval = useCallback(() => {
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = null;
    }
  }, []);

  /**
   * Process queued actions
   */
  const processQueue = useCallback(async () => {
    const queue = [...actionQueueRef.current];
    actionQueueRef.current = [];

    for (const action of queue) {
      try {
        await action();
      } catch (error) {
        console.error('[useConnection] Failed to process queued action:', error);
      }
    }
  }, []);

  /**
   * Internal ping check
   */
  const checkConnectionInternal = useCallback(async (): Promise<boolean> => {
    if (mergedOptionsRef.current.pingUrl) {
      try {
        const response = await fetch(mergedOptionsRef.current.pingUrl, {
          method: 'HEAD',
          cache: 'no-store',
        });
        return response.ok;
      } catch {
        return false;
      }
    }
    // Fall back to navigator.onLine
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }, []);

  /**
   * Handle going online
   */
  const handleOnline = useCallback(() => {
    setIsOnline(true);
    setIsReconnecting(false);
    setOfflineStartTime(null);

    clearPingInterval();

    // Banners are shared: the first instance to see the change swaps them
    const shared = getSharedBanners(manager);
    removeSharedBanner(manager, shared, 'offlineBannerId');

    // Show the online banner once per offline banner, if enabled
    if (mergedOptionsRef.current.enabled && shared.awaitingOnline) {
      shared.awaitingOnline = false;
      removeSharedBanner(manager, shared, 'onlineBannerId');
      shared.onlineBannerId = manager.add('banner', {
        message: mergedOptionsRef.current.onlineMessage ?? 'Connection restored!',
        variant: 'success',
        position: mergedOptionsRef.current.position ?? 'top',
        centered: true,
        duration: mergedOptionsRef.current.onlineDismissDelay ?? 3000,
        dismissible: true,
      });
    }

    // Process queued actions
    void processQueue();

    // Callback
    mergedOptionsRef.current.onOnline?.();
  }, [manager, clearPingInterval, processQueue]);

  /**
   * Start ping interval for reconnection check
   */
  const startPingInterval = useCallback(() => {
    if (pingIntervalRef.current) {return;}

    const interval = mergedOptionsRef.current.pingInterval ?? 5000;

    pingIntervalRef.current = setInterval(() => {
      // Reconnecting state (no banner; see showReconnecting() for one)
      if (mergedOptionsRef.current.showReconnecting) {
        setIsReconnecting(true);
        mergedOptionsRef.current.onReconnecting?.();
      }

      void checkConnectionInternal().then((online) => {
        if (online) {
          handleOnline();
        } else {
          setIsReconnecting(false);
        }
      });
    }, interval);
  }, [checkConnectionInternal, handleOnline]);

  /**
   * Handle going offline
   */
  const handleOffline = useCallback(() => {
    setIsOnline(false);
    setOfflineStartTime(Date.now());

    // Show the shared offline banner if enabled and no instance shows it yet
    const shared = getSharedBanners(manager);
    if (mergedOptionsRef.current.enabled && !isBannerActive(manager, shared.offlineBannerId)) {
      removeSharedBanner(manager, shared, 'onlineBannerId');
      shared.offlineBannerId = manager.add('banner', {
        message: mergedOptionsRef.current.offlineMessage ?? 'You are offline.',
        variant: 'warning',
        position: mergedOptionsRef.current.position ?? 'top',
        centered: true,
        dismissible: false,
        duration: 0, // Don't auto-dismiss
      });
      shared.awaitingOnline = true;
    }

    // Start ping interval
    startPingInterval();

    // Callback
    mergedOptionsRef.current.onOffline?.();
  }, [manager, startPingInterval]);

  /**
   * Public connection check
   */
  const checkConnection = useCallback(async (): Promise<boolean> => {
    const online = await checkConnectionInternal();

    if (online && !isOnlineRef.current) {
      handleOnline();
    } else if (!online && isOnlineRef.current) {
      handleOffline();
    }

    return online;
  }, [checkConnectionInternal, handleOnline, handleOffline]);

  /**
   * Queue action for when back online
   */
  const queueAction = useCallback(
    (action: QueuedAction): void => {
      const maxSize = mergedOptionsRef.current.maxQueueSize ?? 100;

      if (actionQueueRef.current.length >= maxSize) {
        console.warn('[useConnection] Action queue is full. Oldest action removed.');
        actionQueueRef.current.shift();
      }

      actionQueueRef.current.push(action);
    },
    []
  );

  /**
   * Get current queue size
   */
  const getQueueSize = useCallback((): number => {
    return actionQueueRef.current.length;
  }, []);

  /**
   * Clear the action queue
   */
  const clearQueue = useCallback((): void => {
    actionQueueRef.current = [];
  }, []);

  /**
   * Manually show offline banner
   */
  const showOffline = useCallback(
    (message?: string): void => {
      manager.add('banner', {
        message: message ?? mergedOptionsRef.current.offlineMessage ?? 'You are offline.',
        variant: 'warning',
        position: mergedOptionsRef.current.position ?? 'top',
        centered: true,
        dismissible: true,
      });
    },
    [manager]
  );

  /**
   * Manually show online banner
   */
  const showOnline = useCallback(
    (message?: string): void => {
      manager.add('banner', {
        message: message ?? mergedOptionsRef.current.onlineMessage ?? 'Connection restored!',
        variant: 'success',
        position: mergedOptionsRef.current.position ?? 'top',
        centered: true,
        duration: mergedOptionsRef.current.onlineDismissDelay ?? 3000,
        dismissible: true,
      });
    },
    [manager]
  );

  /**
   * Manually show reconnecting banner
   */
  const showReconnecting = useCallback(
    (message?: string): void => {
      manager.add('banner', {
        message: message ?? mergedOptionsRef.current.reconnectingMessage ?? 'Reconnecting...',
        variant: 'info',
        position: mergedOptionsRef.current.position ?? 'top',
        centered: true,
        dismissible: false,
      });
    },
    [manager]
  );

  /**
   * Set up event listeners
   */
  useEffect(() => {
    if (typeof window === 'undefined') {return;}

    const onlineHandler = (): void => {
      handleOnline();
    };

    const offlineHandler = (): void => {
      handleOffline();
    };

    const shared = getSharedBanners(manager);
    shared.instances += 1;

    window.addEventListener('online', onlineHandler);
    window.addEventListener('offline', offlineHandler);

    // Already offline at mount: behave like an offline event (shared banner
    // once per manager, ping, this instance's onOffline)
    if (!navigator.onLine) {
      handleOffline();
    }

    return () => {
      window.removeEventListener('online', onlineHandler);
      window.removeEventListener('offline', offlineHandler);
      clearPingInterval();

      // The last instance takes the automatic banners with it
      shared.instances -= 1;
      if (shared.instances <= 0) {
        removeSharedBanner(manager, shared, 'offlineBannerId');
        removeSharedBanner(manager, shared, 'onlineBannerId');
        sharedBanners.delete(manager);
      }
    };
  }, [manager, handleOnline, handleOffline, clearPingInterval]);

  return {
    isOnline,
    isReconnecting,
    offlineDuration,
    showOffline,
    showOnline,
    showReconnecting,
    checkConnection,
    queueAction,
    getQueueSize,
    clearQueue,
  };
}
