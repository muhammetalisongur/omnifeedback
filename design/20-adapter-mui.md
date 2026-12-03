# Design: MUI (Material Design) Theme Adapter

Status: implemented in v0.1.0

## Overview

`muiAdapter` is a theme preset modelled on Material Design as implemented by
MUI: white "Paper" surfaces with elevation shadows, small (4px) radius,
uppercase button labels, text / outlined / contained button variants, standard
and filled alerts, an outlined text field, a 50% black backdrop and MUI's
z-index layers (drawer 1200, modal 1300, snackbar 1400, tooltip 1500).

What it is not: it does not import, wrap or require `@mui/material`, Emotion or
any other library, and it does not need a `ThemeProvider`. The components are
plain React elements styled with Tailwind classes that ship in
`omnifeedback/styles.css`. Nothing needs to be installed besides `omnifeedback`,
`react` and `react-dom`.

The adapter implements the full `IFeedbackAdapter` contract
(`src/adapters/types.ts`, described in `22-adapter-headless.md`) and supports
every option the built-in components support.

## Installation and usage

```tsx
import type { ReactNode } from 'react';
import { FeedbackProvider, useToast } from 'omnifeedback';
import { muiAdapter } from 'omnifeedback/adapters/mui';
import 'omnifeedback/styles.css';

export function AppProviders({ children }: { children: ReactNode }) {
  return <FeedbackProvider adapter={muiAdapter}>{children}</FeedbackProvider>;
}

export function SaveButton() {
  const toast = useToast();
  return <button onClick={() => toast.success('Saved', { theme: 'colored' })}>Save</button>;
}
```

Entry point: `omnifeedback/adapters/mui` (ESM and CJS). It exports `muiAdapter`,
`MUI_ADAPTER_VERSION` and the 16 components (`MuiToast`, `MuiToastContainer`,
`MuiModal`, `MuiLoading`, `MuiAlert`, `MuiProgress`, `MuiConfirm`, `MuiBanner`,
`MuiDrawer`, `MuiPopconfirm`, `MuiSkeleton`, `MuiResult`, `MuiPrompt`,
`MuiSheet`, `MuiActionSheet`, `MuiConnection`).

## Styling and customisation

Import `omnifeedback/styles.css`, or compile the classes with your own Tailwind
v3 build through `omnifeedback/tailwind-preset` (add
`./node_modules/omnifeedback/dist/**/*.js` to `content`). See
`17-adapter-shadcn.md` for the two options in detail.

**Colors** are fixed Tailwind palette classes close to MUI's default palette:
primary `blue-*`, secondary `purple-*`, success `green-*`, warning
`orange-*`, error `red-*`, info `sky-*`/`blue-*`. There are no CSS variables to
retune, and a MUI `createTheme` palette does not reach these components. A
different palette means a custom adapter (see `22-adapter-headless.md`), or
`className` / `style` per call.

`injectStyles()`, called once by `FeedbackProvider`, adds the indeterminate
progress and skeleton wave keyframes, Material easing helper classes and a
`#1976d2` focus outline.

**Dark mode.** Surfaces have `dark:` variants (`gray-800` paper, darker tints).
In the shipped stylesheet `dark:` applies inside a `.dark` ancestor, or when the
OS prefers dark unless a `.light` ancestor opts out. A MUI theme with
`palette.mode: 'dark'` has no effect by itself; also toggle `dark` on `<html>`.

## Components

