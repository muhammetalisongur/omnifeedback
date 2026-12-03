# Design: Headless Theme Adapter and the Adapter Contract

Status: implemented in v0.1.0

This document covers two things: the neutral `headlessAdapter` theme, and how
to write a custom adapter against the `IFeedbackAdapter` contract that all six
themes implement.

## Overview

`headlessAdapter` is a neutral Tailwind theme with no borrowed brand: white and
`gray-900` surfaces, `rounded-lg` corners, `blue-600` primary actions, status
colors from the Tailwind palette (`green`, `red`, `yellow`, `blue`),
`bg-black/50` overlays with a light backdrop blur, and full dark mode. It is the
simplest of the six themes and the best starting point for a custom adapter.

What it is not: "headless" here means "no design system", not "unstyled". The
components render styled markup. They do not depend on Headless UI, Radix or
any other library; nothing needs to be installed besides `omnifeedback`,
`react` and `react-dom`.

Without an `adapter`, `FeedbackProvider` renders OmniFeedback's built-in
components, not this theme. The headless theme looks close to them and goes
through the same adapter path as the other five themes.

## Installation and usage

```tsx
import type { ReactNode } from 'react';
import { FeedbackProvider, useToast } from 'omnifeedback';
import { headlessAdapter } from 'omnifeedback/adapters/headless';
import 'omnifeedback/styles.css';

export function AppProviders({ children }: { children: ReactNode }) {
  return <FeedbackProvider adapter={headlessAdapter}>{children}</FeedbackProvider>;
}

export function SaveButton() {
  const toast = useToast();
  return <button onClick={() => toast.success('Saved')}>Save</button>;
}
```

Entry point: `omnifeedback/adapters/headless` (ESM and CJS). It exports
`headlessAdapter` and the 16 components (`HeadlessToast`,
`HeadlessToastContainer`, `HeadlessModal`, `HeadlessLoading`, `HeadlessAlert`,
`HeadlessProgress`, `HeadlessConfirm`, `HeadlessBanner`, `HeadlessDrawer`,
`HeadlessPopconfirm`, `HeadlessSkeleton`, `HeadlessResult`, `HeadlessPrompt`,
`HeadlessSheet`, `HeadlessActionSheet`, `HeadlessConnection`).

## Styling and customisation

Import `omnifeedback/styles.css`, or compile the classes with your own Tailwind
v3 build through `omnifeedback/tailwind-preset` (add
`./node_modules/omnifeedback/dist/**/*.js` to `content`). See
`17-adapter-shadcn.md` for the two options in detail.

**Colors** are fixed Tailwind palette classes; there are no CSS variables to
retune. Restyle single calls with `className` / `style`, or replace components
with a custom adapter (below).

**Dark mode.** Nearly every surface has `dark:` variants (`bg-white
dark:bg-gray-900`, `dark:border-gray-700`, tinted `dark:bg-<color>-900/20`
alerts). In the shipped stylesheet `dark:` applies inside a `.dark` ancestor,
or when the OS prefers dark unless a `.light` ancestor opts out. A toast with
`theme: 'auto'` follows the same rule.

`injectStyles()`, called once by `FeedbackProvider`, adds the `indeterminate`
and `shimmer` keyframes.

## Components

| Component | Look |
|-----------|------|
| Toast | `rounded-lg border shadow-lg p-4` card. Without `theme`: tinted card in the variant color. `light`: white card. `dark`: `gray-900` card. `colored`: solid fill (`green-700`, `red-600`, `yellow-700`, `blue-600`, `gray-800`) with white text. Default outline icon per status (none for `default`), replaced by `icon`; while `loading`, the headless spinner. Underlined action link. |
| ToastContainer | Card-deck stacking and expand on hover. See Limitations. |
| Modal | `rounded-lg shadow-xl` panel on `bg-black/50` with backdrop blur, corner close button when there is no title row; sizes `max-w-sm` to full screen. |
| Loading | Circle-and-arc spinner, plus `dots`, `bars`, `ring`, `pulse`; message in the variant color. |
| Alert | `rounded-lg p-4` with a light tint and border; `filled` uses the `-100` shades. Default outline icons per status. |
| Progress | `gray-200` / `gray-700` track, `h-1` to `h-4`; ring via `ProgressRing`; stripes supported. |
| Confirm | Centered title, message and optional icon; two equal-width `rounded-lg` buttons (`blue-600` or `red-600` confirm). |
| Prompt | `rounded-lg` input with a `blue-500` focus ring, red `*` after the label for `required`. |
| Banner | Solid status bars, purple-to-blue gradient for `announcement`, `gray-100` / `gray-800` for `default`. |
| Drawer | `shadow-xl` panel without radius on a blurred `bg-black/50` overlay. |
| Popconfirm | `rounded-lg border shadow-lg p-4` popover with an arrow; icon only when passed. |
| Skeleton | `gray-200` / `gray-700`; `pulse` or `wave` shimmer. |
| Result | Outline status icons, grey 404/403/500 codes. Supports `size` and per-action `loading`, `disabled` and `icon`. |
| Sheet | `rounded-t-2xl` bottom sheet with a drag handle, at most 90% of the viewport with scrolling content; title accepts any React node. |
| ActionSheet | `rounded-xl` grouped list, `blue-600` rows, `red-600` for destructive items. |
| Connection | Bottom-center pill, green online, red offline. |

