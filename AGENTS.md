# Agent Development Principles for OmniFeedback

## Project Overview

OmniFeedback is a React feedback library. One hook API (`useFeedback()` and the per-type
hooks `useToast`, `useModal`, `useConfirm`, ...) drives fifteen feedback types: toast,
modal, loading, alert, progress, confirm, banner, drawer, popconfirm, skeleton, empty,
result, connection, prompt and sheet.

The look is chosen with a **theme** passed to `FeedbackProvider` as `adapter`. There are
six built-in themes: `headless`, `shadcn`, `mantine`, `chakra`, `mui` and `antd`. They are
Tailwind CSS class sets that imitate the look of shadcn/ui, Mantine, Chakra UI, Material UI
and Ant Design. They do **not** import, wrap or require those libraries; the package has
no dependency on them. Without an adapter, the built-in components in `src/components/`
are used.

This is an LLM-agent-coded project: the human developer gives feedback but does not write
code.

## Core Development Principles

### 1. Design-first
- Every feature has a design document in `design/` that describes the implemented API,
  behaviour, accessibility, tests and limitations.
- Read the design document before changing a feature, and update it in the same change
  when behaviour or API changes. A design document must never describe something that
  does not exist.

### 2. One API, six themes
- **Every option works in every theme.** An option that is accepted by a hook must have a
  visible effect with the built-in components and with all six themes. This is proven by
  the parity suites (see Testing Strategy); a new option is not done until it is covered
  there.
- **Containers own shared behaviour.** Timing, auto-dismiss, pause on hover and focus loss,
  stacking, drawer push and similar behaviour live in the containers
  (`src/components/*/…Container.tsx`) and frames (`AdapterToastFrame`,
  `AdapterDrawerFrame`, `AdapterPrompt`), so every theme gets them. Theme components
  (`src/adapters/<theme>/`) only draw.
- **The adapter contract is the boundary.** Options reach a theme only through the props
  defined in `src/adapters/types.ts`. Containers pass optional options with
  `pickDefined()` (`src/utils/pickDefined.ts`) or conditional spreads, never as explicit
  `undefined` (`exactOptionalPropertyTypes` is on).
- **The core is UI-agnostic.** `src/core/` holds state and lifecycle only and renders
  nothing.
- **Tree-shakeable.** Each theme is its own entry point (`omnifeedback/adapters/<theme>`);
  users bundle only the theme they import.

### 3. Code quality standards

