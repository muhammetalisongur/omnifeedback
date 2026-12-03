# Design: Project Setup

Status: implemented (since v0.1.0)

## Overview

OmniFeedback is a React library published as a single npm package, `omnifeedback`. It is
written in TypeScript (strict mode), built with Vite 8 in library mode, tested with Vitest 5
and Playwright, and styled with Tailwind CSS v4.

The repository is a pnpm workspace with two packages:

- `.` - the library itself (`omnifeedback`)
- `demo/` - the demo site with the Playground (`omnifeedback-demo`, private, not published)

The only runtime dependency is `zustand` (`^5.1.0`). `react` and `react-dom` (`>=18.0.0`)
are peer dependencies. The library has no dependency, peer or optional, on shadcn/ui,
Radix, Mantine, Chakra UI, MUI or Ant Design. The six built-in themes (see
`design/17` to `design/22`) are Tailwind class sets that imitate the look of those
libraries; they do not import them. The demo site installs Mantine, Chakra UI, MUI and Ant
Design and renders the playground inside the chosen library's provider (loaded on demand),
to show a theme next to the real library; the package itself does not.

### Repository layout

```
omnifeedback/
├── src/
│   ├── index.ts            # Main entry: core, hooks, providers, components, utils, adapter types
│   ├── core/               # FeedbackManager, FeedbackStore (Zustand), FeedbackQueue, EventBus, types.ts
│   ├── hooks/              # useFeedback, useToast, useModal, ... plus useFocusTrap, useScrollLock, useDrag
│   ├── providers/          # FeedbackProvider, FeedbackContext
│   ├── components/         # Built-in components and their containers, one folder per feedback type
│   ├── adapters/           # Adapter contract (types.ts), shared building blocks, six themes
│   ├── utils/              # cn, generateId, constants, positioning, portal, pickDefined
│   └── styles/             # index.css (stylesheet entry), theme.css (Tailwind v4 theme), palette.css,
│                           # base.css, animations.css, styles.css.d.ts
├── tests/
│   ├── setup.ts            # Global Vitest setup
│   ├── unit/               # Setup validation test
│   ├── integration/        # Provider + hooks, toast lifecycle, confirm promise, queue overflow
│   └── e2e/                # Playwright specs and the fixture app (tests/e2e/fixtures)
├── scripts/
│   ├── fix-dts.mjs         # Post-build fix-up of the declaration files
│   ├── copy-assets.mjs     # Copies theme.css and the stylesheet types into dist/
│   └── check-css.mjs       # Fails if a Tailwind class used in src/ produced no CSS
├── demo/                   # Demo site (workspace package)
├── design/                 # These design documents
├── .github/workflows/      # ci.yml, release.yml
├── package.json, pnpm-workspace.yaml
├── tsconfig.json, tsconfig.build.json
├── vite.config.ts, vitest.config.ts, playwright.config.ts
├── postcss.config.js       # @tailwindcss/postcss (dev server and e2e fixture)
└── eslint.config.js, .prettierrc
```

Unit tests are co-located with the source (`src/**/*.test.ts(x)`).

## API

### Package entry points

Defined in `package.json` `exports`. Every JavaScript entry ships as ESM (`.js`) and
CommonJS (`.cjs`), each with its own declaration files (`.d.ts` / `.d.cts`).

| Import path | Contents |
|---|---|
| `omnifeedback` | Core classes and types, all hooks, `FeedbackProvider`, built-in components, utilities, the adapter contract types, and `ToastProgressBar` / `ProgressRing` for custom adapters |
| `omnifeedback/adapters/headless` | `headlessAdapter` |
| `omnifeedback/adapters/shadcn` | `shadcnAdapter` |
| `omnifeedback/adapters/mantine` | `mantineAdapter` |
| `omnifeedback/adapters/chakra` | `chakraAdapter` |
| `omnifeedback/adapters/mui` | `muiAdapter` |
| `omnifeedback/adapters/antd` | `antdAdapter` |
| `omnifeedback/styles.css` (alias `omnifeedback/styles`) | Precompiled stylesheet (`dist/styles.css`) |
| `omnifeedback/theme.css` | Tailwind v4 theme (`dist/theme.css`) |

`typesVersions` maps the subpaths for consumers that resolve types with
`moduleResolution: node10`.

### Styling options for consumers

- Import `omnifeedback/styles.css`. It is compiled from `src/styles/index.css` without
  Tailwind's preflight, so it does not reset the host application. A small reset and the
  reduced-motion rules are scoped to elements carrying `data-omnifeedback`. It works with
  any Tailwind version in the host, or none.
