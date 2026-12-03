# Design: Prompt Dialog

Status: implemented (since v0.1.0)

## Overview

A prompt is a modal dialog with one input field, the promise-based
counterpart of the browser's `prompt()`. `usePrompt` opens it and returns a
promise that resolves with the entered string, or with `null` when the user
cancels.

```
Confirm (design 07)              Prompt
┌─────────────────────────┐     ┌─────────────────────────┐
│  Delete this file?      │     │  Rename file            │
│                         │     │  ┌───────────────────┐  │
│   [Cancel]  [Delete]    │     │  │ document.pdf      │  │
└─────────────────────────┘     │  └───────────────────┘  │
  resolves: boolean             │   [Cancel]    [Save]    │
                                └─────────────────────────┘
                                  resolves: string | null
```

Source files:

| File | Purpose |
|------|---------|
| `src/hooks/usePrompt.ts` | `usePrompt`, `IUsePromptReturn`, `IPromptShowOptions` |
| `src/components/Prompt/PromptContainer.tsx` | Renders the newest prompt item through a portal |
| `src/components/Prompt/Prompt.tsx` | Built-in dialog (no adapter) |
| `src/components/Prompt/AdapterPrompt.tsx` | Bridge that drives an adapter's controlled `PromptComponent` |
| `src/components/Prompt/validation.ts` | `validatePromptValue`, shared by both paths |
| `src/core/types.ts` | `IPromptOptions`, `PromptInputType` |

## API

### `usePrompt` (`IUsePromptReturn`)

Also available as `useFeedback().prompt`. Must be called inside a
`FeedbackProvider`; it throws otherwise.

| Member | Signature | Description |
|--------|-----------|-------------|
| `show` | `(options: IPromptShowOptions) => Promise<string \| null>` | Opens a prompt with full options. |
| `text` | `(title: string, options?: Partial<IPromptShowOptions>) => Promise<string \| null>` | `inputType: 'text'`. |
| `textarea` | same as `text` | `inputType: 'textarea'`, `rows: 4` unless given. |
| `email` | same as `text` | `inputType: 'email'`. |
| `password` | same as `text` | `inputType: 'password'`. |
| `number` | `(title: string, options?: Partial<IPromptShowOptions>) => Promise<number \| null>` | `inputType: 'number'`; resolves with `parseFloat(value)`, or `null` on cancel or when the value is not a number. |
| `close` | `() => void` | Removes every open prompt; their promises resolve with `null`. |
| `isOpen` | `boolean` | Whether a prompt opened by this hook instance is pending. |

`IPromptShowOptions` is `IPromptOptions` without `onConfirm` and `onCancel`;
the hook supplies those.

### Options (`IPromptOptions`)

| Option | Type | Default (via `usePrompt`) | Description |
|--------|------|---------------------------|-------------|
| `title` | `string` | required | Dialog title. |
| `description` | `string` | none | Text below the title. |
| `inputType` | `'text' \| 'password' \| 'email' \| 'number' \| 'url' \| 'tel' \| 'textarea'` | `'text'` | Input kind; `textarea` renders a `<textarea>`. |
| `placeholder` | `string` | none | Input placeholder. |
| `defaultValue` | `string` | `''` | Initial value. |
| `label` | `string` | none | Label above the input; shows `*` when `required`. |
| `confirmText` | `string` | `'OK'` | Confirm button text. |
| `cancelText` | `string` | `'Cancel'` | Cancel button text. |
| `required` | `boolean` | `false` | Empty or whitespace-only values fail validation. |
| `minLength` | `number` | none | Minimum length. |
| `maxLength` | `number` | none | Maximum length; also set on the input and shown as a counter. |
| `pattern` | `RegExp` | none | The value must match. |
| `validate` | `(value: string) => string \| true` | none | Returns `true` when valid, otherwise the error message. |
| `icon` | `ReactNode` | none | Icon above (built-in) or next to (themes) the title. |
| `rows` | `number` | `4` | Rows of a textarea. |
| `autoFocus` | `boolean` | `true` | Focus the input when the dialog opens. |
| `selectOnFocus` | `boolean` | `false` | Select the default value when focused. |
| `id`, `priority`, `className`, `style`, `testId`, `data` | from `IBaseFeedbackOptions` | | `className` and `style` go to the dialog panel. |

