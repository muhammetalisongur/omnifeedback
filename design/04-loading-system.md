# Design: Loading System

Status: implemented (since v0.1.0)

## Overview

The loading system has two parts:

- **Tracked loading state** through `useLoading()`: `show()` / `hide()` / `wrap()` record
  loading items in the store. Items with `overlay: true` are rendered by the provider as a
  full-screen overlay with a spinner, an optional message and an optional cancel button.
  Items without `overlay` are only tracked (`isLoading`, `activeLoadings`); the
  application decides how to show them.
- **Presentational components** for inline use: `Spinner`, `Loading` and `LoadingOverlay`.

| Piece | File |
|---|---|
| `useLoading()` hook | `src/hooks/useLoading.ts` |
| `Spinner` | `src/components/Loading/Spinner.tsx` |
| `Loading` (spinner + message) | `src/components/Loading/Loading.tsx` |
| `LoadingOverlay` (full-screen, portalled) | `src/components/Loading/LoadingOverlay.tsx` |
| `LoadingContainer` (renders overlay items) | `src/components/Loading/LoadingContainer.tsx` |
| Options and types | `ILoadingOptions`, `SpinnerType`, `LoadingSize`, `LoadingVariant` in `src/core/types.ts` |
| Theme contract | `IAdapterLoadingProps` in `src/adapters/types.ts` |

`FeedbackProvider` mounts one `LoadingContainer`. `useLoading()` and
`useFeedback().loading` return the same API.

## API

### useLoading

```ts
interface IUseLoadingReturn {
  show: (options?: ILoadingOptions) => string;
  hide: (id: string) => void;
  hideAll: () => void;
  update: (id: string, options: Partial<ILoadingOptions>) => void;
  wrap: <T>(fn: () => Promise<T>, options?: ILoadingOptions) => Promise<T>;
  isLoading: boolean;          // at least one loading item is in the store
  activeLoadings: string[];    // their ids
}
```

- `show(options)` applies the defaults below, adds the item and returns its id.
- `hide(id)` and `hideAll()` remove one or all loading items.
- `update(id, options)` merges options, for example a new `message`.
- `wrap(fn, options)` shows a loading item, awaits `fn()`, and hides the item in a
  `finally` block, whether `fn` resolves or rejects. It returns `fn`'s result or rethrows
  its error.

Loading items never auto-dismiss. The hook throws when used outside `FeedbackProvider`.

### ILoadingOptions

Base options (`id`, `priority`, `className`, `style`, `data`, `testId`) are described in
`design/01-core-architecture.md`. Defaults are those applied by `show()`.

| Option | Type | Default | Meaning |
|---|---|---|---|
| `overlay` | `boolean` | `false` | Render a full-screen overlay; without it nothing is rendered |
| `message` | `string` | none | Text under the spinner; also the overlay's accessible name |
| `spinner` | `'default' \| 'dots' \| 'bars' \| 'ring' \| 'pulse'` | `'default'` | Spinner style |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Spinner size |
| `variant` | `'primary' \| 'secondary' \| 'white'` | `'primary'` | Spinner and message color |
| `overlayOpacity` | `number` (0-1) | `0.5` | Backdrop opacity |
| `blur` | `boolean` | `false` | Blur the page behind the backdrop |
| `blurAmount` | `string` (CSS length) | `'4px'` | Blur radius |
| `cancellable` | `boolean` | `false` | Show a cancel button (needs `onCancel`) |
| `onCancel` | `() => void` | none | Cancel button handler |
| `cancelText` | `string` | `'Cancel'` | Cancel button label |

### Components

```ts
interface ISpinnerProps {
  type?: SpinnerType;          // default 'default'
  className?: string;          // size and color, e.g. 'h-8 w-8 text-blue-600'
  testId?: string;
}

interface ILoadingProps {
  status: FeedbackStatus;      // 'visible' (or 'entering') to show it
  message?: string;
  spinner?: SpinnerType;       // default 'default'
  size?: LoadingSize;          // default 'md'
  variant?: LoadingVariant;    // default 'primary'
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

interface ILoadingOverlayProps {
  status: FeedbackStatus;
  message?: string;
  spinner?: SpinnerType;       // default 'default'
  size?: LoadingSize;          // default 'lg'
  variant?: LoadingVariant;    // default 'white'
  overlayOpacity?: number;     // default 0.5
  blur?: boolean;              // default false
  blurAmount?: string;         // default '4px'
  cancellable?: boolean;       // default false
  onCancel?: () => void;
  cancelText?: string;         // default 'Cancel'
  onRemove?: () => void;       // called 200 ms after status becomes 'exiting'
  className?: string;
  style?: CSSProperties;
  testId?: string;
}
```

`LoadingContainer` takes no props.

## Behaviour

### Overlay items

`LoadingContainer` renders every loading item whose `overlay` is `true`, each as its own
overlay. The built-in `LoadingOverlay` is portalled to `document.body` with `z-index`
9700 (`Z_INDEX.LOADING`), above modals, dialogs and results and below toasts (9800),
so toasts stay readable during a loading overlay. A theme's overlay is portalled the
same way, inside a wrapper on the same layer. It consists of a black
backdrop at `overlayOpacity` (with `backdrop-filter: blur(blurAmount)` when `blur` is on)
and, centered on top, a `Loading` in the item's `variant` color and the cancel button.
Through `useLoading()` the variant defaults to `primary`; pass `variant: 'white'` for the
highest contrast on a dark backdrop. `LoadingOverlay` used directly defaults to `white`.

