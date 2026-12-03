# Design: Popconfirm System

Status: implemented (since v0.1.0)

## Overview

A popconfirm is a small confirmation popover anchored to the element that
triggered it, such as a delete button in a table row. It is a lighter
alternative to the centred confirm dialog: there is no backdrop and the page
stays visible.

Popconfirms are feedback items of type `popconfirm`. `usePopconfirm` (also
available as `useFeedback().popconfirm`) shows one and returns a promise that
resolves to `true` on confirm and `false` on cancel. `PopconfirmContainer`,
rendered by `FeedbackProvider` by default (`renderPopconfirms = true`), portals
it into `document.body`.

### Files

| File | Purpose |
| --- | --- |
| `src/hooks/usePopconfirm.ts` | Hook: `show`, `danger`, `close`, `isOpen` |
| `src/components/Popconfirm/Popconfirm.tsx` | Built-in popover |
| `src/components/Popconfirm/PopconfirmContainer.tsx` | Portal and adapter switch |
| `src/utils/positioning.ts` | `calculatePosition`, `getArrowStyles` used by the built-in popover |
| `src/core/types.ts` | `IPopconfirmOptions`, `PopconfirmPlacement` |

## API

### Options

`IPopconfirmOptions` extends `IBaseFeedbackOptions` (`id`, `priority`,
`className`, `style`, `data`, `testId`). The hook accepts
`IPopconfirmShowOptions`, which is `IPopconfirmOptions` without `onConfirm` and
`onCancel` (the hook supplies them).

| Option | Type | Default (set by `usePopconfirm.show`) | Description |
| --- | --- | --- | --- |
| `target` | `HTMLElement \| RefObject<HTMLElement \| null>` | required | Element the popover is anchored to (a `useRef(null)` ref works with React 18 and 19 types) |
| `message` | `string` | required | Question text |
| `title` | `string` | - | Bold title above the message |
| `confirmText` | `string` | `'Yes'` | Confirm button label |
| `cancelText` | `string` | `'No'` | Cancel button label |
| `confirmVariant` | `'primary' \| 'danger'` | `'primary'` | Confirm button style |
| `placement` | `PopconfirmPlacement` | `'top'` | Preferred side and alignment |
| `icon` | `ReactNode` | variant icon | Custom icon |
| `showArrow` | `boolean` | `true` | Arrow pointing at the target |
| `offset` | `number` | `8` | Gap to the target in px |
| `closeOnClickOutside` | `boolean` | `true` | Cancel on a click outside the popover and the target |

`PopconfirmPlacement` is one of `top`, `bottom`, `left`, `right`, each with
optional `-start` or `-end` alignment (twelve values).

### Hook (`IUsePopconfirmReturn`)

```typescript
interface IUsePopconfirmReturn {
  show: (options: IPopconfirmShowOptions) => Promise<boolean>;
  danger: (
    target: HTMLElement | RefObject<HTMLElement | null>,
    message: string,
    options?: Partial<Omit<IPopconfirmShowOptions, 'target' | 'message'>>
  ) => Promise<boolean>;
  close: () => void;
  isOpen: boolean;
}
```

| Member | Behaviour |
| --- | --- |
| `show(options)` | Removes this hook's previous popconfirm from the store, adds the new one, returns a promise |
| `danger(target, message, options?)` | `show` with `confirmVariant: 'danger'` and `confirmText: 'Delete'`; `options` override these |
| `close()` | Cancels this hook's current popconfirm: the promise resolves `false` and the item is removed |
| `isOpen` | `true` while any popconfirm item exists, including one playing its exit animation |

`usePopconfirm` throws `usePopconfirm must be used within FeedbackProvider`
outside a provider.

### Adapter contract

With an adapter, `PopconfirmContainer` renders `adapter.PopconfirmComponent`
with `IAdapterPopconfirmProps`: `message`, `title`, `confirmText`,
`cancelText`, `confirmVariant`, `icon`, `placement`, `triggerRef`, `status`,
`onConfirm`, `onCancel`, `className`, `style`, `testId`, and, when set,
`showArrow`, `offset` and `closeOnClickOutside`. An `HTMLElement` target is
wrapped as `{ current: element }` for `triggerRef`. All six themes implement
every prop; they imitate the look of their libraries with Tailwind classes and
do not import those libraries.

