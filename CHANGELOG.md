# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.3] - 2026-12-29

### Fixed

- The page could not be scrolled after a confirm or prompt had closed in one of
  the six themes: the dialog and its container each locked scrolling on their own.
- The message of a loading overlay was blue or grey on the dark backdrop in the
  built-in look, Headless, Mantine, Chakra UI and MUI; it is white now.
- The offline and online banners of `useConnection` are centred like every other
  banner; the themes had each placed them differently.
- A long banner message goes on to the next line instead of being cut off, in
  all six themes.

## [0.2.2] - 2026-12-03

### Changed

- README: two GIFs, the same confirm dialog and toasts in all six themes, and
  all 15 feedback types with the call that shows each. The package code is the
  same as 0.2.1.

## [0.2.1] - 2026-12-03

### Changed

- Published through npm trusted publishing (GitHub OIDC, with provenance)
  instead of a stored npm token. The package contents are the same as 0.2.0.

## [0.2.0] - 2026-12-03

### Removed

- **Breaking:** `omnifeedback/tailwind-preset` (the Tailwind CSS v3 preset).
  Apps that compiled the classes with their own Tailwind v3 build import the
  prebuilt `omnifeedback/styles.css` instead; it works with any Tailwind
  version, or none.

### Added

- `omnifeedback/theme.css`, for apps that compile the classes with their own
  Tailwind CSS v4 build: `@import 'omnifeedback/theme.css'` after
  `@import 'tailwindcss'` (and `tw-animate-css`), plus
  `@source '<path to>/node_modules/omnifeedback/dist'`. It adds the
  animations, easings, `z-*` layers and the `bg-striped` utility.
- `VERSION`, the package version, read from `package.json` at build time.

### Deprecated

- `TOAST_VERSION`, `MODAL_VERSION` and `CONNECTION_VERSION`: use `VERSION`.
  They now equal it (in 0.1.0 they were fixed strings that would not have
  followed new releases) and will be removed in 1.0.

### Changed

- The stylesheet is built with Tailwind CSS v4 (CSS-first configuration,
  `tw-animate-css` instead of `tailwindcss-animate`). It looks the same as
  0.1.0: it keeps the Tailwind v3 color palette, writes no theme variables to
  `:root` and keeps its utilities out of cascade layers, so the host page's
  own CSS does not override them. Hover styles now apply only on devices that
  can hover (Tailwind v4 `hover:`), so a tap no longer leaves a hover color
  behind on touch screens.
- Demo site: the theme selector now applies the chosen OmniFeedback theme
  (before, the playground always used the built-in components). Themes and UI
  libraries load on demand. Dependencies moved to React 19, Vite 8,
  react-router 7, TypeScript 7, Mantine 9, Chakra UI 3, MUI 9 and Ant Design 6;
  unused ones (lucide-react, Radix, class-variance-authority, clsx,
  tailwind-merge) were removed. `pnpm dev` and `pnpm preview` start the demo.

- The runtime dependency `zustand` moves from 4 to 5 (`^5.1.0`). Nothing changes
  in the API; an app that also uses zustand 4 gets its own copy.

### Fixed

- Type declarations work with React 19's types: components and hooks no
  longer use the global `JSX` namespace (removed in `@types/react` 19), which
  broke type checking without `skipLibCheck`.
