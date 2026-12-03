# Design: Package and Release

Status: implemented

## Overview

OmniFeedback is published to npm as `omnifeedback`. The package ships ES
module and CommonJS builds, per-file type declarations for both, one entry
point per theme, a precompiled stylesheet and a Tailwind CSS v4 theme.

Releases are meant to be published by the GitHub Actions workflow
`.github/workflows/release.yml`, which runs when a `v*` tag is pushed. npm
authenticates it through trusted publishing (GitHub's OIDC token, no stored
secret). 0.1.0 and 0.2.0 were published with an npm token; every release since
0.2.1 goes through trusted publishing, and the token was removed.

The version lives only in `package.json`; `CHANGELOG.md` and the GitHub Releases list
every release, and the README badge shows the latest one on npm. The package root
exports the version as `VERSION`, read from `package.json` at build time, so it cannot
drift from the published version.

## Package layout

### Dependencies

- `peerDependencies`: `react >=18.0.0`, `react-dom >=18.0.0`.
- `dependencies`: `zustand ^5.1.0`. Store selectors that build a new array use
  `useShallow` (zustand 5 requires a stable snapshot).
- No dependency on shadcn/ui, Mantine, Chakra UI, MUI or Ant Design. The
  themes under `omnifeedback/adapters/*` are Tailwind-styled components that imitate
  the look of those libraries; they do not import them.
