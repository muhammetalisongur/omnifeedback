# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - Unreleased

First release.

### Added

#### Core Architecture
- FeedbackManager singleton with add/remove/update/updateStatus operations
- FeedbackStore with Zustand - Map-based reactive state with 12 selector hooks
- FeedbackQueue with priority ordering (error=100, warning=75, success=50, info=25)
- EventBus with type-safe pub/sub (on, once, off, emit)
- 877-line type definitions covering 15 feedback types
- Utility functions: generateId, cn (class merger), positioning

#### Core Components (6)
- **Toast** - 6 positions, countdown progress bar, pause on hover/focus loss, promise API
- **Modal** - Focus trap, scroll lock, nested modals, 5 sizes, keyboard navigation
- **Loading** - 5 spinner variants, overlay with backdrop blur, wrap() API, cancellable
- **Alert** - 5 variants, dismissible, action buttons, auto-dismiss, custom icons
- **Progress** - Linear + Circular variants, indeterminate, striped, animated
- **Confirm** - Promise-based API returning boolean, primary/danger variants

#### Extended Components (9)
- **Banner** - Full-width announcements, localStorage dismiss memory, sticky positioning
- **Drawer** - 4 positions (left/right/top/bottom), 5 sizes, overlay, ESC close
- **Popconfirm** - 12 placement options, arrow, offset, popover-based
- **Skeleton** - Compound component (Text, Avatar, Card, Table), pulse/wave animations
- **Empty** - 8 preset types (no-data, no-results, no-permission, error, offline, 404, 403, 500)
- **Result** - 7 status types (success, error, info, warning, 404, 403, 500)
- **Connection** - Online/offline detection, action queue, ping mechanism
- **Prompt** - Promise-based input dialog, validation, multiple input types
- **Sheet** - Bottom sheet with snap points, drag-to-dismiss, action sheet variant

#### Hooks (18)
- `useFeedback` - Combined hook for all feedback types
- `useToast`, `useModal`, `useLoading`, `useAlert`, `useProgress`, `useConfirm`
- `useBanner`, `useDrawer`, `usePopconfirm`, `useSkeleton`, `useResult`
- `useConnection`, `usePrompt`, `useSheet`
- `useFocusTrap`, `useScrollLock`, `useDrag` (utility hooks)

#### Themes ("adapters", 6 x 16 components)
Theme presets built with Tailwind classes; none of them depends on the UI
library whose look it follows.
- **Headless** - plain Tailwind look, dark mode
- **shadcn/ui look** - colors from `--of-*` CSS variables (shadcn names)
- **Mantine look** - colors from Mantine v7 CSS variables, with defaults
- **Chakra UI look**, **MUI look**, **Ant Design look**

#### Infrastructure
- FeedbackProvider with React Context and 11 auto-rendered containers
- `renderPrompts`, `renderAlerts`, … props to turn single containers off
- Drawer `push` option (moves the page content with the drawer)
- Portal-based rendering for all overlay components
- TypeScript strict mode with exactOptionalPropertyTypes
- 53 Vitest files (1,884 tests), adapters and containers included in coverage
- 90% coverage threshold on statements, branches, functions and lines
- Playwright E2E suite (72 tests) that runs every theme in Chromium
- CI: lint, typecheck, coverage, build, package checks (publint, arethetypeswrong), bundle size, E2E

#### Project Setup
- Vite build configuration with multi-entry points for adapters
- Vitest testing configuration with happy-dom environment
- ESLint configuration with strict TypeScript rules (no-any enforced)
- Tailwind CSS configuration with custom animations

#### Packaging
- ESM and CommonJS builds, one module per source file, `'use client'` on every module
- Types for `import` and `require` (`.d.ts` / `.d.cts`), and for old `node10` resolution
- `omnifeedback/styles.css`: prebuilt stylesheet, no Tailwind needed in the app; its reset only applies inside OmniFeedback elements
- `omnifeedback/tailwind-preset` for apps that build the classes themselves
- Only `react` and `react-dom` as peer dependencies

### Fixed (found while preparing the release)
- The package's main type declarations were overwritten with the headless adapter's
- `omnifeedback/styles` pointed at a file that was not built
- Prompt ignored the adapter and always rendered the built-in dialog
- Two open focus traps (a confirm over a sheet, nested dialogs) overflowed the call stack
- The shadcn modal and drawer never closed on an outside click
- Escape pressed during a modal's enter animation was ignored
- Progress `info` and banner `announcement` variants rendered unstyled in every theme
- The Mantine theme had no colors unless Mantine's own CSS was loaded
- `Result` and `Skeleton` (with its composites) ignored the provider's adapter; they now take the theme's look
- `Skeleton.Text` and the other parts were undefined in Next.js server components; they are also exported as `SkeletonText`, `SkeletonAvatar`, `SkeletonCard`, `SkeletonTable`
- Test setup with DOM mocks (matchMedia, ResizeObserver, IntersectionObserver)
