# Design: Ant Design Theme Adapter

Status: implemented in v0.1.0

## Overview

`antdAdapter` is a theme preset modelled on the Ant Design (v5) design
language: light, compact surfaces with `rounded-lg` panels, outlined alerts
with a tinted background, filled status icons, the Ant spinner arc, a 45% black
mask behind dialogs, a white (dark in dark mode) mask behind loading, small
popconfirm buttons, Ant's dark palette in dark mode, and
Ant's z-index layers (modal 1000, message 1010, popover 1050).

What it is not: it does not import, wrap or require `antd`,
`@ant-design/icons` or any other library, and it does not need a
`ConfigProvider`. The components are plain React elements styled with Tailwind
classes that ship in `omnifeedback/styles.css`. Nothing needs to be installed
besides `omnifeedback`, `react` and `react-dom`.

The adapter implements the full `IFeedbackAdapter` contract
(`src/adapters/types.ts`, described in `22-adapter-headless.md`) and supports
every option the built-in components support.

## Installation and usage

```tsx
import type { ReactNode } from 'react';
import { FeedbackProvider, useToast } from 'omnifeedback';
import { antdAdapter } from 'omnifeedback/adapters/antd';
import 'omnifeedback/styles.css';

export function AppProviders({ children }: { children: ReactNode }) {
  return <FeedbackProvider adapter={antdAdapter}>{children}</FeedbackProvider>;
}

export function SaveButton() {
  const toast = useToast();
  return <button onClick={() => toast.success('Saved')}>Save</button>;
}
```

Entry point: `omnifeedback/adapters/antd` (ESM and CJS). It exports
`antdAdapter`, `ANTD_ADAPTER_VERSION` and the 16 components (`AntdToast`,
`AntdToastContainer`, `AntdModal`, `AntdLoading`, `AntdAlert`, `AntdProgress`,
`AntdConfirm`, `AntdBanner`, `AntdDrawer`, `AntdPopconfirm`, `AntdSkeleton`,
`AntdResult`, `AntdPrompt`, `AntdSheet`, `AntdActionSheet`, `AntdConnection`).

## Styling and customisation

Import `omnifeedback/styles.css`, or compile the classes with your own Tailwind
v3 build through `omnifeedback/tailwind-preset` (add
`./node_modules/omnifeedback/dist/**/*.js` to `content`). See
`17-adapter-shadcn.md` for the two options in detail.

**Colors** are fixed Tailwind palette classes close to Ant's default palette
(`blue-500` for primary and info, `green-500`, `yellow-500`, `red-500`,
`gray-*`), with Ant's own `#1677ff` / `#4096ff` and the purple `#722ed1` in the
banner. Ant Design tokens (`ConfigProvider theme`) do not reach these
components, and there are no CSS variables to retune. A different palette
means a custom adapter (see `22-adapter-headless.md`), or `className` / `style`
per call. Every element carries an `of-antd-*` class that can be targeted from
app CSS.

`injectStyles()`, called once by `FeedbackProvider`, adds the indeterminate
progress and skeleton wave keyframes (with a dark-surface wave), Ant's button
easing and an Ant-style focus ring on inputs.

**Dark mode.** Every component has `dark:` variants modelled on Ant's dark
algorithm: `#1f1f1f` panels, `white/85` text, `#424242` borders, deeper masks
(`bg-black/65`) and a dark loading mask. In the shipped stylesheet `dark:`
applies inside a `.dark` ancestor, or when the OS prefers dark unless a
`.light` ancestor opts out. Ant's `ConfigProvider` dark algorithm and
`data-theme="dark"` are not read by the CSS; also toggle `dark` on `<html>`.

## Components