## Behaviour

### Promise lifecycle

1. `show` adds a `prompt` item to the store with the defaults above, then the
   caller's options, then its own `onConfirm` / `onCancel`.
2. Confirm (after validation passes) resolves the promise with the value and
   removes the item. Cancel resolves with `null` and removes the item.
3. The hook also listens for `feedback:removed`. If the item is removed from
   elsewhere (`close()`, `manager.removeAll('prompt')`), the promise resolves
   with `null`. A promise resolves exactly once.

### Display

- `PromptContainer` renders only the newest prompt item, in a positioned
  wrapper on `Z_INDEX.PROMPT` (9500, above modals and popconfirms), through a
  portal into `document.body`. Older prompts stay in
  the store with their promises pending and reappear when the newer one
  closes.
- While a prompt is shown, the container sets `overflow: hidden` on
  `document.body` and restores the previous value afterwards.
- Each prompt is keyed by its id, so its input state starts fresh.
- With an adapter, the container renders `AdapterPrompt`, which owns the
  value and error state and passes the theme's `PromptComponent` a controlled
  input (`value`, `onValueChange`, `error`). `description` is passed as
  `message`; `label`, `icon`, `rows`, `autoFocus`, `selectOnFocus`,
  `maxLength`, `required`, `placeholder`, `defaultValue`, `className` and
  `style` are passed through. Every theme therefore receives every option the
  built-in dialog supports.

### Validation

`validatePromptValue` runs when the user confirms, in this order, and stops at
the first failure:

| Rule | Message |
|------|---------|
| `required` | `This field is required` |
| `minLength` | `Must be at least N characters` |
| `maxLength` | `Must be at most N characters` |
| `pattern` | `Invalid format` |
| `validate` | the string it returns |

The error is shown below the input and cleared on the next change. The same
function runs in the built-in dialog and in `AdapterPrompt`, so validation is
identical under every theme. A `pattern` with the `g` or `y` flag keeps
`lastIndex` between calls; use a regular expression without those flags.

### Keyboard and pointer

- Enter in a single-line input confirms (runs validation). In a textarea,
  Enter inserts a new line.
- Escape cancels, through `useEscapeLayer`: prompts share one layer stack
  with modals, drawers, sheets, confirms and popconfirms, and only the
  topmost open layer reacts, so one Escape closes one layer. The built-in
  dialog registers for Escape only when it has an `onCancel` (always the case
  through `usePrompt`).
- A click on the backdrop cancels; a click inside the panel does not.

### Built-in `Prompt` component

`Prompt` and `IPromptProps` (`IPromptOptions` plus `status: FeedbackStatus`)
are exported for standalone use. When used directly, its own defaults apply
(`confirmText 'OK'`, `cancelText 'Cancel'`, `rows 4`, `autoFocus true`). If
`onConfirm` returns a promise, the inputs and buttons are disabled and the
confirm button reads `Processing...` until it settles. Through `usePrompt`,
`onConfirm` resolves synchronously, so that state is not visible.

## Accessibility

Built-in dialog:

- The overlay has `role="dialog"`, `aria-modal="true"` and
  `aria-labelledby` pointing at the title.
- The `<label>` is linked to the input with `htmlFor`.
- An invalid input has `aria-invalid="true"` and `aria-describedby` pointing
  at the error message, which has `role="alert"`.
- `useFocusTrap` keeps Tab and Shift+Tab inside the panel while the dialog
  is visible and pulls focus back if it leaves. The first focus goes to the
  input when `autoFocus` is set, otherwise to the panel itself
  (`tabIndex={-1}`), so the input is not focused against the caller's wish.
- With `autoFocus` and `selectOnFocus`, the default value is selected 50 ms
  after opening.

