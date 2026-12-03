# OmniFeedback Implementation Status

OmniFeedback provides fifteen feedback types behind one hook API, rendered by the
built-in components or by one of six Tailwind themes (`headless`, `shadcn`, `mantine`,
`chakra`, `mui`, `antd`). The themes imitate the look of those UI libraries; they do not
depend on them. It is published on npm as `omnifeedback`; versions and changes are in
`CHANGELOG.md`, the release process in `design/23-npm-publishing.md`.

"All six" in the Themes column means each theme implements the component and the parity
suites (`src/components/containerParity.test.tsx`, `src/adapters/parity.test.tsx`,
`src/adapters/resultSheetParity.test.tsx`, `src/adapters/skeletonParity.test.tsx`,
`src/adapters/<theme>/<theme>.round2.test.tsx`, `tests/e2e/parity.spec.ts`) cover its
options.

## Features

| Feature | Hook | Built-in component | Themes | Tests | Design doc | Status |
|---|---|---|---|---|---|---|
| Core (manager, store, queue, events) | `useFeedback`, `useFeedbackManager` | - | - | `src/core/*.test.ts`, `tests/integration/*` | 01 | Done |
| Provider | `useFeedbackContext`, `useAdapter` | `FeedbackProvider` | - | `tests/integration/provider-hooks.test.tsx`, `src/hooks/useFeedback.test.tsx` | 01 | Done |
| Toast | `useToast` | `Toast`, `ToastContainer`, `AdapterToastFrame` | All six | `useToast`, `Toast`, `ToastContainer`, `resolveToastTheme` tests; `tests/integration/toast-lifecycle.test.tsx`; `tests/e2e/toast.spec.ts` | 02 | Done |
| Modal | `useModal` | `Modal`, `ModalContainer` | All six | `useModal`, `Modal`, `useFocusTrap`, `useScrollLock` tests; `src/adapters/modalLayering.test.tsx`; `tests/e2e/modal.spec.ts` | 03 | Done |
| Loading | `useLoading` | `Spinner`, `Loading`, `LoadingOverlay`, `LoadingContainer` | All six | `useLoading`, `Loading`, `LoadingOverlay`, `LoadingContainer`, `Spinner` tests | 04 | Done |
| Alert | `useAlert` | `Alert`, `AlertContainer` | All six | `useAlert`, `Alert` tests | 05 | Done |
| Progress | `useProgress` | `Progress`, `LinearProgress`, `CircularProgress`, `ProgressContainer` | All six | `useProgress`, `Progress`, `LinearProgress`, `CircularProgress` tests | 06 | Done |
| Confirm | `useConfirm` | `Confirm`, `ConfirmContainer` | All six | `useConfirm`, `Confirm`, `ConfirmContainer` tests; `tests/integration/confirm-promise.test.tsx` | 07 | Done |
| Banner | `useBanner` | `Banner`, `BannerContainer` | All six | `useBanner`, `Banner` tests | 08 | Done |
| Drawer | `useDrawer` (`useDrawerPush`) | `Drawer`, `DrawerContainer`, `AdapterDrawerFrame` | All six | `useDrawer`, `Drawer` tests; `src/adapters/drawerEscape.test.tsx` | 09 | Done |
| Popconfirm | `usePopconfirm` | `Popconfirm`, `PopconfirmContainer` | All six | `usePopconfirm`, `Popconfirm` tests | 10 | Done |
| Skeleton | `useSkeleton` | `Skeleton`, `SkeletonText`, `SkeletonAvatar`, `SkeletonCard`, `SkeletonTable`, `SkeletonContainer` | All six | `useSkeleton`, `Skeleton` tests; `src/adapters/skeletonParity.test.tsx` | 11 | Done |
| Empty state | - (component only) | `Empty`, `emptyPresets` | Not themed (neutral styling in every theme) | `Empty` tests | 12 | Done |
| Result | `useResult` | `Result`, `ResultContainer` | All six | `useResult`, `Result`, `ResultContainer` tests; `src/adapters/resultSheetParity.test.tsx` | 13 | Done |
| Connection status | `useConnection` | - (reports through banners) | All six, through the theme's banner | `useConnection`, `useConnection.shared` tests | 14 | Done |
| Prompt | `usePrompt` | `Prompt`, `PromptContainer`, `AdapterPrompt` | All six | `usePrompt`, `Prompt`, `AdapterPrompt`, `validation` tests | 15 | Done |
| Sheet / action sheet | `useSheet` | `Sheet`, `ActionSheetContent`, `SheetConfirmContent`, `SheetContainer` | All six | `useSheet`, `Sheet`, `sheetContent`, `sheetDrag`, `sheetLayering` tests; `src/adapters/resultSheetParity.test.tsx` | 16 | Done |
| Overlay layering and Escape | `useEscapeLayer`, `useFocusTrap`, `useScrollLock` | - | All six | `src/adapters/escapeLayers.test.tsx`, `src/utils/zIndexScale.test.tsx`, `tests/e2e/layering.spec.ts`, `tests/e2e/accessibility.spec.ts` | 01, 03 | Done |
| Themes | - | `headlessAdapter`, `shadcnAdapter`, `mantineAdapter`, `chakraAdapter`, `muiAdapter`, `antdAdapter` | - | `src/adapters/adapters.test.tsx`, parity suites, `tests/e2e/adapters.spec.ts` | 17-22 | Done |
| Build and packaging | - | `dist/` (ESM + CJS, types, `styles.css`, Tailwind v4 `theme.css`) | - | `pnpm check:package`, `pnpm check:css`, `pnpm size` | 00, 23 | Done; v0.1.0 released 2026-12-03 |

