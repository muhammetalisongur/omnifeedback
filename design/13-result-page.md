# Design: Result Page

Status: implemented (since v0.1.0)

## Overview

`Result` shows the outcome of an operation: a payment that went through, a
form that failed, an HTTP error page. It renders a status icon, a title, an
optional description, action buttons and optional extra content.

There are two ways to show a result:

- **Declarative:** render the `Result` component inline, where the outcome
  belongs (a page or a section).
- **Imperative:** call `useResult()` (or `useFeedback().result`). The hook
  adds a `result` item to the feedback store, and `ResultContainer`, mounted
  by `FeedbackProvider`, shows it as a full-screen overlay.

Result follows the provider's theme. Inside a `FeedbackProvider` with an
`adapter`, `Result` renders the adapter's `ResultComponent`; without a provider
or without an adapter, it renders its built-in Tailwind markup. It does not
require a provider.

Use `Empty` (design 12) when there is simply no data; use `Result` when an
operation has finished.

Source files:

| File | Purpose |
|------|---------|
| `src/components/Result/Result.tsx` | `Result` component (built-in markup and adapter path) |
| `src/components/Result/types.ts` | `IResultProps`, `IResultAction`, `ResultSize`, `IResultStatusConfig` |
| `src/components/Result/icons.tsx` | Status icons and the action spinner |
| `src/components/Result/ResultContainer.tsx` | `ResultContainer`: overlay renderer for `useResult` items, mounted by `FeedbackProvider` |
| `src/adapters/shared/ResultActionContent.tsx` | Spinner/icon/label of a theme's action button and its disabled/busy state, shared by the six themes |
| `src/hooks/useResult.ts` | `useResult` hook |
| `src/core/types.ts` | `ResultStatus`, `IResultOptions`, `IResultActionOptions` |

## API

All names below are exported from `'omnifeedback'`.

### `Result` props (`IResultProps`)

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `status` | `ResultStatus` | required | `'success' \| 'error' \| 'info' \| 'warning' \| '404' \| '403' \| '500'` |
| `title` | `string` | required | Main heading. |
| `description` | `string` | none | Text below the title. |
| `icon` | `ReactNode` | status icon | Replaces the status icon. |
| `primaryAction` | `IResultAction` | none | Primary button. |
| `secondaryAction` | `IResultAction` | none | Secondary button. |
| `extraActions` | `IResultAction[]` | none | Further actions, rendered as links. |
| `extra` | `ReactNode` | none | Content below the actions. |
| `size` | `'sm' \| 'md' \| 'lg'` (`ResultSize`) | `'md'` | Spacing and text size, in the built-in markup and in every theme. |
| `className` | `string` | none | Extra classes. |
| `style` | `CSSProperties` | none | Inline style. |
| `testId` | `string` | none | `data-testid`; parts get `-icon`, `-title`, `-description`, `-actions`, `-primary-action`, `-secondary-action`, `-extra-actions`, `-extra-action-<n>`, `-extra`. |

`Result` forwards a ref to its root `<div>`.

### `IResultAction`

```typescript
interface IResultAction {
  label: string;
  onClick: () => void;
  /** Shows a spinner instead of the icon and disables the button */
  loading?: boolean;
  disabled?: boolean;
  /** Rendered before the label */
  icon?: ReactNode;
}
```

### `useResult` (`IUseResultReturn`)

Also available as `useFeedback().result`. Must be called inside a
`FeedbackProvider`; it throws otherwise.

| Method | Signature | Description |
|--------|-----------|-------------|
| `success` / `error` / `info` / `warning` | `(options: IResultShowOptions) => string` | Adds a `result` item with that status; returns its id. |
| `show` | `(status: ResultStatus, options: IResultShowOptions) => string` | Adds a `result` item with any status. |
| `hide` | `(id: string) => void` | Removes one item. |
| `hideAll` | `() => void` | Removes all `result` items. |
| `isVisible` | `(id: string) => boolean` | Whether the item is in the store and not removed. |

`IResultShowOptions` has `title`, `description`, `icon`, `primaryAction`,
`secondaryAction`, `extra`, `size`, `onClose` and `id`. It has no
`extraActions`. `onClose` is called when the user closes the overlay with the
close button or Escape (see Imperative results).

`FeedbackProvider` takes `renderResults?: boolean` (default `true`); with
`false` it does not mount `ResultContainer`, so `useResult` items are stored
but not shown.