- Element ids (title, input, error) are derived from the `testId`, which
  `PromptContainer` always sets (`prompt-<id>`), so they are unique per
  prompt.

Themes: every theme's `PromptComponent` also uses `useFocusTrap`, handles
Escape through `useEscapeLayer`, and takes its title, input and error ids
from `useId`. Markup and roles otherwise come from the theme.

## Testing

- `src/hooks/usePrompt.test.tsx`: store item and defaults, `isOpen`, each
  shorthand, `close`, resolve on confirm and cancel, `number` parsing and
  invalid numbers, the error outside a provider.
- `src/components/Prompt/Prompt.test.tsx`: rendering (label, required
  marker, description), input types and textarea rows, confirm, cancel and
  Enter, every validation rule, ARIA attributes, visibility states, the focus
  trap (Tab wraps to the input, focus is pulled back) and `autoFocus: false`.
  Backdrop clicks are not covered here.
- `src/adapters/escapeLayers.test.tsx`: for every theme and the built-in
  dialog, Escape closes only the topmost layer when a prompt is stacked with
  other overlays.
- `src/components/Prompt/validation.test.ts`: rule order and messages.
- `src/components/Prompt/AdapterPrompt.test.tsx`: through a provider with an
  adapter, the theme prompt renders title, message and defaults, resolves
  with the typed value, shows validation errors without resolving, and
  resolves with `null` on cancel.
- `src/adapters/adapters.test.tsx`: each theme's prompt.
- `tests/e2e/adapters.spec.ts` and `tests/e2e/parity.spec.ts`: in a real
  browser under every theme, the prompt validates and resolves with the typed
  value, and shows its label and textarea rows.

## Examples

```tsx
import { usePrompt, useFeedback } from 'omnifeedback';

function FileActions({ renameFile }: { renameFile: (name: string) => Promise<void> }) {
  const prompt = usePrompt();

  const handleRename = async (): Promise<void> => {
    const name = await prompt.text('Rename file', {
      defaultValue: 'document.pdf',
      selectOnFocus: true,
      required: true,
      confirmText: 'Save',
    });
    if (name !== null) {
      await renameFile(name);
    }
  };

  return <button onClick={() => void handleRename()}>Rename</button>;
}

function ProjectCreator({ existing }: { existing: string[] }) {
  const { prompt } = useFeedback();

  const handleCreate = async (): Promise<void> => {
    const slug = await prompt.show({
      title: 'New project',
      description: 'Lowercase letters, digits and dashes.',
      label: 'Project slug',
      placeholder: 'my-project',
      required: true,
      minLength: 3,
      maxLength: 50,
      pattern: /^[a-z0-9-]+$/,
      validate: (value) => (existing.includes(value) ? 'This name is taken' : true),
      confirmText: 'Create',
    });
    if (slug !== null) {
      console.log('create', slug);
    }
  };

  const handleQuantity = async (): Promise<void> => {
    const quantity = await prompt.number('Quantity', {
      defaultValue: '1',
      validate: (value) => {
        const n = Number(value);
        return n >= 1 && n <= 100 ? true : 'Enter a number from 1 to 100';
      },
    });
    if (quantity !== null) {
      console.log('quantity', quantity);
    }
  };

  const handleFeedback = async (): Promise<void> => {
    const text = await prompt.textarea('Your feedback', { rows: 5, maxLength: 500 });
    if (text) {
      console.log('feedback', text);
    }
  };

  return (
    <>
      <button onClick={() => void handleCreate()}>New project</button>
      <button onClick={() => void handleQuantity()}>Set quantity</button>
      <button onClick={() => void handleFeedback()}>Send feedback</button>
    </>
  );
}
```

## Limitations

- `isOpen` is local to the hook instance. When one instance opens several
  prompts, it becomes `false` as soon as the first of them settles.
- `validate` is synchronous. The adapter contract allows an async `validate`
  prop, but `AdapterPrompt` does not pass one; validation always runs in the
  bridge.
- Validation messages are English and cannot be changed, except through
  `validate`.