The overlay fades in and out over 200 ms. It blocks pointer input to the page while
visible. The cancel button is rendered only when `cancellable` is true and `onCancel` is
set; clicking it calls `onCancel` and nothing else, so the handler must call `hide(id)`
(or the work it cancels must end and let `wrap()` hide it).

The manager allows three loading items at a time (`maxVisible.loading = 3`). A fourth
`show()` removes the oldest one; a later `hide()` of the removed id is a no-op.

### Inline loading

Items without `overlay` are not rendered by the library. Use `isLoading` /
`activeLoadings` to render something yourself, or render `Loading` / `Spinner` directly.
`Loading` is visible only while `status` is `'entering'` or `'visible'`, so pass
`status="visible"` when using it standalone.

### Spinners

| `spinner` | Look |
|---|---|
| `default` | SVG circle with a rotating arc (`animate-spin`) |
| `dots` | Bouncing dots (`animate-bounce`) |
| `bars` | Pulsing vertical bars (`animate-pulse`) |
| `ring` | Bordered ring with a transparent top segment (`animate-spin`) |
| `pulse` | Pulsing filled circle (`animate-pulse`) |

Spinners draw in `currentColor`. `Loading` sizes the spinner `h-4 w-4` (`sm`),
`h-8 w-8` (`md`) or `h-12 w-12` (`lg`) and colors it `text-blue-600` (`primary`),
`text-gray-600` (`secondary`) or `text-white` (`white`).

### Themes (adapters)

With an adapter, the container renders `adapter.LoadingComponent` for each overlay item
with `spinner`, `size`, `variant`, `fullscreen: true`, `backdropOpacity`
(= `overlayOpacity`), `status`, and, when set, `message`, `blur`, `blurAmount`,
`cancellable`, `cancelText`, `onCancel`, `className`, `style` and `testId`. Themes and the
built-in overlay both use `variant` for the spinner color.

## Accessibility

- `Loading` has `role="status"`, `aria-live="polite"` and `aria-busy="true"`, and contains
  visually hidden text "Loading" or "Loading: <message>". The spinner itself is
  `aria-hidden`.
- The built-in `LoadingOverlay` has `role="dialog"`, `aria-modal="true"`,
  `aria-busy="true"` and `aria-label` set to the message (or "Loading"). Theme overlays
  use `role="status"` with `aria-live="polite"` instead.
- The cancel button is a native `<button>`, reachable with Tab.
- The overlay does not trap focus, does not lock page scroll and does not react to
  Escape. Keyboard users can still tab to page controls behind it; disable them while
  the work runs if that matters.
- Under `prefers-reduced-motion: reduce` the shipped stylesheet stops the spinner
  animations inside OmniFeedback elements.

## Testing

- `src/hooks/useLoading.test.tsx`: defaults, `show`/`hide`/`hideAll`/`update`, `wrap()`
  on success and failure, `isLoading` and `activeLoadings`.
- `src/components/Loading/Loading.test.tsx`, `LoadingOverlay.test.tsx`, `Spinner.test.tsx`:
  sizes, colors, spinner types, status transitions, cancel button, backdrop opacity and
  blur, ARIA attributes, custom classes.
- `tests/integration/provider-hooks.test.tsx`: show and hide through the provider.
- `src/components/containerParity.test.tsx`: the container passes every option to the theme.
- `src/adapters/parity.test.tsx`: every theme renders those options.
- `tests/e2e/parity.spec.ts`: for every theme, the overlay blurs the page and can be
  cancelled.

## Examples

```tsx
import { useLoading, Loading } from 'omnifeedback';

declare function saveSettings(): Promise<void>;
declare function uploadFile(signal: AbortSignal): Promise<void>;
declare function step(n: number): Promise<void>;

function LoadingExamples() {
  const loading = useLoading();

  // Full-screen overlay for the duration of a call
  const save = async (): Promise<void> => {
    await loading.wrap(() => saveSettings(), { overlay: true, message: 'Saving...' });
  };

  // Cancellable overlay
  const upload = async (): Promise<void> => {
    const controller = new AbortController();
    const id = loading.show({
      overlay: true,
      blur: true,
      message: 'Uploading...',
      cancellable: true,
      cancelText: 'Stop upload',
      onCancel: () => {
        controller.abort();
        loading.hide(id);
      },
    });
    try {
      await uploadFile(controller.signal);
    } finally {
      loading.hide(id);
    }
  };

  // Changing the message while the overlay is shown
  const runSteps = async (): Promise<void> => {
    const id = loading.show({ overlay: true, spinner: 'dots', message: 'Step 1 of 3' });
    try {
      await step(1);
      loading.update(id, { message: 'Step 2 of 3' });
      await step(2);
      loading.update(id, { message: 'Step 3 of 3' });
      await step(3);
    } finally {
      loading.hide(id);
    }
  };

  return (
    <>
      <button onClick={() => void save()}>Save</button>
      <button onClick={() => void upload()}>Upload</button>
      <button onClick={() => void runSteps()}>Run</button>

      {/* Inline indicator driven by tracked (non-overlay) items */}
      {loading.isLoading && <Loading status="visible" size="sm" message="Working..." />}
    </>
  );
}
```

## Limitations

- `show()` without `overlay: true` renders nothing by itself.
- At most three loading items exist at once; extra `show()` calls silently remove the
  oldest, which can end an earlier `wrap()`'s overlay before its work is done.
- No focus trap, scroll lock or Escape handling on the overlay (see Accessibility).
- Several overlay items are rendered as several stacked overlays, each with its own
  backdrop, so their opacities add up.
