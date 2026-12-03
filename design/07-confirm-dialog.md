# Design: Confirm Dialog

Status: implemented (since v0.1.0)

## Overview

The confirm dialog asks the user to accept or reject an action. `useConfirm`
(also available as `useFeedback().confirm`) returns a promise that resolves to
`true` when the user confirms and `false` otherwise, so callers can write
`if (await confirm.show(...))`.

Confirm items are feedback items of type `confirm`. `FeedbackProvider` renders
`ConfirmContainer` by default (`renderConfirms = true`), which portals the
dialog into `document.body`.

### Files

| File | Purpose |
| --- | --- |
| `src/hooks/useConfirm.ts` | Hook: `show`, `danger`, `close` |
| `src/components/Confirm/Confirm.tsx` | Built-in dialog |
| `src/components/Confirm/ConfirmContainer.tsx` | Portal, scroll lock, adapter switch |
| `src/components/Confirm/icons.tsx` | Default warning icon |
| `src/core/types.ts` | `IConfirmOptions` |

## API

### Hook (`IUseConfirmReturn`)

```typescript
interface IUseConfirmReturn {
  show: (options: IConfirmShowOptions) => Promise<boolean>;
  danger: (message: string, options?: Partial<IConfirmShowOptions>) => Promise<boolean>;
  close: (id: string) => void;
}

interface IConfirmShowOptions {
  message: string;
  title?: string;
  confirmText?: string;     // default 'Confirm'
  cancelText?: string;      // default 'Cancel'
  confirmVariant?: 'primary' | 'danger'; // default 'primary'
  icon?: ReactNode;
}
```

| Method | Behaviour |
| --- | --- |
| `show(options)` | Adds a confirm item and returns a promise. Resolves `true` on confirm, `false` on cancel or when the item is removed by any other means |
| `danger(message, options?)` | Calls `show` with `title: 'Are you sure?'`, `confirmText: 'Delete'`, `confirmVariant: 'danger'`; `options` override these |
| `close(id)` | Removes the item. The pending promise resolves `false` once the exit animation has finished |

`useConfirm` throws `useConfirm must be used within FeedbackProvider` outside a
provider.

### Item options (`IConfirmOptions`)

The store holds `IConfirmOptions`, which extends `IBaseFeedbackOptions` and adds
`confirmLoading?: boolean`, `onConfirm: () => void | Promise<void>` and
`onCancel?: () => void` to the fields above. `useConfirm.show` supplies its own
`onConfirm` and `onCancel`; `confirmLoading` is not part of
`IConfirmShowOptions` and is only reachable when an item is added through the
manager directly.

### Adapter contract

With an adapter, `ConfirmContainer` renders `adapter.ConfirmComponent` with
`IAdapterConfirmProps`: `message`, `title` (default `'Confirm'`),
`confirmText`, `cancelText`, `confirmVariant`, `icon`, `status`, `onConfirm`,
`onCancel`, `className`, `style`, `testId` and `confirmLoading`. All six themes
implement them. The themes imitate the look of their libraries with Tailwind
classes; they do not import those libraries.

## Behaviour

- **One dialog at a time.** The manager keeps one confirm item
  (`maxVisible.confirm = 1`). Calling `show` while another confirm is open
  removes the older one, whose promise then resolves `false`. The container
  also renders only the latest item.
- **Resolution.** Confirm and cancel each resolve the promise once and remove
  the item. A `feedback:removed` listener resolves `false` if the item
  disappears any other way (`close`, `removeAll`, the visible limit), so the
  promise never stays pending. Later calls are ignored.
- **Cancel paths.** The cancel button, a click on the backdrop and the Escape
  key all call `onCancel`. Escape goes through `useEscapeLayer`, the stack
  shared with modals, drawers, sheets, prompts and popconfirms, so it cancels
  the confirm only when the confirm is the topmost open layer. While the
  confirm button is loading, the built-in dialog ignores backdrop clicks and
  Escape and disables both buttons.
- **Loading state.** Clicking confirm sets a local loading state until
  `onConfirm` settles; `confirmLoading` shows it from the start. The callback
  installed by `useConfirm` resolves synchronously, so with the hook the
  loading state lasts only until the dialog starts closing.
- **Icon.** `icon` is shown by the built-in dialog and by every theme. Without
  it, the built-in dialog shows a warning icon in a blue circle, or a red one
  for `confirmVariant: 'danger'`.
- **Scroll lock.** While any confirm item exists, the container sets
  `document.body.style.overflow = 'hidden'` and restores the previous value
  afterwards.
- **Layering.** The container is a positioned wrapper on `Z_INDEX.CONFIRM`
  (9500): above modals and popconfirms, below results, loading and toasts. The
  built-in dialog uses the same value; a theme's own z classes stay inside the
  wrapper.
- **SSR.** The container renders nothing when `document` is undefined.

## Accessibility

- The built-in dialog has `role="alertdialog"`, `aria-modal="true"`,
  `aria-describedby` pointing at the message and, when a title is set,
  `aria-labelledby` pointing at the title. The built-in dialog and every theme
  generate these ids with `useId`, so two dialogs never share them
  (`src/components/Confirm/dialogIds.test.tsx`).
- Focus moves to the confirm button when the dialog opens and returns to the
  previously focused element when it closes.
- Enter and Space activate the focused button natively; there is no global
  Enter shortcut.
- The built-in dialog and all six themes trap Tab focus with `useFocusTrap`
  while the dialog is `entering` or `visible`.
- The busy confirm button in the themes carries `aria-busy`.

## Testing

| File | Covers |
| --- | --- |
| `src/hooks/useConfirm.test.tsx` | Defaults, custom options, resolution, `danger`, `close`, error outside the provider |
| `tests/integration/confirm-promise.test.tsx` | Promise lifecycle through the store and events, `danger`, sequential confirms, `close` |
| `src/components/Confirm/Confirm.test.tsx` | Rendering, icons, loading, Escape and backdrop, ARIA |
| `src/components/containerParity.test.tsx` | `confirmLoading` reaches the adapter |
| `src/adapters/adapters.test.tsx`, `src/adapters/parity.test.tsx` | Every theme: buttons, icon, backdrop, Escape, `confirmLoading` |

## Examples

```tsx
import { useFeedback } from 'omnifeedback';

function AccountActions(): JSX.Element {
  const { confirm, toast } = useFeedback();

  const subscribe = async (): Promise<void> => {
    const ok = await confirm.show({
      title: 'Confirm subscription',
      message: 'You will be charged monthly. Continue?',
      confirmText: 'Subscribe',
      cancelText: 'Not now',
    });
    if (ok) {
      toast.success('Subscribed');
    }
  };

  const remove = async (): Promise<void> => {
    const ok = await confirm.danger(
      'This permanently deletes your data and cannot be undone.',
      { title: 'Delete account', confirmText: 'Delete my account' }
    );
    if (ok) {
      // delete the account
    }
  };

  return (
    <>
      <button onClick={() => void subscribe()}>Subscribe</button>
      <button onClick={() => void remove()}>Delete account</button>
    </>
  );
}
```

## Limitations

- `show` does not return the item id, and `IConfirmShowOptions` has no `id`
  field, so `close` needs an id read from the store.
