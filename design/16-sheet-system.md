# Design: Bottom Sheet

Status: implemented (since v0.1.0)

## Overview

A bottom sheet is a panel that slides up from the bottom edge of the
viewport, common on mobile for menus, choices and short confirmations.
`useSheet` provides three kinds:

- **Content sheet** (`open`): any content, with snap points and drag to
  dismiss.
- **Action sheet** (`showActions`): a list of actions; resolves with the key
  of the chosen action or `null`.
- **Confirm sheet** (`confirm`): a question with confirm and cancel buttons;
  resolves with `true` or `false`.

Action and confirm sheets are content sheets whose content is
`ActionSheetContent` or `SheetConfirmContent`.

Source files:

| File | Purpose |
|------|---------|
| `src/hooks/useSheet.ts` | `useSheet` and its option types |
| `src/components/Sheet/SheetContainer.tsx` | Renders sheet items through a portal, built-in or adapter |
| `src/components/Sheet/Sheet.tsx` | Built-in sheet panel: snap points, drag, Escape, backdrop |
| `src/components/Sheet/ActionSheetContent.tsx` | `ActionSheetContent` and `SheetConfirmContent` |
| `src/hooks/useDrag.ts` | Pointer drag tracking (mouse and touch) |
| `src/hooks/useEscapeLayer.ts` | Escape for stacked layers: only the topmost open layer (sheet, modal, drawer, confirm, prompt or popconfirm) reacts |
| `src/utils/constants.ts` | `Z_INDEX.SHEET` (9200), the layer of every sheet |
| `src/core/types.ts` | `ISheetOptions` |

## API

All names below are exported from `'omnifeedback'`.

### `useSheet` (`IUseSheetReturn`)

Also available as `useFeedback().sheet`. Must be called inside a
`FeedbackProvider`; it throws otherwise.

| Member | Signature | Description |
|--------|-----------|-------------|
| `open` | `(options: ISheetShowOptions) => string` | Opens a content sheet; returns its id. |
| `showActions` | `(options: IActionSheetOptions) => Promise<string \| null>` | Opens an action sheet. |
| `confirm` | `(options: ISheetConfirmOptions) => Promise<boolean>` | Opens a confirm sheet. |
| `close` | `(id: string) => void` | Closes one sheet. |
| `closeAll` | `() => void` | Closes every sheet. |
| `isOpen` | `boolean` | Whether any sheet item is in the store and not exiting or removed. |

### `ISheetOptions` / `ISheetShowOptions`

`ISheetShowOptions` is `ISheetOptions` with `content` required; both have the
same fields.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `content` | `ReactNode` | required | Sheet body. |
| `title` | `ReactNode` | none | Header content (text or elements). |
| `snapPoints` | `number[]` | `[50, 90]` | Heights in percent of the viewport height. |
| `defaultSnapPoint` | `number` | `0` | Index into `snapPoints` to open at. |
| `closeOnBackdropClick` | `boolean` | `true` | Close on a click on the backdrop. |
| `showHandle` | `boolean` | `true` | Show the drag handle. Dragging only works on the handle. |
| `onClose` | `() => void` | none | Called once when the sheet starts to close, whatever closes it: backdrop, Escape, drag, `close(id)`, `closeAll()`, `maxVisible` eviction or replacement. |
| `closeOnEscape` | `boolean` | `true` | Close on Escape (when the sheet is the topmost layer). |
| `dismissThreshold` | `number` | built-in `25`; themes 50 px | Drag distance in percent of the viewport height. Built-in: past it the sheet closes. Themes: past it the sheet moves down a snap point, or closes from the lowest one. |
| `dismissVelocity` | `number` | `0.5` | Drag velocity in px/ms with the same effect as `dismissThreshold`. |
| `onSnapPointChange` | `(index: number) => void` | none | Called with the new snap point index after a drag (themes receive it as `onSnapChange`). |
| `id`, `priority`, `className`, `style`, `testId`, `data` | from `IBaseFeedbackOptions` | | `className` goes to the panel, `style` to the root. |

### `IActionSheetOptions`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `actions` | `IActionItem[]` | required | Actions, in order. |
| `title` | `string` | none | Header above the actions. |
| `description` | `string` | none | Text below the title. |
| `showCancel` | `boolean` | `true` | Show a separate cancel button. |
| `cancelText` | `string` | `'Cancel'` | Cancel button text. |
| base options | `IBaseFeedbackOptions` | | Passed to the sheet item. |

