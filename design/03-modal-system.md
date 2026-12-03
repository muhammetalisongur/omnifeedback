# Design: Modal System

Status: implemented (since v0.1.0)

## Overview

Modals are dialogs with arbitrary React content that block the page until they are
closed. They trap focus, lock page scroll and close on Escape or a backdrop click unless
configured otherwise.

| Piece | File |
|---|---|
| `useModal()` hook | `src/hooks/useModal.ts` |
| `Modal` (built-in component) | `src/components/Modal/Modal.tsx` |
| `ModalContainer` (portal, stacking, close handling) | `src/components/Modal/ModalContainer.tsx` |
| `useFocusTrap()` | `src/hooks/useFocusTrap.ts` |
| `useEscapeLayer()` (Escape for the topmost modal only) | `src/hooks/useEscapeLayer.ts` |
| `useScrollLock()`, `getActiveScrollLocks()`, `resetScrollLockState()` | `src/hooks/useScrollLock.ts` |
| Options | `IModalOptions`, `ModalSize` in `src/core/types.ts` |
| Theme contract | `IAdapterModalProps` in `src/adapters/types.ts` |

`FeedbackProvider` mounts one `ModalContainer`. `useModal()` and `useFeedback().modal`
return the same API. For yes/no questions and text input, the dedicated confirm and
prompt dialogs (`design/07`, `design/15`) are usually a better fit.

## API

### useModal

```ts
interface IUseModalReturn {
  open: (options: IModalOptions) => string;
  close: (id: string) => void;
  closeAll: () => void;
  update: (id: string, options: Partial<IModalOptions>) => void;
  isOpen: boolean;          // at least one modal is in the store
  openModals: string[];     // ids of the modals in the store
}
```

- `open(options)` applies the defaults below, adds the modal, calls `options.onOpen`
  immediately (synchronously, before the first render) and returns the id.
- `close(id)` removes the modal; the manager calls its `onClose`. Unknown ids and a modal
  that is already closing are ignored.
- `closeAll()` calls `close()` for every open modal, so each `onClose` runs once.
- `update(id, options)` merges new options into an open modal, for example new
  `content` or `footer`.

`isOpen` and `openModals` include a modal that is playing its exit transition.

The hook throws when used outside `FeedbackProvider`.

### IModalOptions

Base options (`id`, `priority`, `className`, `style`, `data`, `testId`) are described in
`design/01-core-architecture.md`. `className` and `style` apply to the dialog panel.
Defaults are those applied by `open()`.

| Option | Type | Default | Meaning |
|---|---|---|---|
| `content` | `ReactNode` | required | Body |
| `title` | `ReactNode` | none | Heading in the default header |
| `header` | `ReactNode` | none | Replaces the default header (title row); with `closable`, a close button is drawn in the top-right corner instead |
| `footer` | `ReactNode` | none | Footer area; not rendered when `null` or omitted |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | `'md'` | Panel width; `full` fills the viewport |
| `closable` | `boolean` | `true` | Show the close button |
| `closeOnBackdropClick` | `boolean` | `true` | Close when the backdrop (not the panel) is clicked |
| `closeOnEscape` | `boolean` | `true` | Close on Escape |
| `preventScroll` | `boolean` | `true` | Lock page scroll while open |
| `initialFocus` | `string` (CSS selector) | none | Element inside the modal to focus first |
| `returnFocus` | `boolean` | `true` | Focus the previously focused element after closing |
| `centered` | `boolean` | `false` | Center vertically; otherwise the panel sits 4 rem from the top |
| `scrollBehavior` | `'inside' \| 'outside'` | `'inside'` | `inside` caps the panel at 90% of the viewport height and scrolls the body; `outside` lets the panel grow and scrolls the backdrop |
| `onOpen` | `() => void` | none | Called by `open()` |
| `onClose` | `() => void` | none | Called once whenever the modal starts to close, whatever closes it (see Opening, closing and stacking) |

### ModalContainer (exported)

| Prop | Default | Meaning |
|---|---|---|
| `container` | `document.body` | Portal target |
| `ModalComponent` | `Modal` | Replacement for the built-in component (not used when an adapter is set) |

## Behaviour

### Opening, closing and stacking

`open()` stores the modal; it goes `entering` at once and `visible` after 200 ms. Close
requests from the close button, the backdrop and Escape go through the container, which
calls `manager.remove(id)`. The modal plays its exit transition and leaves the store
150 ms later.

