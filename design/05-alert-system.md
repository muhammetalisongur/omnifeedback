# Design: Alert System

Status: implemented (since v0.1.0)

## Overview

Alerts are messages in the normal document flow, not floating above it. They stay until
they are dismissed unless a duration is given, and can carry a title, an icon and action
buttons.

| | Alert | Toast |
|---|---|---|
| Placement | In the page flow, where `AlertContainer` is rendered | Fixed, portalled, in a screen corner or edge |
| Default lifetime | Until dismissed (`duration: 0`) | 4000 ms |
| Actions | Any number of buttons | One action |
| Typical use | Page- or form-level status that should stay visible | Short confirmation of something that just happened |

| Piece | File |
|---|---|
| `useAlert()` hook | `src/hooks/useAlert.ts` |
| `Alert` (built-in component) | `src/components/Alert/Alert.tsx` |
| `AlertContainer` | `src/components/Alert/AlertContainer.tsx` |
| Icons (`CheckCircleIcon`, `XCircleIcon`, `ExclamationTriangleIcon`, `InformationCircleIcon`, `XMarkIcon`) | `src/components/Alert/icons.tsx` |
| Options | `IAlertOptions`, `IAlertAction`, `AlertActionVariant` in `src/core/types.ts` |
| Theme contract | `IAdapterAlertProps` in `src/adapters/types.ts` |

`FeedbackProvider` renders an `AlertContainer` after its children (`renderAlerts`,
default `true`). `useAlert()` and `useFeedback().alert` return the same API.

## API

### useAlert

```ts
interface IUseAlertReturn {
  show: (options: IAlertOptions) => string;
  success: (message: string, options?: Partial<IAlertOptions>) => string;
  error: (message: string, options?: Partial<IAlertOptions>) => string;
  warning: (message: string, options?: Partial<IAlertOptions>) => string;
  info: (message: string, options?: Partial<IAlertOptions>) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
  update: (id: string, options: Partial<IAlertOptions>) => void;
  alerts: IAlertItem[];   // alerts in the store, oldest first
}
```

- `show(options)` applies the defaults below and returns the id. The variant shortcuts set
  `variant`; values in `options` override it.
- `dismiss(id)` calls `manager.dismiss(id)`: the alert's `onDismiss` runs once, then the
  alert is removed. A second call on an alert that is already closing does nothing.
- `dismissAll()` removes every alert without calling `onDismiss`.
- `update(id, options)` merges options into a live alert. A new `duration` restarts
  auto-dismiss from the update (`0` keeps the alert).

The hook throws when used outside `FeedbackProvider`.

### IAlertOptions

Base options (`id`, `priority`, `className`, `style`, `data`, `testId`) are described in
`design/01-core-architecture.md`. Defaults are those applied by `show()`.

| Option | Type | Default | Meaning |
|---|---|---|---|
| `message` | `string` | required | Body text |
| `title` | `string` | none | Heading above the message |
| `variant` | `'default' \| 'success' \| 'error' \| 'warning' \| 'info'` | `'default'` | Colors and default icon |
| `dismissible` | `boolean` | `true` | Show the close button |
| `icon` | `ReactNode` | variant icon | Replaces the variant icon |
| `hideIcon` | `boolean` | `false` | Render no icon |
| `duration` | `number` (ms) | `0` | Auto-dismiss after this time; `0` keeps the alert |
| `actions` | `IAlertAction[]` | none | Buttons under the message, in order |
| `onDismiss` | `() => void` | none | Called once on an explicit dismissal: the close button or `dismiss(id)` (see Dismissal) |
| `bordered` | `boolean` | `true` | Draw a border |
| `filled` | `boolean` | `false` | Stronger background tint |

```ts
interface IAlertAction {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'link';   // built-in style: 'link' when omitted
}
```

### AlertContainer (exported)

| Prop | Default | Meaning |
|---|---|---|
| `gap` | `12` | Space between alerts in px |
| `className` | none | Classes on the container |
| `maxAlerts` | `5` | Alerts rendered (the oldest ones first) |
| `testId` | none | `data-testid` of the container |

The container renders nothing when there are no alerts.

## Behaviour

### Placement

`AlertContainer` is not portalled. It renders a vertical list where it sits in the React
tree. The container that `FeedbackProvider` mounts therefore appears after the provider's
children, which is usually the end of the page. To show alerts in a specific place (for
example above a form), turn the provider's container off and render your own:

```tsx
<FeedbackProvider renderAlerts={false}>
  ...
  <AlertContainer className="mb-4" />
  ...
</FeedbackProvider>
```

