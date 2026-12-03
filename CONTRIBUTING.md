# Contributing to OmniFeedback

Thank you for helping. This document explains how the project is set up, the
rules a change has to meet, and how a release is cut. For what the library
does, read the [README](README.md); for the detailed code conventions, read
[AGENTS.md](AGENTS.md).

## Setup

Requirements: Node.js 20 or later (CI uses Node.js 24) and pnpm 12 (the
version is pinned in `packageManager` in `package.json`; `npx pnpm@12 install`
works without a global install). Dependency build scripts run only for the
packages listed under `allowBuilds` in `pnpm-workspace.yaml`.

```bash
git clone https://github.com/muhammetalisongur/omnifeedback.git
cd omnifeedback
pnpm install
pnpm dev          # playground at the repository root (Vite)
pnpm dev:demo     # the demo site in demo/
```

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm test` | Vitest in watch mode |
| `pnpm test:run` | Vitest once |
| `pnpm test:coverage` | Vitest once with coverage; fails below the thresholds |
| `pnpm test:e2e` | Playwright (Chromium) against the fixture app in `tests/e2e/fixtures` |
| `pnpm lint` / `pnpm lint:fix` | ESLint on `src` and `tests` |
| `pnpm typecheck` | `tsc --noEmit` with TypeScript 7 (ESLint and the build use TypeScript 6) |
| `pnpm format` / `pnpm format:check` | Prettier on `src` |
| `pnpm build` | Library build into `dist/`: Vite (ESM + CJS), declaration fix-up, `dist/styles.css` (Tailwind v4 CLI), `dist/theme.css` |
| `pnpm check:css` | After a build: fails if a class used in `src` has no rule in `dist/styles.css` |
| `pnpm check:package` | After a build: publint and Are The Types Wrong on the packed package |
| `pnpm size` | After a build: size-limit budgets from `package.json` |
| `pnpm validate` | `lint`, `typecheck`, `test:run` (the quick check before a commit) |
| `pnpm ci:local` | Everything CI runs: `lint`, `typecheck`, `test:coverage`, `build`, `check:css`, `size`, `check:package`, `test:e2e` |

Run `pnpm validate` while you work and `pnpm ci:local` before you open a pull
request. Install the Playwright browser once with
`pnpm exec playwright install chromium`.

## How a change is made

### Design first

Every feature has a design document in [`design/`](design/) (for example
`design/02-toast-system.md`). The design document describes the options,
defaults, behaviour, accessibility and tests of the feature, and it must
match the code.

1. Read the design document of the feature you are changing.
2. For a new option or a change in behaviour, update the design document in
   the same pull request.
3. Write the tests, then the implementation.
4. Update `CHANGELOG.md` under the unreleased section for any user-facing
   change, and the README if the public API or a documented behaviour
   changes.

### Every option works in every theme

The library has built-in components and six themes (`headless`, `shadcn`,
`mantine`, `chakra`, `mui`, `antd`) in `src/adapters/<theme>/`. A theme is a
set of Tailwind-based components behind the adapter contract in
`src/adapters/types.ts`. Themes must not import the libraries they imitate.

An option that a built-in component supports must work in all six themes,
and behaviour (timers, focus, Escape layering, page push) is implemented
once, outside the themes. A change to an option is therefore a change to the
contract, to every theme and to the container that passes the option on.

The parity suites are the acceptance tests for any change to a theme, an
option or a container:

| Suite | Checks |
| --- | --- |
| `src/adapters/parity.test.tsx` | Each option changes every theme's output or behaviour; an ignored option fails |
| `src/adapters/resultSheetParity.test.tsx` | Result options and sheet titles in every theme |
| `src/adapters/skeletonParity.test.tsx` | Skeleton colors and timing in every theme |
| `src/components/containerParity.test.tsx` | Containers hand every option to the theme; shared behaviour works with and without a theme |
| `src/adapters/adapters.test.tsx` | Every theme implements the full contract |
| `src/adapters/escapeLayers.test.tsx`, `modalLayering.test.tsx`, `drawerEscape.test.tsx` | Escape and stacking across themes |
| `tests/e2e/parity.spec.ts`, `tests/e2e/adapters.spec.ts` | The same in a real browser: computed sizes and colors, clicks, Escape, the countdown |

A new option is not done until it has a case in these suites that fails when
any theme ignores it.

## Code rules

The full conventions are in [AGENTS.md](AGENTS.md). The ones checked on every
pull request:

- **Strict TypeScript.** `strict` plus `noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes`, `noUnusedLocals` and `noUnusedParameters`
  are on (`tsconfig.json`). `pnpm typecheck` must pass.
- **No `any`.** `@typescript-eslint/no-explicit-any` is an error. Write a
  specific type.
- **Explicit return types** on functions (enforced by ESLint), and JSDoc on
  public APIs.
- **Coverage of at least 90 %** for statements, branches, functions and lines
  (`vitest.config.ts`). `pnpm test:coverage` fails below that.
- Unit tests live next to the source (`src/**/*.test.ts(x)`); integration
  tests in `tests/integration/`; browser tests in `tests/e2e/`.
- Code, comments and messages are in English.
- SSR safety: no access to `window` or `document` during render.
- Clean up timers, listeners and subscriptions; use portals and the shared
  z-index order for overlays.

## Commits and pull requests

Commit messages follow the Conventional Commits style used in the history:

```
<type>(<optional scope>): <summary in lower case, no trailing period>

<body: what changed and why, as a short list or paragraphs>
```

Types used: `feat`, `fix`, `docs`, `test`, `refactor`, `ci`, `chore`.
Scopes are a feature or area when it helps (`toast`, `drawer`, `adapters`,
`build`, `e2e`). Examples from the log:

```
fix: Result and Skeleton follow the adapter; Skeleton parts work in RSC
fix(build): ship working types and a standalone stylesheet
test(e2e): run every theme in the browser; fix Escape during enter, CI gates
```

Work on a branch named after the change (`fix/...`, `feat/...`,
`docs/...`) and open a pull request against `main`. CI
(`.github/workflows/ci.yml`) runs lint, type check, tests with coverage,
build with `check:css` and `check:package`, bundle size and the Playwright
suite; all jobs must pass before merging.

## Releases

Releases are published to npm by `.github/workflows/release.yml` when a tag
matching `v*` is pushed. Maintainers:

1. Make sure CI is green on `main`.
2. In `CHANGELOG.md`, give the unreleased section its version and date
   ([Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format).
3. Run `pnpm version <patch|minor|major>`. The `version` script stages
   `CHANGELOG.md` into the version commit, and `postversion` pushes the
   commit and the tag. (For a version that is already set in
   `package.json`, commit and push the tag `v<version>` yourself.)
4. The workflow then runs lint, type check and tests with coverage, builds,
   runs `check:css`, the size budgets and `check:package`, publishes with
   `npm publish --provenance --access public` (trusted publishing through
   GitHub's OIDC token; the `NPM_TOKEN` secret is only a fallback), and creates
   a GitHub Release with generated notes.

The release workflow does not run the Playwright suite; CI on `main` does,
which is why step 1 matters.
`design/23-npm-publishing.md` describes the package layout and the release in
detail.

## Reporting issues

Use [GitHub issues](https://github.com/muhammetalisongur/omnifeedback/issues)
for bugs and feature requests. Include the version, the theme (or none), the
React version, and a minimal reproduction. Report security problems privately
as described in [SECURITY.md](SECURITY.md).