```typescript
interface IActionItem {
  key: string;
  label: string;
  icon?: ReactNode;
  /** Red text */
  destructive?: boolean;
  disabled?: boolean;
}
```

### `ISheetConfirmOptions`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `title` | `string` | required | Question. |
| `description` | `string` | none | Supporting text. |
| `confirmText` | `string` | `'Confirm'` | Confirm button text. |
| `cancelText` | `string` | `'Cancel'` | Cancel button text. |
| `destructive` | `boolean` | `false` | Red confirm button. |
| base options | `IBaseFeedbackOptions` | | Passed to the sheet item. |

### Exported building blocks

- `Sheet` / `ISheetProps`: the built-in panel. Besides the options above it
  takes `status: FeedbackStatus` and `onRequestClose: () => void`.
  `SheetContainer` passes `closeOnEscape`, `dismissVelocity`,
  `dismissThreshold` and `onSnapPointChange` from the item when set.
- `ActionSheetContent` / `IActionSheetContentProps` and
  `SheetConfirmContent` / `ISheetConfirmContentProps`: the bodies used by
  `showActions` and `confirm`, usable inside any sheet.
- `SheetContainer`: mounted by `FeedbackProvider`.
- `useDrag` / `IUseDragOptions` / `IUseDragReturn` / `IDragState`: the drag
  hook (see below).

## Behaviour

### Hook

- `open` adds a `sheet` item with the defaults above, then the caller's
  options.
- `showActions` opens a sheet item that carries both an
  `ActionSheetContent` (`content`) and the action sheet data
  (`ISheetOptions.actionSheet`, internal: title, description, actions,
  `showCancel`, `cancelText`, `onSelect`). The built-in sheet renders the
  content with `snapPoints: [min(90, 30 + actions.length * 8)]`, so it grows
  with the list but never asks for more than 90 % of the screen. Under an
  adapter the container renders the theme's `ActionSheetComponent` instead
  (see Container), whose panel is capped at `max-h-[85vh]`. Selecting an enabled action
  resolves with its key; cancel, backdrop click, Escape or a drag dismissal
  resolve with `null`.
- `confirm` builds a `SheetConfirmContent` and opens it with
  `snapPoints: [25]`. Confirm resolves `true`; anything else resolves `false`.
- Both promise methods listen for `feedback:removed`, so `close(id)` or
  `closeAll()` resolve them (`null` / `false`). Each promise resolves once.
- The base options of `showActions` and `confirm` (`id`, `className`,
  `testId` and so on) are passed to the sheet item. Their height, handle and
  backdrop behaviour are fixed by the hook; the option types do not offer
  `snapPoints` or `closeOnBackdropClick`.

### Container

`SheetContainer` renders every sheet item that is not `removed`, in a portal
in `document.body`, and returns `null` during SSR. By default one sheet is
visible at a time (`maxVisible.sheet` is 1, so a new sheet evicts the open
one); with a higher `maxVisible.sheet` several sheets stack. Every sheet sits
in a layer wrapper on `Z_INDEX.SHEET` (9200) plus its stack index: above
drawers (`Z_INDEX.DRAWER`, 9100 + stack index) and below modals (9300),
confirm and prompt dialogs (9500) and result overlays (9600), so a sheet can
open a modal or ask for confirmation. Later sheets sit above earlier ones.
When a sheet asks to close, the container removes the item; the manager
calls its `onClose` once as it starts to leave, so a second request during
the exit animation does nothing.

With an adapter, each item is rendered with the theme's `SheetComponent`
(`IAdapterSheetProps`): `content`, `snapPoints`, `defaultSnapPoint`,
`closeOnBackdropClick`, `showHandle`, `currentSnapIndex` (equal to
`defaultSnapPoint`), `status`, `onRequestClose`, `className`, `style`,
`testId` and `title`. `title` is a `ReactNode` (`IAdapterSheetProps.title`)
and is passed through unchanged, so elements render as elements under every
theme, as in the built-in panel; each theme labels its dialog with the title
heading (`aria-labelledby`). The container wraps the theme sheet in the
sheet layer, so the theme's own z-index class only orders elements inside it. Every theme's sheet uses `useDrag`, `useFocusTrap` and
`useScrollLock`, and closes on Escape through `useEscapeLayer`.
`closeOnEscape`, `dismissThreshold` and `dismissVelocity` are passed with
`pickDefined` (only when set) and `onSnapPointChange` as `onSnapChange`;
themes default to closing on Escape, a 50 px threshold and 0.5 px/ms.