## Behaviour

### Built-in markup (no adapter)

- Layout: a centred column with the icon in a round tinted badge, an `<h1>`
  title, the description, a row with the primary and secondary buttons, a row
  of link-style extra actions, then `extra` in a `max-w-md` box.
- Status colours: green for `success`, red for `error`, `403` and `500`, blue
  for `info`, yellow for `warning`, grey for `404`. Each has a `dark:` variant.
- Sizes:

  | Size | Container | Icon | Title | Description |
  |------|-----------|------|-------|-------------|
  | `sm` | `py-8 px-4` | `w-10 h-10` | `text-lg` | `text-sm` |
  | `md` | `py-12 px-6` | `w-14 h-14` | `text-xl` | `text-base` |
  | `lg` | `py-16 px-8` | `w-[4.5rem] h-[4.5rem]` | `text-2xl` | `text-lg` |

- An action with `loading: true` shows a spinner in place of its icon and is
  disabled. When `disabled` is set explicitly it decides the disabled state,
  so `{ loading: true, disabled: false }` shows the spinner on a clickable
  button.
- The root carries `data-result-status` and `data-omnifeedback`.

### With an adapter

`Result` wraps the adapter's `ResultComponent` in a `display: contents`
element (which holds the ref and `data-omnifeedback`) and maps its props to
`IAdapterResultProps`:

| `Result` prop | Adapter prop |
|---------------|--------------|
| `status` | `resultStatus` (`status` is always `'visible'`) |
| `title`, `icon`, `extra`, `size`, `className`, `style`, `testId` | same name |
| `description` | `subtitle` |
| `primaryAction` | `actions[]` entry, `variant: 'primary'` |
| `secondaryAction` | `actions[]` entry, `variant: 'secondary'` |
| `extraActions` | `actions[]` entries, `variant: 'ghost'` |
| action `loading`, `disabled`, `icon` | same fields on each `actions[]` entry |

`size` and the `loading`, `disabled` and `icon` fields of each action are
passed to the theme only when set (`pickDefined`), so every theme supports
every option of the built-in markup. In `IAdapterResultProps`, `size` is
`AdapterResultSize` (`'sm' | 'md' | 'lg'`, default `'md'`), and the adapter
`IResultAction` has optional `loading`, `disabled` and `icon`.

Each theme draws the result in its own look and follows the same rules:

- `size` changes the container padding and the title size; the root carries
  `data-result-size`. `md` is the theme's original look.
- A loading action shows a spinner (`data-result-action-spinner`) in place of
  its icon, has `aria-busy="true"`, and is disabled unless `disabled` is set
  explicitly (`disabled ?? loading`, as in the built-in markup).
- A disabled action has the `disabled` attribute.
- An action icon is rendered before the label.
- `ghost` actions (from `extraActions`) get the theme's link style.

### Imperative results (`useResult`)

`useResult` methods add a `result` item with the given status and options and
return its id. `ResultContainer` renders each item that is not removed:

- In a portal on `document.body`, as a `fixed inset-0` overlay with a dimmed
  backdrop and a centred panel (`max-w-lg`, scrolls when taller than the
  screen).
- On `Z_INDEX.RESULT` (9600) plus the item's stack index: above modals,
  drawers, sheets and confirm and prompt dialogs (`Z_INDEX.CONFIRM`, 9500),
  which often trigger a result, and below loading overlays and toasts.
- Inside the panel it renders the `Result` component, so the theme's
  `ResultComponent` is used when the provider has an adapter and the built-in
  markup otherwise. All options pass through (`className`, `style` and
  `testId` included; the overlay gets `<testId>-overlay`, default
  `result-<id>`).
- The panel traps focus and the page scroll is locked while the result is
  open.
- A close button (`aria-label="Close"`, `<testId>-close`) and Escape close
  the result: `onClose` is called, then the item is removed with the usual
  exit animation. Escape goes through `useEscapeLayer`, the stack shared by
  every overlay: only the topmost open layer reacts, so with several results
  only the top one closes, and a modal, drawer or sheet underneath stays
  open.