## Theme-specific behaviour and defaults

- Overlays: `bg-black/50` with `backdrop-blur-sm` on Modal, Confirm, Prompt
  and Drawer; Sheet and ActionSheet without blur. A drawer's `overlayOpacity`
  sets `rgba(0, 0, 0, <opacity>)` and keeps the blur; `overlay: false` removes
  the overlay.
- Loading overlay: `rgba(0, 0, 0, backdropOpacity)` (hook default 0.5), blurred
  by `blurAmount` (default `4px`) when `blur` is set.
- Toast `showLeftBorder` adds a 4px accent in the variant color and is off
  unless set. The countdown bar is the shared `ToastProgressBar`.
- Popconfirm: default `offset` 8px, flips to the opposite side when the
  requested side overflows the viewport, clamps to an 8px margin, repositions on
  scroll and resize, cancels on a pointer-down outside unless
  `closeOnClickOutside: false`.

## Accessibility

- Modal, Drawer, Prompt, Sheet and ActionSheet: `role="dialog"`,
  `aria-modal="true"`. Confirm and Popconfirm: `role="alertdialog"`.
- Focus trap (`useFocusTrap`) and scroll lock (`useScrollLock`, off with
  `preventScroll: false`) on Modal, Drawer, Confirm, Prompt, Sheet and
  ActionSheet. Modal and Drawer honour `initialFocus` and `returnFocus`.
- Escape closes only the topmost open overlay (a shared layer stack), so one
  key press closes one layer; Modal and Drawer only when `closeOnEscape`.
- Popconfirm traps focus while open and returns it to the trigger.
- Title, description and error ids come from `useId`, so several dialogs can
  be open at once. Sheet is labelled by its title; ActionSheet by its title
  and description.
- Banner: `role="alert"` for `warning` and `error`, `role="status"` otherwise.
- Toast: `role="alert"` with `aria-live`. Loading: `role="status"`,
  `aria-busy`. Progress: `role="progressbar"`. Dismiss buttons are labelled.

## Testing

Covered by the suites that run over all six themes: `src/adapters/adapters.test.tsx`,
`src/adapters/parity.test.tsx`, `src/adapters/resultSheetParity.test.tsx`,
`src/components/containerParity.test.tsx`, and Playwright in Chromium with
`?adapter=headless` (`tests/e2e/adapters.spec.ts`, `tests/e2e/parity.spec.ts`).

## Limitations

- Confirm and Prompt always cancel on a backdrop click.
- `HeadlessToastContainer` and `HeadlessConnection` are exported for standalone
  use but are not part of the adapter contract, and the provider never
  renders them: OmniFeedback positions and stacks toasts itself, and
  `useConnection` reports through `HeadlessBanner`. Render them directly when
  you want a theme-styled toast stack or a connection indicator of your own.

---

## Writing a custom adapter

### The contract

`IFeedbackAdapter` (`src/adapters/types.ts`; the type and every
`IAdapter*Props` are exported from `omnifeedback`) is a plain object:

| Member | Used by the library |
|--------|---------------------|
| `name`, `version` | Identification only. |
| `ToastComponent` | Every toast, wrapped by `AdapterToastFrame`. While `loading` is true it must show a spinner marked `data-of-toast-spinner` instead of the variant icon (unless `icon` is set) and set `aria-busy="true"`. |
| `ModalComponent`, `ConfirmComponent`, `DrawerComponent`, `PopconfirmComponent`, `LoadingComponent`, `AlertComponent`, `ProgressComponent`, `BannerComponent` | The matching provider containers. `BannerComponent` also shows the `useConnection` banners. |
| `PromptComponent` | Rendered as a controlled component by `AdapterPrompt`. |
| `SheetComponent` | Bottom sheets (`useSheet().open` and `confirm`). |
| `ActionSheetComponent` | `useSheet().showActions` action sheets. |
| `SkeletonComponent` | `<Skeleton>` inside a provider with an adapter. |
| `ResultComponent` | `<Result>` inside a provider with an adapter, and `useResult` through its provider-mounted container. |
| `injectStyles()` | Called once when `FeedbackProvider` mounts. Must be idempotent and return early when `document` is undefined. |

The contract has no toast container and no connection component: the
provider positions toasts itself and shows connection changes as banners.
Every theme still exports its own `…ToastContainer` and `…Connection`
(for example `HeadlessToastContainer`, `HeadlessConnection`, typed by
`IAdapterToastContainerProps` and `IAdapterConnectionProps`) for standalone
use.

### What the provider renders, and what the theme draws

Behaviour lives in the containers, so it is the same for every theme. A theme
only draws:

- **Toasts.** The built-in toast container positions, stacks and limits toasts
  (`toastPosition`, `toastGap`, `toastStacked`, `toastMaxVisible`) for every
  theme; the theme only draws single toasts. `AdapterToastFrame`
  runs the timer, pauses on hover (`pauseOnHover`) and while the tab is hidden
  (`pauseOnFocusLoss`), dismisses when time runs out, resolves `theme: 'auto'`
  to `light` or `dark`, and passes `progress` (`duration`, `paused`,
  `position`, optional `color`) when `showProgress` is on. The theme draws the
  bar with `ToastProgressBar`.
- **Drawer `push`.** `AdapterDrawerFrame` moves the page with
  `useDrawerPush`; the theme never sees `push`.
- **Prompt.** `AdapterPrompt` owns the value, runs validation and passes
  `value`, `onValueChange` and `error`.
- **Lifecycle.** Every component gets `status` (`'entering'`, `'visible'`,
  `'exiting'`) and animates from it. The manager removes an item after its exit
  duration (`exitAnimationDuration`, default 150 ms); a toast may call
  `onRemove` when its exit animation ends.

### Option rules

1. **Honour every prop.** Each prop of an `IAdapter*Props` interface must change
   the output or the behaviour. An ignored option is a bug.
2. **Absent means "theme default".** Containers pass a visual option only when
   the caller set it (`showLeftBorder`, toast `theme`, `overlayOpacity`,
   `offset`, ...), or with the value the hook fills in (Alert
   `bordered: true`, `filled: false`; Banner `sticky`, `fullWidth`,
   `centered`: `true`). Destructure optional props with the theme's own
   defaults.
3. **Do not reimplement container behaviour** (timers, push, validation,
   stacking).
4. **Use the shared building blocks**, exported from `omnifeedback`:
   - `ToastProgressBar` for `progress`: Web Animations API countdown that
     pauses without restarting; pass the theme's color class as
     `colorClassName`, the caller's `color` overrides it. It sets the
     `data-of-toast-progress` and `data-paused` attributes the tests read.
   - `ProgressRing` for `type: 'circular'`: pass the theme's stroke, track and
     text classes; handles `indeterminate`, `size`, `showPercentage`, `label`
     and `color`.
   - `useFocusTrap(ref, { enabled, initialFocus, returnFocus })` and
     `useScrollLock(enabled)` for dialogs.
   - `useEscapeLayer(active, closeOnEscape, onRequestClose)` for Escape:
     only the topmost open layer closes, across the library's overlays and
     yours. Traps from `useFocusTrap` nest the same way.
5. **Accessibility**: `role="dialog"` / `"alertdialog"` with `aria-modal`,
   Escape handling, `useId`-based ids for titles and descriptions, labelled
   close buttons, `role="alert"` and `aria-live` on toasts,
   `role="progressbar"` with value attributes. Register overlays with
   `useEscapeLayer` (step 4) so one Escape closes only the topmost overlay; a
   custom overlay that listens on `document` itself does not take part in that
   stack.
