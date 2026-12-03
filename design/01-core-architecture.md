# Design: Core Architecture

Status: implemented (since v0.1.0)

## Overview

The core (`src/core/`) holds the state and lifecycle of every feedback item. It does not
render anything and does not know about themes. React code sits on top of it in three
layers:

```
Application code
   │  useFeedback(), useToast(), useModal(), useLoading(), useAlert(), ...
   ▼
Hooks (src/hooks)            thin wrappers: apply per-type defaults, call the manager
   ▼
FeedbackManager (singleton)  add / update / remove, status timers, max-visible limits
   ├── FeedbackStore         Zustand store: Map<id, IFeedbackItem>
   ├── FeedbackQueue         priority bookkeeping and overflow strategy
   └── EventBus              typed pub/sub for lifecycle events
   ▲
Containers (src/components/*/…Container.tsx)
   subscribe to the store, render each item with the built-in component
   or with the adapter's component (theme), inside a portal where needed
```

`FeedbackProvider` (`src/providers/FeedbackProvider.tsx`) creates or reuses the manager,
puts `{ manager, config, adapter }` into `FeedbackContext`, and mounts the containers.

Files:

| File | Role |
|---|---|
| `src/core/types.ts` | All feedback types, option interfaces, `IFeedbackItem`, `IFeedbackConfig`, `IFeedbackEvents`, `IFeedbackManager`, `IFeedbackStoreState` |
| `src/core/FeedbackManager.ts` | `FeedbackManager` class and `getFeedbackManager()` |
| `src/core/FeedbackStore.ts` | `useFeedbackStore` (Zustand with `subscribeWithSelector`) |
| `src/core/FeedbackQueue.ts` | `FeedbackQueue` class |
| `src/core/EventBus.ts` | Generic `EventBus<Events>` class |
| `src/utils/constants.ts` | `Z_INDEX`, `DURATIONS`, `POSITIONS`, `MAX_VISIBLE`, `TOAST_DEFAULTS` |
| `src/utils/generateId.ts` | `generateId()` |
| `src/providers/FeedbackProvider.tsx`, `FeedbackContext.ts` | Provider, context, `useFeedbackContext()`, `useFeedbackManager()` |
| `src/hooks/useAdapter.ts` | `useAdapter()`: the active adapter or `null`; does not throw outside the provider |
| `src/hooks/useEscapeLayer.ts`, `src/hooks/useFocusTrap.ts` | The Escape stack (only the topmost open layer closes) and the nested focus traps. Exported from the package root as building blocks for custom adapters and custom overlays, so they join the same stacks as the library's overlays |

All of these are exported from `omnifeedback`.

## API

### Feedback item

```ts
type FeedbackType =
  | 'toast' | 'modal' | 'loading' | 'alert' | 'progress' | 'confirm' | 'banner'
  | 'drawer' | 'popconfirm' | 'skeleton' | 'empty' | 'result' | 'connection'
  | 'prompt' | 'sheet';

type FeedbackStatus = 'pending' | 'entering' | 'visible' | 'exiting' | 'removed';

interface IFeedbackItem<T extends FeedbackType = FeedbackType> {
  id: string;
  type: T;
  status: FeedbackStatus;
  createdAt: number;
  updatedAt: number;
  options: FeedbackOptionsMap[T];   // IToastOptions, IModalOptions, ...
}
```

Every option interface extends `IBaseFeedbackOptions`:

| Option | Type | Meaning |
|---|---|---|
| `id` | `string` | Item id; generated when omitted |
| `priority` | `number` | Added to the variant priority in the queue |
| `className` | `string` | Extra classes on the rendered root |
| `style` | `CSSProperties` | Inline styles on the rendered root |
| `data` | `Record<string, string>` | Stored with the item; not rendered by any component |
| `testId` | `string` | Rendered as `data-testid` |

### Configuration (`IFeedbackConfig`)

| Field | Default | Used by |
|---|---|---|
| `defaultDuration` | `4000` ms | Toast and alert auto-dismiss when the item has no `duration` |
| `enterAnimationDuration` | `200` ms | Delay between `entering` and `visible` |
| `exitAnimationDuration` | `150` ms | Delay between `exiting` and removal from the store |
| `maxVisible` | toast 5, modal 1, loading 3, alert 5, progress 3, confirm 1, banner 1, drawer 1, popconfirm 1, prompt 1, sheet 1 | Oldest items above the limit are removed |
| `queue` | `{ maxSize: 100, strategy: 'fifo' }` | `FeedbackQueue` |

