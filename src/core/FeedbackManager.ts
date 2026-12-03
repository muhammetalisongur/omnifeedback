/**
 * FeedbackManager - Singleton coordinator for all feedback operations
 * Orchestrates store, queue, and events
 */

import { useFeedbackStore } from './FeedbackStore';
import { FeedbackQueue } from './FeedbackQueue';
import { EventBus } from './EventBus';
import { generateId } from '../utils/generateId';
import { DURATIONS, MAX_VISIBLE } from '../utils/constants';
import type {
  IFeedbackManager,
  IFeedbackItem,
  IFeedbackConfig,
  IFeedbackEvents,
  FeedbackType,
  FeedbackOptionsMap,
  FeedbackStatus,
  IToastOptions,
  IAlertOptions,
  IBannerOptions,
} from './types';

/**
 * Default configuration values
 */
const DEFAULT_CONFIG: IFeedbackConfig = {
  defaultDuration: DURATIONS.TOAST_DEFAULT,
  exitAnimationDuration: DURATIONS.EXIT,
  enterAnimationDuration: DURATIONS.ENTER,
  maxVisible: {
    toast: MAX_VISIBLE.TOAST,
    modal: MAX_VISIBLE.MODAL,
    loading: MAX_VISIBLE.LOADING,
    alert: MAX_VISIBLE.ALERT,
    progress: MAX_VISIBLE.PROGRESS,
    confirm: MAX_VISIBLE.CONFIRM,
    banner: MAX_VISIBLE.BANNER,
    drawer: MAX_VISIBLE.DRAWER,
    popconfirm: MAX_VISIBLE.POPCONFIRM,
    prompt: MAX_VISIBLE.PROMPT,
    sheet: MAX_VISIBLE.SHEET,
  },
  queue: {
    maxSize: 100,
    strategy: 'fifo',
  },
};

/**
 * Merge a partial config onto a full one.
 * Nested objects (maxVisible, queue) are merged key by key, so setting one
 * limit keeps every other default.
 *
 * @param base - Full configuration to start from
 * @param updates - Partial configuration to apply
 * @returns New merged configuration
 */
function mergeConfig(
  base: IFeedbackConfig,
  updates: Partial<IFeedbackConfig>
): IFeedbackConfig {
  return {
    ...base,
    ...updates,
    maxVisible: { ...base.maxVisible, ...updates.maxVisible },
    queue: { ...base.queue, ...updates.queue },
  };
}

/**
 * Types whose `onDismiss` option is called on an explicit dismissal
 */
/**
 * Types whose `onClose` the manager calls once when they start leaving
 */
const CLOSABLE_TYPES: ReadonlySet<FeedbackType> = new Set<FeedbackType>(['modal', 'drawer', 'sheet']);

const DISMISSIBLE_TYPES: ReadonlySet<FeedbackType> = new Set<FeedbackType>(['toast', 'alert', 'banner']);

/**
 * Run a user callback; a throwing callback is logged and does not stop the
 * removal that triggered it
 */
function runCallback(callback: (() => void) | undefined, name: string): void {
  if (!callback) {
    return;
  }
  try {
    callback();
  } catch (error) {
    console.error(`[OmniFeedback] ${name} callback threw:`, error);
  }
}

/**
 * FeedbackManager class - singleton pattern
 * Coordinates all feedback operations across the system
 *
 * @example
 * ```ts
 * const manager = FeedbackManager.getInstance();
 * const id = manager.add('toast', { message: 'Hello!' });
 * manager.remove(id);
 * ```
 */
export class FeedbackManager implements IFeedbackManager {
  private static instance: FeedbackManager | null = null;

  private config: IFeedbackConfig;
  private queue: FeedbackQueue;
  private eventBus: EventBus<IFeedbackEvents>;
  private timers = new Map<string, ReturnType<typeof setTimeout>>();

  /**
   * Private constructor - use getInstance()
   */
  private constructor(config: Partial<IFeedbackConfig> = {}) {
    this.config = mergeConfig(DEFAULT_CONFIG, config);
    this.queue = new FeedbackQueue(this.config.queue);
    this.eventBus = new EventBus();
  }

