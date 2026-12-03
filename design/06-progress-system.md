# Design: Progress System

Status: implemented (since v0.1.0)

## Overview

The progress system shows the state of long-running operations. An indicator is
either a horizontal bar (`linear`) or an SVG ring (`circular`), and either
determinate (a value between 0 and `max`) or indeterminate (unknown duration).

Indicators are feedback items of type `progress` held in the shared store. They
are created and updated through `useProgress` (also available as
`useFeedback().progress`) and rendered by `ProgressContainer`.

Unlike toasts or modals, progress indicators are not portaled. `FeedbackProvider`
renders a `ProgressContainer` after its children by default
(`renderProgresses = true`), so indicators appear in normal document flow at the
end of the provider's subtree. To place them elsewhere, pass
`renderProgresses={false}` to the provider and render `<ProgressContainer />`
where the indicators should appear. Rendering a second container while the
provider still renders its own shows every indicator twice.

The standalone components `Progress`, `LinearProgress` and `CircularProgress`
are also exported for direct use without the store.

### Files

| File | Purpose |
| --- | --- |
| `src/hooks/useProgress.ts` | Hook: `show`, `update`, `complete`, `remove`, `removeAll`, `setIndeterminate`, `indicators` |
| `src/components/Progress/Progress.tsx` | Wrapper that renders `LinearProgress` or `CircularProgress` by `type` |
| `src/components/Progress/LinearProgress.tsx` | Built-in bar |
| `src/components/Progress/CircularProgress.tsx` | Built-in SVG ring |
| `src/components/Progress/ProgressContainer.tsx` | Renders store items, through the adapter when one is set |
| `src/adapters/shared/ProgressRing.tsx` | Ring used by every theme adapter for `type: 'circular'` |
| `src/core/types.ts` | `IProgressOptions`, `ProgressType`, `ProgressSize` |

## API

### Options (`IProgressOptions`)

`IProgressOptions` extends `IBaseFeedbackOptions` (`id`, `priority`,
`className`, `style`, `data`, `testId`).

| Option | Type | Default (set by `useProgress.show`) | Description |
| --- | --- | --- | --- |
| `value` | `number` | required | Current value, from 0 to `max` |
| `max` | `number` | `100` | Maximum value |
| `label` | `string` | - | Text shown with the indicator; also the accessible name |
| `showPercentage` | `boolean` | `false` | Show the rounded percentage |
| `variant` | `FeedbackVariant` | `'info'` | `'default' \| 'success' \| 'error' \| 'warning' \| 'info'` |
| `indeterminate` | `boolean` | `false` | Animate without a value |
| `size` | `ProgressSize` | `'md'` | `'sm' \| 'md' \| 'lg'` |
| `type` | `ProgressType` | `'linear'` | `'linear' \| 'circular'` |
| `animated` | `boolean` | `false` | Move the stripes (linear, together with `striped`) |
| `striped` | `boolean` | `false` | Diagonal stripes on the fill (linear only) |
| `color` | `string` | - | CSS color of the fill; overrides `variant` |
| `onComplete` | `() => void` | - | Called once when the progress completes (see Behaviour) |

### Hook (`IUseProgressReturn`)

```typescript
interface IUseProgressReturn {
  show: (options: IProgressOptions) => string;
  update: (id: string, value: number, options?: Partial<IProgressOptions>) => void;
  complete: (id: string) => void;
  remove: (id: string) => void;
  removeAll: () => void;
  setIndeterminate: (id: string, indeterminate: boolean) => void;
  indicators: IProgressItem[];
}

interface IProgressItem extends IFeedbackItem<'progress'> {
  options: IProgressOptions;
}
```

| Method | Behaviour |
| --- | --- |
| `show(options)` | Merges the defaults above with `options`, adds the item, returns its id |
| `update(id, value, options?)` | Sets `value` and merges `options`; calls `onComplete` when `value` first reaches `max`. Does nothing for an unknown id |
| `complete(id)` | Sets `value` to `max` and `indeterminate` to `false`, calls `onComplete` unless the value had already reached `max`, then removes the item after 500 ms |
| `remove(id)` | Removes the item (exit animation, then removal from the store) |
| `removeAll()` | Removes every progress item |
| `setIndeterminate(id, flag)` | Switches indeterminate mode on an existing item |
| `indicators` | Progress items in the store whose status is not `'removed'` |

`useProgress` throws `useProgress must be used within FeedbackProvider` outside a
provider.

### Components

`Progress` (`IProgressProps`) accepts the visual options above (`value`, `max`,
`label`, `showPercentage`, `variant`, `indeterminate`, `size`, `type`,
`animated`, `striped`, `color`) plus `strokeWidth` (circular only),
`className`, `style` and `testId`. It forwards `animated` and `striped` only to
`LinearProgress` and `strokeWidth` only to `CircularProgress`. Component props
default `variant` to `'info'`, `size` to `'md'` and `max` to `100`.

`ProgressContainer` (`IProgressContainerProps`):

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `gap` | `number` | `12` | Gap between indicators in px |
| `maxIndicators` | `number` | `5` | Maximum indicators rendered |
| `className` | `string` | - | Extra classes on the container |
| `testId` | `string` | - | `data-testid` of the container |

The container returns `null` when there are no indicators.

### Adapter contract

With an adapter set on the provider, `ProgressContainer` renders
`adapter.ProgressComponent` with `IAdapterProgressProps`: `value`, `max`,
`label`, `showPercentage`, `variant`, `indeterminate`, `size`, `status`,
`className`, `style`, `testId`, and, when set, `type`, `animated`, `striped`
and `color`. Every theme (shadcn, Mantine, Chakra, MUI, Ant Design, headless)
supports all of them; for `type: 'circular'` the themes render the shared
`ProgressRing` with their own stroke classes. The themes are Tailwind-styled components
that imitate the look of those libraries; they do not import them.

