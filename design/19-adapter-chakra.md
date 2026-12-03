# Design: Chakra UI Theme Adapter

Status: implemented in v0.1.0

## Overview

`chakraAdapter` is a theme preset modelled on the Chakra UI design language:
subtle alerts and toasts with a 4px left accent, `rounded-md` surfaces,
`blackAlpha.600` (48%) overlays, solid blue and red buttons with a 2px outline
counterpart, inputs with a 2px border, and Chakra's z-index layer for modals
(1400).

What it is not: it does not import, wrap or require `@chakra-ui/react`,
Emotion, Framer Motion or any other library, and it does not need a
`ChakraProvider`. The components are plain React elements styled with Tailwind
classes that ship in `omnifeedback/styles.css`. Nothing needs to be installed
besides `omnifeedback`, `react` and `react-dom`.

The adapter implements the full `IFeedbackAdapter` contract
(`src/adapters/types.ts`, described in `22-adapter-headless.md`) and supports
every option the built-in components support.

## Installation and usage

```tsx
import type { ReactNode } from 'react';
import { FeedbackProvider, useConfirm } from 'omnifeedback';
import { chakraAdapter } from 'omnifeedback/adapters/chakra';
import 'omnifeedback/styles.css';

export function AppProviders({ children }: { children: ReactNode }) {
  return <FeedbackProvider adapter={chakraAdapter}>{children}</FeedbackProvider>;
}

export function DeleteButton({ onDelete }: { onDelete: () => void }) {
  const confirm = useConfirm();
  const handleClick = async () => {
    if (await confirm.danger('Delete this item?')) {
      onDelete();
    }
  };
  return <button onClick={() => void handleClick()}>Delete</button>;
}
```

Entry point: `omnifeedback/adapters/chakra` (ESM and CJS). It exports
`chakraAdapter`, `CHAKRA_ADAPTER_VERSION` and the 16 components (`ChakraToast`,
`ChakraToastContainer`, `ChakraModal`, `ChakraLoading`, `ChakraAlert`,
`ChakraProgress`, `ChakraConfirm`, `ChakraBanner`, `ChakraDrawer`,
`ChakraPopconfirm`, `ChakraSkeleton`, `ChakraResult`, `ChakraPrompt`,
`ChakraSheet`, `ChakraActionSheet`, `ChakraConnection`).

## Styling and customisation

Import `omnifeedback/styles.css`, or compile the classes with your own Tailwind
v3 build through `omnifeedback/tailwind-preset` (add
`./node_modules/omnifeedback/dist/**/*.js` to `content`). See
`17-adapter-shadcn.md` for the two options in detail.

**Colors** are fixed Tailwind palette classes that approximate Chakra's default
theme (`blue-500`, `green-500`, `red-500`, `orange-500`, `gray-*`). There are no
CSS variables to retune; a different palette means a custom adapter (see
`22-adapter-headless.md`), or overriding single components by passing
`className` / `style` per call. Overlays are black at 48%.

`injectStyles()`, called once by `FeedbackProvider`, adds the indeterminate
progress and skeleton wave keyframes, the overlay z-index and a `#3182ce` focus
outline for theme buttons and inputs.

**Dark mode.** Every surface has `dark:` variants (`gray-700`/`gray-800`
panels, `<color>-900` tints). In the shipped stylesheet `dark:` applies inside
a `.dark` ancestor, or when the OS prefers dark unless a `.light` ancestor opts
out. Chakra's `chakra-ui-dark` class is not read by the CSS; with Chakra's color
mode manager, also toggle `dark` on `<html>`.

## Components

| Component | Look |
|-----------|------|
| Toast | Chakra subtle toast: `rounded-md shadow-lg p-4` with a 4px left accent by default. Without `theme`: tinted card. `light`: white card. `dark`: `gray-700` card. `colored`: solid `<color>-500` with white text. Icon only when passed; while `loading`, Chakra's `Spinner` (0.65 s turn). |
| ToastContainer | Fixed column with `aria-live`. See Limitations. |
| Modal | `rounded-md shadow-xl` panel, header and footer separated by borders, `gray-50` / `gray-900` footer, overlay `bg-black/[0.48]` (`bg-black/60` in dark mode), corner close button when there is no title row. |
| Loading | Chakra Spinner (fast arc), plus `dots`, `bars`, `ring`, `pulse`; outline cancel button. |
| Alert | Chakra left-accent Alert: `rounded-md p-4 border-l-4` with a subtle tint. `filled` is Chakra's solid variant (`<color>-500`, white text). `bordered: false` removes the accent. Default solid icons per status. |
| Progress | `gray-200` / `gray-600` `rounded-full` track; indeterminate bar slides across. Ring via `ProgressRing`; stripes supported. |
| Confirm | `rounded-md shadow-xl p-6`, two equal-width buttons: 2px outline cancel and solid blue or red confirm with a Chakra spinner while loading. |
| Prompt | Chakra Input: 2px `gray-200` border, `blue-500` border and ring on focus, red `*` for `required`. |
| Banner | Solid `<color>-500` bars, purple-to-blue gradient for `announcement`; solid, outline or link actions. |
| Drawer | `shadow-xl` panel without radius, header and footer borders. |
| Popconfirm | `rounded-md border shadow-lg` popover with a rotated-square arrow. |
| Skeleton | `gray-200` / `gray-600`; `pulse` or Chakra-style `wave`. |
| Result | 64px colored status icons, large grey 404/403/500 codes, Chakra buttons. Supports `size` and per-action `loading`, `disabled` and `icon`. |
| Sheet | `rounded-t-xl shadow-xl` with a drag handle, at most 90% of the viewport with scrolling content; title accepts any React node. |
| ActionSheet | `rounded-xl` grouped list, centered blue or red labels, separate cancel button. |
| Connection | Bottom-center pill, green online, red offline, pulsing dot. |