  /**
   * Get singleton instance
   *
   * @param config - Optional configuration (only used on first call)
   * @returns FeedbackManager instance
   */
  static getInstance(config?: Partial<IFeedbackConfig>): FeedbackManager {
    if (!FeedbackManager.instance) {
      FeedbackManager.instance = new FeedbackManager(config);
    }
    return FeedbackManager.instance;
  }

  /**
   * Reset singleton instance (for testing)
   */
  static resetInstance(): void {
    if (FeedbackManager.instance) {
      FeedbackManager.instance.destroy();
      FeedbackManager.instance = null;
    }
  }

  /**
   * Check if instance exists
   */
  static hasInstance(): boolean {
    return FeedbackManager.instance !== null;
  }

  // ==================== PUBLIC METHODS ====================

  /**
   * Add a new feedback item
   *
   * @param type - Feedback type
   * @param options - Type-specific options
   * @returns Generated or provided ID
   */
  add<T extends FeedbackType>(type: T, options: FeedbackOptionsMap[T]): string {
    const id = options.id ?? generateId(type);
    const now = Date.now();

    // Reusing the id of a live item replaces it: retire the old item first,
    // so its timers cannot remove the new one
    this.retire(id);

    const item: IFeedbackItem<T> = {
      id,
      type,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
      options,
    };

    // Add to queue
    const added = this.queue.enqueue(item);

    if (!added) {
      this.eventBus.emit('queue:overflow', { rejected: item });
      return id;
    }

    // Add to store
    useFeedbackStore.getState().add(item);

    // Emit event
    this.eventBus.emit('feedback:added', item);

    // Start enter animation
    this.scheduleStatusChange(id, 'entering', 0);
    this.scheduleStatusChange(id, 'visible', this.config.enterAnimationDuration);

    // Auto-dismiss (toast, alert, banner), counted from the end of the enter
    // animation. remove() clears the timer on manual dismiss, destroy() on unmount.
    const autoDismiss = this.getAutoDismissDelay(type, options);
    if (autoDismiss > 0) {
      this.scheduleRemoval(id, autoDismiss + this.config.enterAnimationDuration);
    }

    // Enforce max visible
    this.enforceMaxVisible(type);

    return id;
  }

  /**
   * Remove a feedback item (with exit animation)
   *
   * @param id - Item ID to remove
   */
  remove(id: string): void {
    const item = useFeedbackStore.getState().get(id);
    if (!item || item.status === 'exiting' || item.status === 'removed') {
      return;
    }

    // Clear any pending timers
    this.clearTimers(id);

    // Start exit animation
    this.updateStatus(id, 'exiting');

    // onClose (modal, drawer, sheet) runs once for every way it leaves. The
    // item is already exiting, so a callback that closes it again is a no-op.
    this.notifyClosed(item);

    // Remove after animation
    const timer = setTimeout(() => {
      this.finalizeRemoval(id, item);
    }, this.config.exitAnimationDuration);

    this.timers.set(`${id}:removal:final`, timer);
  }

  /**
   * Dismiss an item on purpose (close button, `dismiss(id)`, `hide(id)`).
   * Calls the item's `onDismiss` (toast, alert, banner) once, then removes
   * it. Does nothing for an item that is missing or already leaving.
   *
   * @param id - Item ID to dismiss
   * @returns True if the item was live and is now being removed
   */
  dismiss(id: string): boolean {
    const item = useFeedbackStore.getState().get(id);
    if (!item || item.status === 'exiting' || item.status === 'removed') {
      return false;
    }

    if (DISMISSIBLE_TYPES.has(item.type)) {
      const { onDismiss } = item.options as { onDismiss?: () => void };
      runCallback(onDismiss, 'onDismiss');
    }

    this.remove(id);
    return true;
  }

  /**
   * Remove an item after a delay. The timer is owned by the manager: it is
   * replaced by a later call, and cleared when the item is removed or the
   * manager is destroyed.
   *
   * @param id - Item ID to remove
   * @param delay - Delay in ms
   */
  removeAfter(id: string, delay: number): void {
    if (!useFeedbackStore.getState().get(id)) {
      return;
    }
    this.scheduleRemoval(id, delay);
  }

  /**
   * Remove all items (optionally by type)
   *
   * @param type - Optional type filter
   */
  removeAll(type?: FeedbackType): void {
    const items = type
      ? useFeedbackStore.getState().getByType(type)
      : useFeedbackStore.getState().getAll();

    for (const item of items) {
      this.remove(item.id);
    }

    this.eventBus.emit('feedback:cleared', { type });
  }

