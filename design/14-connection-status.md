# Design: Connection Status

Status: implemented (since v0.1.0)

## Overview

`useConnection` watches the browser's network state. It reports whether the
app is online, shows a banner when the connection drops and another when it
comes back, keeps a queue of actions to run once the app is online again, and
can verify connectivity by pinging a URL.

Connection status is a hook-only feature. It has no component and no
container of its own: the banners it shows are ordinary items of the banner
system (design 08), so they are drawn by `BannerContainer` and follow the
provider's theme like any other banner.

Any number of components may call `useConnection` (and `useFeedback`, which
calls it internally). Each instance tracks the state and runs its own
callbacks and queue, but the automatic offline and online banners are shared
per provider: one connection change shows one banner.

`src/components/Connection/index.ts` only exports the deprecated
`CONNECTION_VERSION` constant (equal to `VERSION`). The adapter contract has no connection component: the offline and
online notices are banners, drawn by the theme's `BannerComponent`. Each
theme still exports a standalone connection indicator (`HeadlessConnection`,
`MuiConnection`, …, props `IAdapterConnectionProps`) that an app can render
itself; the library never renders it.

Source files:

| File | Purpose |
|------|---------|
| `src/hooks/useConnection.ts` | `useConnection`, `IUseConnectionReturn`, `QueuedAction` |
| `src/core/types.ts` | `IConnectionOptions`, `ConnectionStatusType` |
| `src/hooks/useFeedback.ts` | Calls `useConnection(options?.connection)` and exposes it as `connection` |

## API

### Entry points

```typescript
import { useConnection, useFeedback } from 'omnifeedback';

const connection = useConnection(options);            // options?: Partial<IConnectionOptions>
const { connection } = useFeedback({ connection: options });
```

Both must be called inside a `FeedbackProvider`; `useConnection` throws
otherwise. Options are passed to the hook. `FeedbackProvider` has no
connection prop.

### Options (`IConnectionOptions`)

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `enabled` | `boolean` | `true` | Show the automatic offline and online banners. Detection, state and the queue work either way. |
| `offlineMessage` | `string` | `'You are offline. Changes will be saved when connection is restored.'` | Offline banner text. |
| `onlineMessage` | `string` | `'Connection restored!'` | Online banner text. |
| `reconnectingMessage` | `string` | `'Reconnecting...'` | Text of `showReconnecting()`. |
| `position` | `'top' \| 'bottom'` | `'top'` | Banner position. |
| `onlineDismissDelay` | `number` | `3000` | Duration of the online banner in ms. `0` keeps it until dismissed. |
| `showReconnecting` | `boolean` | `true` | Set `isReconnecting` and call `onReconnecting` on each ping while offline. |
| `pingUrl` | `string` | none | URL to check with a `HEAD` request. Without it, `navigator.onLine` is used. |
| `pingInterval` | `number` | `5000` | Ms between checks while offline. |
| `maxQueueSize` | `number` | `100` | Maximum queued actions; the oldest is dropped when full. |
| `onOffline` | `() => void` | none | Called when the app goes offline. |
| `onOnline` | `() => void` | none | Called when the app comes back online. |
| `onReconnecting` | `() => void` | none | Called on each reconnection attempt (with `showReconnecting`). |

### Return value (`IUseConnectionReturn`)

| Member | Type | Description |
|--------|------|-------------|
| `isOnline` | `boolean` | Current state. `true` on the first render (server and client alike); the mount effect switches it to `false` if `navigator.onLine` is `false`. |
| `isReconnecting` | `boolean` | `true` while a reconnection check is running. |
| `offlineDuration` | `number \| null` | Ms since the app went offline, computed at render; `null` when online. |
| `showOffline` | `(message?: string) => void` | Shows a dismissible warning banner. |
| `showOnline` | `(message?: string) => void` | Shows a success banner for `onlineDismissDelay` ms. |
| `showReconnecting` | `(message?: string) => void` | Shows a non-dismissible info banner with no duration set. |
| `checkConnection` | `() => Promise<boolean>` | Runs a check now and switches state if the result differs. |
| `queueAction` | `(action: QueuedAction) => void` | Adds `() => Promise<void>` to the queue. |
| `getQueueSize` | `() => number` | Number of queued actions. |
| `clearQueue` | `() => void` | Empties the queue. |

The manual `show*` methods always show a banner, whatever `enabled` is, and
return nothing; the banners they add are not tracked or removed by the hook.

## Behaviour

### Going offline

Triggered by the window `offline` event, by `checkConnection()` returning
`false` while the hook considers the app online, or by mounting while
`navigator.onLine` is `false` (each instance that mounts offline runs these
steps; the shared banner still appears once).

1. `isOnline` becomes `false` and the offline start time is recorded.
2. With `enabled`, and only if no instance of the same provider is already
   showing it, the shared offline banner is added: a warning banner with
   `dismissible: false` and `duration: 0`. A shared online banner still on
   screen is removed first.