- Or, in an application that runs its own Tailwind v4 build, import `tailwindcss`,
  `tw-animate-css` and `omnifeedback/theme.css`, and add
  `@source '<path to>/node_modules/omnifeedback/dist'`. The shadcn theme also needs the
  shadcn color tokens. Tailwind v3 builds are not supported (the v3 preset was removed in
  0.2.0); they use the stylesheet.

### Scripts

| Script | Command |
|---|---|
| `dev` / `preview` | The demo site (`dev:demo` / `preview:demo`) |
| `build` | `vite build`, then `scripts/fix-dts.mjs`, then the Tailwind CLI compiles `dist/styles.css`, then `scripts/copy-assets.mjs` |
| `test` / `test:run` | `vitest` / `vitest run` |
| `test:coverage` | `vitest run --coverage` |
| `test:e2e` | `playwright test` |
| `lint` / `lint:fix` | `eslint src --ext .ts,.tsx` (with `--fix`) |
| `format` / `format:check` | Prettier over `src/**/*.{ts,tsx}` |
| `typecheck` | TypeScript 7 `tsc --noEmit` (`typescript7` alias) |
| `validate` | `lint`, `typecheck`, `test:run` |
| `size` / `size:check` | `size-limit` (`--why` for the breakdown) |
| `check:package` | `publint --pack npm --strict` and `attw --pack .` (the CSS entries are excluded from attw) |
| `check:css` | `node scripts/check-css.mjs`: every Tailwind class used in `src/` has a rule in `dist/styles.css` (run after `build`) |
| `ci:local` | lint, typecheck, coverage, build, check:css, size, check:package, e2e |
| `prepublishOnly` | `validate`, `build`, `check:package` |
| `dev:demo` / `build:demo` / `preview:demo` | Run the demo package |

## Behaviour

### TypeScript