  /**
   * Update feedback item options
   *
   * @param id - Item ID
   * @param updates - Partial options to merge
   */
  update<T extends FeedbackType>(
    id: string,
    updates: Partial<FeedbackOptionsMap[T]>
  ): void {
    const item = useFeedbackStore.getState().get(id);
    if (!item) {
      return;
    }

    const newOptions = { ...item.options, ...updates };
    useFeedbackStore.getState().update(id, { options: newOptions });

    // A changed duration restarts auto-dismiss from now (0 = persistent).
    // A leaving item keeps leaving.
    const leaving = item.status === 'exiting' || item.status === 'removed';
    if (!leaving && ('duration' in updates || 'pauseOnHover' in updates)) {
      const delay = this.getAutoDismissDelay(item.type, newOptions);
      if (delay >= 0) {
        this.clearRemovalTimer(id);
        if (delay > 0) {
          const enterLeft = item.status === 'visible' ? 0 : this.config.enterAnimationDuration;
          this.scheduleRemoval(id, delay + enterLeft);
        }
      }
    }

    this.eventBus.emit('feedback:updated', {
      id,
      updates: { options: newOptions },
    });
  }

  /**
   * Update item status
   *
   * @param id - Item ID
   * @param status - New status
   */
  updateStatus(id: string, status: FeedbackStatus): void {
    const item = useFeedbackStore.getState().get(id);
    if (!item) {
      return;
    }

    const from = item.status;
    useFeedbackStore.getState().update(id, { status, updatedAt: Date.now() });

    this.eventBus.emit('feedback:statusChanged', { id, from, to: status });
  }

  /**
   * Get item by ID
   *
   * @param id - Item ID
   * @returns Feedback item or undefined
   */
  get(id: string): IFeedbackItem | undefined {
    return useFeedbackStore.getState().get(id);
  }

  /**
   * Get all items
   *
   * @returns Array of all feedback items
   */
  getAll(): IFeedbackItem[] {
    return useFeedbackStore.getState().getAll();
  }

  /**
   * Get items by type
   *
   * @param type - Feedback type
   * @returns Array of items matching type
   */
  getByType<T extends FeedbackType>(type: T): IFeedbackItem<T>[] {
    return useFeedbackStore.getState().getByType(type);
  }

  /**
   * Subscribe to feedback events
   *
   * @param event - Event name
   * @param handler - Event handler
   * @returns Unsubscribe function
   */
  on<E extends keyof IFeedbackEvents>(
    event: E,
    handler: (payload: IFeedbackEvents[E]) => void
  ): () => void {
    return this.eventBus.on(event, handler);
  }

  /**
   * Subscribe to event once
   *
   * @param event - Event name
   * @param handler - Event handler
   * @returns Unsubscribe function
   */
  once<E extends keyof IFeedbackEvents>(
    event: E,
    handler: (payload: IFeedbackEvents[E]) => void
  ): () => void {
    return this.eventBus.once(event, handler);
  }

  /**
   * Get current configuration
   *
   * @returns Copy of current config
   */
  getConfig(): IFeedbackConfig {
    return { ...this.config };
  }

  /**
   * Update configuration
   *
   * @param updates - Partial config to merge
   */
  updateConfig(updates: Partial<IFeedbackConfig>): void {
    // Deep merge nested objects (maxVisible, queue) to preserve other values
    this.config = mergeConfig(this.config, updates);

    if (updates.queue) {
      this.queue.updateConfig(updates.queue);
    }
  }

  /**
   * Destroy manager and clean up resources
   */
  destroy(): void {
    // Clear all timers
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();

    // Clear store
    useFeedbackStore.getState().clear();

    // Clear queue
    this.queue.clear();

    // Remove all listeners
    this.eventBus.removeAllListeners();
  }

  // ==================== PRIVATE METHODS ====================

  /**
   * Get duration from options with fallback to default
   */
  private getDuration(options: IToastOptions | IAlertOptions): number {
    return options.duration ?? this.config.defaultDuration;
  }

  /**
   * Schedule a status change
   */
  private scheduleStatusChange(
    id: string,
    status: FeedbackStatus,
    delay: number
  ): void {
    if (delay === 0) {
      this.updateStatus(id, status);
      return;
    }

    const timer = setTimeout(() => {
      this.updateStatus(id, status);
      this.timers.delete(`${id}:${status}`);
    }, delay);

    this.timers.set(`${id}:${status}`, timer);
  }