#### TypeScript strict mode
- `strict: true`, plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`.
- No `any` types (absolutely none); ESLint enforces `no-explicit-any`.
- Explicit return types on all public functions.
- JSDoc on exported functions, components, hooks and option fields.

#### Simplicity over cleverness
- Write straightforward, readable code.
- Avoid premature optimisation and unnecessary abstractions.
- Prefer clear names over comments.

#### SOLID principles
- **S**ingle responsibility: each module, hook and component does one thing.
- **O**pen/closed: add a theme by implementing the adapter contract, not by changing
  containers.
- **L**iskov substitution: every theme is interchangeable behind `IFeedbackAdapter`.
- **I**nterface segregation: one props interface per adapter component.
- **D**ependency inversion: containers depend on the adapter contract, not on a theme.

#### Error handling
- Never throw unhandled errors from library code. Hooks throw only when used outside
  `FeedbackProvider`, with a message that says so.
- User callbacks (`onDismiss`, `onClose`, ...) must not break the library when they throw.
- Degrade gracefully (for example, no DOM access on the server).

### 4. Rendering rules
- **Overlays** (modal, drawer, sheet, action sheet, confirm, prompt, popconfirm) use
  `useEscapeLayer` (only the topmost layer reacts to Escape), `useFocusTrap` (only the
  newest trap acts) and `useScrollLock` where the page must not scroll. A new overlay
  follows the same pattern.
- **Layering** uses the `Z_INDEX` scale in `src/utils/constants.ts`. Do not invent
  z-index values in components.
- **Ids** for ARIA relations (`aria-labelledby`, `aria-describedby`, ...) come from
  `useId()`. Never hard-code an element id.
- **Render must be pure and SSR-safe**: no `Math.random()`, `Date.now()`-dependent output,
  or `window` / `document` access during render. Put DOM access in effects or event
  handlers, and guard it with `typeof document !== 'undefined'`.
- **Portals** go through `createFeedbackPortal()` (`src/utils/portal.tsx`), which marks the
  DOM with `data-omnifeedback` so the scoped stylesheet reset and reduced-motion rules
  apply.
- **Every module is client code.** The build adds `'use client'` to every output file; do
  not rely on server-only APIs.

### 5. Styling rules
- Components use Tailwind CSS v4 utility classes. The published stylesheet
  (`dist/styles.css`) is compiled from them by the Tailwind CLI (`src/styles/index.css`);
  Tailwind v4 users can generate them with `omnifeedback/theme.css`
  (`src/styles/theme.css`: animations, easings, `z-*` layers, `bg-striped`).
- Custom utilities and animations go into `src/styles/theme.css` (`@theme`, `@utility`),
  so both the stylesheet and Tailwind users get them. Colors use the Tailwind v3 palette
  (`src/styles/palette.css`) in the stylesheet, so the themes keep their 0.1 colors.
- `space-x-*`/`space-y-*` put the margin on every child but the last in v4. When the last
  child is absolutely positioned or hidden, use `gap-*` on a flex parent instead.
- A `ring-*` without a ring color is `currentColor` in v4; always set the ring color.
- Every class used in `src/` must exist in the built stylesheet. `pnpm check:css`
  (`scripts/check-css.mjs`, run after `pnpm build`) fails on any class that produced no
  CSS: typos, names that do not exist, v3 names that v4 dropped.
- Animate `transform` and `opacity`, not layout properties.

### 6. Incremental development
- Build and change one feature at a time; keep each change testable on its own.
- Do not break existing behaviour; run the full suite before committing.
- Follow semantic versioning and record user-facing changes in `CHANGELOG.md`.

### 7. Performance requirements
Bundle budgets are enforced by `size-limit` (configured in `package.json`, run with
`pnpm size`):

| Check | Limit |
|---|---|
| `{ FeedbackManager }` from `dist/index.js` | 10 KB |
| `{ FeedbackProvider, useToast }` | 28 KB |
| All of `dist/index.js` | 37 KB |
| Each `dist/adapters/<theme>/index.js` | 17 KB |

Clean up timers, listeners and subscriptions in effect cleanups; the manager owns item
timers and clears them on removal and `destroy()`.

### 8. Zero tolerance for bugs
- No z-index conflicts, layout shifts, memory leaks or accessibility violations.
- No option that silently does nothing in some theme.
- No unhandled edge cases; known gaps go into the design document's Limitations section
  and into `IMPLEMENTATION.md`.

## Project Structure

```
omnifeedback/
├── AGENTS.md                    # This file - instructions for AI agents
├── README.md                    # User documentation
├── IMPLEMENTATION.md            # Implementation status and known limitations
├── QUICKSTART.md                # Quick start guide
├── CHANGELOG.md                 # Version history
├── CONTRIBUTING.md, SECURITY.md, LICENSE
│
├── design/                      # One design document per feature
│   ├── 00-project-setup.md      ├── 12-empty-state.md
│   ├── 01-core-architecture.md  ├── 13-result-page.md
│   ├── 02-toast-system.md       ├── 14-connection-status.md
│   ├── 03-modal-system.md       ├── 15-prompt-dialog.md
│   ├── 04-loading-system.md     ├── 16-sheet-system.md
│   ├── 05-alert-system.md       ├── 17-adapter-shadcn.md
│   ├── 06-progress-system.md    ├── 18-adapter-mantine.md
│   ├── 07-confirm-dialog.md     ├── 19-adapter-chakra.md
│   ├── 08-banner-system.md      ├── 20-adapter-mui.md
│   ├── 09-drawer-system.md      ├── 21-adapter-antd.md
│   ├── 10-popconfirm-system.md  ├── 22-adapter-headless.md
│   └── 11-skeleton-system.md    └── 23-npm-publishing.md
│
├── src/
│   ├── index.ts                 # Main entry point
│   ├── core/                    # FeedbackManager, FeedbackStore (Zustand), FeedbackQueue, EventBus, types.ts
│   ├── hooks/                   # useFeedback, one hook per type, useFocusTrap, useScrollLock,
│   │                            # useEscapeLayer, useDrag, useDrawerPush, useAdapter
│   ├── providers/               # FeedbackProvider, FeedbackContext
│   ├── components/              # Built-in components, containers and frames, one folder per type
│   ├── adapters/
│   │   ├── types.ts             # Adapter contract (IFeedbackAdapter, IAdapter*Props)
│   │   ├── shared/              # ToastProgressBar, ProgressRing, ResultActionContent
│   │   └── headless/ shadcn/ mantine/ chakra/ mui/ antd/   # The six themes
│   ├── utils/                   # cn, generateId, constants (Z_INDEX, DURATIONS, MAX_VISIBLE),
│   │                            # portal, pickDefined, positioning
│   └── styles/                  # index.css (stylesheet entry), theme.css (Tailwind v4 theme),
│                                # palette.css, base.css, animations.css
│
├── tests/
│   ├── setup.ts                 # Global Vitest setup (DOM mocks, cleanup)
│   ├── unit/                    # Setup validation test
│   ├── integration/             # Provider + hooks, toast lifecycle, confirm promise, queue overflow
│   └── e2e/                     # Playwright specs and the fixture app (tests/e2e/fixtures)
│
│   Unit tests are co-located with the source (src/**/*.test.{ts,tsx}).
│
├── scripts/                     # fix-dts.mjs, copy-assets.mjs, check-css.mjs
├── docs/media/                 # README images (not in the npm package)
├── demo/                        # Demo site with the Playground (workspace package, not published)
├── .github/workflows/           # ci.yml, release.yml
│
├── package.json, pnpm-workspace.yaml
├── tsconfig.json, tsconfig.build.json
├── vite.config.ts, vitest.config.ts, playwright.config.ts
└── postcss.config.js, .prettierrc, eslint.config.js
```

## Feature Map

| Area | Design documents |
|---|---|
| Foundation | 00 project setup, 01 core architecture |
| Feedback types | 02 toast, 03 modal, 04 loading, 05 alert, 06 progress, 07 confirm, 08 banner, 09 drawer, 10 popconfirm, 11 skeleton, 12 empty state, 13 result, 14 connection status, 15 prompt, 16 sheet |
| Themes | 17 shadcn, 18 mantine, 19 chakra, 20 mui, 21 antd, 22 headless |
| Release | 23 npm publishing |

Status per feature is tracked in `IMPLEMENTATION.md`.

## Testing Strategy

Currently: 88 Vitest files (83 co-located in src, 5 under tests/) with 2,878 tests; 6 Playwright specs with 135 browser tests; coverage 96.4% statements, 93.3% branches, 94.4% functions, 97.1% lines (Vitest 5 v8 coverage).

### Unit tests (Vitest + React Testing Library)
- Co-located with the source (`src/**/*.test.{ts,tsx}`), `happy-dom` environment.
- Every component, hook and utility; hooks with `renderHook` inside `FeedbackProvider`.
- Reset the manager between tests with `FeedbackManager.resetInstance()`.

### Parity suites (all six themes)
These prove that every option reaches every theme and has a visible effect, and that
shared behaviour is the same with and without an adapter:

- `src/components/containerParity.test.tsx` - containers pass every option to the theme;
  timing and drawer push behave the same with an adapter
- `src/adapters/parity.test.tsx` - every theme renders every option
- `src/adapters/resultSheetParity.test.tsx`, `src/adapters/skeletonParity.test.tsx` -
  result, sheet and skeleton options in every theme
- `src/adapters/modalLayering.test.tsx` - theme modals: stacked Escape and outside
  scrolling
- `src/adapters/escapeLayers.test.tsx`, `src/adapters/drawerEscape.test.tsx` - Escape
  closes only the topmost layer
- `src/adapters/<theme>/<theme>.round2.test.tsx` - per-theme checks (unique dialog ids,
  Escape only while open, popconfirm focus trap, toast details, injected CSS)
- `src/adapters/adapters.test.tsx` - each theme implements the full contract
- `tests/e2e/parity.spec.ts` - the same checks in a real browser, for every theme

A change to an option, a container or a theme must keep these suites green, and a new
option needs a parity test.

### Integration tests (`tests/integration/`)
Provider + hooks, the toast lifecycle (manager, store, component, DOM), the confirm
promise flow and queue overflow.

### E2E tests (Playwright, `tests/e2e/`)
Chromium, against the fixture app in `tests/e2e/fixtures/`: toast and modal behaviour,
accessibility (roles, ARIA, focus), layering of drawer, modal and toast in every theme
(`layering.spec.ts`), and every theme (`adapters.spec.ts`, `parity.spec.ts`).

### Test setup (`tests/setup.ts`)
jest-dom matchers, cleanup after each test, and mocks for `matchMedia`,
`ResizeObserver`, `IntersectionObserver`, `requestAnimationFrame`,
`cancelAnimationFrame`, `scrollTo` and `getComputedStyle`.

### What to test for each feature
- Happy path and every option
- Error cases (rejected promises, throwing callbacks, missing provider)
- Accessibility: roles, ARIA relations, keyboard, focus
- All six themes (parity suites)
- Cleanup: no timers or listeners left after removal or unmount
- Layering and Escape with other overlays open

## Common Pitfalls to Avoid

1. **Z-index wars** - use `Z_INDEX`; never add a z-index class to a theme component that the
   container already layers.
2. **Options lost on the way to a theme** - map every option in the container, add it to
   the adapter props, implement it in all six themes, cover it in the parity suites.
3. **Behaviour in themes** - timing, pausing, pushing and similar logic belong in
   containers and frames, not in one theme.
4. **Escape closing several layers** - use `useEscapeLayer`, not a `document` keydown
   listener.
5. **Duplicate ids** - use `useId()`.
6. **Hydration mismatches** - no `Math.random()` or `window` in render.
7. **Silent Tailwind classes** - run `pnpm check:css` after `pnpm build`.
8. **Memory leaks** - clean up timers, listeners and subscriptions.
9. **Type safety** - never `any`; create specific types.
10. **State** - keep feedback state in the single store, through `FeedbackManager`.

## Code Style

### Naming conventions
- **Files:**
  - Components: `PascalCase.tsx` (`Toast.tsx`, `ShadcnToast.tsx`)
  - Hooks: `camelCase.ts` (`useToast.ts`)
  - Utils: `camelCase.ts` (`pickDefined.ts`)
  - Types: `types.ts`
- **Variables/functions:** camelCase
- **Classes/components:** PascalCase
- **Interfaces:** PascalCase with an `I` prefix (`IToastOptions`); type aliases without it
- **Constants:** UPPER_SNAKE_CASE

### File organisation
```typescript
// 1. Imports (external first, then internal, then types)
import { useState, useCallback } from 'react';
import { cn } from '../../utils/cn';
import type { IToastOptions } from '../../core/types';

