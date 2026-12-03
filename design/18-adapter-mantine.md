# Design: Mantine Theme Adapter

Status: implemented in v0.1.0

## Overview

`mantineAdapter` is a theme preset modelled on the Mantine v7 design language:
the Mantine color scale (`blue-6`, `red-6`, `gray-0` ... `dark-9`), the Mantine
system font stack, `rounded-md` cards with soft shadows, light tinted
notifications, grey footer bands in dialogs and Mantine's z-index layers.

What it is not: it does not import, wrap or require `@mantine/core`,
`@mantine/notifications` or any other library, and it does not need a
`MantineProvider`. The components are plain React elements styled with
Tailwind classes that ship in `omnifeedback/styles.css`. Nothing needs to be
installed besides `omnifeedback`, `react` and `react-dom`.

The adapter implements the full `IFeedbackAdapter` contract
(`src/adapters/types.ts`, described in `22-adapter-headless.md`) and supports
every option the built-in components support.

## Installation and usage

```tsx
import type { ReactNode } from 'react';
import { FeedbackProvider, useToast } from 'omnifeedback';
import { mantineAdapter } from 'omnifeedback/adapters/mantine';
import 'omnifeedback/styles.css';

export function AppProviders({ children }: { children: ReactNode }) {
  return <FeedbackProvider adapter={mantineAdapter}>{children}</FeedbackProvider>;
}

export function SaveButton() {
  const toast = useToast();
  return <button onClick={() => toast.success('Saved')}>Save</button>;
}
```

Entry point: `omnifeedback/adapters/mantine` (ESM and CJS). It exports
`mantineAdapter`, `MANTINE_ADAPTER_VERSION` and the 16 components
(`MantineToast`, `MantineToastContainer`, `MantineModal`, `MantineLoading`,
`MantineAlert`, `MantineProgress`, `MantineConfirm`, `MantineBanner`,
`MantineDrawer`, `MantinePopconfirm`, `MantineSkeleton`, `MantineResult`,
`MantinePrompt`, `MantineSheet`, `MantineActionSheet`, `MantineConnection`).

## Styling and customisation

Import `omnifeedback/styles.css`, or compile the classes with your own Tailwind
v3 build through `omnifeedback/tailwind-preset` (add
`./node_modules/omnifeedback/dist/**/*.js` to `content`). See
`17-adapter-shadcn.md` for the two options in detail.

**Colors, font and layers** come from Mantine's CSS variables, used as
arbitrary Tailwind values: `var(--mantine-color-<hue>-<shade>)`,
`var(--mantine-font-family)` and `var(--mantine-z-index-modal|popover|overlay|app)`.
`injectStyles()`, called once by `FeedbackProvider`, defines Mantine v7's
default values for these variables (dark, gray, red, green, yellow, blue,
violet and cyan scales; z-index 100/200/300/400; the system font stack) inside
`:where(:root)`. The zero specificity means:

- without Mantine, the theme still has its full palette;
- in an app that also uses Mantine, the variables that Mantine's own CSS writes
  on `:root` win, so a customised Mantine primary color or font carries over;
- any app can retune the theme by setting the variables itself:

```css
:root {
  --mantine-color-blue-6: #7048e8;
  --mantine-font-family: Inter, sans-serif;
}
```

**Dark mode.** Components switch to the `dark-*` shades through `dark:`
classes. In the shipped stylesheet `dark:` applies inside a `.dark` ancestor,
or when the OS prefers dark unless a `.light` ancestor opts out. Mantine's
`data-mantine-color-scheme` attribute is not read by the CSS; with Mantine's
color scheme manager, also toggle a `dark` class on `<html>`.

## Components

