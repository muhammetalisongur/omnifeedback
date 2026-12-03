# Design: Toast System

Status: implemented (since v0.1.0)

## Overview

Toasts are short, non-blocking notifications that float above the page in one of six
screen positions and usually dismiss themselves after a duration.

| Piece | File |
|---|---|
| `useToast()` hook | `src/hooks/useToast.ts` |
| `Toast` (built-in component) | `src/components/Toast/Toast.tsx` |
| `ToastContainer` (portal, grouping, stacking) | `src/components/Toast/ToastContainer.tsx` |
| `AdapterToastFrame` (timing for theme toasts) | `src/components/Toast/AdapterToastFrame.tsx` |
| Icons (`SuccessIcon`, `ErrorIcon`, `WarningIcon`, `InfoIcon`, `CloseIcon`, `LoadingIcon`) | `src/components/Toast/icons.tsx` |
| Options and types | `IToastOptions`, `ToastPosition`, `ToastAnimation`, `ToastTheme` in `src/core/types.ts` |
| Theme contract | `IAdapterToastProps`, `IAdapterToastProgress` in `src/adapters/types.ts` |

`FeedbackProvider` mounts one `ToastContainer`. `useToast()` and `useFeedback().toast`
return the same API.

## API

### useToast

```ts
interface IUseToastReturn {
  show: (options: IToastOptions) => string;
  success: (message: string, options?: Partial<IToastOptions>) => string;
  error: (message: string, options?: Partial<IToastOptions>) => string;
  warning: (message: string, options?: Partial<IToastOptions>) => string;
  info: (message: string, options?: Partial<IToastOptions>) => string;
  loading: (message: string, options?: Partial<IToastOptions>) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
  update: (id: string, options: Partial<IToastOptions>) => void;
  promise: <T>(promise: Promise<T>, options: IToastPromiseOptions<T>) => Promise<T>;
}

interface IToastPromiseOptions<T> {
  loading: string;
  success: string | ((data: T) => string);
  error: string | ((error: Error) => string);
  options?: Partial<IToastOptions>;
}
```

Every method that shows a toast returns its id.

- `success`, `error`, `warning`, `info` set `variant`; values in `options` override it.
- `loading` shows `variant: 'default'`, `duration: 0`, `dismissible: false`, `loading: true`
  (a spinner).
- `dismiss(id)` calls `manager.dismiss(id)` (the toast's `onDismiss` runs once, then it is
  removed); `dismissAll()` calls `manager.removeAll('toast')` and calls no `onDismiss`.
- `update(id, options)` merges options into a live toast. A new `duration` restarts
  auto-dismiss from the update (`0` keeps the toast), so a `loading()` toast can be
  turned into `update(id, { loading: false, variant: 'success', message: 'Saved', duration: 3000 })`.
- `promise` shows a loading toast (spinner, `duration: 0`, not dismissible), waits for the
  promise, then turns the same toast into the success or error toast in place:
  `loading: false`, the variant and message, dismissible, and auto-dismiss from then on
  (`options.options.duration`, else `defaultDuration`). No toast is removed, so no
  `onDismiss` runs. If the loading toast was already closed, the result is shown as a new
  toast. `options.options` applies to both phases. It resolves with the promise's value,
  or rethrows its error.

The hook throws when used outside `FeedbackProvider`.

### IToastOptions

Base options (`id`, `priority`, `className`, `style`, `data`, `testId`) are described in
`design/01-core-architecture.md`.