## Theme-specific behaviour and defaults

- Overlays (Modal, Confirm, Prompt, Drawer, Sheet, ActionSheet):
  black at 48%, Chakra's `blackAlpha.600` (the Modal overlay deepens to 60% in
  dark mode). A drawer's `overlayOpacity` replaces the 0.48; `overlay: false`
  removes the overlay.
- Loading overlay: `rgba(0, 0, 0, backdropOpacity)` (hook default 0.5), blurred
  by `blurAmount` (default `4px`) when `blur` is set.
- Toast `showLeftBorder`: unlike the other themes the accent is on by default.
  Unset gives the neutral 4px left border, `true` colors it in the variant
  color, `false` replaces it with a plain 1px border. The countdown bar is the
  shared `ToastProgressBar` (`bg-white/60` on `colored`).
- Popconfirm: default `offset` 8px, flips to the opposite side when the
  requested side overflows the viewport, clamps to an 8px margin, repositions on
  scroll and resize, cancels on a pointer-down outside unless
  `closeOnClickOutside: false`.
- Unset visual options are not sent, so Chakra defaults apply; Alert and Banner
  receive the hook defaults (`bordered: true`, `filled: false`; `sticky`,
  `fullWidth`, `centered`: `true`).
- Behaviour shared by all themes lives in the containers: toast timer, pause on
  hover and focus loss, countdown, toast stacking, drawer `push`, prompt
  validation, connection banners.

## Accessibility

- Modal, Drawer, Prompt, Sheet and ActionSheet: `role="dialog"`,
  `aria-modal="true"`. Confirm and Popconfirm: `role="alertdialog"`; Confirm
  focuses its confirm button and sets `aria-busy` while loading.
- Focus trap (`useFocusTrap`) and scroll lock (`useScrollLock`, off with
  `preventScroll: false`) on Modal, Drawer, Confirm, Prompt, Sheet and
  ActionSheet. Modal and Drawer honour `initialFocus` and `returnFocus`. Prompt starts on
  the input, or on Cancel when `autoFocus` is false.
- Escape closes only the topmost open overlay (a shared layer stack), so one
  key press closes one layer; Modal and Drawer only when `closeOnEscape`.
- Popconfirm traps focus while open and returns it to the trigger.
- Title, description and error ids come from `useId`, so several dialogs can
  be open at once. Sheet is labelled by its title; ActionSheet by its title
  and description.
- Banner: `role="alert"` for `warning` and `error`, `role="status"` otherwise.
- Toast: `role="alert"` with `aria-live`. Alert: `role="alert"`. Loading:
  `role="status"`, `aria-busy`. Progress: `role="progressbar"`. Skeleton
  elements are `aria-hidden`.

## Testing

Covered by the suites that run over all six themes: `src/adapters/adapters.test.tsx`
(contract and behaviour), `src/adapters/parity.test.tsx` and
`src/adapters/resultSheetParity.test.tsx` (every option changes output or
behaviour), `src/components/containerParity.test.tsx` (containers pass every
option; toast timing and drawer push), and Playwright in Chromium with
`?adapter=chakra` (`tests/e2e/adapters.spec.ts`, `tests/e2e/parity.spec.ts`).

## Limitations

- Colors are fixed palette classes; there is no variable to recolor the theme.
- Dark mode follows the `.dark` class or the OS, not `chakra-ui-dark`.
- Confirm and Prompt always cancel on a backdrop click.
- `ChakraToastContainer` and `ChakraConnection` are exported for standalone
  use but are not part of the adapter contract, and the provider never
  renders them: OmniFeedback positions and stacks toasts itself, and
  `useConnection` reports through `ChakraBanner`. Render them directly when
  you want a theme-styled toast stack or a connection indicator of your own.
