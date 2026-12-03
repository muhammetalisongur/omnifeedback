# Design: shadcn/ui Theme Adapter

Status: implemented (since v0.1.0)

## Overview

`shadcnAdapter` is a theme that gives every OmniFeedback component the
look of shadcn/ui: neutral surfaces built from semantic color tokens
(`background`, `foreground`, `primary`, `muted`, `destructive`, ...), thin
borders, `rounded-md`/`rounded-lg` corners, a heavy `bg-black/80` dialog
overlay and the small outline/ghost buttons of the shadcn button variants.

What it is not: it does not import, wrap or require shadcn/ui, Radix UI,
lucide-react or any other library. The components are plain React elements
styled with Tailwind classes that ship in `omnifeedback/styles.css`. Nothing
needs to be installed besides `omnifeedback`, `react` and `react-dom`.

The adapter implements the full `IFeedbackAdapter` contract
(`src/adapters/types.ts`, described in `22-adapter-headless.md`) and supports
every option the built-in components support.

## Installation and usage

```tsx
import type { ReactNode } from 'react';
import { FeedbackProvider, useToast } from 'omnifeedback';
import { shadcnAdapter } from 'omnifeedback/adapters/shadcn';
import 'omnifeedback/styles.css';

export function AppProviders({ children }: { children: ReactNode }) {
  return <FeedbackProvider adapter={shadcnAdapter}>{children}</FeedbackProvider>;
}

export function SaveButton() {
  const toast = useToast();
  return <button onClick={() => toast.success('Saved')}>Save</button>;
}
```

Entry point: `omnifeedback/adapters/shadcn` (ESM and CJS, see `package.json`
`exports`). It exports `shadcnAdapter` and the 16 components (`ShadcnToast`,
`ShadcnToastContainer`, `ShadcnModal`, `ShadcnLoading`, `ShadcnAlert`,
`ShadcnProgress`, `ShadcnConfirm`, `ShadcnBanner`, `ShadcnDrawer`,
`ShadcnPopconfirm`, `ShadcnSkeleton`, `ShadcnResult`, `ShadcnPrompt`,
`ShadcnSheet`, `ShadcnActionSheet`, `ShadcnConnection`) for building a mixed
adapter.

## Styling and customisation

There are two ways to get the CSS:

1. **Shipped stylesheet** (works without Tailwind): `import 'omnifeedback/styles.css'`.
   It contains every class the six themes use, compiled without Tailwind's
   preflight, plus a reset scoped to `[data-omnifeedback]`.
2. **Tailwind v4 theme**: in the app's CSS, `@import 'omnifeedback/theme.css'`
   after `@import 'tailwindcss'`, and add
   `@source '<path to>/node_modules/omnifeedback/dist'`. The theme adds the
   keyframes, easings, z-index layers and stripe helper. The shadcn theme also
   needs the shadcn color tokens in the app's Tailwind theme and `tw-animate-css`
   (for `animate-in`, `zoom-in-95`, `slide-in-from-*`); every shadcn/ui v4
   project already has both. Importing `omnifeedback/styles.css` as well is
   safe. Tailwind v3 builds are not supported; they use the stylesheet.

**Colors.** In the shipped stylesheet the semantic tokens resolve to
`hsl(var(--of-<name>))` (`@theme inline` in `src/styles/index.css`). Defaults live in
`src/styles/base.css` under `:where(:root)`, so any value the app sets wins. To
match an existing shadcn palette, copy its HSL triplets onto the `--of-*`
names:

```css
:root {
  --of-primary: 262.1 83.3% 57.8%;
  --of-primary-foreground: 210 20% 98%;
}
```

Available tokens: `--of-background`, `--of-foreground`, `--of-card(-foreground)`,
`--of-popover(-foreground)`, `--of-primary(-foreground)`,
`--of-secondary(-foreground)`, `--of-muted(-foreground)`,
`--of-accent(-foreground)`, `--of-destructive(-foreground)`, `--of-border`,
`--of-input`, `--of-ring`. With `omnifeedback/theme.css`, the classes use the app's
own `background`, `primary`, ... colors instead.

Status colors that shadcn/ui has no token for (success, warning, info) use the
fixed Tailwind palette (`green-*`, `yellow-*`, `blue-*`); error uses
`destructive`.

**Dark mode.** `base.css` defines dark token values for a `.dark` ancestor and
for `prefers-color-scheme: dark` unless the root has `.light`. Palette colors
use `dark:` classes with the same rule (the stylesheet's `darkMode` variant is
"inside `.dark`, or OS dark and not inside `.light`").

`injectStyles()` is a no-op for this theme: every class and keyframe it uses
ships in the stylesheet (or comes from `omnifeedback/theme.css` and `tw-animate-css`).

## Components