| Option | Type | Default | Meaning |
|---|---|---|---|
| `message` | `string` | required | Body text |
| `title` | `string` | none | Bold first line |
| `variant` | `'default' \| 'success' \| 'error' \| 'warning' \| 'info'` | `'default'` | Color and icon |
| `duration` | `number` | `config.defaultDuration` (4000 ms) | Time on screen; `0` disables auto-dismiss |
| `position` | `ToastPosition` | provider `toastPosition` (`'top-right'`) | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right` |
| `dismissible` | `boolean` | `true` | Show the close button |
| `icon` | `ReactNode` | variant icon (none for `'default'`) | Replaces the variant icon (and the loading spinner) |
| `loading` | `boolean` | `false` | Shows the theme's spinner in place of the variant icon and sets `aria-busy="true"`; set by `loading()` and `promise()`, turned off with `update(id, { loading: false })` |
| `action` | `{ label: string; onClick: () => void }` | none | One action button under the message |
| `onDismiss` | `() => void` | none | Called once on an explicit dismissal: the close button (built-in or theme) or `dismiss(id)`. Not called on auto-dismiss, `dismissAll()`, `maxVisible` eviction or replacement by the same id |
| `showProgress` | `boolean` | `false` | Countdown bar (only when `duration > 0`) |
| `progressPosition` | `'top' \| 'bottom'` | `'bottom'` | Edge for the countdown bar |
| `progressColor` | `string` (CSS color) | variant color | Countdown bar color |
| `pauseOnHover` | `boolean` | `false` | Pause the countdown while the pointer is over the toast |
| `pauseOnFocusLoss` | `boolean` | `false` | Pause the countdown while the document is hidden |
| `animation` | `'slide' \| 'fade' \| 'scale' \| 'bounce' \| 'none'` | `'slide'` | Enter/exit animation |
| `showLeftBorder` | `boolean` | `false` | Accent border in the variant color on the leading edge |
| `theme` | `'colored' \| 'light' \| 'dark' \| 'auto'` | `'colored'` | Color scheme of the toast |

### Provider props that affect toasts

| Prop | Default | Meaning |
|---|---|---|
| `toastPosition` | `'top-right'` | Position for toasts without `position` |
| `toastGap` | `12` | Gap between toasts in px |
| `toastStacked` | `false` | Collapsed card stack that expands on hover |
| `toastMaxVisible` | `5` | Toasts rendered per position; also sets `maxVisible.toast` in the manager |
| `renderToasts` | `true` | Mount the toast container |

### ToastContainer (exported)

Mounted by the provider; it can also be used directly with `renderToasts={false}`.

| Prop | Default | Meaning |
|---|---|---|
| `position` | `'top-right'` | Position for toasts without `position` |
| `gap` | `12` | Gap in px |
| `stacked` | `false` | Card-stack mode |
| `expandOnHover` | - | Deprecated and ignored; stacked mode always expands on hover |
| `maxVisibleToasts` | `5` | Toasts rendered per position |
| `className` | none | Classes on each position group |
| `ToastComponent` | `Toast` | Replacement for the built-in component (not used when an adapter is set) |
| `container` | `document.body` | Portal target |

## Behaviour

### Lifecycle and timing

1. `show()` calls `manager.add('toast', options)`. The item goes `entering` at once and
   `visible` after 200 ms.
2. If `duration > 0` and `pauseOnHover` is off, the manager removes the toast after
   `duration + 200` ms.
3. If `pauseOnHover` is on, the manager schedules nothing. The countdown starts when the
   toast becomes `visible` and is owned by the built-in `Toast`, or by
   `AdapterToastFrame` when a theme is active. It stops while the pointer is over the
   toast (and while the document is hidden, with `pauseOnFocusLoss`), resumes with the
   remaining time, and requests removal when it reaches zero.
4. Removal sets `exiting`, the toast plays its exit transition, and the item leaves the
   store 150 ms later.

`pauseOnFocusLoss` delays dismissal only together with `pauseOnHover`. Without it the
manager's timer keeps running and only the countdown bar pauses.

The container resolves a missing `duration` to `config.defaultDuration` before passing it
to the component, so the bar and the manager use the same value.

### Countdown bar

Shown when `showProgress` is true and the resolved duration is above zero. The built-in
toast draws it itself. A theme receives a `progress` prop
(`{ duration, paused, position, color? }`) and draws it, normally with the exported
`ToastProgressBar`. `paused` is true while the countdown is paused and while the toast is
not yet `visible`.

### Positions, order and limits

The container groups live toasts by `options.position ?? toastPosition` and renders one
fixed, portalled group per used position (`Z_INDEX.TOAST`, 9800, the topmost layer). Inside a
group the newest toast comes first. Each group renders at most `maxVisibleToasts`
toasts. Independently, the manager's `maxVisible.toast` (5 by default) counts toasts in
all positions together and removes the oldest when it is exceeded.

Position groups have `pointer-events: none` and each toast `pointer-events: auto`, so the
empty area of a group does not block the page. In stacked mode the group itself receives
pointer events, to detect hover.

### Stacked mode

With `toastStacked`, toasts after the first overlap it as a card stack: each one is scaled
down by a further 5%, faded by a further 8%, and shows a 10 px edge behind the one in
front. The overlap uses the measured height of the front toast (64 px before the first
measurement). Hovering the group expands it to a normal list with `toastGap` spacing.
Top positions shrink towards the top edge, bottom positions towards the bottom edge.

### Animations (built-in toast)

| `animation` | Hidden state | Notes |
|---|---|---|
| `slide` | Off-screen towards the nearest edge, 95% scale | Right positions slide from the right, left positions from the left, `top-center` from the top, `bottom-center` from the bottom |
| `fade` | Transparent, shifted 0.5 rem up | |
| `scale` | Transparent, 75% scale | |
| `bounce` | Transparent, 50% scale | 500 ms with an overshooting `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `none` | Transparent | No movement |