Types without an entry in `maxVisible` (skeleton, empty, result, connection) are not
limited.

### FeedbackManager

```ts
class FeedbackManager implements IFeedbackManager {
  static getInstance(config?: Partial<IFeedbackConfig>): FeedbackManager;
  static resetInstance(): void;   // destroy() and drop the singleton (tests)
  static hasInstance(): boolean;

  add<T extends FeedbackType>(type: T, options: FeedbackOptionsMap[T]): string;
  update<T extends FeedbackType>(id: string, updates: Partial<FeedbackOptionsMap[T]>): void;
  updateStatus(id: string, status: FeedbackStatus): void;
  remove(id: string): void;
  dismiss(id: string): boolean;               // explicit dismissal: onDismiss once, then remove()
  removeAfter(id: string, delay: number): void; // manager-owned removal timer
  removeAll(type?: FeedbackType): void;

  get(id: string): IFeedbackItem | undefined;
  getAll(): IFeedbackItem[];
  getByType<T extends FeedbackType>(type: T): IFeedbackItem<T>[];

  on<E extends keyof IFeedbackEvents>(event: E, handler: (payload: IFeedbackEvents[E]) => void): () => void;
  once<E extends keyof IFeedbackEvents>(event: E, handler: (payload: IFeedbackEvents[E]) => void): () => void;

  getConfig(): IFeedbackConfig;               // shallow copy
  updateConfig(updates: Partial<IFeedbackConfig>): void;
  destroy(): void;
}

const getFeedbackManager: () => FeedbackManager;   // FeedbackManager.getInstance()
```

### FeedbackStore

`useFeedbackStore` is a Zustand hook whose state implements `IFeedbackStoreState`:
`items: Map<string, IFeedbackItem>` plus `add`, `remove`, `update` (merges and refreshes
`updatedAt`), `clear`, `get`, `getAll`, `getByType`, `getByStatus`. Every write replaces
the `Map`, so selectors see a new reference. Containers and hooks subscribe with a
selector. A selector that builds a new array is wrapped in `useShallow`
(`zustand/react/shallow`), for example
`useFeedbackStore(useShallow((s) => Array.from(s.items.values()).filter((i) => i.type === 'toast')))`:
zustand 5 passes the selector straight to React's `useSyncExternalStore`, which loops
forever on a snapshot that is a new reference on every call. `useShallow` keeps the
previous array while its elements are the same items, so a container also skips the
render when another type's item changes.

### FeedbackQueue

```ts
class FeedbackQueue {
  constructor(config: IQueueConfig);           // { maxSize, strategy: 'fifo' | 'priority' | 'reject' }
  enqueue(item: IFeedbackItem): boolean;       // false = rejected
  dequeue(id: string): IFeedbackItem | undefined;
  getOrdered(): IFeedbackItem[];               // priority desc, then oldest first
  get(id: string): IFeedbackItem | undefined;
  has(id: string): boolean;
  readonly size: number;
  readonly isEmpty: boolean;
  readonly isFull: boolean;
  clear(): void;
  updateConfig(config: Partial<IQueueConfig>): void;
  getConfig(): IQueueConfig;
}
```

Priority of an entry = variant priority (`error` 100, `warning` 75, `success` 50,
`info` 25, anything else 0) + `options.priority` (default 0).

### EventBus

```ts
class EventBus<Events extends object> {
  on<E extends keyof Events>(event: E, handler: (payload: Events[E]) => void): () => void;
  once<E extends keyof Events>(event: E, handler: (payload: Events[E]) => void): () => void;
  off<E extends keyof Events>(event: E, handler: (payload: Events[E]) => void): void;
  emit<E extends keyof Events>(event: E, payload: Events[E]): void;
  removeAllListeners(): void;
  removeListeners<E extends keyof Events>(event: E): void;
  listenerCount<E extends keyof Events>(event: E): number;
  hasListeners<E extends keyof Events>(event: E): boolean;
  getEventNames(): (keyof Events)[];
}
```

Manager events (`IFeedbackEvents`):