- `engines.node`: `>=18.0.0`. `packageManager`: `pnpm@12.26.0`; dependency build scripts
  are allowed only for `esbuild` (`allowBuilds` in `pnpm-workspace.yaml`;
  only the demo's Vite still installs it).

### Entry points (`exports`)

| Subpath | ESM | CommonJS | Types |
|---------|-----|----------|-------|
| `.` | `dist/index.js` | `dist/index.cjs` | `dist/index.d.ts` / `dist/index.d.cts` |
| `./adapters/<theme>` | `dist/adapters/<theme>/index.js` | `dist/adapters/<theme>/index.cjs` | `.d.ts` / `.d.cts` beside them |
| `./styles.css`, `./styles` | `dist/styles.css` | same file | `dist/styles.css.d.ts` |
| `./theme.css` | `dist/theme.css` | same file | - |

`<theme>` is one of `shadcn`, `mantine`, `chakra`, `mui`, `antd`,
`headless`. Each export condition lists `types` first. `./package.json` is
exported as well.

The top-level `main` (`dist/index.cjs`), `module` (`dist/index.js`) and
`types` (`dist/index.d.ts`) fields serve tools that ignore `exports`.
`typesVersions` maps `adapters/*`, `styles.css` and
`styles` for TypeScript's `node10` module resolution, which also ignores
`exports`.

### Other fields

- `files`: `dist`, `README.md`, `CHANGELOG.md`, `LICENSE`.
- `sideEffects`: `["*.css"]`. JavaScript modules are side-effect free and can
  be tree-shaken; CSS imports are kept.
- `type`: `module`.

## Build

`pnpm build` runs four steps:

1. `vite build` (`vite.config.ts`, Vite 8 with Rolldown)
   - Library mode with seven entries: `src/index.ts` and
     `src/adapters/<theme>/index.ts` for each theme.
   - Formats `es` and `cjs`, with `preserveModules` (root `src`), so `dist/`
     mirrors the source tree file by file and bundlers can drop unused
     modules.
   - Every output module gets the banner `"use client";`, so Next.js server
     components can import the package (for example `FeedbackProvider`)
     directly.
   - `react`, `react-dom`, `react/jsx-runtime` and `zustand` (and its
     subpaths) are external.
   - Minified with Vite's default minifier (Oxc), with source maps.
     Rolldown's plugin-timing report is turned off (`checks.pluginTimings`):
     declaration generation is always the slow step.
   - `vite-plugin-dts` writes one `.d.ts` per source file
     (`rollupTypes: false`, `tsconfig.build.json`, test files excluded).
2. `node scripts/fix-dts.mjs`
   - Rewrites every relative import in `dist/**/*.d.ts` to an explicit
     `.js` path (`./Toast` becomes `./Toast.js`, a directory becomes
     `./dir/index.js`), as required by `node16` / `nodenext` resolution.
   - Writes a `.d.cts` twin of each file with `.cjs` specifiers for the
     `require` condition.
   - Exits with an error if a specifier cannot be resolved.
3. `tailwindcss -i src/styles/index.css -o dist/styles.css --minify` (Tailwind CSS v4 CLI)
   - Compiles every class used in `src/**/*.{ts,tsx}` (tests excluded) plus
     `src/styles/base.css` and `src/styles/animations.css` into one
     stylesheet. Tailwind's preflight is not imported, so the stylesheet does
     not reset the host page (see `00-project-setup.md`).
4. `node scripts/copy-assets.mjs`
   - Copies `src/styles/theme.css` and `src/styles/styles.css.d.ts` into `dist/`.

## Checks

### Package checks

`pnpm check:package` runs:

- `publint --pack npm --strict`: validates `package.json` against the packed
  file list.
- `attw --pack . --exclude-entrypoints styles.css styles` (Are the Types
  Wrong): verifies that types resolve for every JavaScript entry point under
  `node10`, `node16` (CJS and ESM) and `bundler` resolution.

### Stylesheet coverage

`pnpm check:css` (`scripts/check-css.mjs`, run after a build) collects every
Tailwind class used in `src` (tests excluded) and fails if
`dist/styles.css` has no rule for it. Tailwind silently drops classes it
cannot resolve (a typo, a missing scale step, an unsupported opacity
modifier), which would leave a component unstyled without any test noticing.

### Bundle size

`size-limit` (with `@size-limit/preset-small-lib`) is configured in
`package.json` and run with `pnpm size`. The limits are:

| Check | Path | Import | Limit |
|-------|------|--------|-------|
| core (FeedbackManager, store, queue, events) | `dist/index.js` | `{ FeedbackManager }` | 10 KB |
| FeedbackProvider + useToast | `dist/index.js` | `{ FeedbackProvider, useToast }` | 28 KB |
| everything (index) | `dist/index.js` | all | 37 KB |
| each theme | `dist/adapters/<theme>/index.js` | all | 17 KB |

`pnpm size:check` runs `size-limit --why` for a breakdown.

### Local scripts

| Script | Runs |
|--------|------|
| `pnpm validate` | `lint`, `typecheck`, `test:run` |
| `pnpm ci:local` | `lint`, `typecheck`, `test:coverage`, `build`, `check:css`, `size`, `check:package`, `test:e2e` |
| `prepublishOnly` | `validate`, `build`, `check:package` (runs automatically before every publish) |

## Continuous integration

`.github/workflows/ci.yml` runs on pushes to `main` and on pull requests
against `main`. Every job uses `ubuntu-latest`,
`actions/checkout@v7`, `pnpm/action-setup@v6` (pnpm version from
`packageManager`), `actions/setup-node@v7` with Node.js 24 and the pnpm cache,
and `pnpm install --frozen-lockfile`.

| Job | Needs | Steps |
|-----|-------|-------|
| Lint | | `pnpm lint` |
| Type Check | | `pnpm typecheck` |
| Test (React 18) | | installs React 18 and its types over the lockfile, `pnpm typecheck`, `pnpm test:run` |
| Test | | `pnpm test:coverage`; uploads `coverage/coverage-final.json` to Codecov with `CODECOV_TOKEN` (a Codecov failure does not fail the job) |
| Build | Lint, Type Check, Test, Test (React 18) | `pnpm build`, `pnpm check:css`, `pnpm check:package`, uploads `dist` as an artifact |
| Bundle Size | Build | downloads `dist`, `npx size-limit` |
| E2E (Playwright) | | installs Chromium, `pnpm test:e2e`; uploads `playwright-report` on failure (kept 7 days) |

Coverage thresholds (90 % on every metric) are enforced by
`vitest.config.ts`, so `pnpm test:coverage` fails below them. The E2E suite
starts its own Vite server for the fixture app in `tests/e2e/fixtures`.

## Release process

### What the release workflow does

`.github/workflows/release.yml`, on a pushed tag matching `v*`:

1. Checks out the tag; sets up pnpm and Node.js 24 with
   `registry-url: https://registry.npmjs.org`.
2. `pnpm install --frozen-lockfile`.
3. `pnpm lint && pnpm typecheck && pnpm test:coverage`.
4. `pnpm build`.
5. `pnpm check:css`, `pnpm size` and `pnpm check:package`.
6. `npm publish --provenance --access public`. npm signs in with trusted
   publishing (the package is linked to this repository and workflow on
   npmjs.com); there is no token fallback. Trusted publishing needs npm 11.5.1
   or newer (Node 24 ships it).
   `prepublishOnly` runs first, so lint, type check, unit tests, build and
   package checks run a second time. npm processes a new version for a few
   minutes before `npm view` and installs see it.
7. Creates a GitHub Release for the tag with generated release notes
   (`softprops/action-gh-release@v3`).

The job has `contents: write` (for the GitHub Release) and
`id-token: write` (for npm provenance). The release workflow does not run the
E2E suite; it runs in CI on `main`, so tag only a commit whose CI run passed.

### Steps for a maintainer

1. Make sure CI is green on `main`.
2. On a branch, set `version` in `package.json`, and in `CHANGELOG.md` add a
   `## [x.y.z] - <date>` heading under `## [Unreleased]` and the compare links at the
   bottom. Open a pull request and merge it once CI is green.
3. Tag the merge commit on `main` and push the tag
   (`git tag vx.y.z && git push origin vx.y.z`). (`pnpm version <patch|minor|major>`
   also works where pushing to `main` directly is allowed: the `version` script stages
   `CHANGELOG.md` and `postversion` pushes the commit and the tag.)
4. The pushed tag starts the release workflow. Check the run, the package
   page on npmjs.com and the GitHub Release.
5. Install the published version in a clean project and import the main
   entry, one theme and `omnifeedback/styles.css` to confirm the exports.

### Prerequisites

- A trusted publisher on npmjs.com (package settings → Trusted Publisher →
  GitHub Actions: `muhammetalisongur` / `omnifeedback` / `release.yml`, no
  environment, "Allow npm publish" checked). Its fields cannot be edited: to
  change one, delete the connection and create a new one.
- Optionally `CODECOV_TOKEN` for coverage uploads in CI.

## Not implemented / possible future work

- No documentation site is built or deployed. The `demo/` workspace package
  (`pnpm dev:demo`, `pnpm build:demo`) is the interactive playground, and no
  workflow publishes it.
- No changelog generator; `CHANGELOG.md` is edited by hand in Keep a
  Changelog format.
- No pre-release (alpha / beta) channel or dist-tag handling in the release
  workflow.