An item with `actionSheet` data (from `showActions`) is rendered with the
theme's `ActionSheetComponent` (`IAdapterActionSheetProps`) in the same
sheet layer: title, description, actions, `showCancel`, `cancelText`,
`status`, `className`, `style` and `testId`. Choosing an action calls the
hook's handler (the promise resolves with the key); `onSelect(null)` (Cancel,
backdrop, Escape) goes through the item's `onClose`, so it resolves `null`
and removes the item.

Every theme's `ActionSheetComponent` caps the panel at `max-h-[85vh]` (a
flex column); the actions block (header and actions) scrolls inside it
(`overflow-y-auto`), and the Cancel button stays below it, always visible. It
also closes on Escape through `useEscapeLayer` (`onSelect(null)`).

### Built-in panel (`Sheet`)

- The root is `position: fixed; inset: 0` with `z-index: Z_INDEX.SHEET`
  (9200); a `style.zIndex` from the caller wins. Inside `SheetContainer` the
  layer wrapper decides the order against other layers.
- The panel is `position: fixed` at the bottom, `max-h-[95vh]`, with rounded
  top corners; the content area scrolls inside it. Its height is controlled with `transform: translateY(...)`:
  at snap point `p` the panel is translated by `100 - p` percent.
- Enter: on `entering` / `visible` the panel animates from `translateY(100%)`
  to the default snap point. Exit: on `exiting` it animates back to `100%`.
  Transitions last 300 ms.
- The backdrop is black and fades to 50 % opacity.
- Escape closes the sheet (when `closeOnEscape`) through `useEscapeLayer`:
  only the topmost open layer (sheet, modal, drawer, confirm, prompt or
  popconfirm) reacts, so one Escape closes one layer. A topmost sheet with `closeOnEscape: false` still keeps Escape
  from the layers below it. A click on the backdrop
  closes it (when `closeOnBackdropClick`); clicks on the panel do not.
- Snap changes happen only by dragging; there is no imperative snap API.

### Drag

The drag handlers are attached to the handle, so a sheet with
`showHandle: false` cannot be dragged. `useDrag` tracks mouse and touch
movement on one axis (here `y`), ignores movements under 5 px (`threshold`),
clamps the offset to `bounds`, and reports offset and velocity (px/ms) to
`onDragEnd`.

When the drag ends, the sheet decides in this order:

1. Close if the velocity is above `dismissVelocity` (0.5 px/ms) or the
   downward offset is more than `dismissThreshold` (25 %) of the viewport
   height.
2. Close if the resulting height is below half of the first snap point.
3. Otherwise snap to the nearest snap point and call `onSnapPointChange`.

During the drag the panel follows the pointer without a transition.

## Accessibility

Built-in panel:

- The panel has `role="dialog"` and `aria-modal="true"`. When a `title` is
  set, the panel's `aria-labelledby` points at the title `<h2>`, whose id
  comes from `useId`, so two open sheets never share it (`data-testid`
  `<testId>-title-text` stays for tests).
- The backdrop has `aria-hidden="true"`.
- `useFocusTrap` keeps Tab inside the content area while the sheet is
  `entering` or `visible`. The handle and the title are outside the trapped
  area.
- `useScrollLock` prevents the page from scrolling while the sheet is open.
- Escape closes the topmost sheet only.
- In `ActionSheetContent` the action list is capped at `max-h-[60vh]` and
  scrolls; the Cancel button stays outside the list and visible.
- Actions and confirm buttons are native `<button type="button">` elements;
  disabled actions use the `disabled` attribute and are ignored when clicked.

Themes implement the same behaviour in their own markup. Every theme sheet
and action sheet takes its title id (and, for action sheets, the description
id used by `aria-describedby`) from `useId`, so ids stay unique when several
sheets are open.

## Testing

- `src/components/Sheet/Sheet.test.tsx`: rendering, handle and title,
  visibility states, backdrop clicks with and without
  `closeOnBackdropClick`, Escape with and without `closeOnEscape`, snap
  points, custom styling, `data-status`; `ActionSheetContent` and
  `SheetConfirmContent` rendering and clicks (selection, disabled and
  destructive actions, cancel, custom texts).