`onClose` is called by the manager when the modal starts to leave, for every path: the
close button, Escape, a backdrop click, `close()`, `closeAll()`, `manager.removeAll()`,
`maxVisible` eviction, and replacement by a modal opened with the same `id`. A modal that
is already closing is ignored, so `onClose` never runs twice.

The manager allows one modal by default (`maxVisible.modal = 1`). Opening a second modal
removes the first one, which calls its `onClose`. To stack modals, raise the limit:
`<FeedbackProvider config={{ maxVisible: { modal: 3 } }}>`. Stacked modals are rendered in opening
order, each in a layer wrapper with `z-index` `Z_INDEX.MODAL` (9300) + its index, so the newest is on top,
above drawers and sheets and below popconfirms, confirm and prompt dialogs. Only
the newest focus trap is active.

Escape is handled by `useEscapeLayer` (`src/hooks/useEscapeLayer.ts`), which keeps one
stack of open layers in the order they opened. Modals, drawers, sheets, action sheets,
confirm and prompt dialogs and popconfirms all register in that stack, in the built-in
components and in all six themes. On Escape only the topmost open layer reacts, so one
key press closes one layer, whatever its type. A topmost layer with `closeOnEscape: false`
keeps Escape from the layers below it. A modal registers while `entering` or `visible`, so
one that is playing its exit transition passes Escape to the layer below.

### Built-in Modal

- Backdrop: fixed, full viewport, `bg-black/50` with a small backdrop blur. A click
  closes the modal only when it lands on the backdrop itself.
- Header: `header` if given; otherwise, with a `title`, a title row with an `<h2>` and
  the close button. When `closable` is true and no title row is rendered (no `title`, or a
  custom `header`), the close button is drawn in the top-right corner of the panel.
- Body: `content`, scrollable when `scrollBehavior` is `inside` (except for `size: 'full'`).
- `scrollBehavior: 'outside'`: the panel has no height cap and the backdrop scrolls
  (`overflow-y-auto`), top-aligned so the top of tall content stays reachable. With
  `centered`, the panel uses `my-auto`, so a short modal is still centered.
- Footer: `footer` in a bordered area at the bottom.
- Widths: `sm` 24 rem, `md` 28 rem, `lg` 32 rem, `xl` 36 rem (Tailwind `max-w-*`); `full`
  takes the whole viewport without rounded corners.
- Motion: the backdrop fades over 200 ms; the panel fades and scales from 95% while
  moving up 1 rem. `transform` and `opacity` only.

### Focus

`useFocusTrap` runs while the modal is `entering` or `visible`. On the next animation
frame it focuses, in order: the `initialFocus` match, an element with `autofocus`, the
first focusable element, or the panel itself (given `tabindex="-1"`). Tab and Shift+Tab
wrap inside the panel; focus that moves outside is pulled back. When the trap ends and
`returnFocus` is true, the element that had focus before the modal opened is focused
again. With several traps active (stacked modals, a confirm over a sheet), only the
newest one acts.

### Scroll lock

`useScrollLock` fixes `<body>` in place (`position: fixed`, `overflow: hidden`, negative
`top` for the current scroll position), pads it by the scrollbar width to avoid a layout
shift, and restores the styles and scroll position when the last lock is released. Locks
are counted, so nested modals and drawers release scroll only when all are closed.

### Themes (adapters)

With an adapter, the container renders `adapter.ModalComponent` with `content`, `size`,
`closable`, `closeOnBackdropClick`, `closeOnEscape`, `centered`, `scrollBehavior`,
`status`, `onRequestClose`, and, when set, `title`, `header`, `footer`, `className`,
`style`, `testId`, `preventScroll`, `initialFocus` and `returnFocus`. All six themes use
`useFocusTrap`, `useScrollLock` and `useEscapeLayer`, and handle backdrop clicks
themselves. Like the built-in modal, every theme scrolls its fixed layer for
`scrollBehavior: 'outside'`, gives its title a unique id, and draws a corner close button
when `closable` is true without a title row.

### Server rendering

The container returns `null` when there are no modals or when `document` is undefined.

## Accessibility

