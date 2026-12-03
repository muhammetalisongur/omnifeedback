# Design: Skeleton System

Status: implemented (since v0.1.0)

## Overview

Skeletons are placeholder shapes shown in place of content that is still
loading. The system has two parts:

- **Components** that render placeholders inline: `Skeleton` and the composite
  parts `SkeletonText`, `SkeletonAvatar`, `SkeletonCard` and `SkeletonTable`.
  They are not portaled and need no provider. Inside a `FeedbackProvider` with
  an adapter they render the adapter's themed skeleton instead of the built-in
  one, so they follow the provider's theme.
- **Imperative visibility** through `useSkeleton` (also available as
  `useFeedback().skeleton`) and `SkeletonContainer`: a skeleton id is shown or
  hidden from code, and `SkeletonContainer` renders its `fallback` while that id
  is shown and its `children` otherwise.

### Compound and named exports

`Skeleton` also carries the parts as static properties: `Skeleton.Text`,
`Skeleton.Avatar`, `Skeleton.Card`, `Skeleton.Table`. The package is built with
a `'use client'` banner, so in a Next.js server component `Skeleton` is a
client reference without those properties and `Skeleton.Text` is `undefined`.
The named exports `SkeletonText`, `SkeletonAvatar`, `SkeletonCard` and
`SkeletonTable` are the same components and work in both server and client
components. Prefer them in code that may run as a server component.

### Files

| File | Purpose |
| --- | --- |
| `src/components/Skeleton/Skeleton.tsx` | Base placeholder; adapter switch |
| `src/components/Skeleton/SkeletonText.tsx` | Text lines |
| `src/components/Skeleton/SkeletonAvatar.tsx` | Circle |
| `src/components/Skeleton/SkeletonCard.tsx` | Image, title, text lines, button |
| `src/components/Skeleton/SkeletonTable.tsx` | Header row and body rows |
| `src/components/Skeleton/SkeletonContainer.tsx` | Fallback or children by skeleton id |
| `src/components/Skeleton/index.ts` | Compound `Skeleton` and named exports |
| `src/hooks/useSkeleton.ts` | Hook: `show`, `hide`, `hideAll`, `isVisible`, `wrap` |
| `src/core/types.ts` | `ISkeletonOptions`, `SkeletonAnimation`, `SkeletonAvatarSize` |

## API

### `Skeleton` (`ISkeletonProps`)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `width` | `string \| number` | `'100%'`, or `height` when `circle` | Width |
| `height` | `string \| number` | `16` | Height |
| `circle` | `boolean` | `false` | Round shape |
| `inline` | `boolean` | `false` | `inline-block` instead of `block` |
| `animation` | `SkeletonAnimation` | `'pulse'` | `'pulse' \| 'wave' \| 'none'` |
| `baseColor` | `string` | `rgb(229 231 235)` | Background color (built-in only) |
| `highlightColor` | `string` | `rgb(243 244 246)` | Color of the moving highlight in the `wave` animation |
| `borderRadius` | `string \| number` | `4` (`50%` when `circle`) | Corner radius |
| `duration` | `number` | `1500` | Length of one `wave` cycle in ms |
| `count` | `number` | `1` | Number of placeholders, wrapped in a `skeleton-group` span |
| `className`, `style`, `testId` | | | Applied to each placeholder; with `count > 1` test ids get an `-<index>` suffix |

The component forwards a ref to the first `<span>`.

### Parts

| Component | Props (defaults) |
| --- | --- |
| `SkeletonText` | `lines` (1), `lastLineWidth` (`'60%'`, used when `lines > 1`), `gap` (8), `lineHeight` (16), `animation`, `baseColor`, `highlightColor`, `className`, `testId` |
| `SkeletonAvatar` | `size` (`'md'`; `'sm'` 32, `'md'` 40, `'lg'` 56, `'xl'` 80 px, or a number of px), `animation`, `baseColor`, `highlightColor`, `className`, `testId` |
| `SkeletonCard` | `hasImage` (true), `imageHeight` (200), `lines` (3), `hasButton` (true), `animation`, `baseColor`, `highlightColor`, `className`, `testId` |
| `SkeletonTable` | `rows` (5), `columns` (4), `columnWidths`, `rowHeight` (40), `showHeader` (true), `animation`, `baseColor`, `highlightColor`, `className`, `testId` |

All parts are built from `Skeleton`, so they also follow the adapter.

### `SkeletonContainer` (`ISkeletonContainerProps`)

| Prop | Type | Description |
| --- | --- | --- |
| `id` | `string` | Skeleton id to watch |
| `fallback` | `ReactNode` | Rendered while the id is shown |
| `children` | `ReactNode` | Rendered otherwise |

It subscribes to the store, so it re-renders when the id is shown or hidden.

### Hook (`IUseSkeletonReturn`)