- `src/hooks/useSheet.test.tsx`: `open` (default and custom snap points),
  `close`, `closeAll`, `isOpen`, `showActions` and `confirm` resolution on
  selection, confirm and cancel, the error outside a provider. Resolution on
  external removal is covered in `sheetContent.test.tsx`.
- `src/hooks/useDrag.test.ts`: initial state, options, mouse and touch drags,
  callbacks, threshold, bounds, axis, reset and cleanup.
- `src/adapters/adapters.test.tsx`: each theme's sheet.
- `src/components/Sheet/sheetLayering.test.tsx`: for the built-in sheet and
  all six themes, one Escape closes only the topmost sheet and action sheet
  (directly and through the provider), a top sheet with `closeOnEscape: false`
  keeps Escape from the one below, sheets use `Z_INDEX.SHEET` (also under a
  theme, through the container), the layer order against drawers and confirm
  dialogs, long action sheets scroll inside a capped height with Cancel
  outside the scroll area, `showActions` asks for at most 90 %, two open
  sheets (built-in, every theme sheet and action sheet) get distinct title
  and description ids that resolve to their own text, and a modal and a
  sheet open through the provider close one per Escape, in either order.
- `src/components/Sheet/sheetDrag.test.tsx`: dragging the handle of the
  built-in sheet and of every theme sheet: fast and slow dismissal, snapping
  to a lower snap point, staying put after a short drag, following the
  pointer, and the enter animation.
- `src/components/Sheet/sheetOptions.test.tsx`: for the built-in sheet and
  all six themes through the provider, `closeOnEscape: false`, a higher
  `dismissThreshold` and `dismissVelocity` keep the sheet open after a drag
  that closes it by default, and `onSnapPointChange` reports the new snap
  point; per theme, `showActions` renders the theme's action sheet (dialog
  described by the description, no drag handle) and resolves with the key,
  or `null` on Cancel, Escape and `closeAll`.
- `src/components/Sheet/sheetContent.test.tsx`: `ActionSheetContent` and
  `SheetConfirmContent` without test ids, the built-in sheet title label
  without a `testId`, the 50 % fallback without snap points, and
  `showActions` / `confirm` resolving `null` / `false` when `closeAll`
  removes them.
- `src/adapters/resultSheetParity.test.tsx`: a `ReactNode` title renders as
  an element and labels the dialog under every theme and the built-in panel;
  `SheetContainer` options and close.
- `tests/e2e/adapters.spec.ts`: under every theme in a real browser, the sheet
  closes on Escape.

## Examples

```tsx
import type { ReactNode } from 'react';
import { useSheet } from 'omnifeedback';

function PhotoMenu({ openCamera, openGallery, deletePhoto }: {
  openCamera: () => void;
  openGallery: () => void;
  deletePhoto: () => void;
}) {
  const sheet = useSheet();

  const pick = async (): Promise<void> => {
    const key = await sheet.showActions({
      title: 'Profile photo',
      actions: [
        { key: 'camera', label: 'Take photo' },
        { key: 'gallery', label: 'Choose from gallery' },
        { key: 'delete', label: 'Delete photo', destructive: true },
      ],
    });
    if (key === 'camera') openCamera();
    if (key === 'gallery') openGallery();
    if (key === 'delete') deletePhoto();
  };

  return <button onClick={() => void pick()}>Change photo</button>;
}

function SignOutButton({ signOut }: { signOut: () => Promise<void> }) {
  const sheet = useSheet();

  const handleClick = async (): Promise<void> => {
    const confirmed = await sheet.confirm({
      title: 'Sign out?',
      description: 'You will need to sign in again.',
      confirmText: 'Sign out',
      destructive: true,
    });
    if (confirmed) {
      await signOut();
    }
  };

  return <button onClick={() => void handleClick()}>Sign out</button>;
}

function FiltersButton({ panel }: { panel: ReactNode }) {
  const sheet = useSheet();

  return (
    <button
      onClick={() => {
        sheet.open({
          title: 'Filters',
          content: panel,
          snapPoints: [30, 60, 90],
          defaultSnapPoint: 1,
        });
      }}
    >
      Filters
    </button>
  );
}
```

## Limitations

- Used on their own (outside `SheetContainer`), the theme sheet components
  keep their theme's z-index class (`z-50`, `z-[1000]`, `z-[1200]`, Mantine's
  modal z-index); pass `style.zIndex` to put them on `Z_INDEX.SHEET`.