## Behaviour

- **One popconfirm.** The manager keeps one popconfirm item
  (`maxVisible.popconfirm = 1`) and the container renders only the first item
  in the store.
- **Resolution.** The confirm button calls `onConfirm`, which resolves `true`
  and removes the item. The cancel button, Escape and (with
  `closeOnClickOutside`) a `mousedown` outside both the popover and the target
  call `onCancel`, which resolves `false` and removes the item. Every promise
  settles: a popconfirm that is replaced by a newer one (from the same hook or,
  through the visible limit, from another) or removed any other way resolves
  `false`.
- **Positioning.** The built-in popover uses `position: fixed` and
  `calculatePosition` from `src/utils/positioning.ts`. It places the popover on
  the preferred side at `offset` px, aligns it for `-start` / `-end`, flips
  top to bottom or left to right (and back) when the preferred side leaves the
  viewport, then clamps it 8 px inside the viewport. The arrow follows the
  final placement. The position is recalculated on window scroll (capture
  phase) and resize. Each theme has its own positioning function with the same
  flip behaviour.
- **Icon.** Without `icon`, the built-in popover shows a variant icon (red for
  `danger`).
- **Layering.** The container puts the popover (built-in or theme) in a layer
  wrapper on `Z_INDEX.POPCONFIRM` (9400), above modals it is anchored in and
  below confirm and prompt dialogs.
- **SSR.** The container renders nothing when `document` is undefined.

## Accessibility

- The popover has `role="alertdialog"` and `aria-modal="true"`. The built-in
  popover sets `aria-labelledby` (when there is a title) and
  `aria-describedby` to its title and message elements.
- Escape cancels. It goes through `useEscapeLayer`, the stack shared with
  modals, drawers, sheets and dialogs, so it cancels the popconfirm only when
  the popconfirm is the topmost open layer (for example, not a modal behind it).
- The built-in popover and all six themes move focus to the confirm button
  when the popover opens. The themes trap Tab inside the popover with
  `useFocusTrap` and return focus to the opener on close. The built-in popover
  does not trap Tab; on close it returns focus to the target when focus was
  still inside the popover (or on `<body>`).

## Testing

| File | Covers |
| --- | --- |
| `src/hooks/usePopconfirm.test.tsx` | Defaults, custom options, resolution, `danger`, `close`, `isOpen`, one at a time, ref targets |
| `src/components/Popconfirm/Popconfirm.test.tsx` | Rendering, placements, arrow, buttons, Escape, outside click |
| `src/utils/positioning.test.ts` | Placement, alignment, flipping and clamping |
| `src/components/containerParity.test.tsx` | Arrow, offset and outside click reach the adapter |
| `src/adapters/adapters.test.tsx`, `src/adapters/parity.test.tsx` | Every theme: trigger anchoring, buttons, `showArrow`, `offset`, `closeOnClickOutside` |

## Examples

```tsx
import { useRef } from 'react';
import { useFeedback } from 'omnifeedback';

function DeleteButton({ onDelete }: { onDelete: () => void }): JSX.Element {
  const { popconfirm } = useFeedback();
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClick = async (): Promise<void> => {
    const ok = await popconfirm.danger(buttonRef, 'Delete this item?', {
      title: 'Delete',
      placement: 'left',
    });
    if (ok) {
      onDelete();
    }
  };

  return (
    <button ref={buttonRef} onClick={() => void handleClick()}>
      Delete
    </button>
  );
}
```

Using the event target instead of a ref:

```tsx
const archive = async (event: React.MouseEvent<HTMLButtonElement>): Promise<void> => {
  const ok = await popconfirm.show({
    target: event.currentTarget,
    message: 'Archive this conversation?',
    confirmText: 'Archive',
    cancelText: 'Keep',
    placement: 'bottom-end',
  });
  if (ok) {
    // archive
  }
};
```

## Limitations

- `close` only acts on the popconfirm opened by the same hook instance.