All except `bounce` use a 300 ms ease-out transition of `transform` and `opacity`.
Themes receive `animation` and `position` and implement their own motion.

### Color themes (built-in toast)

| `theme` | Result |
|---|---|
| `colored` | Variant-tinted background and border (green, red, yellow, blue; white for `default`), with dark-mode variants |
| `light` | White card; the variant color appears only on the icon, border accent and bar |
| `dark` | Dark gray card |
| `auto` | `dark` or `light`, resolved as described below |

`auto` is resolved by `resolveToastTheme()` (`src/components/Toast/resolveToastTheme.ts`),
the same way for the built-in toast and for themes, and in the same order as the
stylesheet's dark mode (the `dark` variant in `src/styles/index.css`): a `dark` or `light` class on
`<html>` wins; without one, the `prefers-color-scheme` media query decides. A theme
receives the resolved value, never `auto`.

### Themes (adapters)

With an adapter, each toast is rendered by `adapter.ToastComponent` inside
`AdapterToastFrame`. The container passes `message`, `variant`, `dismissible`, `status`,
`onDismiss`, `onRemove`, `position` and, when set, `title`, `icon`, `action`,
`animation`, `className`, `style` and `testId`. The frame adds `showLeftBorder`, the
resolved `theme` and `progress`. Timing, pausing and limits are the same for every theme.

The theme's close button calls the `onDismiss` prop, which goes through
`manager.dismiss(id)`: the toast's own `onDismiss` option runs once, exactly as with the
built-in close button, and a second click on a leaving toast is ignored.

The adapter contract has no toast container component: the built-in container always
groups, positions and stacks the toasts and renders each one with `ToastComponent`.
Each theme still exports a standalone toast container (`HeadlessToastContainer`,
`MuiToastContainer`, …) for apps that lay out theme toasts themselves.

### Server rendering

The container returns `null` when there are no toasts or when `document` is undefined.

## Accessibility

- Each toast has `role="alert"`, `aria-live="assertive"` for the `error` variant and
  `"polite"` otherwise, and `aria-atomic="true"`. All six themes use the same attributes.
- The close button is a native `<button>` with an accessible label
  (`"Dismiss notification"` in the built-in toast; themes use `"Dismiss"` or similar).
- The action is a native `<button>` and is reachable with Tab.
- The built-in countdown bar has `role="progressbar"` with `aria-valuenow` (0-100).
- Toasts never take focus and have no keyboard shortcut; Escape does not dismiss them.
- Under `prefers-reduced-motion: reduce` the shipped stylesheet shortens all transitions
  inside OmniFeedback elements to near zero.

For messages that must not disappear before they are read, use `duration: 0` or
`pauseOnHover`.

## Testing

- `src/hooks/useToast.test.tsx`: every method, option merging, `loading()` without
  auto-dismiss, `promise()` success and failure (string and function messages), error
  outside the provider.
- `src/components/Toast/Toast.test.tsx`: rendering, ARIA attributes, close button and
  `onDismiss`, action button, countdown bar.