| Component | Look |
|-----------|------|
| Toast | Ant notification card: `rounded-lg border shadow-md p-4`, default filled icons per status. Without `theme`: tinted card. `light`: white with `gray-200` border. `dark`: `gray-900`. `colored`: solid fill, white text and icon. Action is a blue text link. While `loading`, the `LoadingOutlined` arc replaces the status icon. |
| ToastContainer | Fixed column 24px from the edge, z-index 1010. See Limitations. |
| Modal | Ant Modal: `rounded-lg shadow-xl`, header and footer separated by borders, `gray-50` (dark `#141414`) footer, corner close button when there is no title row, mask `bg-black/45`, z-index 1000; not centered sits near the top. |
| Loading | Ant Spin: the `LoadingOutlined` arc by default, plus `dots`, `bars`, `ring`, `pulse`. White mask (dark in dark mode). |
| Alert | Ant Alert: `rounded border p-4`, tinted background with a `<color>-200` border; `filled` uses the stronger `-100` / `-400` pair; `bordered: false` hides the border. Default filled icons. |
| Progress | Ant Progress: track tinted per status, `h-1` to `h-3`. Circle via `ProgressRing`. Stripes supported. |
| Confirm | `Modal.confirm` layout: icon on the left (yellow exclamation, red for `danger`), right-aligned default and primary/danger buttons with a spinner while loading. |
| Prompt | Ant Modal with an Ant Input (`rounded border-gray-300`, blue focus ring); `required` shows a red `*` before the label. |
| Banner | Solid status bars (`yellow-500` with dark text), purple-to-blue gradient for `announcement`, `gray-100` for `default`. |
| Drawer | `bg-white shadow-xl` panel without radius, mask `bg-black/45`, z-index 1000. |
| Popconfirm | Ant Popconfirm: compact `rounded-lg border shadow-lg p-3`, yellow warning icon, small buttons, rotated-square arrow, z-index 1050. |
| Skeleton | `gray-200` blocks; `pulse` or Ant's grey gradient `wave`. |
| Result | Ant Result: status icon in a tinted circle, large grey 404/403/500 codes, primary and default buttons. Supports `size` and per-action `loading`, `disabled` and `icon`. |
| Sheet | `rounded-t-xl` bottom sheet with a grey handle and `bg-black/45` mask, at most 90% of the viewport with scrolling content; title accepts any React node. |
| ActionSheet | Ant Mobile-style grouped list with a `gray-50` header, `blue-500` rows, `red-500` for destructive items, separate cancel card. |
| Connection | Bottom-center `rounded` badge, green online, red offline. |

## Theme-specific behaviour and defaults

- Dialog masks (Modal, Confirm, Prompt, Drawer, Sheet, ActionSheet):
  `bg-black/45`, Ant's mask color (`bg-black/65` in dark mode). A drawer's
  `overlayOpacity` sets
  `rgba(0, 0, 0, <opacity>)`; `overlay: false` removes the mask.
- Loading mask: white at `backdropOpacity` (hook default 0.5), as Ant's Spin
  does, and `rgb(20 20 20)` at the same opacity in dark mode; blurred by `blurAmount` (default `4px`) when `blur`
  is set. Ant's Spin has no cancel button; `cancellable` adds a bordered one.
- Toast `showLeftBorder` adds a 4px accent in the variant color and is off
  unless set. The countdown bar is the shared `ToastProgressBar`
  (`bg-white/60` on `colored`).
- Popconfirm: default `offset` 8px, flips to the opposite side when the
  requested side overflows the viewport, clamps to an 8px margin, repositions on
  scroll and resize, cancels on a pointer-down outside unless
  `closeOnClickOutside: false`.
- Unset visual options are not sent, so Ant defaults apply; Alert and Banner
  receive the hook defaults (`bordered: true`, `filled: false`; `sticky`,
  `fullWidth`, `centered`: `true`).
- Behaviour shared by all themes lives in the containers: toast timer, pause on
  hover and focus loss, countdown, toast stacking, drawer `push`, prompt
  validation, connection banners.

## Accessibility

- Modal, Drawer, Prompt, Sheet and ActionSheet: `role="dialog"`,
  `aria-modal="true"`. Confirm and Popconfirm: `role="alertdialog"`; Confirm
  focuses its confirm button.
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
- Toast: `role="alert"` with `aria-live` (assertive for errors). Loading:
  `role="status"`, `aria-busy`, screen-reader text. Progress:
  `role="progressbar"`.

## Testing

Covered by the suites that run over all six themes: `src/adapters/adapters.test.tsx`
(contract and behaviour), `src/adapters/parity.test.tsx` and
`src/adapters/resultSheetParity.test.tsx` (every option changes output or
behaviour), `src/components/containerParity.test.tsx` (containers pass every
option; toast timing and drawer push), and Playwright in Chromium with
`?adapter=antd` (`tests/e2e/adapters.spec.ts`, `tests/e2e/parity.spec.ts`).

## Limitations

- Dark mode follows the `.dark` class or the OS, not Ant's dark algorithm.
- Colors are fixed; Ant Design tokens do not recolor the theme.
- Confirm and Prompt always cancel on a backdrop click.
- `AntdToastContainer` and `AntdConnection` are exported for standalone
  use but are not part of the adapter contract, and the provider never
  renders them: OmniFeedback positions and stacks toasts itself, and
  `useConnection` reports through `AntdBanner`. Render them directly when
  you want a theme-styled toast stack or a connection indicator of your own.