- The dialog element has `role="dialog"` and `aria-modal="true"`. When the title row is
  rendered, `aria-labelledby` points at the heading. The heading id comes from React
  `useId()`, so stacked modals never share an id. With a custom `header`, the dialog has
  no `aria-labelledby` (there is no rendered title to reference).
- Focus moves into the modal when it opens, stays inside while it is open, and returns to
  the trigger when it closes (`returnFocus`).
- Keyboard: Tab / Shift+Tab cycle through the modal's focusable elements; Escape closes
  the topmost modal when its `closeOnEscape` is true. Buttons are native `<button>` elements.
- The close button has `aria-label="Close modal"` in the built-in modal (themes use
  "Close modal" or "Close").
- A modal without a `title` has no accessible name. Give dialogs a `title` where
  possible.

## Testing

- `src/hooks/useModal.test.tsx`: defaults, `open`/`close`/`closeAll`/`update`, `onOpen` and
  `onClose`, `isOpen` and `openModals`.
- `src/components/Modal/Modal.test.tsx`: rendering, sizes, header/footer variants,
  Escape, stacked modals and Escape, `scrollBehavior: 'outside'`, backdrop click, close
  button, ARIA attributes.
- `src/hooks/useModal.test.tsx` "onClose on every removal": once on repeated `close()`,
  `closeAll()`, `maxVisible` eviction, replacement by the same id, removal through the
  manager.
- `src/adapters/modalLayering.test.tsx`: for the built-in modal and every theme, only the
  topmost modal closes on Escape (also through the provider), outside scrolling, unique
  title ids that resolve to their own heading, the corner close button without a title or
  with a custom header.
- `src/adapters/escapeLayers.test.tsx`: drawers, confirms, prompts and popconfirms share
  the modal Escape stack, so one Escape closes only the topmost layer (built-in components
  and every theme).
- `src/hooks/useFocusTrap.test.tsx`, `src/hooks/useScrollLock.test.tsx`: trapping, initial
  and returned focus, nested traps, counted scroll locks.
- `tests/integration/provider-hooks.test.tsx`: open and close through the provider.
- `src/components/containerParity.test.tsx`: the container passes every option to the theme.
- `src/adapters/parity.test.tsx`: every theme renders those options.
- `tests/e2e/modal.spec.ts`: open, Escape, backdrop click (each also when disabled), focus
  trap, ARIA attributes, footer, closing from an action inside the modal.
- `tests/e2e/accessibility.spec.ts`: `role`, `aria-modal`, `aria-labelledby`, close button
  label, focus moved in on open and returned on close.
- `tests/e2e/adapters.spec.ts`: for every theme, the modal closes on Escape and on an
  outside click.

## Examples

```tsx
import { useModal, VERSION } from 'omnifeedback';

declare function deleteItem(): Promise<void>;
declare function ProfileForm(props: { onDone: () => void }): JSX.Element;

function ModalExamples() {
  const modal = useModal();

  const openSimple = (): void => {
    modal.open({
      title: 'About',
      content: <p>Version {VERSION}</p>,
      centered: true,
    });
  };

  // The id is needed inside the content, so open with an explicit id
  const openForm = (): void => {
    const id = 'edit-profile';
    modal.open({
      id,
      title: 'Edit profile',
      size: 'lg',
      closeOnBackdropClick: false,
      initialFocus: 'input[name="name"]',
      content: <ProfileForm onDone={() => modal.close(id)} />,
    });
  };

  const openWithFooter = (): void => {
    const id = 'delete-item';
    modal.open({
      id,
      title: 'Delete item',
      content: <p>This cannot be undone.</p>,
      footer: (
        <div className="flex justify-end gap-2">
          <button onClick={() => modal.close(id)}>Cancel</button>
          <button
            onClick={async () => {
              await deleteItem();
              modal.close(id);
            }}
          >
            Delete
          </button>
        </div>
      ),
      onClose: () => console.info('delete dialog closed'),
    });
  };

  return (
    <>
      <button onClick={openSimple}>About</button>
      <button onClick={openForm}>Edit profile</button>
      <button onClick={openWithFooter}>Delete</button>
      {modal.isOpen && <span>{modal.openModals.length} modal(s) open</span>}
    </>
  );
}
```

## Limitations

- A second `open()` replaces the open modal unless `maxVisible.modal` is raised.
- `onOpen` runs before the modal is rendered, not after its enter transition.
- `isOpen` stays true until the exit transition has finished.