| Event | Payload | Emitted when |
|---|---|---|
| `feedback:added` | `IFeedbackItem` | An item was stored |
| `feedback:updated` | `{ id, updates }` | `update()` merged new options |
| `feedback:statusChanged` | `{ id, from, to }` | Any status change |
| `feedback:removed` | `IFeedbackItem` | The item left the store, or was replaced by `add()` with the same id |
| `feedback:cleared` | `{ type?: FeedbackType }` | `removeAll()` was called |
| `queue:overflow` | `{ rejected: IFeedbackItem }` | The queue refused a new item |

### FeedbackProvider

| Prop | Default | Meaning |
|---|---|---|
| `children` | required | |
| `adapter` | none | Theme (`IFeedbackAdapter`); built-in components are used when omitted. `adapter.injectStyles()` runs on mount |
| `config` | none | `Partial<IFeedbackConfig>`, passed to `getInstance()` and then to `updateConfig()` whenever the object changes |
| `toastPosition` | `'top-right'` | Position of toasts without their own `position` |
| `toastGap` | `12` | Gap between toasts in px |
| `toastStacked` | `false` | Collapsed card-stack mode that expands on hover |
| `toastMaxVisible` | `5` | Visible toasts per position; also written to `maxVisible.toast` |
| `renderToasts`, `renderModals`, `renderLoadings`, `renderConfirms`, `renderBanners`, `renderDrawers`, `renderPopconfirms`, `renderSheets`, `renderPrompts`, `renderAlerts`, `renderProgresses`, `renderResults` | `true` | Mount the corresponding container |

The provider mounts twelve containers: toast, modal, loading, confirm, banner, drawer,
popconfirm, sheet, prompt, alert, progress and result. Skeleton and Empty are rendered by
the application where they are needed, and connection status is shown through banners
(see their design documents).

`useFeedbackContext()` and `useFeedbackManager()` throw when used outside the provider.
All feedback hooks go through `useFeedbackContext()` and therefore throw as well.

## Behaviour

### Item lifecycle

`add(type, options)`:

1. Uses `options.id` or `generateId(type)` (format `<type>_<base36 time>_<random>_<counter>`).
   If an item with that id is already stored, it is retired first: its timers are cleared
   (including a pending exit), a live modal's, drawer's or sheet's `onClose` is called, it is deleted from the
   store and the queue, and `feedback:removed` is emitted for it. Hooks that wait on
   `feedback:removed` (confirm, prompt, popconfirm) therefore settle the old promise with
   `false`, and no timer of the old item can remove the new one.
2. Creates the item with status `pending` and offers it to the queue. If the queue
   rejects it, the manager emits `queue:overflow` and returns the id without storing the
   item.
3. Stores the item, emits `feedback:added`, sets status `entering` immediately and
   schedules `visible` after `enterAnimationDuration`.
4. For `toast` and `alert`: schedules `remove(id)` after `duration + enterAnimationDuration`,
   where `duration` is `options.duration ?? defaultDuration`. No timer is scheduled when
   the duration is `0`, or for a toast with `pauseOnHover: true` (the toast then owns its
   own countdown; see `design/02-toast-system.md`). For `banner`, removal is scheduled
   only when `options.duration` is above `0` (banners default to persistent).
5. Enforces `maxVisible[type]`: if more non-exiting items of that type exist than the
   limit, the oldest (by `createdAt`) are removed.

`remove(id)` does nothing if the item is missing or already `exiting`/`removed`.
Otherwise it clears all timers of the item, sets `exiting`, calls the `onClose` of a modal,
drawer or sheet (the item is already `exiting`, so a callback that closes it again is a
no-op), and after
`exitAnimationDuration` sets `removed`, deletes the item from the store and the queue,
and emits `feedback:removed`. Components play their exit transition during that window.

`update(id, updates)` shallow-merges the options and emits `feedback:updated`. When the
updates contain `duration` (or `pauseOnHover`) for a live toast, alert or banner, the
auto-dismiss timer restarts from the update with the new duration: `0` cancels it (the
item stays), a toast with `pauseOnHover` leaves the timer to the Toast component, and an
item that has not finished entering also waits for the rest of its enter animation. So
`update(id, { message: 'Saved', duration: 2000 })` turns a persistent loading toast into
one that closes 2 s later. Other updates keep the running timer; a leaving item keeps
leaving.