| Component | Look |
|-----------|------|
| Toast | Snackbar / Paper: `rounded shadow-md p-4`. Without `theme`: white (`gray-800` in dark) paper with a colored icon. `light` / `dark`: fixed white or `gray-800`. `colored`: MUI filled (`<color>-600`, warning `orange-500`, white text). Uppercase text action, round close button. Icon only when passed; while `loading`, a small `CircularProgress`. |
| ToastContainer | Fixed column, 24px from the edge, z-index 1400. See Limitations. |
| Modal | Dialog: `rounded shadow-2xl`, title and right-aligned actions without dividers, corner close button when there is no title row, backdrop `bg-black/50`, z-index 1300. |
| Loading | CircularProgress-style SVG spinner, plus `dots`, `bars`, `ring`, `pulse`; `secondary` is purple. Uppercase text cancel button. |
| Alert | MUI standard Alert (`<color>-50` background, colored icon); `filled` is MUI's filled Alert (solid `<color>-600`, white text). `bordered` draws a full 1px border, not a left accent. 24px Material icons. |
| Progress | LinearProgress: thin bar on a tinted track of the same color. CircularProgress via `ProgressRing`. Stripes supported. |
| Confirm | Dialog with uppercase text cancel and contained confirm (shadow on hover); the confirm button shows a spinner while loading. |
| Prompt | Outlined TextField: 2px border that turns blue on focus, small label above the field, uppercase buttons. |
| Banner | AppBar-like solid `<color>-600` bar (default `gray-800`) with `shadow-md`; contained, outlined or text actions. |
| Drawer | `shadow-2xl` panel at z-index 1200. |
| Popconfirm | `rounded-lg shadow-xl` paper without border, shadowed arrow, orange warning icon, uppercase buttons, z-index 1500. |
| Skeleton | `gray-300` / `gray-700` blocks; `pulse` or `wave`. |
| Result | Filled Material status icons, uppercase contained buttons. Supports `size` and per-action `loading`, `disabled` and `icon`. |
| Sheet | `rounded-t-2xl shadow-2xl` bottom sheet, at most 90% of the viewport with scrolling content; title accepts any React node. |
| ActionSheet | `rounded-xl` list with left-aligned icon and label, separate cancel button. |
| Connection | Snackbar-style card, green online, `gray-800` offline, Material wifi icon. |

## Theme-specific behaviour and defaults

- Overlays (Modal, Confirm, Prompt, Drawer, Sheet, ActionSheet): `bg-black/50`,
  MUI's backdrop. A drawer's `overlayOpacity` sets `rgba(0, 0, 0, <opacity>)`;
  `overlay: false` removes the backdrop.
- Loading overlay: `rgba(0, 0, 0, backdropOpacity)` (hook default 0.5) at
  z-index 1300, blurred by `blurAmount` (default `4px`) when `blur` is set.
- Toast `showLeftBorder` adds a 4px accent in the variant color and is off
  unless set. The countdown bar is the shared `ToastProgressBar`
  (`bg-white/70` on `colored`).
- Popconfirm: default `offset` 8px, flips to the opposite side when the
  requested side overflows the viewport, clamps to an 8px margin, repositions on
  scroll and resize, cancels on a pointer-down outside unless
  `closeOnClickOutside: false`.
- Unset visual options are not sent, so MUI defaults apply; Alert and Banner
  receive the hook defaults (`bordered: true`, `filled: false`; `sticky`,
  `fullWidth`, `centered`: `true`).
- Behaviour shared by all themes lives in the containers: toast timer, pause on
  hover and focus loss, countdown, toast stacking, drawer `push`, prompt
  validation, connection banners.

## Accessibility

- Modal, Drawer, Prompt, Sheet and ActionSheet: `role="dialog"`,
  `aria-modal="true"`. Confirm and Popconfirm: `role="alertdialog"`; Confirm
  sets `aria-busy` while loading.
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
- Toast: `role="alert"` with `aria-live`. Alert: `role="alert"`. Loading:
  `role="status"`, `aria-busy`. Progress: `role="progressbar"`.
- MUI's ripple effect is not reproduced; buttons use hover and focus states.

## Testing

Covered by the suites that run over all six themes: `src/adapters/adapters.test.tsx`
(contract and behaviour), `src/adapters/parity.test.tsx` and
`src/adapters/resultSheetParity.test.tsx` (every option changes output or
behaviour), `src/components/containerParity.test.tsx` (containers pass every
option; toast timing and drawer push), and Playwright in Chromium with
`?adapter=mui` (`tests/e2e/adapters.spec.ts`, `tests/e2e/parity.spec.ts`).

## Limitations

- Colors are fixed palette classes; a MUI theme does not recolor them.
- No ripple, no floating label on the prompt input.
- Confirm and Prompt always cancel on a backdrop click.
- `MuiToastContainer` and `MuiConnection` are exported for standalone
  use but are not part of the adapter contract, and the provider never
  renders them: OmniFeedback positions and stacks toasts itself, and
  `useConnection` reports through `MuiBanner`. Render them directly when
  you want a theme-styled toast stack or a connection indicator of your own.
