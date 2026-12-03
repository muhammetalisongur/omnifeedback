# Quick start

This guide takes you from installation to a first toast, confirm dialog and
prompt. The [README](README.md) is the full reference: every hook, option and
guarantee is described there.

## 1. Install

```bash
npm install omnifeedback
# or: pnpm add omnifeedback / yarn add omnifeedback
```

Requirements: React 18 or 19 (`react` and `react-dom` are the only peer
dependencies) and an evergreen browser.

## 2. Import the stylesheet

Import the prebuilt stylesheet once, in your entry file or root layout:

```tsx
import 'omnifeedback/styles.css';
```

It contains every class the components use. Its reset only applies inside
OmniFeedback's own elements, so your page's styles are not affected. You do
not need Tailwind. If you build with Tailwind CSS v4 and prefer to generate the
classes yourself, see [Styles and theming](README.md#styles-and-theming).

## 3. Add the provider

Wrap your application in `FeedbackProvider`. It holds the feedback state and
renders the containers for toasts, dialogs, drawers and the other overlays.

```tsx
import type { ReactElement } from 'react';
import { FeedbackProvider } from 'omnifeedback';
import 'omnifeedback/styles.css';

export function App(): ReactElement {
  return (
    <FeedbackProvider toastPosition="top-right">
      <Page />
    </FeedbackProvider>
  );
}
```

## 4. Show your first feedback

Every feature is available from `useFeedback()`, or from its own hook
(`useToast`, `useConfirm`, `usePrompt`, ...). The hooks must be called inside
the provider.

```tsx
import type { ReactElement } from 'react';
import { useFeedback } from 'omnifeedback';

export function Page(): ReactElement {
  const { toast, confirm, prompt } = useFeedback();

  const notify = (): void => {
    toast.success('Settings saved');
  };

  const remove = async (): Promise<void> => {
    // Resolves to true (confirmed) or false (cancelled or closed)
    const ok = await confirm.danger('This cannot be undone.', { title: 'Delete project?' });
    if (ok) {
      toast.info('Project deleted');
    }
  };

  const rename = async (): Promise<void> => {
    // Resolves to the entered value, or null when cancelled
    const name = await prompt.show({
      title: 'Rename project',
      label: 'Project name',
      defaultValue: 'My project',
      required: true,
      minLength: 3,
    });
    if (name !== null) {
      toast.success(`Renamed to ${name}`);
    }
  };

  return (
    <>
      <button onClick={notify}>Save</button>
      <button onClick={() => void remove()}>Delete</button>
      <button onClick={() => void rename()}>Rename</button>
    </>
  );
}
```

Validation, Escape handling, focus management and stacking work out of the
box. See [Behaviour you can rely on](README.md#behaviour-you-can-rely-on).

## 5. Pick a theme

Without an `adapter`, the built-in components are used. Six themes are
available; each is a set of Tailwind-based components that reproduces the
look of a design system:

| Theme | Import |
| --- | --- |
| Headless | `import { headlessAdapter } from 'omnifeedback/adapters/headless'` |
| shadcn/ui look | `import { shadcnAdapter } from 'omnifeedback/adapters/shadcn'` |
| Mantine look | `import { mantineAdapter } from 'omnifeedback/adapters/mantine'` |
| Chakra UI look | `import { chakraAdapter } from 'omnifeedback/adapters/chakra'` |
| MUI look | `import { muiAdapter } from 'omnifeedback/adapters/mui'` |
| Ant Design look | `import { antdAdapter } from 'omnifeedback/adapters/antd'` |

```tsx
import type { ReactElement, ReactNode } from 'react';
import { FeedbackProvider } from 'omnifeedback';
import { shadcnAdapter } from 'omnifeedback/adapters/shadcn';
import 'omnifeedback/styles.css';

export function Providers({ children }: { children: ReactNode }): ReactElement {
  return <FeedbackProvider adapter={shadcnAdapter}>{children}</FeedbackProvider>;
}
```

The themes do not use or require the libraries they imitate: you do not
install `@mui/material` or `antd` to use the MUI or Ant Design theme. Every
option works in every theme, so switching themes changes the look, not the
behaviour. Colors and dark mode are covered in
[Styles and theming](README.md#styles-and-theming).

## 6. Next.js (App Router)

Every module of the package is marked `'use client'`, so you can render
`FeedbackProvider` directly in a server `layout.tsx` and import the
stylesheet there:

```tsx
// app/layout.tsx
import type { ReactElement, ReactNode } from 'react';
import { FeedbackProvider } from 'omnifeedback';
import 'omnifeedback/styles.css';

export default function RootLayout({ children }: { children: ReactNode }): ReactElement {
  return (
    <html lang="en">
      <body>
        <FeedbackProvider>{children}</FeedbackProvider>
      </body>
    </html>
  );
}
```

Components that call the hooks (`useFeedback`, `useToast`, ...) must be
client components (`'use client'` at the top of their file). To use a theme,
put the provider with its `adapter` in a small client component (like
`Providers` in step 5) and render that from the layout. For skeletons in
server components, see
[Next.js and server rendering](README.md#nextjs-and-server-rendering).

## Where to go next

- [README: API](README.md#api) for modals, drawers, sheets, banners, alerts,
  progress, loading, popconfirm, result pages, skeletons, empty states and
  connection status.
- [README: Provider options](README.md#provider-options) for durations,
  limits and turning off individual containers.
- [README: Testing your app](README.md#testing-your-app) for querying the
  dialogs with Testing Library.
- [`design/`](design/) for the design document of each feature.
- [CONTRIBUTING.md](CONTRIBUTING.md) to work on the library itself.