`dismiss(id)` is the explicit dismissal used by close buttons and by
`useToast().dismiss`, `useAlert().dismiss` and `useBanner().hide`. For a live toast,
alert or banner it calls `options.onDismiss` once and then `remove(id)`, and returns
`true`; for a missing or leaving item it does nothing and returns `false`, so a double
click or a second call never repeats the callback.

`removeAfter(id, delay)` schedules `remove(id)` with a manager-owned timer (used by
`useProgress().complete()`). A later call replaces the earlier timer; `remove()`,
id reuse and `destroy()` clear it. Each item has at most one removal timer.

`removeAll(type?)` calls `remove()` for every matching item and emits `feedback:cleared`.

Per-item callbacks follow two rules, applied in the manager so that every path behaves
the same:

- The `onClose` of a modal, drawer or sheet runs once whenever the item starts to
  leave: close button, Escape, backdrop or overlay, drag, `close()`, `closeAll()`,
  `removeAll()`, `maxVisible` eviction or replacement by the same id. Only the manager
  calls it, and `remove()` ignores a leaving item, so it is never called twice (also not
  for a second `close()` during the exit animation).
- `onDismiss` (toast, alert, banner) runs only on an explicit dismissal through
  `dismiss(id)`. Auto-dismiss, `removeAll()` (`dismissAll()`, `hideAll()`), `maxVisible`
  eviction and replacement do not call it.

A callback that throws is logged with `console.error`; the removal still completes.

`destroy()` clears all timers, the store, the queue and every listener.

### Singleton and configuration

There is one manager per JavaScript realm. `getInstance(config)` applies `config` only
when it creates the instance; later calls return the existing instance. The provider then
calls `updateConfig(config)` in an effect, and `updateConfig({ maxVisible: { toast } })`
for `toastMaxVisible`.

Both the constructor and `updateConfig()` merge `maxVisible` and `queue` key by key into
the current values; other fields are replaced. `updateConfig()` also forwards `queue` to
`FeedbackQueue.updateConfig()`.

Unmounting the provider does not destroy the manager, so several providers and hot module
reloading share one instance. Tests call `FeedbackManager.resetInstance()`.

### Queue and overflow

Every stored item is also an entry in the queue until it is finally removed. When the
queue holds `maxSize` entries and a new item arrives:

- `fifo` drops the oldest queue entry and accepts the new item. The dropped item stays in
  the store and on screen; only its queue entry is gone.
- `priority` drops the lowest-priority entry if the new item's priority is higher;
  otherwise the new item is rejected.
- `reject` rejects the new item.

A rejected item is never stored or rendered, and `queue:overflow` is emitted. Re-adding an
id that is already queued counts as accepted.

`getOrdered()` exists for consumers; no container uses it to decide render order.

### Rendering and adapters

Containers read the active adapter with `useAdapter()`. With an adapter they map the
item's options to the adapter contract (`src/adapters/types.ts`, for example
`IAdapterToastProps`) and render `adapter.ToastComponent`, `adapter.ModalComponent`, and
so on. Without one they render the built-in component. Lifecycle, timers, maximum counts,
the toast countdown and hover/focus-loss pause are handled by the core and the containers,
so they behave the same with every theme.

### Layering

`Z_INDEX` in `src/utils/constants.ts` is the one z-index scale of the library,
exported from the package root so apps can place their own overlays relative to
it (`Z_INDEX.MODAL - 1` sits just below modals). Low to high, 100 apart:

| Layer | Value | Stack index |
|-------|-------|-------------|
| `BANNER` | 9000 | |
| `DRAWER` | 9100 | + index |
| `SHEET` | 9200 | + index |
| `MODAL` | 9300 | + index |
| `POPCONFIRM` | 9400 | |
| `CONFIRM`, `PROMPT` | 9500 | |
| `RESULT` | 9600 | + index |
| `LOADING` | 9700 | |
| `TOAST` | 9800 | |

So a modal opened from a drawer or sheet is above it, a confirm asked from a
modal is above the modal, and toasts stay visible above everything, including a
loading overlay.