- Clicking a primary or secondary action calls its `onClick` and then closes
  that result, without calling `onClose` (the action was the user's answer).

`hide(id)` and `hideAll()` remove items; `isVisible(id)` reports whether an
item is still in the store.

### Server components

The built module starts with `'use client'`. `Result` reads the provider
context through `useAdapter`, so it renders on the client side of the
boundary. Action handlers are functions and must come from a client component.

## Accessibility

- Built-in markup: `role="alert"` for `error` and `500`, `role="status"` for
  every other status, both with `aria-live="polite"`.
- The title is an `<h1>`, since Result is usually the main content of a page.
  When it is used inside a section, keep the page's heading order in mind.
- The built-in status icons have `aria-hidden="true"`. A custom `icon` is
  rendered as given.
- Actions are native `<button type="button">` elements; disabled actions use
  the `disabled` attribute.
- Under an adapter, roles and markup come from the theme's `ResultComponent`.
- The `useResult` overlay panel is a `role="dialog"` with `aria-modal="true"`
  and `aria-label` set to the title; focus is trapped inside it and returns
  to the previous element when it closes.

## Testing

- `src/components/Result/Result.test.tsx`: all seven statuses, content,
  actions (including loading and disabled), extra content, sizes, ARIA roles,
  `className` and `style`.
- `src/components/standaloneAdapter.test.tsx`: `Result` inside a provider with
  an adapter renders the adapter component with the mapped props.
- `src/adapters/adapters.test.tsx`: every theme's `ResultComponent` renders
  each status.
- `src/hooks/useResult.test.tsx`: the hook adds, removes and reports `result`
  items in the store.
- `src/components/Result/ResultContainer.test.tsx`: with and without an
  adapter, `useResult().success` renders a fixed overlay in a portal; `hide`,
  the close button and Escape remove it and call `onClose`; actions fire and
  close the result; stacked results close top first; options pass through;
  `renderResults={false}` renders nothing.
  A result opened over a modal or a sheet closes alone on Escape (built-in
  and headless).
- `src/adapters/resultSheetParity.test.tsx`: for all six themes, `size`
  changes the output, a loading action is disabled and shows a spinner
  (clickable with `disabled: false`), a disabled action is disabled, the
  action icon comes before the label, and `Result` passes these options to
  the theme.

## Examples

```tsx
import { Result } from 'omnifeedback';

function PaymentSuccess({ orderId, navigate }: { orderId: string; navigate: (to: string) => void }) {
  return (
    <Result
      status="success"
      title="Payment successful"
      description={`Order #${orderId} has been created.`}
      primaryAction={{ label: 'View order', onClick: () => navigate(`/orders/${orderId}`) }}
      secondaryAction={{ label: 'Continue shopping', onClick: () => navigate('/') }}
      extra={<p className="text-sm text-gray-500">A receipt was sent to your e-mail address.</p>}
    />
  );
}

function PaymentFailed({ retry, isRetrying }: { retry: () => void; isRetrying: boolean }) {
  return (
    <Result
      status="error"
      title="Payment failed"
      description="Your card was declined. Try another card."
      primaryAction={{ label: 'Try again', onClick: retry, loading: isRetrying }}
    />
  );
}

function NotFoundPage({ goHome, openSupport }: { goHome: () => void; openSupport: () => void }) {
  return (
    <Result
      status="404"
      size="lg"
      title="Page not found"
      description="The page you are looking for does not exist or has moved."
      primaryAction={{ label: 'Go home', onClick: goHome }}
      extraActions={[{ label: 'Contact support', onClick: openSupport }]}
    />
  );
}
```

Imperative use, inside a `FeedbackProvider`:

```tsx
import { useFeedback } from 'omnifeedback';

function SubmitButton({ submit, goHome }: { submit: () => Promise<void>; goHome: () => void }) {
  const { result } = useFeedback();

  const handleSubmit = async (): Promise<void> => {
    try {
      await submit();
      // Clicking an action closes the result after its onClick runs
      result.success({
        title: 'Request received',
        description: 'We will get back to you within one working day.',
        primaryAction: { label: 'Done', onClick: goHome },
        onClose: goHome,
      });
    } catch (err) {
      result.error({
        title: 'Sending failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        primaryAction: { label: 'Try again', onClick: () => void handleSubmit() },
      });
    }
  };

  return <button onClick={() => void handleSubmit()}>Send</button>;
}
```

## Limitations

- Titles and descriptions are plain strings in `IResultProps`; use `extra` for
  rich content.
- `IResultShowOptions` (the hook) has no `extraActions`; use the component for
  link-style extra actions.
