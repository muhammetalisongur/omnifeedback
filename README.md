# OmniFeedback

Toasts, dialogs, drawers, sheets, banners, alerts, progress, loading and page states for React, behind one hook-based API, with six interchangeable themes.

[![npm version](https://img.shields.io/npm/v/omnifeedback.svg)](https://www.npmjs.com/package/omnifeedback)
[![CI](https://github.com/muhammetalisongur/omnifeedback/actions/workflows/ci.yml/badge.svg)](https://github.com/muhammetalisongur/omnifeedback/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/omnifeedback.svg)](https://github.com/muhammetalisongur/omnifeedback/blob/main/LICENSE)

**[Try it in the browser](https://muhammetalisongur.github.io/omnifeedback/)**: choose a theme, press the buttons, copy the code.

![The same confirm dialog and toasts in the six themes: shadcn/ui, Mantine, Chakra UI, MUI, Ant Design and headless](https://raw.githubusercontent.com/muhammetalisongur/omnifeedback/main/docs/media/omnifeedback-themes.gif)

## Contents

- [Features](#features)
- [Install](#install)
- [Quick start](#quick-start)
- [Themes](#themes)
- [Styles and theming](#styles-and-theming)
- [API](#api)
- [Behaviour you can rely on](#behaviour-you-can-rely-on)
- [Provider options](#provider-options)
- [Next.js and server rendering](#nextjs-and-server-rendering)
- [Testing your app](#testing-your-app)
- [How the library is tested](#how-the-library-is-tested)
- [Requirements](#requirements)
- [Development](#development)

## Features

![All 15 feedback types, from toast to connection status, each with the call that shows it](https://raw.githubusercontent.com/muhammetalisongur/omnifeedback/main/docs/media/omnifeedback-types.gif)

- **One API for every kind of feedback**: `toast.success()`, `await confirm.show()`, `await prompt.show()`, `modal.open()`, `loading.wrap()` and more, from a single `useFeedback()` hook or one hook per feature.
- **Promise-based dialogs**: `confirm` and `popconfirm` resolve to `true`/`false`, `prompt` to the entered value or `null`. Every promise settles, also when the dialog is replaced or removed.
- **Six themes with identical behaviour**: headless, and the look of shadcn/ui, Mantine, Chakra UI, MUI and Ant Design. Every theme supports every option; switching themes changes the look, not the behaviour.
- **No Tailwind required**: one prebuilt stylesheet, scoped so it never restyles your page. Tailwind v4 users can generate the classes with `omnifeedback/theme.css` instead.
- **Accessible**: focus trap and focus return for every dialog, Escape closes only the topmost layer, ARIA roles and live regions, `prefers-reduced-motion`.
- **Server rendering**: every module is marked `'use client'`, markup is deterministic, and nothing touches `window` during render.
- **Typed**: strict TypeScript; ESM and CommonJS builds with types for both.

| Feature | Hook | Purpose |
| --- | --- | --- |
| Toast | `useToast` | Short, auto-dismissing notifications, with an optional countdown bar |
| Modal | `useModal` | Dialogs with your own content |
| Confirm | `useConfirm` | Yes/no question, resolves to a boolean |
| Prompt | `usePrompt` | Asks for a value, with validation |
| Popconfirm | `usePopconfirm` | Small confirmation anchored to an element |
| Drawer | `useDrawer` | Side panel, optionally pushing the page |
| Sheet | `useSheet` | Bottom sheet with snap points, and action sheets |
| Banner | `useBanner` | Page-wide announcement bar |
| Alert | `useAlert` | Inline-style message stack |
| Progress | `useProgress` | Linear or circular progress indicators |
| Loading | `useLoading` | Overlay spinner, or loading state around a promise |
| Result | `useResult`, `<Result>` | Success, error, 404, 403 and 500 pages |
| Connection | `useConnection` | Online/offline state, banners and an action queue |
| Skeleton, Empty | `<Skeleton>`, `<Empty>` | Placeholders and empty states |

## Install

```bash
npm install omnifeedback
# or: pnpm add omnifeedback / yarn add omnifeedback
```

The only peer dependencies are `react` and `react-dom` (18 or 19).

## Quick start

```tsx
import { FeedbackProvider } from 'omnifeedback';
import 'omnifeedback/styles.css';

export function App() {
  return (
    <FeedbackProvider toastPosition="top-right">
      <Page />
    </FeedbackProvider>
  );
}
```

```tsx
import { useFeedback } from 'omnifeedback';

function Page() {
  const { toast, confirm, loading } = useFeedback();

  const save = async () => {
    try {
      await loading.wrap(() => saveData(), { message: 'Saving…', overlay: true });
      toast.success('Saved');
    } catch {
      toast.error('Could not save');
    }
  };

  const remove = async () => {
    const ok = await confirm.danger('This cannot be undone.', { title: 'Delete item?' });
    if (ok) {
      await deleteItem();
      toast.success('Deleted');
    }
  };

  return (
    <>
      <button onClick={save}>Save</button>
      <button onClick={remove}>Delete</button>
    </>
  );
}
```

## Themes

Without an `adapter`, the built-in components are used. To use a theme, pass
its adapter to the provider:

```tsx
import { FeedbackProvider } from 'omnifeedback';
import { shadcnAdapter } from 'omnifeedback/adapters/shadcn';
import 'omnifeedback/styles.css';

<FeedbackProvider adapter={shadcnAdapter}>{children}</FeedbackProvider>;
```

| Theme | Import | Colors come from |
| --- | --- | --- |
| Headless (neutral Tailwind look) | `omnifeedback/adapters/headless` | Tailwind palette |
| shadcn/ui look | `omnifeedback/adapters/shadcn` | `--of-*` CSS variables |
| Mantine look | `omnifeedback/adapters/mantine` | `--mantine-color-*` CSS variables |
| Chakra UI look | `omnifeedback/adapters/chakra` | Chakra palette |
| MUI look | `omnifeedback/adapters/mui` | Material palette |
| Ant Design look | `omnifeedback/adapters/antd` | Ant Design palette |

**What a theme is.** The adapters are themes built with Tailwind
classes. They reproduce the look of each design system but **do not use or
require those libraries**: you do not install `@mui/material` or `antd` to use
the MUI or Ant Design theme, and the dialogs do not read your MUI, Mantine or
Chakra theme object.

**Same options everywhere.** Every option of every component works in every
theme: toast animation, position, countdown bar, pause on hover and theme;
loading spinner, variant, blur and cancel; circular and striped progress;
banner actions and layout; drawer size, overlay and push; popconfirm arrow,
offset and outside click; prompt label, rows and focus options; result size
and action states; skeleton colors and timing; and the rest. Behaviour such as
timers, pausing, page push, focus handling and Escape layering is implemented
once and shared by all themes. This is verified by tests, see
[How the library is tested](#how-the-library-is-tested).

Each adapter entry also exports its themed components for direct use
(`ShadcnSkeleton`, `MuiResult`, `AntdConnection`, …). To write your own
theme, implement `IFeedbackAdapter`; `ToastProgressBar` and `ProgressRing` are
exported as building blocks. `design/22-adapter-headless.md` describes the
contract.

## Styles and theming

**Without Tailwind** (or if you are unsure), import `omnifeedback/styles.css`
once. It contains every class the components use, plus a small reset that only
applies inside OmniFeedback's own elements (`[data-omnifeedback]`). Your
page's styles are not touched.

**With Tailwind CSS v4** you can let your build generate the classes instead.
Import the theme and point Tailwind at the package:

```css
/* app.css */
@import 'tailwindcss';
@import 'tw-animate-css';          /* enter/exit animations; shadcn/ui apps have it */
@import 'omnifeedback/theme.css';  /* animations, easings, z-* layers, bg-striped */
@source '../node_modules/omnifeedback/dist';
```

The classes then use your own Tailwind theme (colors, radii, fonts). The shadcn
theme also needs the shadcn color tokens (`border`, `primary`, `muted`, ...),
which every shadcn/ui project defines; without them, import
`omnifeedback/styles.css` as well, which is always safe.

**Tailwind v3** projects use `omnifeedback/styles.css`: it is prebuilt and
does not depend on your Tailwind version.

**Dark mode** follows `prefers-color-scheme`. A `dark` or `light` class on an
ancestor overrides it. Every theme has a dark variant.

**Brand colors** come from CSS variables with zero-specificity defaults, so
any rule of yours wins:

```css
/* shadcn theme: HSL triplets, the shadcn/ui names without the prefix */
:root {
  --of-primary: 262 83% 58%;
  --of-primary-foreground: 0 0% 100%;
}

/* Mantine theme: Mantine v7 variable names */
:root {
  --mantine-color-blue-6: #7c3aed;
}
```

If you already use shadcn/ui, point the `--of-*` names at your own variables
(`--of-primary: var(--primary)`).

## API

### Toast

```tsx
const toast = useToast();

toast.success('Saved');
toast.error('Something went wrong');
toast.warning('Check your input');
toast.info('New version available');

const id = toast.show({
  message: 'File uploaded',
  title: 'Upload complete',
  variant: 'success',
  duration: 5000, // ms; 0 keeps it until dismissed
  showProgress: true, // countdown bar
  pauseOnHover: true,
  action: { label: 'View', onClick: () => openFiles() },
});
toast.update(id, { message: 'Still working…' });
toast.update(id, { message: 'Done', duration: 3000 }); // timer restarts now
toast.dismiss(id);
toast.dismissAll();

// A spinner while work runs; update the same toast when it is done
const saving = toast.loading('Saving…');
toast.update(saving, { loading: false, variant: 'success', message: 'Saved', duration: 3000 });

// Loading → success / error around a promise (one toast, updated in place)
const data = await toast.promise(fetchData(), {
  loading: 'Loading…',
  success: 'Loaded',
  error: (err) => `Failed: ${String(err)}`,
});
```

### Confirm

```tsx
const confirm = useConfirm();

const ok = await confirm.show({
  title: 'Leave page?',
  message: 'Unsaved changes will be lost.',
  confirmText: 'Leave',
  cancelText: 'Stay',
});

const remove = await confirm.danger('This cannot be undone.', { title: 'Delete item?' });
```

### Prompt

```tsx
const prompt = usePrompt();

const name = await prompt.show({
  title: 'Rename file',
  label: 'File name',
  defaultValue: 'report.pdf',
  required: true,
  minLength: 3,
  validate: (value) => (value.includes('/') ? 'No slashes' : true), // true = valid
});
if (name !== null) {
  rename(name);
}
```

### Modal

```tsx
const modal = useModal();

const id = modal.open({
  title: 'Edit profile',
  content: <ProfileForm />,
  size: 'lg', // sm, md, lg, xl, full
  closeOnBackdropClick: true,
  closeOnEscape: true,
  onClose: () => console.log('closed'),
  footer: <button onClick={() => modal.close(id)}>Close</button>,
});
modal.closeAll();
```

### Drawer and sheet

```tsx
const drawer = useDrawer();
const sheet = useSheet();

const id = drawer.open({ title: 'Settings', content: <Settings />, position: 'right', size: 'md' });
drawer.close(id);

sheet.open({ title: 'Share', content: <ShareMenu />, snapPoints: [40, 90] });
```

### Loading

```tsx
const loading = useLoading();

// Full-screen overlay
const id = loading.show({ message: 'Please wait…', overlay: true, blur: true });
loading.hide(id);

// Around a promise
const result = await loading.wrap(() => fetchData(), { message: 'Loading…', overlay: true });

// Inline: a loading without `overlay` draws nothing by itself;
// render your own spinner from isLoading
const { isLoading } = loading;
```

A cancellable overlay (`cancellable: true, onCancel`) calls `onCancel` and
leaves hiding to you, because only your code knows whether the work stopped.

### Alert, banner, progress

```tsx
const alert = useAlert();
const banner = useBanner();
const progress = useProgress();

alert.warning('Your session expires in 5 minutes');

banner.show({
  message: 'Scheduled maintenance tonight at 23:00',
  variant: 'warning',
  dismissible: true,
  actions: [{ label: 'Details', onClick: () => openStatusPage() }],
});

const id = progress.show({ value: 0, label: 'Uploading…', showPercentage: true });
progress.update(id, 50);
progress.complete(id);
```

### Popconfirm

```tsx
const popconfirm = usePopconfirm();
const buttonRef = useRef<HTMLButtonElement>(null);

const ok = await popconfirm.show({
  target: buttonRef,
  message: 'Delete this row?',
  placement: 'top',
});
```

### Result pages

As a full-screen overlay, from a hook:

```tsx
const result = useResult();

result.success({
  title: 'Payment received',
  description: 'A receipt is on its way to your inbox.',
  primaryAction: { label: 'Back to orders', onClick: () => navigate('/orders') },
});
```

Clicking an action runs it and closes the result; the close button and Escape
call `onClose`. Or render it as page content:

```tsx
import { Result } from 'omnifeedback';

<Result status="404" title="Page not found" primaryAction={{ label: 'Home', onClick: goHome }} />;
```

### Skeleton and empty states

Skeletons and empty states are page content, so you render them yourself.
Inside a provider with an adapter, `Skeleton` and its parts take that theme's
look; `Empty` has one look for every theme.

```tsx
import { Skeleton, SkeletonText, Empty } from 'omnifeedback';

<Skeleton width={120} height={20} animation="wave" />
<SkeletonText lines={3} />
<Empty title="No orders yet" />
```

### Connection status

```tsx
import { useConnection } from 'omnifeedback';

const { isOnline, queueAction } = useConnection();

const save = async () => {
  if (isOnline) {
    await saveDraft();
  } else {
    queueAction(() => saveDraft()); // runs when the connection is back
  }
};
```

While a component that uses `useConnection` (or `useFeedback`) is mounted,
going offline shows one offline banner in the active theme, also when the page
was already offline when it loaded. Coming back shows "Connection restored!"
for 3 seconds. However many components use the hook, one change shows one
banner. Pass `{ enabled: false }` to only track the state, or change the texts
with `offlineMessage` and `onlineMessage`.

## Behaviour you can rely on

- **Escape closes one layer.** Modals, drawers, sheets, confirms, prompts and
  popconfirms share one layer stack: Escape closes only the topmost one. A
  layer that is closing passes Escape to the one below.
- **Layering.** Overlays stack in a fixed order, the same in every theme:
  banner, drawer, sheet, modal, popconfirm, confirm and prompt, result,
  loading, toast. A modal opened from a drawer appears above it; toasts stay
  visible above everything.
- **Callbacks run once.** The `onClose` of a modal, drawer or sheet runs once
  on every way it can leave: close button, Escape, backdrop, `close()`,
  `closeAll()`, or being replaced. `onDismiss` on toasts, alerts and banners runs only when the user
  or your code dismisses that item explicitly (close button, `dismiss(id)`,
  `hide(id)`), not on auto-dismiss or `dismissAll()`. A banner's
  `rememberDismiss` is stored only on an explicit dismissal.
- **Promises settle.** `confirm`, `popconfirm` and `prompt` resolve
  `false`/`null` when the dialog is cancelled, replaced, closed through
  `close()` or removed in any other way.
- **Focus.** Every dialog traps Tab, starts on a sensible element (the input
  of a prompt, the confirm button of a confirm or popconfirm) and returns
  focus to where it was when it closes.

## Provider options

```tsx
<FeedbackProvider
  adapter={muiAdapter}
  toastPosition="bottom-right"
  toastMaxVisible={3}
  config={{
    defaultDuration: 4000,
    maxVisible: { modal: 2, drawer: 2 }, // merged with the defaults
  }}
>
  {children}
</FeedbackProvider>
```

`renderToasts`, `renderModals`, `renderResults` and the other `render*` props
(all `true` by default) turn off the built-in container of a feature if you
render it elsewhere.

## Next.js and server rendering

The package's modules are marked `'use client'`, so `FeedbackProvider` can be
rendered from a server `layout.tsx`. Import `omnifeedback/styles.css` in that
layout. In server components use `SkeletonText`, `SkeletonCard`,
`SkeletonAvatar` and `SkeletonTable` rather than `Skeleton.Text`: properties
of a client component are not available across the server/client boundary.
Rendered markup is deterministic, so hydration matches.

## Testing your app

The dialogs are ordinary DOM: query them with Testing Library
(`getByRole('dialog')`, `getByRole('alertdialog')`,
`getByRole('button', { name: 'OK' })`). Animations wait for `transitionend`;
in jsdom or happy-dom use fake timers or `findBy*` queries.

## How the library is tested

- **Unit and integration tests** (Vitest, happy-dom) for the core, every hook
  and every component, with at least 90% coverage on every metric.
- **Theme parity tests** run the same suite against all six themes: each
  option must change a theme's output or behaviour (an ignored option fails),
  and containers must hand every option to the theme.
- **Browser tests** (Playwright, Chromium) open every overlay in every theme
  and in the built-in components, and check what a user sees: computed sizes,
  colors and filters, the running countdown, Escape and outside clicks,
  stacking order.
- **Package checks**: the build is checked with publint and Are The Types
  Wrong, bundle size budgets are enforced, and `check:css` fails the build if
  any class used by a component has no rule in the shipped stylesheet.

## Requirements

- React 18 or 19
- A browser with CSS `:where()` and `color-mix()` support (all evergreen browsers)

## Development

```bash
pnpm install
pnpm dev            # demo site
pnpm test           # unit tests (Vitest)
pnpm test:e2e       # browser tests (Playwright)
pnpm validate       # lint + typecheck + tests
pnpm ci:local       # everything CI runs
```

Design documents for every feature are in [`design/`](design/).
Contributions are welcome, see [CONTRIBUTING.md](CONTRIBUTING.md). If OmniFeedback is useful to you, you can
[sponsor it](https://github.com/sponsors/muhammetalisongur).

## License

MIT © [Muhammet Ali Songur](https://github.com/muhammetalisongur)