  /**
   * Auto-dismiss delay of an item, after its enter animation:
   * toast and alert `duration` (default `defaultDuration`; 0 when a toast
   * has `pauseOnHover`, because the Toast component then owns the timer),
   * banner `duration` (default 0, persistent). -1 for types that never
   * auto-dismiss.
   */
  private getAutoDismissDelay(type: FeedbackType, options: unknown): number {
    if (type === 'toast' || type === 'alert') {
      const typed = options as IToastOptions | IAlertOptions;
      const pauseOnHover = 'pauseOnHover' in typed && (typed.pauseOnHover ?? false);
      return pauseOnHover ? 0 : this.getDuration(typed);
    }
    if (type === 'banner') {
      return (options as IBannerOptions).duration ?? 0;
    }
    return -1;
  }

  /**
   * Cancel a pending auto-dismiss
   */
  private clearRemovalTimer(id: string): void {
    const existing = this.timers.get(`${id}:removal`);
    if (existing !== undefined) {
      clearTimeout(existing);
      this.timers.delete(`${id}:removal`);
    }
  }

  /**
   * Schedule item removal
   */
  private scheduleRemoval(id: string, delay: number): void {
    // One removal timer per item: a new schedule replaces the old one
    const existing = this.timers.get(`${id}:removal`);
    if (existing !== undefined) {
      clearTimeout(existing);
    }

    const timer = setTimeout(() => {
      this.remove(id);
      this.timers.delete(`${id}:removal`);
    }, delay);

    this.timers.set(`${id}:removal`, timer);
  }

  /**
   * Clear all timers for an item
   */
  private clearTimers(id: string): void {
    const keysToDelete: string[] = [];

    this.timers.forEach((timer, key) => {
      if (key.startsWith(id + ':')) {
        clearTimeout(timer);
        keysToDelete.push(key);
      }
    });

    for (const key of keysToDelete) {
      this.timers.delete(key);
    }
  }

  /**
   * Retire the item that currently holds this id, when one is being replaced
   * by add(): clear its timers (an old auto-dismiss or exit timer would
   * otherwise remove the new item), close it and announce its removal.
   */
  private retire(id: string): void {
    const existing = useFeedbackStore.getState().get(id);
    if (!existing) {
      return;
    }

    this.clearTimers(id);
    if (existing.status !== 'exiting' && existing.status !== 'removed') {
      this.notifyClosed(existing);
    }
    useFeedbackStore.getState().remove(id);
    this.queue.dequeue(id);
    this.eventBus.emit('feedback:removed', existing);
  }

  /**
   * Call the close callback of an item that starts leaving.
   * Modals, drawers and sheets: `onClose`, whatever removed them (user,
   * close(), closeAll(), maxVisible eviction, replacement). Called from here
   * only, so it runs once per item.
   */
  private notifyClosed(item: IFeedbackItem): void {
    if (CLOSABLE_TYPES.has(item.type)) {
      runCallback((item.options as { onClose?: () => void }).onClose, 'onClose');
    }
  }

  /**
   * Finalize removal after exit animation
   */
  private finalizeRemoval(id: string, item: IFeedbackItem): void {
    this.updateStatus(id, 'removed');
    useFeedbackStore.getState().remove(id);
    this.queue.dequeue(id);
    this.eventBus.emit('feedback:removed', item);
    this.timers.delete(`${id}:removal:final`);
  }

  /**
   * Enforce max visible items per type
   */
  private enforceMaxVisible(type: FeedbackType): void {
    const maxVisible = this.config.maxVisible[type] ?? Infinity;

    const items = this.getByType(type).filter(
      (item) => item.status !== 'exiting' && item.status !== 'removed'
    );

    if (items.length > maxVisible) {
      // Sort by creation time and remove oldest
      const sorted = items.sort((a, b) => a.createdAt - b.createdAt);
      const toRemove = sorted.slice(0, items.length - maxVisible);

      for (const item of toRemove) {
        this.remove(item.id);
      }
    }
  }
}

/**
 * Get singleton FeedbackManager instance
 */
export const getFeedbackManager = (): FeedbackManager => FeedbackManager.getInstance();