6. **CSS**: classes a custom adapter uses are not in `omnifeedback/styles.css`
   unless one of the built-in themes also uses them. Compile them with the app's
   own Tailwind build (add the adapter's files to `content`), or use plain CSS.

### Example: replace one component

Start from an existing theme and override what differs:

```tsx
import { memo } from 'react';
import type { IAdapterAlertProps, IFeedbackAdapter } from 'omnifeedback';
import { headlessAdapter } from 'omnifeedback/adapters/headless';

type Variant = IAdapterAlertProps['variant'];

const LIGHT: Record<Variant, string> = {
  default: 'bg-gray-50 text-gray-900 border-gray-300',
  success: 'bg-emerald-50 text-emerald-900 border-emerald-400',
  error: 'bg-rose-50 text-rose-900 border-rose-400',
  warning: 'bg-amber-50 text-amber-900 border-amber-400',
  info: 'bg-sky-50 text-sky-900 border-sky-400',
};

const FILLED: Record<Variant, string> = {
  default: 'bg-gray-700 text-white border-gray-700',
  success: 'bg-emerald-600 text-white border-emerald-600',
  error: 'bg-rose-600 text-white border-rose-600',
  warning: 'bg-amber-500 text-black border-amber-500',
  info: 'bg-sky-600 text-white border-sky-600',
};

const BrandAlert = memo(function BrandAlert(props: IAdapterAlertProps) {
  const {
    message,
    title,
    variant,
    dismissible,
    icon,
    hideIcon,
    actions,
    onRequestDismiss,
    bordered = true,
    filled = false,
    status,
    className,
    style,
    testId,
  } = props;

  const classes = [
    'flex gap-3 rounded-xl p-4 transition-opacity',
    status === 'exiting' ? 'opacity-0' : 'opacity-100',
    filled ? FILLED[variant] : LIGHT[variant],
    bordered ? 'border' : 'border-0',
    className ?? '',
  ].join(' ');

  return (
    <div role="alert" data-testid={testId} className={classes} style={style}>
      {!hideIcon && icon !== undefined && <span aria-hidden="true">{icon}</span>}
      <div className="flex-1">
        {title !== undefined && <p className="font-semibold">{title}</p>}
        <div>{message}</div>
        {actions !== undefined && actions.length > 0 && (
          <div className="mt-2 flex gap-2">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                data-variant={action.variant ?? 'secondary'}
                onClick={action.onClick}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {dismissible && (
        <button type="button" aria-label="Dismiss" onClick={onRequestDismiss}>
          ×
        </button>
      )}
    </div>
  );
});

export const brandAdapter: IFeedbackAdapter = {
  ...headlessAdapter,
  name: 'brand',
  version: '1.0.0',
  AlertComponent: BrandAlert,
};
```

`<FeedbackProvider adapter={brandAdapter}>` then uses `BrandAlert` for every
alert and the headless theme for the rest. A real theme would give the action
`variant`s distinct styles.

### Acceptance suite

A theme is complete when it passes the suites the built-in themes pass. Add it
to the `ADAPTERS` list of:

- `src/adapters/adapters.test.tsx`: implements every member of the contract,
  `injectStyles` is idempotent, each component renders and wires its callbacks
  (close buttons, Escape, backdrop rules, Enter in prompts, drag snapping).
- `src/adapters/parity.test.tsx`: the acceptance suite for options. Visual
  options must render differently on and off; behavioural options are checked
  by what they do (toast animations and positions, `theme`, `showLeftBorder`,
  `progress`; loading spinners, variants, sizes, blur, cancel; alert `bordered`
  and `filled`; progress ring, stripes and color; `confirmLoading`; banner
  actions, `hideIcon`, layout; drawer `customSize`, `overlay`,
  `overlayOpacity`, `preventScroll` (and `initialFocus` / `returnFocus` in
  `src/adapters/drawerFocus.test.tsx`); popconfirm arrow, offset and outside
  clicks; prompt label, icon, rows, limits and focus; modal scroll and focus).
- `src/adapters/resultSheetParity.test.tsx`: Result `size` and action
  `loading` / `disabled` / `icon`; Sheet React-node titles.

`src/components/containerParity.test.tsx` checks the container side with a
recording adapter, and the Playwright fixture (`tests/e2e/fixtures/test-app.tsx`,
`?adapter=<name>`) runs `tests/e2e/adapters.spec.ts` and
`tests/e2e/parity.spec.ts` in Chromium for real colors, sizes, clicks and the
countdown.