## Behaviour

- **Clamping.** The displayed percentage is
  `Math.min(Math.max((value / max) * 100, 0), 100)`; out-of-range values are
  drawn as 0 % or 100 %. The value itself is stored unchanged.
- **Visible limit.** The manager keeps at most three progress items
  (`maxVisible.progress`, default 3, configurable through the provider's
  `config`). Adding a fourth removes the oldest. `maxIndicators` on the
  container only limits rendering.
- **Linear bar.** Track heights are `h-1`, `h-2`, `h-4` for `sm`, `md`, `lg`.
  The fill width follows the percentage with a 300 ms transition. Indeterminate
  bars render a 50 % wide fill with the `animate-indeterminate` animation.
  `striped` adds the `bg-striped` pattern and `striped` with `animated` adds
  `animate-striped`. These utilities come from the Tailwind theme
  (`src/styles/theme.css`, published as `omnifeedback/theme.css`) and are
  compiled into `omnifeedback/styles.css`.
- **Circular ring.** Diameters are 32, 48 and 64 px with stroke widths 3, 4 and
  5 for `sm`, `md`, `lg`; `strokeWidth` overrides the stroke. The arc is drawn
  with `stroke-dasharray` / `stroke-dashoffset` and rotated by -90 degrees so it
  starts at 12 o'clock. Indeterminate rings show a fixed arc and spin. The
  percentage is centred inside the ring and the label is shown below it.
- **Percentage text** is hidden in indeterminate mode.
- **onComplete.** `onComplete` runs once per completion: when `update` moves
  the value from below `max` to `max` or above, or when `complete` is called on
  an item that has not reached `max` yet. Repeated `update(id, max)` calls and
  `update(id, 100)` followed by `complete(id)` call it once. It runs again only
  if the value drops below `max` and reaches it again.
- **Delayed removal.** `complete` removes the item after 500 ms through
  `manager.removeAfter(id, 500)`, so the manager owns the timer. It is cleared
  when the item is removed earlier, when a new item reuses the id (an old timer
  cannot remove the new progress), and when the manager is destroyed. Calling
  `complete` again restarts it.

## Accessibility

- The track (linear) or the `<svg>` (circular) has `role="progressbar"`,
  `aria-valuemin={0}`, `aria-valuemax={max}` and `aria-label={label ?? 'Progress'}`.
- `aria-valuenow` is set to `value` and omitted in indeterminate mode.
- `ProgressContainer` has `role="region"` and `aria-label="Progress indicators"`.
- Under `prefers-reduced-motion: reduce`, the shipped stylesheet cuts
  animations and transitions inside `[data-omnifeedback]` elements (which
  include the container and the built-in components) to a single near-instant
  run, so indeterminate and striped animations stop.

## Testing

| File | Covers |
| --- | --- |
| `src/hooks/useProgress.test.tsx` | `show`, `update`, `complete`, `remove`, `removeAll`, `setIndeterminate`, `indicators`, error outside the provider; `onComplete` once across `update` and `complete`, the `complete` timer cleared on remove, id reuse and unmount |
| `src/components/Progress/LinearProgress.test.tsx` | Rendering, percentage, label, variants, sizes, indeterminate, stripes, color, ARIA |
| `src/components/Progress/CircularProgress.test.tsx` | Rendering, percentage, label, variants, sizes, indeterminate, color, ARIA |
| `src/components/Progress/Progress.test.tsx` | Linear and circular selection, common props |
| `src/components/containerParity.test.tsx` | The container passes `type`, stripes and `color` to the adapter |
| `src/adapters/adapters.test.tsx`, `src/adapters/parity.test.tsx` | Every theme: variants, indeterminate, circular, stripes, color |
| `tests/integration/provider-hooks.test.tsx` | `useFeedback().progress` is available inside the provider |

## Examples

```tsx
import { useFeedback } from 'omnifeedback';

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

function UploadButton(): JSX.Element {
  const { progress } = useFeedback();

  const upload = async (): Promise<void> => {
    const id = progress.show({ value: 0, label: 'Uploading...', showPercentage: true });
    for (let i = 10; i <= 100; i += 10) {
      await wait(200);
      progress.update(id, i);
    }
    progress.complete(id);
  };

  return <button onClick={() => void upload()}>Upload</button>;
}
```

Indeterminate first, then determinate:

```tsx
const id = progress.show({ value: 0, indeterminate: true, label: 'Preparing...' });
// later
progress.setIndeterminate(id, false);
progress.update(id, 40, { label: 'Processing items...' });
```

Circular, striped and custom color:

```tsx
progress.show({ value: 75, type: 'circular', showPercentage: true, variant: 'success' });
progress.show({ value: 30, striped: true, animated: true, label: 'Building...' });
progress.show({ value: 60, color: '#8b5cf6', label: 'Processing...' });
```

Placing the indicators yourself:

```tsx
import { FeedbackProvider, ProgressContainer } from 'omnifeedback';

<FeedbackProvider renderProgresses={false}>
  <header>
    <ProgressContainer gap={8} maxIndicators={3} />
  </header>
  <App />
</FeedbackProvider>;
```

Standalone component, without the store:

```tsx
import { Progress } from 'omnifeedback';

<Progress value={42} label="Disk usage" showPercentage />;
<Progress value={0} type="circular" indeterminate size="lg" />;
```

## Limitations

- The built-in components ignore the item's lifecycle `status`; only adapter
  components receive it.
- `strokeWidth` exists on the components but not on `IProgressOptions`, so it
  cannot be set through `useProgress`.