| Component | Look |
|-----------|------|
| Toast | Mantine Notification: `rounded-md border shadow-md p-4`, inline close button. Without `theme`: light tint (`<color>-0` background, `<color>-4` border). `light`: white card. `dark`: `dark-7` card. `colored`: filled `<color>-6`. Action is a text link. Icon only when passed; while `loading`, Mantine's oval `Loader`. |
| ToastContainer | Fixed column at `--mantine-z-index-overlay`, with `aria-live`. See Limitations. |
| Modal | `rounded-md shadow-xl`, no outer border, header with a divider and close button (a corner close button when there is no title row), grey footer band (`gray-0` / `dark-6`), scale-in. |
| Loading | Five spinners in `blue-6` (or `gray-6` for `secondary`); the message takes the spinner color. |
| Alert | Mantine light Alert: `rounded-md border p-4` with a tint; `filled` uses the stronger `-2` shades. Default stroke icons per status. |
| Progress | `gray-2` / `dark-5` track, `rounded-full` fill (`blue-6`, `cyan-6` for info, `yellow-5` for warning). Ring via `ProgressRing`. |
| Confirm | Centered title and message, two equal-width buttons: grey outline cancel and `blue-6` or `red-6` confirm with a spinner while loading. |
| Prompt | Mantine TextInput look: `rounded-md` border with a `blue-5` focus ring, red `*` for `required`, equal-width buttons. |
| Banner | Filled `<color>-6` bars (warning `yellow-5` with dark text), violet-to-blue gradient for `announcement`, `gray-1` / `dark-6` for `default`. `fullWidth: false` uses a `max-w-3xl` column. |
| Drawer | Panel without edge border, `shadow-xl`, header divider and grey footer band, 300 ms transform slide; close button also without a title. |
| Popconfirm | Mantine Popover: `rounded-md border shadow-lg`, 200-300px wide, arrow, `yellow-6` icon tint. |
| Skeleton | `gray-2` / `dark-5`; `pulse` or `wave` shimmer. Card shape has its own border and a 160px image block. |
| Result | `<color>-6` stroke icons, muted 404/403/500 codes, filled or light-grey buttons. Supports `size` and per-action `loading`, `disabled` and `icon`. |
| Sheet | `rounded-t-xl shadow-xl` panel, small `gray-3` handle, title with a divider, at most 90% of the viewport with scrolling content; title accepts any React node. |
| ActionSheet | Grouped `rounded-lg` list, `blue-6` rows, `red-6` for destructive items, separate cancel block. |
| Connection | Bottom-center pill in `green-6` or `red-6`. |

## Theme-specific behaviour and defaults

- Dialog overlays use `dark-9` at 50% opacity with a light backdrop blur (Sheet
  and ActionSheet without blur), like Mantine's Overlay. A drawer's
  `overlayOpacity` sets `rgba(0, 0, 0, <opacity>)` instead; `overlay: false`
  removes it and lets clicks through to the page.
- Loading overlay: `rgba(0, 0, 0, backdropOpacity)` (hook default 0.5), blurred
  by `blurAmount` (default `4px`) when `blur` is set; the cancel button sits
  inside the status box.
- Popconfirm: default `offset` 8px, flips to the opposite side when the
  requested side overflows the viewport, clamps to an 8px margin, repositions on
  scroll and resize, cancels on a pointer-down outside unless
  `closeOnClickOutside: false`.
- Toast `showLeftBorder` adds a 4px `<color>-6` accent and is off unless set.
  The countdown bar is the shared `ToastProgressBar` in `<color>-6`
  (`bg-white/70` on `colored`).
- Toast slide animation moves a short distance (Mantine style) rather than the
  full width.
- Unset visual options are not sent, so Mantine defaults apply; Alert and Banner
  receive the hook defaults (`bordered: true`, `filled: false`; `sticky`,
  `fullWidth`, `centered`: `true`).
- Behaviour shared by all themes lives in the containers: toast timer, pause on
  hover and focus loss, countdown, toast stacking, drawer `push`, prompt
  validation, connection banners.

## Accessibility

- Modal, Drawer, Prompt, Sheet and ActionSheet: `role="dialog"`,
  `aria-modal="true"`. Confirm and Popconfirm: `role="alertdialog"`; Popconfirm
  is labelled by its title and message.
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
  Modal and Drawer close on a backdrop click only when the click lands on the
  backdrop itself.
- Toast: `role="alert"` with `aria-live` (assertive for errors). Loading:
  `role="status"`, `aria-busy`. Progress: `role="progressbar"`. Close buttons
  are labelled ("Close modal", "Close drawer").

## Testing

Covered by the suites that run over all six themes: `src/adapters/adapters.test.tsx`
(contract and behaviour), `src/adapters/parity.test.tsx` and
`src/adapters/resultSheetParity.test.tsx` (every option changes output or
behaviour), `src/components/containerParity.test.tsx` (containers pass every
option; toast timing and drawer push), and Playwright in Chromium with
`?adapter=mantine` (`tests/e2e/adapters.spec.ts`, `tests/e2e/parity.spec.ts`).

## Limitations

- Dark mode follows the `.dark` class or the OS, not
  `data-mantine-color-scheme` (see above).
- Confirm and Prompt always cancel on a backdrop click.
- `MantineToastContainer` and `MantineConnection` are exported for standalone
  use but are not part of the adapter contract, and the provider never
  renders them: OmniFeedback positions and stacks toasts itself, and
  `useConnection` reports through `MantineBanner`. Render them directly when
  you want a theme-styled toast stack or a connection indicator of your own.
