# OmniFeedback

> Toasts, modals, confirms, prompts, drawers, sheets, banners, alerts, progress and loading for React, behind one hook-based API.

[![npm version](https://img.shields.io/npm/v/omnifeedback.svg)](https://www.npmjs.com/package/omnifeedback)
[![CI](https://github.com/muhammetalisongur/omnifeedback/actions/workflows/ci.yml/badge.svg)](https://github.com/muhammetalisongur/omnifeedback/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/omnifeedback.svg)](https://github.com/muhammetalisongur/omnifeedback/blob/main/LICENSE)

- **One API** for every kind of user feedback: `toast.success()`, `await confirm.show()`, `await prompt.show()`, `modal.open()`, `loading.wrap()`…
- **Promise-based dialogs**: `confirm` resolves to `true`/`false`, `prompt` to the typed value or `null`.
- **Six built-in themes** (headless, shadcn, Mantine, Chakra, MUI, Ant Design look), or none at all.
- **Works without Tailwind**: one prebuilt stylesheet, scoped so it never restyles your page.
- **Accessible**: focus trap (nested dialogs included), Escape, ARIA roles, `prefers-reduced-motion`.
- **Typed**: written in strict TypeScript; ESM and CommonJS, types for both.

## About the themes ("adapters")

The adapters are **theme presets** that make OmniFeedback's components look
like shadcn/ui, Mantine, Chakra UI, MUI or Ant Design. They are built with
Tailwind classes and **do not use or require those libraries**: you do not
install `@mui/material` or `antd` to use the MUI or Ant Design theme, and the
dialogs do not read your MUI/Mantine/Chakra theme object. Brand colors are set
through CSS variables (see [Theming](#theming)).

## Install

```bash
npm install omnifeedback
# or: pnpm add omnifeedback / yarn add omnifeedback
```

Peer dependencies: `react` and `react-dom` 18 or 19. Nothing else.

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

Every feature also has its own hook (`useToast`, `useConfirm`, `useModal`, …)
if you only need one.

### Picking a theme

```tsx
import { FeedbackProvider } from 'omnifeedback';
import { shadcnAdapter } from 'omnifeedback/adapters/shadcn';
import 'omnifeedback/styles.css';

<FeedbackProvider adapter={shadcnAdapter}>{children}</FeedbackProvider>;
```

| Theme | Import |
| --- | --- |
| Headless (plain Tailwind look) | `omnifeedback/adapters/headless` |
| shadcn/ui look | `omnifeedback/adapters/shadcn` |
| Mantine look | `omnifeedback/adapters/mantine` |
| Chakra UI look | `omnifeedback/adapters/chakra` |
| MUI look | `omnifeedback/adapters/mui` |
| Ant Design look | `omnifeedback/adapters/antd` |

Without `adapter`, the built-in components are used. Each adapter entry also
exports its themed components for direct use (`ShadcnSkeleton`, `MuiResult`,
`AntdConnection`, …).

### Next.js (App Router)

The package's modules are marked `'use client'`, so `FeedbackProvider` can be
rendered from a server `layout.tsx`. Import `omnifeedback/styles.css` in that
layout. In server components use `SkeletonText` / `SkeletonCard` / … rather
than `Skeleton.Text`: properties of a client component are not available
across the server/client boundary.

## Styles

**Without Tailwind** (or if you are unsure): import `omnifeedback/styles.css`
once. It holds every class the components use, plus a small reset that only
applies inside OmniFeedback's own elements (`[data-omnifeedback]`); your page's
styles are untouched.

**With Tailwind v3** you can let your build generate the classes instead of
importing the stylesheet. Add the preset and the package to `content`:

```js
// tailwind.config.js
module.exports = {
  presets: [require('omnifeedback/tailwind-preset')],
  content: ['./src/**/*.{ts,tsx}', './node_modules/omnifeedback/dist/**/*.js'],
};
```

The shadcn theme then also needs the `--of-*` variables from
`omnifeedback/styles.css`, or your own shadcn variables mapped onto
`border`, `primary`, `muted`, … in your Tailwind theme. Importing
`omnifeedback/styles.css` as well is always safe.

Dark mode follows `prefers-color-scheme`, and a `dark` / `light` class on an
ancestor overrides it.

## Theming

Colors come from CSS variables with zero-specificity defaults, so any rule of
yours wins:

```css
/* shadcn theme: HSL triplets, same names as shadcn/ui without the prefix */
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
  duration: 5000, // ms, 0 = stays until dismissed
  dismissible: true,
  action: { label: 'View', onClick: () => openFiles() },
});
toast.update(id, { message: 'Still working…' });
toast.dismiss(id);
toast.dismissAll();

// Loading → success / error around a promise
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
const id = loading.show({ message: 'Please wait…', overlay: true });
loading.hide(id);

// Around a promise
const result = await loading.wrap(() => fetchData(), { message: 'Loading…', overlay: true });

// Inline: a non-overlay loading draws nothing by itself; render your own
// spinner from isLoading
const { isLoading } = loading;
```

### Alert, banner, progress

```tsx
const alert = useAlert();
const banner = useBanner();
const progress = useProgress();

alert.warning('Your session expires in 5 minutes');

banner.show({
  message: 'Scheduled maintenance tonight at 23:00',
  variant: 'warning',
  position: 'top',
  dismissible: true,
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

### Standalone components

Skeleton, result pages and empty states are page content, not overlays, so
you render them yourself. Inside a `FeedbackProvider` with an adapter,
`Skeleton` (and `SkeletonText`, `SkeletonCard`, `SkeletonAvatar`, `SkeletonTable`) and `Result`
take that theme's look; `Empty` has one look for every theme.

```tsx
import { Skeleton, SkeletonText, Result, Empty } from 'omnifeedback';

<Skeleton width={120} height={20} />
<SkeletonText lines={3} />
<Result status="success" title="Payment received" />
<Empty title="No orders yet" />
```

`useSkeleton` and `useResult` only keep track of state (`isVisible(id)`); they
do not render anything.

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

While a component using `useConnection` is mounted, going offline shows a
banner (in the active theme), and coming back shows "Connection restored!"
for 3 seconds. Pass `{ enabled: false }` to only track the state, or change
the texts with `offlineMessage` / `onlineMessage`.

## Provider options

```tsx
<FeedbackProvider
  adapter={muiAdapter}
  toastPosition="bottom-right"
  toastMaxVisible={3}
  config={{
    defaultDuration: 4000,
    maxVisible: { toast: 3, modal: 2 },
    enableAnimations: true,
  }}
>
  {children}
</FeedbackProvider>
```

`renderToasts`, `renderModals`, … (all `true` by default) turn off the
built-in container of a feature if you render it elsewhere.

## Testing your app

The dialogs are ordinary DOM: query them with Testing Library
(`getByRole('dialog')`, `getByRole('button', { name: 'OK' })`). Animations
wait for `transitionend`; in jsdom/happy-dom use fake timers or `findBy*`.

## Requirements

- React 18 or 19
- A browser with CSS `:where()` support (all evergreen browsers)

## Development

```bash
pnpm install
pnpm dev            # demo site
pnpm test           # unit tests (Vitest)
pnpm test:e2e       # browser tests (Playwright)
pnpm validate       # lint + typecheck + tests
pnpm ci:local       # everything CI runs
```

## License

MIT © [Muhammet Ali Songur](https://github.com/muhammetalisongur)
