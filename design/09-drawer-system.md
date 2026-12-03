# Design: Drawer System

Status: implemented (since v0.1.0)

## Overview

A drawer is a panel that slides in from an edge of the viewport. It is used for
settings, navigation and detail views where a modal would hide too much of the
page. Drawers are feedback items of type `drawer`, opened through `useDrawer`
(also available as `useFeedback().drawer`) and rendered by `DrawerContainer`,
which `FeedbackProvider` renders by default (`renderDrawers = true`). The
container portals drawers into `document.body`.

### Files

| File | Purpose |
| --- | --- |
| `src/hooks/useDrawer.ts` | Hook: `open`, `close`, `closeAll`, `update`, `isOpen`, `openDrawers`, `drawers` |
| `src/components/Drawer/Drawer.tsx` | Built-in drawer |
| `src/components/Drawer/DrawerContainer.tsx` | Portal, z-index per drawer, adapter switch |
| `src/components/Drawer/AdapterDrawerFrame.tsx` | Applies `push` around an adapter drawer |
| `src/hooks/useDrawerPush.ts` | Moves `document.body` for `push`; size tables |
| `src/hooks/useFocusTrap.ts`, `src/hooks/useScrollLock.ts` | Focus trap and scroll lock |
| `src/core/types.ts` | `IDrawerOptions`, `DrawerPlacement`, `DrawerSize` |

## API

### Options (`IDrawerOptions`)

`IDrawerOptions` extends `IBaseFeedbackOptions` (`id`, `priority`,
`className`, `style`, `data`, `testId`).

| Option | Type | Default (set by `useDrawer.open`) | Description |
| --- | --- | --- | --- |
| `content` | `ReactNode` | required | Body of the drawer |
| `title` | `ReactNode` | - | Header title |
| `position` | `DrawerPlacement` | `'right'` | `'left' \| 'right' \| 'top' \| 'bottom'` |
| `size` | `DrawerSize` | `'md'` | `'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` |
| `customSize` | `string \| number` | - | Width (left/right) or height (top/bottom); a number is px; overrides `size` |
| `overlay` | `boolean` | `true` | Dim the page behind the drawer |
| `overlayOpacity` | `number` | `0.5` | Overlay opacity, 0 to 1 |
| `closeOnOverlayClick` | `boolean` | `true` | Close on a click on the overlay |
| `closeOnEscape` | `boolean` | `true` | Close on Escape |
| `closable` | `boolean` | `true` | Show the close button |
| `footer` | `ReactNode` | - | Footer below the content |
| `preventScroll` | `boolean` | `true` | Lock page scrolling while open |
| `initialFocus` | `string` | - | CSS selector of the element to focus when the drawer opens |
| `returnFocus` | `boolean` | `true` | Focus the previously focused element after closing |
| `push` | `boolean` | `false` | Move the page aside instead of overlaying it |
| `onClose` | `() => void` | - | Called once when the drawer starts to close, whatever closes it (see Behaviour) |
| `onOpen` | `() => void` | - | Called by `open` right after the item is added |

Sizes:

| Size | Left / right width | Top / bottom height |
| --- | --- | --- |
| `sm` | 280px | 200px |
| `md` | 400px | 300px |
| `lg` | 600px | 400px |
| `xl` | 800px | 500px |
| `full` | full width | full height |

### Hook (`IUseDrawerReturn`)

| Member | Signature | Behaviour |
| --- | --- | --- |
| `open` | `(options: IDrawerOptions) => string` | Merges the defaults, adds the drawer, calls `onOpen`, returns the id |
| `close` | `(id: string) => void` | Removes the drawer (the manager calls `onClose` once); ignores unknown and leaving ids |
| `closeAll` | `() => void` | Calls `close` for every drawer in `openDrawers` |
| `update` | `(id: string, options: Partial<IDrawerOptions>) => void` | Merges options into an open drawer |
| `isOpen` | `boolean` | `true` while any drawer item exists |
| `openDrawers` | `string[]` | Ids of drawer items whose status is not `'removed'` |
| `drawers` | `IDrawerItem[]` | The same items with their options |

`openDrawers` and `isOpen` include a drawer that is playing its exit animation.

`useDrawer` throws `useDrawer must be used within FeedbackProvider` outside a
provider.

### Adapter contract

With an adapter, `DrawerContainer` renders `adapter.DrawerComponent` through
`AdapterDrawerFrame` with `IAdapterDrawerProps`. Option names are mapped:
`position` becomes `placement` and `closeOnOverlayClick` becomes
`closeOnBackdropClick`. The other props are `content`, `title`, `size`,
`closable`, `closeOnEscape`, `footer`, `status`, `onRequestClose`,
`className`, `style`, `testId`, and, when set, `customSize`, `overlay`,
`overlayOpacity`, `preventScroll`, `initialFocus` and `returnFocus`. The
container wraps each theme drawer in the drawer layer, so its own z-index only
orders elements inside it. `push` is not
passed to the theme: `AdapterDrawerFrame` applies it with `useDrawerPush`, so
it works the same with every theme. The themes imitate the look of their
libraries with Tailwind classes; they do not import those libraries.

## Behaviour

- **One drawer by default.** The manager keeps one drawer item
  (`maxVisible.drawer = 1`). Opening a second drawer starts the exit animation
  of the first and calls its `onClose`. To stack drawers,
  raise the limit with the provider's `config` (`maxVisible: { drawer: 2 }`).
  A partial `maxVisible` merges with the defaults, so the other types keep
  their limits.