3. A ping interval starts (`pingInterval` ms). On each tick, with
   `showReconnecting`, `isReconnecting` becomes `true` and `onReconnecting`
   runs; then the check runs. A failed check sets `isReconnecting` back to
   `false`. This shows no banner; call the `showReconnecting()` method for a
   reconnecting banner, and remove it yourself.
4. `onOffline` runs.

### Coming back online

Triggered by the window `online` event, by a successful ping, or by
`checkConnection()` returning `true` while offline.

1. State resets: `isOnline` `true`, `isReconnecting` `false`,
   `offlineDuration` `null`.
2. The ping interval stops and the shared offline banner is removed.
3. With `enabled`, the shared online banner (dismissible, success,
   `onlineDismissDelay` ms) is shown once per offline banner: the first
   instance that sees the change shows it, the others do not. No online
   banner appears if no offline banner was shown before.
4. The queued actions run one after another, in order. A rejected action is
   logged with `console.error` and the next one still runs. The queue is
   emptied before they start.
5. `onOnline` runs.

### Connectivity check

With `pingUrl`, the check sends `fetch(pingUrl, { method: 'HEAD', cache:
'no-store' })` and treats `response.ok` as online; a network error counts as
offline. Without `pingUrl`, it returns `navigator.onLine`. `navigator.onLine`
only says that a network interface is up, so set `pingUrl` (a cheap endpoint
on your own origin) when you need to know that your server is reachable.

### Lifecycle and SSR

- Listeners are added in an effect and only when `window` exists, and
  `navigator` is read only in effects and checks, never during render, so the
  hook is safe to render on the server and hydrates without a mismatch.
- On mount, if `navigator.onLine` is `false`, the instance goes offline as
  described above: the shared offline banner (once per provider, with
  `enabled`), the ping interval, and that instance's `onOffline`.
- On unmount the hook removes its listeners and stops its ping interval.
  When the last instance of the provider unmounts, the shared offline banner
  and any shared online banner still on screen are removed.
- The shared banner state is kept per `FeedbackManager` (one per provider).
- Options are read through a ref, so changing them between renders does not
  re-subscribe the listeners.
- The queue lives in memory in the hook instance. It is lost on reload and is
  not shared between hook instances.

## Accessibility

The banners are standard banner items. The built-in banner uses
`role="alert"` with `aria-live="assertive"` for `warning` and `error`
variants and `role="status"` with `aria-live="polite"` otherwise, so the
offline banner (warning) is announced immediately and the online banner
(success) politely; under an adapter, the theme's `BannerComponent` decides
the markup. The offline banner cannot be dismissed
while the app is offline, so it stays visible to every user until the state
changes.

Do not rely on colour alone when you reflect `isOnline` in your own UI; also
change a label or an icon.

## Testing

`src/hooks/useConnection.test.tsx` covers the initial state (online and
offline), the `online` / `offline` events, offline duration, queueing,
processing on reconnect, `clearQueue`, the queue limit, the manual banner
methods with custom and default messages, `enabled: false`, the `onOffline`
and `onOnline` callbacks, custom messages and position, `checkConnection`,
failing queued actions, the error outside a provider, and listener cleanup on
unmount. `src/hooks/useConnection.shared.test.tsx` covers several instances
under one provider (including through `useFeedback`) showing one offline and
one online banner per change, the unmount of some and of all instances,
mixed `enabled` values, pings, `pingUrl` results, the default-text
fallbacks, and mounting while offline (one banner, every `onOffline`, the
ping, and server rendering).

## Examples

```tsx
import { useConnection, useFeedback } from 'omnifeedback';

function SaveButton({ save }: { save: () => Promise<void> }) {
  const { connection, toast } = useFeedback({ connection: { pingUrl: '/api/health' } });
  const { isOnline, queueAction } = connection;

  const handleSave = async (): Promise<void> => {
    if (!isOnline) {
      queueAction(save);
      toast.info('Your changes will be saved when the connection is back.');
      return;
    }
    await save();
  };

  return <button onClick={() => void handleSave()}>{isOnline ? 'Save' : 'Save when online'}</button>;
}

// A second instance under the same provider: banners are shared, so it adds none
function ConnectionDebug() {
  const connection = useConnection();

  return (
    <div>
      <p>Status: {connection.isOnline ? 'online' : 'offline'}</p>
      <p>Queued actions: {connection.getQueueSize()}</p>
      <button onClick={() => connection.showOffline('Test: offline')}>Show offline banner</button>
      <button onClick={() => void connection.checkConnection()}>Check now</button>
    </div>
  );
}
```

## Limitations

- `offlineDuration` is computed during render and does not tick on its own.
- Queued actions are not persisted and are not retried after a failure.

## Possible future work

- Connection options on `FeedbackProvider`, instead of per hook call.