Every container renders each item, built-in or theme, inside a positioned
wrapper carrying its layer's value (`FeedbackLayer` in `src/utils/portal.tsx`,
or the container's own fixed/relative root), marked `data-of-layer="<layer>"`.
The wrapper is a stacking context, so a theme component's own z classes
(`z-50`, `z-[1300]`, Mantine's z variables, ...) only order elements inside its
layer and cannot reorder layers. The theme loading overlay is portalled to
`document.body` like the built-in one. The built-in components use the same
constants instead of literal values.

The `--of-z-*` CSS variables in `base.css` and the `z-banner` ... `z-toast`
utilities of the Tailwind theme (`src/styles/theme.css`) carry the same values
(plus `modal-backdrop`, 9299). `src/utils/zIndexScale.test.tsx` checks the order,
that the theme utilities and
the variables match `Z_INDEX`, and that every container applies the scale on the
built-in path and under every theme; `tests/e2e/layering.spec.ts` opens a
drawer, a modal from it and a toast for every theme and hit-tests with
`document.elementFromPoint` that the modal is above the drawer and the toast
above both.

### Server rendering

Every built module begins with `'use client'`. Components that render into a portal
return `null` when `document` is undefined, so the provider renders on the server without
touching the DOM.

## Accessibility

The core has no accessibility responsibilities of its own. It provides the `status`
field that components use to time enter/exit transitions, and `remove()` always leaves
`exitAnimationDuration` for an exit transition before the item disappears. ARIA roles,
focus handling and keyboard support are specified per component.

## Testing

- `src/core/FeedbackManager.test.ts`, `FeedbackStore.test.ts`, `FeedbackQueue.test.ts`,
  `EventBus.test.ts` cover each module in isolation (fake timers for lifecycle and
  auto-dismiss).
- `tests/integration/toast-lifecycle.test.tsx`: status sequence, auto-dismiss, max
  visible, `removeAll`, emitted events.
- `src/core/FeedbackManager.test.ts` also covers config merging, id reuse (old timers,
  pending exit, `feedback:removed`), `removeAfter()`, `dismiss()` and a throwing callback.
- `tests/integration/queue-overflow.test.tsx`: the three strategies, `queue:overflow`,
  queue config updates.
- `tests/integration/provider-hooks.test.tsx`: provider plus hooks, and the error thrown
  outside the provider.
- `src/core/closeOnce.test.tsx`: drawer and sheet `onClose` runs once (a second
  `close()` during the exit animation, user close, manager removal, `closeAll()`), and
  action sheets still resolve `null`.
- `src/core/updateDuration.test.ts`: `update({ duration })` restarts auto-dismiss for
  toasts, alerts and banners (longer, shorter, `0`, a persistent toast, `pauseOnHover`,
  updates without `duration`, a leaving item).
- `src/hooks/overlayBuildingBlocks.test.tsx`: `useEscapeLayer` and `useFocusTrap` are
  exported from the root, and a custom overlay built with them takes focus and Escape
  over a library modal.
- `src/utils/generateId.test.ts`, `src/hooks/useFeedback.test.tsx`.

Tests reset the singleton with `FeedbackManager.resetInstance()` between cases.

## Examples

Listening to lifecycle events:

```tsx
import { useEffect } from 'react';
import { useFeedbackManager } from 'omnifeedback';

function FeedbackLogger(): null {
  const manager = useFeedbackManager();

  useEffect(() => {
    const offAdded = manager.on('feedback:added', (item) => {
      console.info('added', item.type, item.id);
    });
    const offOverflow = manager.on('queue:overflow', ({ rejected }) => {
      console.warn('rejected', rejected.id);
    });
    return () => {
      offAdded();
      offOverflow();
    };
  }, [manager]);

  return null;
}
```

Using the manager outside React (the provider must still be mounted for anything to be
rendered):

```ts
import { getFeedbackManager } from 'omnifeedback';

const manager = getFeedbackManager();
const id = manager.add('toast', { message: 'Saved', variant: 'success' });
manager.update<'toast'>(id, { message: 'Saved and synced' });
manager.remove(id);
```

Configuring limits and the queue:

```tsx
import type { ReactNode } from 'react';
import { FeedbackProvider, type IFeedbackConfig } from 'omnifeedback';

// Defined outside the component so the provider does not re-apply it on every render.
// maxVisible and queue are merged into the defaults key by key.
const config: Partial<IFeedbackConfig> = {
  defaultDuration: 6000,
  maxVisible: { modal: 3 },
  queue: { maxSize: 50, strategy: 'priority' },
};

function Root({ children }: { children: ReactNode }) {
  return <FeedbackProvider config={config}>{children}</FeedbackProvider>;
}
```