- **Stacking.** Each rendered drawer, built-in or theme, sits in a layer
  wrapper with `z-index: Z_INDEX.DRAWER + index` (9100 + index), so later
  drawers sit above earlier ones, and sheets and modals opened from a drawer
  sit above it.
- **Escape.** The built-in drawer and all six themes register with
  `useEscapeLayer`, the stack shared with modals, sheets and dialogs, while the
  drawer is entering or visible. One Escape press closes only the topmost open
  layer; a topmost drawer with `closeOnEscape: false` keeps Escape from the
  layers below it, and a drawer playing its exit transition passes Escape on.
- **Closing.** The close button, a click on the overlay (when
  `closeOnOverlayClick`) and Escape (when `closeOnEscape`) call the
  container's close handler, which removes the item; so do `close(id)` and
  `closeAll()`. The manager calls `onClose` once when the drawer starts to
  leave, on every path: these, the visible limit, `manager.removeAll` and
  replacement by the same id. A second close during the exit animation does
  nothing.
- **Animation.** The panel slides in from its edge with a 300 ms transform
  transition; the overlay fades to `overlayOpacity`.
- **Scroll lock.** With `preventScroll`, page scrolling is locked while the
  drawer is entering or visible.
- **Push.** With `push: true`, `useDrawerPush` sets a `translateX` or
  `translateY` transform on `document.body` equal to the drawer size (or
  `customSize`), with a 300 ms transition, and sets `overflow: hidden` on the
  body while the drawer is entering or visible. It clears the transform,
  transition and overflow when the drawer closes. The built-in drawer hides its
  overlay and lets clicks reach the page in push mode; themes still draw the
  overlay unless `overlay` is `false`.
- **SSR.** The container renders nothing when `document` is undefined.

## Accessibility

- The panel has `role="dialog"` and `aria-modal="true"`. The built-in drawer
  sets `aria-labelledby` to the title element when both a title and a test id
  are present (the container always supplies a test id).
- Focus is trapped in the panel while it is entering or visible
  (`useFocusTrap`), on the built-in drawer and in all six themes: the element
  matching `initialFocus` (else the first focusable element) receives focus,
  Tab and Shift+Tab cycle inside the panel, and focus returns to the
  previously focused element when the trap ends, unless `returnFocus` is
  `false`.
- The built-in close button has `aria-label="Close drawer"`.
- The overlay is `aria-hidden`.

## Testing

| File | Covers |
| --- | --- |
| `src/hooks/useDrawer.test.tsx` | Defaults, custom options, `onOpen`, `close`, `closeAll`, `onClose`, `update`, `isOpen`, `openDrawers`, positions, sizes |
| `src/components/Drawer/Drawer.test.tsx` | Rendering, ARIA, positions, sizes, overlay, Escape, close button, push |
| `src/adapters/drawerEscape.test.tsx` | Every theme and the built-in drawer close on Escape only while open, never during the exit transition |
| `src/adapters/escapeLayers.test.tsx` | One Escape closes only the topmost of stacked drawers, modals and dialogs |
| `src/hooks/useFocusTrap.test.tsx`, `src/hooks/useScrollLock.test.tsx` | Focus trap and scroll lock |
| `src/adapters/drawerFocus.test.tsx` | `initialFocus` and `returnFocus` (default and `false`) on the built-in drawer and every theme |
| `src/core/closeOnce.test.tsx` | `onClose` runs once: a second `close()` during the exit animation, a user close followed by Escape, manager removal and `closeAll()` |
| `src/components/containerParity.test.tsx` | Size, overlay and scroll options reach the adapter; push moves the page with an adapter |
| `src/adapters/adapters.test.tsx`, `src/adapters/parity.test.tsx` | Every theme: backdrop and close button, `customSize`, `overlay`, `overlayOpacity`, `preventScroll` |

## Examples

```tsx
import { useFeedback } from 'omnifeedback';

function Toolbar(): JSX.Element {
  const { drawer } = useFeedback();

  const openSettings = (): void => {
    const id = drawer.open({
      title: 'Settings',
      content: <p>Settings form</p>,
      footer: (
        <button type="button" onClick={() => drawer.close(id)}>
          Done
        </button>
      ),
    });
  };

  const openNavigation = (): void => {
    drawer.open({
      position: 'left',
      size: 'sm',
      closable: false,
      content: <nav>Navigation links</nav>,
    });
  };

  const openPushed = (): void => {
    drawer.open({
      title: 'Details',
      position: 'right',
      customSize: 360,
      push: true,
      content: <p>The page moves 360px to the left.</p>,
    });
  };

  return (
    <>
      <button onClick={openSettings}>Settings</button>
      <button onClick={openNavigation}>Menu</button>
      <button onClick={openPushed}>Details</button>
    </>
  );
}
```

Allowing two stacked drawers:

```tsx
import { FeedbackProvider } from 'omnifeedback';

<FeedbackProvider config={{ maxVisible: { drawer: 2 } }}>
  <App />
</FeedbackProvider>;
```

## Limitations

- `onOpen` runs synchronously inside `open`, before the drawer has rendered.
- Push mode transforms `document.body`, which changes the containing block of
  `position: fixed` descendants of the body while it is active.