- `src/components/Toast/ToastContainer.test.tsx`: a theme's close button calls
  `onDismiss` once, `auto` is resolved like the built-in toast, adapter toasts render
  with `ToastComponent` alone.
- `src/components/Toast/resolveToastTheme.test.ts`: class on `<html>` first, then the
  media query.
- `src/adapters/toastLoading.test.tsx`: built-in plus every theme: `loading()` shows a
  spinner (`data-of-toast-spinner`) with `aria-busy`, `update({ loading: false })`
  removes it, `promise()` updates one toast in place, an explicit `icon` wins.
- `tests/e2e/parity.spec.ts`: in every theme the loading toast's spinner turns in the
  browser and is gone once the promise settles.
- `tests/integration/toast-lifecycle.test.tsx`: status sequence, auto-dismiss, max visible,
  `dismissAll`, events.
- `src/components/containerParity.test.tsx`: the container passes every option to the
  theme, and timing and pause behave the same with an adapter.
- `src/adapters/parity.test.tsx`: every theme renders those options.
- `tests/e2e/toast.spec.ts`: appearance, auto-dismiss, close button, stacking, positions,
  dismiss-all, `dismissible: false`.
- `tests/e2e/accessibility.spec.ts`: `role`, `aria-live`, `aria-atomic`, close button label.
- `tests/e2e/parity.spec.ts`: for every theme, the countdown runs, pauses on hover and
  then dismisses.

## Examples

```tsx
import { useToast } from 'omnifeedback';

interface IUploadResult {
  name: string;
}

declare function uploadFile(file: File): Promise<IUploadResult>;

function UploadButton({ file }: { file: File }) {
  const toast = useToast();

  const handleUpload = async (): Promise<void> => {
    await toast.promise(uploadFile(file), {
      loading: 'Uploading...',
      success: (result) => `Uploaded ${result.name}`,
      error: (err) => `Upload failed: ${err.message}`,
    });
  };

  return <button onClick={() => void handleUpload()}>Upload</button>;
}

declare function syncAll(): Promise<void>;

function ToastExamples() {
  const toast = useToast();

  const showVariants = (): void => {
    toast.success('Profile updated');
    toast.error('Could not save changes', { title: 'Error', duration: 0 });
  };

  // Countdown bar that pauses on hover and while the tab is hidden
  const showWithCountdown = (): void => {
    toast.info('New message received', {
      showProgress: true,
      pauseOnHover: true,
      pauseOnFocusLoss: true,
      duration: 6000,
    });
  };

  const showFull = (): void => {
    toast.show({
      title: 'Upload complete',
      message: 'report.pdf was uploaded.',
      variant: 'success',
      position: 'bottom-right',
      animation: 'bounce',
      theme: 'light',
      showLeftBorder: true,
      action: { label: 'Open', onClick: () => window.open('/files/report.pdf') },
      onDismiss: () => console.info('closed by the user'),
    });
  };

  // A loading toast (spinner) turned into the result when the work is done
  const sync = async (): Promise<void> => {
    const id = toast.loading('Syncing...');
    try {
      await syncAll();
      toast.update(id, { loading: false, variant: 'success', message: 'Synced', duration: 3000 });
    } catch {
      toast.update(id, { loading: false, variant: 'error', message: 'Sync failed', dismissible: true });
    }
  };

  return (
    <>
      <button onClick={showVariants}>Variants</button>
      <button onClick={showWithCountdown}>Countdown</button>
      <button onClick={showFull}>Full options</button>
      <button onClick={() => void sync()}>Sync</button>
    </>
  );
}
```

Provider setup with stacking:

```tsx
import type { ReactNode } from 'react';
import { FeedbackProvider } from 'omnifeedback';

function Root({ children }: { children: ReactNode }) {
  return (
    <FeedbackProvider toastPosition="bottom-right" toastStacked toastMaxVisible={4}>
      {children}
    </FeedbackProvider>
  );
}
```

## Limitations

- Toasts cannot be dismissed with the keyboard except through the close button, and there
  is no swipe-to-dismiss.