| Component | Look |
|-----------|------|
| Toast | `rounded-md border p-4 shadow-lg` card. Without `theme`: tinted card in the variant color. `light`: white card, color on border and icon only. `dark`: `zinc-950` card. `colored`: solid fill (`destructive` for errors). Close button appears on hover or focus. Icon only when passed; while `loading`, a `Loader2`-style spinning arc. |
| ToastContainer | Fixed column, max width 420px on `md` and up. See Limitations. |
| Modal | shadcn Dialog: `bg-background border p-6 shadow-lg sm:rounded-lg`, zoom/fade enter, close button top right (also without a title), footer right-aligned from `sm`. `scrollBehavior: 'inside'` caps the panel at 90vh. |
| Loading | Five spinners (`default` arc, `dots`, `bars`, `ring`, `pulse`) in `text-primary`, `text-muted-foreground` or white. Outline cancel button. |
| Alert | shadcn Alert layout (`rounded-lg border p-4`, icon at top left). Light variants by default; `filled` gives a stronger tint (`destructive/15` for errors). Default outline icon per status, replaced by `icon`, removed by `hideIcon`. |
| Progress | `rounded-full bg-secondary` track, fill moved with `translateX` as in shadcn. Ring via the shared `ProgressRing`. Striped and animated stripes supported. |
| Confirm | shadcn AlertDialog: left-aligned on `sm` and up, outline cancel and primary or destructive confirm with a spinner while loading. |
| Prompt | Dialog with a shadcn Input (`border-input`, `border-destructive` on error); textarea rows, label and required mark supported. |
| Banner | Solid bars (`destructive` for errors, `bg-primary` for `announcement`, `bg-background border-b` for `default`). |
| Drawer | shadcn Sheet: `bg-background p-6 shadow-lg`, border on the inner edge, `slide-in-from-*` animation. |
| Popconfirm | shadcn Popover: `w-72 rounded-md border bg-popover p-4 shadow-md`, rotated-square arrow. |
| Skeleton | `bg-muted`; `pulse` uses `animate-pulse`, `wave` a shimmer over `--of-background`. |
| Result | Centered layout, outline status icons, large muted 404/403/500 codes, shadcn buttons. Supports `size` and per-action `loading`, `disabled` and `icon`. |
| Sheet | Bottom panel `border-t bg-background` with a `bg-muted` handle, at most 90% of the viewport with scrolling content; title accepts any React node. |
| ActionSheet | Grouped list in `bg-background` with `text-primary` rows, `text-destructive` for destructive items, separate cancel block. |
| Connection | Bottom-center pill, green online, `destructive` offline. |

## Theme-specific behaviour and defaults

- Dialog overlays (Modal, Confirm, Prompt, Drawer, Sheet, ActionSheet):
  `bg-black/80`, as in shadcn/ui. A drawer's `overlayOpacity` replaces it with
  `rgba(0, 0, 0, <opacity>)`; `overlay: false` drops it.
- Loading overlay: `rgba(0, 0, 0, backdropOpacity)` (hook default 0.5), blurred
  by `blurAmount` (default `4px`) when `blur` is set.
- Popconfirm: default `offset` 8px. When the requested side overflows the
  viewport it flips to the opposite side, then clamps to an 8px margin, and
  repositions on scroll and resize. Cancels on a pointer-down outside unless
  `closeOnClickOutside: false`.
- Toast `showLeftBorder` adds a 4px accent in the variant color; it is off
  unless set. The countdown bar (`showProgress`) is drawn with the shared
  `ToastProgressBar` in the variant color, `bg-white/60` on `colored`.
- Unset visual options are not sent to the theme, so the shadcn defaults apply;
  options the hooks fill in (Alert `bordered: true`, `filled: false`; Banner
  `sticky`, `fullWidth`, `centered`: `true`) arrive with those values.
- Behaviour is the same for every theme because it lives in the containers:
  toast timer, pause on hover and on focus loss, countdown, toast positioning
  and stacking, drawer `push`, prompt validation, connection banners.

## Accessibility

- Modal, Drawer, Prompt, Sheet and ActionSheet use `role="dialog"` and
  `aria-modal="true"`; Confirm and Popconfirm use `role="alertdialog"`.
- Modal, Drawer, Confirm, Prompt, Sheet and ActionSheet trap focus
  (`useFocusTrap`) and lock page scroll (`useScrollLock`, off with
  `preventScroll: false`). Modal and Drawer honour `initialFocus` and `returnFocus`.
- Escape closes only the topmost open overlay (a shared layer stack), so one
  key press closes one layer; Modal and Drawer only when `closeOnEscape`.
- Popconfirm traps focus while open and returns it to the trigger.
- Title, description and error ids come from `useId`, so several dialogs can
  be open at once. Sheet is labelled by its title; ActionSheet by its title
  and description.
- Banner: `role="alert"` for `warning` and `error`, `role="status"` otherwise.
- Toast: `role="alert"`, `aria-live` assertive for errors and polite otherwise.
  Loading: `role="status"`, `aria-busy`, screen-reader text. Progress:
  `role="progressbar"` with value attributes. Prompt: `aria-invalid` and
  `aria-describedby` on the input.
- Animations are reduced under `prefers-reduced-motion` by the stylesheet.

## Testing

- `src/adapters/adapters.test.tsx`: contract and component behaviour, run with
  `describe.each` over all six themes.
- `src/adapters/parity.test.tsx` and `src/adapters/resultSheetParity.test.tsx`:
  every option must change the output or the behaviour.
- `src/components/containerParity.test.tsx`: containers pass every option to
  the adapter; toast timing and drawer push with an adapter.
- `tests/e2e/adapters.spec.ts` and `tests/e2e/parity.spec.ts`: Playwright in
  Chromium with `?adapter=shadcn` (outside clicks, Escape, real colors, sizes,
  countdown, blur).

## Limitations

- Confirm and Prompt always cancel on a backdrop click.
- `ShadcnToastContainer` and `ShadcnConnection` are exported for standalone
  use but are not part of the adapter contract, and the provider never
  renders them: OmniFeedback positions and stacks toasts itself, and
  `useConnection` reports through `ShadcnBanner`. Render them directly when
  you want a theme-styled toast stack or a connection indicator of your own.
- Border radius is fixed per component; there is no `--radius` token.