With `renderAlerts` left on, an extra `AlertContainer` would show every alert twice.
All containers show the same global list of alerts; there is no per-container scoping.

### Lifecycle and limits

`show()` adds the alert; it goes `entering` at once and `visible` after 200 ms. With
`duration > 0` the manager removes it after `duration + 200` ms. The built-in alert fades
in while sliding down 0.5 rem, and reverses that when removed (200 ms).

The manager keeps at most five alerts (`maxVisible.alert = 5`); adding a sixth removes the
oldest. `AlertContainer` independently renders at most `maxAlerts`.

### Dismissal

Toasts, alerts and banners share one `onDismiss` rule: it is called once, and only when
the alert is dismissed on purpose, by its close button (built-in or theme) or by
`dismiss(id)`. Both go through `manager.dismiss(id)`. It is not called on auto-dismiss
(`duration`), `dismissAll()`, `maxVisible` eviction, or replacement by an alert with the
same `id`.

### Built-in Alert

- Layout: optional icon, then title (`<h3>`), message (`<p>`) and an action row, then the
  close button at the end.
- Variant colors: tinted background, border and text in gray (`default`), green, red,
  yellow or blue; `filled` uses a stronger tint of the same color.
- Default icons: check circle (success), x circle (error), exclamation triangle (warning),
  information circle (info and default).
- Actions: `primary` is a tinted pill button, `secondary` an outlined button, `link` (or
  no variant) an underlined text button.

### Themes (adapters)

With an adapter, the container renders `adapter.AlertComponent` with `message`,
`variant`, `dismissible`, `status`, `onRequestDismiss`, and, when set, `title`, `icon`,
`hideIcon`, `actions`, `bordered`, `filled`, `className`, `style` and `testId`.

## Accessibility

- Each alert has `role="alert"`, so screen readers announce it when it is inserted. Use
  alerts for information that warrants an immediate announcement; for passive status, a
  plain element in the page is more appropriate.
- The container is a landmark: `role="region"` with `aria-label="Alerts"`.
- The close button is a native `<button>` with `aria-label="Dismiss"` (the Ant Design
  theme uses "Close alert"). Action buttons are native `<button>` elements, so Tab, Enter
  and Space work without extra handling.
- The built-in icons are `aria-hidden`. Variant is shown by color and icon only, so state
  it in the `title` or `message` when it matters (for example "Error: ...").
- Alerts do not take focus.

## Testing

- `src/hooks/useAlert.test.tsx`: defaults, variant shortcuts, `dismiss` with `onDismiss`
  (once, also when called twice), `dismissAll`, `update`, auto-dismiss, the `alerts`
  list, and that auto-dismiss and `dismissAll` do not call `onDismiss`.
- `src/components/Alert/Alert.test.tsx`: rendering, variants, icons and `hideIcon`, close
  button, actions, `bordered` and `filled`, status transitions.
- `src/components/containerParity.test.tsx`: the container passes every option to the theme.
- `src/adapters/parity.test.tsx`: every theme renders those options.
- `src/adapters/adapters.test.tsx`: alerts rendered by each theme.

## Examples

```tsx
import { useAlert } from 'omnifeedback';

declare function retryUpload(): Promise<void>;

function AlertExamples() {
  const alert = useAlert();

  const showSaved = (): void => {
    alert.success('Your changes have been saved.', { duration: 5000 });
  };

  const showError = (): void => {
    alert.error('The file could not be uploaded.', {
      title: 'Upload failed',
      filled: true,
      actions: [
        { label: 'Retry', variant: 'primary', onClick: () => void retryUpload() },
        { label: 'Details', variant: 'link', onClick: () => window.open('/help/uploads') },
      ],
    });
  };

  // Alert that can only be closed through its own action
  const showTerms = (): void => {
    const id = 'terms-updated';
    alert.show({
      id,
      variant: 'info',
      title: 'Terms updated',
      message: 'Please review the new terms of service.',
      dismissible: false,
      actions: [{ label: 'I have read them', onClick: () => alert.dismiss(id) }],
      onDismiss: () => console.info('terms acknowledged'),
    });
  };

  return (
    <>
      <button onClick={showSaved}>Save</button>
      <button onClick={showError}>Upload</button>
      <button onClick={showTerms}>Terms</button>
      <p>{alert.alerts.length} alert(s) shown</p>
    </>
  );
}
```

## Limitations

- All `AlertContainer` instances render the same global list; alerts cannot be targeted
  at one container.
- Items added with `manager.add('alert', ...)` instead of the hook skip the hook's
  defaults: they auto-dismiss after `defaultDuration` (4000 ms), and a theme receives
  `variant: 'info'` and `dismissible: false` when those options are missing.