- `usePopconfirm` `target` (and the adapter's `triggerRef`) accepts
  `RefObject<HTMLElement | null>`, the type React 19's `useRef(null)` returns.
- A title, subtitle, message, icon or extra of `0` renders inside its element
  in every theme; before, `{title && …}` printed a bare `0` and dropped the
  element. An empty string still renders nothing.
- The built-in drawer shows its header with the close button when `closable`
  is set and the title is an empty string.
- The built-in sheet clears its 300 ms enter timer when it unmounts.

## [0.1.0] - 2026-12-03

First release.

### Added

#### Feedback types

- **Toast**: six positions; slide, fade, scale, bounce or no animation; a
  countdown bar that pauses on hover and when the window loses focus;
  `loading()` with a spinner in every theme and `promise()` that turns the
  same toast into success/error; light, dark or `auto` theme.
- **Modal**: five sizes, focus trap and focus return, scroll lock, inside or
  outside scrolling, nested modals, `initialFocus`/`returnFocus`.
- **Confirm** and **Prompt**: promise-based dialogs; `confirm.danger()`;
  prompt validation (`required`, `minLength`, `maxLength`, `pattern`,
  `validate`), textarea, label and focus options.
- **Popconfirm**: twelve placements, arrow, offset, outside-click dismissal.
- **Drawer**: four sides, five sizes or a custom size, optional overlay, page
  push, focus trap with `initialFocus`/`returnFocus`.
- **Sheet**: bottom sheet with snap points and drag-to-dismiss; action sheets.
- **Banner**: page-wide announcements with actions, sticky and centered
  layouts, `rememberDismiss`, auto-dismiss.
- **Alert**, **Progress** (linear and circular, striped, animated,
  indeterminate), **Loading** (five spinners, overlay, blur, cancel,
  `wrap()`).
- **Result**: success, error, info, warning, 404, 403 and 500 pages, as a
  component or as a full-screen overlay through `useResult`.
- **Connection**: online/offline state, one shared status banner per provider,
  an action queue that runs when the connection returns.
- **Skeleton** (text, avatar, card, table; pulse and wave) and **Empty** (eight
  presets).

#### Themes

Six adapters, theme presets built with Tailwind classes. None of them depends
on the UI library whose look it follows.

- Headless, and the look of shadcn/ui (colors from `--of-*` variables),
  Mantine (Mantine v7 variables with defaults), Chakra UI, MUI and Ant Design.
- Every option of every component works in every theme, and every theme has
  a dark variant.
- `ToastProgressBar`, `ProgressRing`, `useFocusTrap` and `useEscapeLayer`
  are exported for custom adapters; overlays built with the hooks join the
  library's focus and Escape stacks.
- The adapter contract (`IFeedbackAdapter`) lists only components the
  library renders. Each theme also exports a toast container and a
  connection indicator (`MuiToastContainer`, `AntdConnection`, …) for
  standalone use.

#### API and behaviour

- `useFeedback()` plus one hook per feature; `FeedbackProvider` with
  `render*` props to turn individual containers off and a deep-merged
  `config`.
- One Escape stack for all overlays: Escape closes only the topmost layer.
- One z-index scale (`Z_INDEX`, exported) used by the built-in components and
  every theme.
- Callback rules: the `onClose` of a modal, drawer or sheet runs once on
  every removal; `onDismiss`
  runs only on explicit dismissal; confirm, popconfirm and prompt promises
  always settle.
- `FeedbackManager.dismiss(id)` and `removeAfter(id, delay)`.
- `update(id, { duration })` restarts a toast's, alert's or banner's
  auto-dismiss from the update (`0` keeps it), so a loading toast can turn
  into one that closes by itself.
- Accessibility: `useId`-based ids, ARIA roles and live regions (warning and
  error banners are `alert`, the others `status`), focus traps in every
  dialog, `prefers-reduced-motion`.

#### Packaging

- ESM and CommonJS builds, one module per source file, `'use client'` on
  every module.
- Types for `import` and `require` (`.d.ts` / `.d.cts`) and for `node10`
  resolution.
- `omnifeedback/styles.css`: a prebuilt stylesheet, so apps need no Tailwind;
  its reset applies only inside OmniFeedback's elements.
- `omnifeedback/tailwind-preset` for apps that build the classes themselves.
- Only `react` and `react-dom` (18 or 19) as peer dependencies.

#### Quality

- Unit and integration tests (Vitest) with a 90% threshold on every coverage
  metric.
- Theme parity suites: each option must change every theme's output or
  behaviour, and every container must pass it on.
- Playwright tests that run every overlay in every theme in Chromium,
  including option parity and stacking order.
- CI: lint, type check, coverage, build, `check:css` (every class used has a
  rule in the stylesheet), publint and Are The Types Wrong, size budgets,
  browser tests.

### Fixed (found while preparing the release)

#### Packaging

- The main type declarations were overwritten with the headless adapter's.
- `omnifeedback/styles` pointed at a file that was not built.
- `Skeleton.Text` and the other parts were undefined in Next.js server
  components. They are now also exported as `SkeletonText`, `SkeletonAvatar`,
  `SkeletonCard` and `SkeletonTable`.

#### Themes

- Prompt, Result and Skeleton ignored the provider's adapter.
- Many visual options were silently ignored by some themes: toast animation,
  position and countdown bar, loading spinner and blur, circular and striped
  progress, banner actions, drawer size and push, popconfirm offset, prompt
  textarea, skeleton colors, and others.
- Classes that generated no CSS: opacity on CSS-variable and `currentColor`
  colors, arbitrary `duration-[…]`/`ease-[…]` values, `h-18`, `pb-safe`. The
  Mantine theme had no colors without Mantine's own CSS.
- Progress `info` and banner `announcement` variants were unstyled.
- The Ant Design theme had no dark mode.

#### Behaviour

- Escape closed every open overlay at once, and was ignored during a modal's
  enter animation.
- Toasts and the loading overlay appeared under drawers and sheets; a modal
  opened from a drawer appeared under it.
- Two open focus traps overflowed the call stack.
- The shadcn modal and drawer never closed on an outside click.
- Dialog ids were fixed strings, so two open dialogs shared them.
- `onDismiss` and `onClose` ran twice, never, or on the wrong events;
  `rememberDismiss` was stored on auto-dismiss.
- Confirm, popconfirm and prompt promises could stay pending forever.
- Reusing an id left the old item's timers running.
- Progress `onComplete` ran more than once.
- `useConnection` showed one banner per component and nothing when the page
  loaded offline.
- Toast `theme: 'auto'` ignored the page's `dark` class.
- `config` passed to the provider replaced nested defaults instead of merging.

[Unreleased]: https://github.com/muhammetalisongur/omnifeedback/compare/v0.2.3...HEAD
[0.2.3]: https://github.com/muhammetalisongur/omnifeedback/compare/v0.2.2...v0.2.3
[0.2.2]: https://github.com/muhammetalisongur/omnifeedback/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/muhammetalisongur/omnifeedback/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/muhammetalisongur/omnifeedback/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/muhammetalisongur/omnifeedback/releases/tag/v0.1.0