`tsconfig.json` enables `strict` and, in addition, `noUnusedLocals`,
`noUnusedParameters`, `noImplicitReturns`, `noFallthroughCasesInSwitch`,
`noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. Two compilers are installed:
`pnpm typecheck` uses TypeScript 7 (the native compiler, package alias `typescript7`), and
ESLint and `vite-plugin-dts` use TypeScript 6.0 (`typescript`), because TypeScript 7 has
no classic compiler API yet. Module
resolution is `bundler`; the target is ES2020. Path aliases (`@/`, `@core/`, `@hooks/`, `@providers/`,
`@components/`, `@adapters/`, `@utils/`, `@styles/`) are declared in `tsconfig.json`,
`vite.config.ts` and `vitest.config.ts` and must stay in sync.

`tsconfig.build.json` extends it for declaration output (`declaration: true`,
`declarationMap: false`) and excludes test and story files.

Because of `exactOptionalPropertyTypes`, containers build adapter props with conditional
spreads or `pickDefined()` (`src/utils/pickDefined.ts`) instead of passing `undefined`
for optional props.

### Build

`vite.config.ts` builds seven entries (`index` and one per theme) in `es` and `cjs`
formats with `preserveModules: true`, so the output mirrors the `src/` tree and is
tree-shakeable. `react`, `react-dom`, `react/jsx-runtime` and `zustand` are external.
Every output module starts with the banner `"use client";`, so Next.js server components
can import `FeedbackProvider` directly.

Declarations are produced by `vite-plugin-dts` with `rollupTypes: false` (one `.d.ts`
per source file). `scripts/fix-dts.mjs` then rewrites every relative specifier to an
explicit `.js` path and writes a `.d.cts` twin with `.cjs` specifiers, so types resolve
under `node16`/`nodenext` and for the `require` condition. The script fails the build if
a specifier cannot be resolved.

The stylesheet is compiled by the Tailwind CSS v4 CLI from `src/styles/index.css`
(CSS-first configuration, no `tailwind.config.js`). It:

- imports only Tailwind's theme and utilities, not preflight;
- imports base.css and animations.css before the utilities, so utilities (also the
  zero-specificity `space-x-*`/`space-y-*`) override the scoped reset;
- keeps the utilities out of cascade layers. A layered utility loses to any unlayered
  rule of the host page, which would break the themes in apps without Tailwind;
- inlines theme values (`theme(inline)`), so no `--color-*` or other theme variable is
  written to `:root`, where it could replace the host app's own Tailwind theme;
- adds `tw-animate-css` (the v4 successor of `tailwindcss-animate`) and
  `src/styles/theme.css` (animations, easings, `z-*` layers, `bg-striped`);
- uses the Tailwind v3 color palette (`src/styles/palette.css`), so the themes keep the
  colors they had in 0.1;
- scans `src/**/*.{ts,tsx}` without tests;
- maps the shadcn theme's color tokens to `--of-*` CSS variables;
- defines dark mode as a `.dark` ancestor, or the OS setting unless a `.light` ancestor
  opts out.

Tailwind emits nothing for a class it cannot resolve, so `scripts/check-css.mjs` compares
the classes used in `src/` with the rules in `dist/styles.css` and fails on any class
without CSS (typos, names that do not exist, v3 names that v4 dropped).

### Lint and format

`eslint.config.js` (ESLint 10 flat config) lints the TypeScript files in `src/` and
`tests/` with `@eslint/js` recommended, typescript-eslint `strict-type-checked` and
`stylistic-type-checked`, `@eslint-react/eslint-plugin` `recommended-type-checked`
(eslint-plugin-react has no release that runs on ESLint 10) and the two classic
`react-hooks` rules. Rules turned off, each with its reason in the config: the React 19
migration rules (`no-forward-ref`, `no-context-provider`, `no-use-context`, since React 18
is supported), `set-state-in-effect`, `no-array-index-key` and
`no-useless-default-assignment` (themes keep defaults as a runtime net for JavaScript
callers). Notable rules: `no-explicit-any` (error),
`explicit-function-return-type` (error), `consistent-type-imports` (inline type imports),
`consistent-type-definitions: interface`. Prettier uses single quotes, semicolons, a print
width of 100 and LF line endings.

### Bundle size budgets

Enforced by `size-limit` (configured in `package.json`) on the built `dist/` files:

| Check | Limit |
|---|---|
| `{ FeedbackManager }` from `dist/index.js` | 10 KB |
| `{ FeedbackProvider, useToast }` from `dist/index.js` | 28 KB |
| All of `dist/index.js` | 37 KB |
| Each `dist/adapters/<theme>/index.js` | 17 KB |

### Continuous integration

`.github/workflows/ci.yml` runs on pushes and pull requests to `main`: lint, typecheck,
tests with coverage (uploaded to Codecov), build plus `check:css` and `check:package`,
the size-limit check on the built artifact, and the Playwright suite in Chromium.

`.github/workflows/release.yml` runs on `v*` tags: lint, typecheck, coverage, build,
`check:css`, `size`, `check:package`, then `npm publish --provenance --access public` (trusted publishing) and a GitHub release
with generated notes.

## Accessibility

Accessibility requirements are specified per component in the following design documents.
Two project-wide pieces live here: the shipped stylesheet turns off animations and
transitions inside `[data-omnifeedback]` elements under `prefers-reduced-motion: reduce`,
and the Playwright suite contains `tests/e2e/accessibility.spec.ts`.

## Testing

- **React versions**: the repository develops and tests on React 19; the CI job
  `Test (React 18)` repeats the type check and the unit tests on React 18.
- **Vitest** (`vitest.config.ts`): `happy-dom` environment, globals enabled, setup file
  `tests/setup.ts`, includes `src/**/*.test.{ts,tsx}` and `tests/**/*.test.{ts,tsx}`.
  Coverage uses the v8 provider with a 90% threshold for statements, branches, functions
  and lines. `index.ts` barrels, `types.ts` files, tests and config files are excluded
  from coverage.
- **`tests/setup.ts`** registers `@testing-library/jest-dom`, runs cleanup after each test,
  and mocks `matchMedia`, `ResizeObserver`, `IntersectionObserver`,
  `requestAnimationFrame` / `cancelAnimationFrame`, `scrollTo` and `getComputedStyle`.
- **Playwright** (`playwright.config.ts`): specs in `tests/e2e/`, Chromium only. The
  config starts a Vite dev server for the fixture app (`tests/e2e/fixtures/`) on port
  5199 (override with `E2E_PORT`) and never reuses an existing server. CI runs with one
  worker and two retries.

## Examples

Local setup and the checks expected before a commit:

```bash
pnpm install
pnpm validate        # lint + typecheck + unit/integration tests
pnpm test:coverage   # 90% thresholds
pnpm build           # dist/ with JS, types, styles.css and theme.css
pnpm check:css       # every Tailwind class used in src/ produced CSS
pnpm size            # bundle size budgets
pnpm check:package   # publint + are-the-types-wrong
pnpm test:e2e        # Playwright
```

Consumer setup:

```tsx
import type { ReactNode } from 'react';
import { FeedbackProvider } from 'omnifeedback';
import { shadcnAdapter } from 'omnifeedback/adapters/shadcn';
import 'omnifeedback/styles.css';

export function Root({ children }: { children: ReactNode }) {
  return <FeedbackProvider adapter={shadcnAdapter}>{children}</FeedbackProvider>;
}
```

## Limitations

- `omnifeedback/theme.css` needs Tailwind CSS v4; Tailwind v3 builds use the prebuilt
  stylesheet. Hover styles apply only on devices that can hover (Tailwind v4 `hover:`).
- ESLint and the declaration build stay on TypeScript 6.0 until typescript-eslint and
  vite-plugin-dts support TypeScript 7; type checking already runs on 7.
- Playwright runs in Chromium only.