| Member | Signature | Behaviour |
| --- | --- | --- |
| `show` | `(id: string, options?: Partial<ISkeletonOptions>) => void` | Adds a `skeleton` item with that id; does nothing if one exists |
| `hide` | `(id: string) => void` | Removes the item |
| `hideAll` | `() => void` | Removes every skeleton item |
| `isVisible` | `(id: string) => boolean` | Reads the store once; not reactive |
| `wrap` | `<T>(id: string, fn: () => Promise<T>, options?: Partial<ISkeletonOptions>) => Promise<T>` | `show(id)`, awaits `fn`, then `hide(id)` in a `finally`; returns or rethrows `fn`'s result |

`ISkeletonOptions` (`animation`, `baseColor`, `highlightColor`,
`borderRadius`, `duration`, plus the base options) is stored on the item, but
`SkeletonContainer` does not pass it to the fallback; style the fallback
through its own props.

`useSkeleton` throws `useSkeleton must be used within FeedbackProvider`
outside a provider.

### Adapter contract

With an adapter, `Skeleton` renders `adapter.SkeletonComponent` once per
`count`, with `IAdapterSkeletonProps`: `shape` (`'circle'` or `'rectangle'`),
`width`, `height`, `animate` (`animation !== 'none'`), `animationType`,
`status: 'visible'`, `className`, `style` (including `borderRadius` for
non-circles) and `testId`. `baseColor`, `highlightColor` and `duration` are
not passed; the theme decides the colors and timing. The adapter contract also
defines shapes `text`, `avatar`, `button`, `card` and a `lines` prop, which
`Skeleton` does not use. The six themes imitate the look of their libraries
with Tailwind classes; they do not import those libraries.

## Behaviour

- **Pulse** uses Tailwind's `animate-pulse` on a solid `baseColor` background.
- **Wave** sweeps a `highlightColor` band across the `baseColor` background,
  one pass every `duration` ms. Theme skeletons implement their own wave.
- **None** renders a static block.
- **Table cell widths.** Body cells get a width between 70 % and 99 % of their
  column, derived from the row and column index
  (`70 + (row * 7 + column * 13) % 30`), so the widths vary but server and
  client render the same markup.
  Without `columnWidths`, each column takes an equal share of the row.
- **Hidden ids.** `hide` starts the item's exit; `SkeletonContainer` keeps
  showing the fallback until the item is removed after the exit animation
  (150 ms by default).

## Accessibility

- Built-in placeholders have `aria-hidden="true"`; theme placeholders are
  `aria-hidden` as well. The composite wrappers (card, table, text) carry no
  role.
- Skeletons announce nothing. Mark the loading region yourself, for example
  with `aria-busy="true"` on the container that will hold the content.
- Under `prefers-reduced-motion: reduce`, the shipped stylesheet cuts
  animations inside `[data-omnifeedback]` elements to a single near-instant
  run, which stops the pulse.

## Testing

| File | Covers |
| --- | --- |
| `src/components/Skeleton/Skeleton.test.tsx` | Base props, `count`, animations, each part, rendering without a test id, `aria-hidden` |
| `src/hooks/useSkeleton.test.tsx` | `show` (including duplicate ids), `hide`, `hideAll`, `isVisible`, `wrap` (success and error), error outside the provider |
| `src/components/standaloneAdapter.test.tsx` | Adapter mapping of size, shape and animation, `count` test ids, themed parts, named exports equal the compound properties |
| `src/adapters/adapters.test.tsx` | Every theme's skeleton |

## Examples

Declarative placeholders:

```tsx
import { SkeletonAvatar, SkeletonText, SkeletonTable } from 'omnifeedback';

function ProfilePlaceholder(): JSX.Element {
  return (
    <div aria-busy="true" style={{ display: 'flex', gap: 12 }}>
      <SkeletonAvatar size="lg" />
      <div style={{ flex: 1 }}>
        <SkeletonText lines={3} />
      </div>
    </div>
  );
}

const OrdersPlaceholder = (): JSX.Element => (
  <SkeletonTable rows={8} columns={5} columnWidths={['10%', '30%', '20%', '20%', '20%']} />
);
```

Imperative visibility with `wrap`:

```tsx
import { useEffect, useState } from 'react';
import { SkeletonCard, SkeletonContainer, useSkeleton } from 'omnifeedback';

function ProductCard({ load }: { load: () => Promise<string> }): JSX.Element {
  // `wrap` is stable; the object returned by useSkeleton is not,
  // so depend on the function rather than the object.
  const { wrap } = useSkeleton();
  const [name, setName] = useState('');

  useEffect(() => {
    void wrap('product-card', load).then(setName);
  }, [wrap, load]);

  return (
    <SkeletonContainer id="product-card" fallback={<SkeletonCard />}>
      <h3>{name}</h3>
    </SkeletonContainer>
  );
}
```

Compound form in client components:

```tsx
import { Skeleton } from 'omnifeedback';

<Skeleton.Text lines={2} />;
<Skeleton width={120} height={36} borderRadius={8} />;
<Skeleton circle height={48} />;
```

## Limitations

- There are no `Skeleton.Button` or `Skeleton.Image` parts; use `Skeleton`
  with explicit `width`, `height` and `borderRadius`.