Test file names without a path are co-located with the source
(`src/hooks/<name>.test.tsx`, `src/components/<Feature>/<name>.test.tsx`).

## Quality Gates

Run by `pnpm ci:local` locally and by `.github/workflows/ci.yml` on every push and pull
request to `main`:

- `pnpm lint` - ESLint 10 with `strict-type-checked`, `@eslint-react` `recommended-type-checked`, `no-explicit-any`
- `pnpm typecheck` - TypeScript strict, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`
- `pnpm test:coverage` - Vitest, coverage >= 90% for statements, branches, functions and lines
- `pnpm build`, then `pnpm check:css` (every Tailwind class used in `src/` produced CSS)
- `pnpm size` - bundle budgets: core 10 KB, provider + toast 28 KB, full index 37 KB,
  each theme 17 KB
- `pnpm check:package` - publint and are-the-types-wrong
- `pnpm test:e2e` - Playwright (Chromium)

Test totals: 88 Vitest files (83 co-located in src, 5 under tests/) with 2,878 tests; 6 Playwright specs with 135 browser tests; coverage 96.4% statements, 93.3% branches, 94.4% functions, 97.1% lines (Vitest 5 v8 coverage).

## Known Limitations

Collected from the Limitations sections of the design documents; each document has the
details.

### Feedback types
- Toast: no keyboard shortcut and no swipe-to-dismiss. (02)
- Modal: one modal at a time by default; a second `open()` replaces the first unless
  `maxVisible.modal` is raised. `onOpen` runs before the modal renders; `isOpen` stays
  true until the exit transition has finished. (03)
- Loading: `show()` without `overlay: true` renders nothing. At most three loading items exist at once; a fourth removes the oldest.
  Overlays have no focus trap, scroll lock or Escape handling, and several overlays stack
  their backdrops. (04)
- Alert: all `AlertContainer` instances show the same global list. Alerts added through
  `manager.add()` skip the hook's defaults. (05)
- Progress: the built-in components ignore the item's `status`; `strokeWidth` cannot be
  set through `useProgress`. (06)
- Confirm: `show()` does not return the item id. (07)
- Drawer: `onOpen` runs before the drawer renders. Push mode transforms `document.body`,
  which changes the containing block of fixed-position elements while it is active. (09)
- Popconfirm: `close()` acts only on the popconfirm opened by the same hook instance. (10)
- Skeleton: there are no `Skeleton.Button` or `Skeleton.Image` parts. (11)
- Empty state: not themed; preset texts are English and can only be overridden per use.
  (12)
- Result: titles and descriptions are plain strings; the hook has no `extraActions`.
  (13)
- Connection: `offlineDuration` does not tick on its own; queued actions are neither
  persisted nor retried. Status is shown through banners; the themes' `…Connection`
  indicators are standalone exports only. (14)
- Prompt: `isOpen` is local to the hook instance; `validate` is synchronous; built-in
  validation messages are English. (15)
- Sheet: theme sheet components used on their own keep their theme's z-index. (16)

### Themes
- The themes' `…ToastContainer` and `…Connection` components are standalone exports,
  not part of the adapter contract; the provider never renders them. (17-22)
- Confirm and Prompt dialogs always cancel on a backdrop click. (17-22)
- The Chakra, MUI and Ant Design themes use fixed colors; those libraries' theme tokens do
  not recolor them. The shadcn theme reads `--of-*` CSS variables and the Mantine theme
  reads Mantine's `--mantine-*` variables. Dark mode follows a `.dark` ancestor or the OS
  setting, not the libraries' own color-scheme attributes (for example
  `data-mantine-color-scheme`). (17-21)

### Tooling
- `omnifeedback/theme.css` supports Tailwind CSS v4 only; Tailwind v3 projects use the
  prebuilt `omnifeedback/styles.css`. (00)
- E2E tests run in Chromium only. (00)
- Two TypeScript versions: `pnpm typecheck` runs TypeScript 7 (the native
  compiler, installed as the alias `typescript7`); ESLint and the declaration
  build use TypeScript 6.0, because TypeScript 7 has no classic compiler API
  yet, which typescript-eslint (peer `<6.1`) and vite-plugin-dts need. (00)
- Possible improvement: enter/exit animations set state in an effect when `status`
  changes (lint rule `set-state-in-effect` is off); deriving visibility from `status`
  would save one render per transition. (00)