// 2. Constants
const DEFAULT_DURATION = 4000;

// 3. Types (if not in types.ts)
// 4. Small helpers
// 5. Main component or function
// 6. Tightly coupled sub-components
```

### React component structure
```typescript
export const Component = memo(forwardRef<HTMLDivElement, IComponentProps>(
  function Component(props, ref) {
    // 1. Destructure props with defaults
    // 2. Hooks (state, refs, useId, shared hooks)
    // 3. Callbacks (useCallback)
    // 4. Effects (DOM access only here)
    // 5. Render
  }
));

Component.displayName = 'Component';
```

## Decision Log

### Why React only?
React has the largest ecosystem; other frameworks could be served later by separate
packages.

### Why Zustand for state?
A small dependency (the only runtime dependency) with no boilerplate. The store is
usable outside React (the `FeedbackManager` singleton writes to it from plain functions),
it supports selector subscriptions (`subscribeWithSelector`) so each container re-renders
only for its own type, and it is TypeScript-first.

### Why themes behind an adapter contract?
The product promise is "your feedback looks like the UI kit you use" without forcing that
UI kit as a dependency. So each theme is a set of Tailwind-styled components that
imitates a library's look, behind one contract (`IFeedbackAdapter`):

- No dependency on, or version coupling with, shadcn/ui, Mantine, Chakra UI, MUI or
  Ant Design; the same theme works in any React app with the stylesheet.
- Behaviour is written once, in containers and frames, and is identical in every theme.
- A theme can be swapped by changing one prop, and a custom theme implements the same
  contract.
- Each theme is a separate entry point, so unused themes are not bundled.

The cost is that themes reproduce the look, not the library's own components, theming
tokens or behaviour; the per-theme design documents list the differences.

### Why portals for overlays?
Overlays escape parent stacking contexts and `overflow`, appear above page content, and
do not shift layout. Alerts are the exception: they render in the page flow by design.

### Why CSS transforms for animation?
They are GPU-accelerated and do not cause layout, which keeps animations smooth.

## Agent Workflow

When implementing or changing a feature:

1. **Read** the design document in `design/` and the code it describes.
2. **Understand** the options, the adapter contract and which container owns the behaviour.
3. **Write tests first** (TDD preferred), including parity tests for new options.
4. **Implement** in the container or frame, the built-in component and all six themes,
   following the rules above.
5. **Test** with `pnpm test:run` and `pnpm test:e2e`.
6. **Verify** with `pnpm lint`, `pnpm typecheck`, `pnpm build` and `pnpm check:css`.
7. **Document** with JSDoc, and update the design document.
8. **Update** `IMPLEMENTATION.md` (status and known limitations) and `CHANGELOG.md` for
   user-facing changes.

## Notes for the Human Developer

### Commands
```bash
pnpm install          # Install dependencies
pnpm dev              # Start the demo site (alias of dev:demo)
pnpm dev:demo         # Start the demo site
pnpm build            # Production build (JS, types, styles.css, Tailwind preset)
pnpm test             # Unit and integration tests (watch mode)
pnpm test:run         # Unit and integration tests (single run)
pnpm test:coverage    # Tests with coverage (90% thresholds)
pnpm test:e2e         # Playwright E2E tests
pnpm lint             # Lint
pnpm lint:fix         # Fix lint errors
pnpm typecheck        # Type check
pnpm check:css        # Every Tailwind class used in src produced CSS (after build)
pnpm size             # Bundle size budgets (after build)
pnpm check:package    # publint + are-the-types-wrong (after build)
pnpm validate         # lint + typecheck + test:run
pnpm ci:local         # Everything CI runs, in order
```

### Quality gates
Before merging any code:
- [ ] All unit, integration and parity tests pass
- [ ] E2E tests pass (`pnpm test:e2e`)
- [ ] Coverage >= 90% for statements, branches, functions and lines
- [ ] No lint errors, no type errors
- [ ] `pnpm build`, `pnpm check:css`, `pnpm size` and `pnpm check:package` pass
- [ ] Design document updated when behaviour or API changed
- [ ] `IMPLEMENTATION.md` updated
- [ ] `CHANGELOG.md` updated (if user-facing)

### Getting help
- Design documents for the specification of each feature
- Existing code and the parity suites for patterns
- Tests for usage examples
- Ask the human developer when something is unclear
