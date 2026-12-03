# Design: Banner System

Status: implemented (since v0.1.0)

## Overview

Banners are page-level messages pinned to the top or bottom edge of the
viewport: announcements, maintenance notices, cookie consent and similar. They
are feedback items of type `banner`, created through `useBanner` (also
available as `useFeedback().banner`) and rendered by `BannerContainer`, which
`FeedbackProvider` renders by default (`renderBanners = true`).

A banner can be dismissed once and stay dismissed across visits by setting
`rememberDismiss` to a key; the dismissal is stored in `localStorage`.

### Files

| File | Purpose |
| --- | --- |
| `src/hooks/useBanner.ts` | Hook: `show`, variant shortcuts, `hide`, `hideAll`, `update`, `banners`, `isDismissed`, `clearDismissed` |
| `src/components/Banner/Banner.tsx` | Built-in banner |
| `src/components/Banner/BannerContainer.tsx` | Top and bottom portals, dismissal, adapter switch |
| `src/components/Banner/icons.tsx` | Default variant icons |
| `src/core/types.ts` | `IBannerOptions`, `IBannerAction`, `BannerVariant` |

## API

### Options (`IBannerOptions`)

`IBannerOptions` extends `IBaseFeedbackOptions` (`id`, `priority`,
`className`, `style`, `data`, `testId`).

| Option | Type | Default (set by `useBanner.show`) | Description |
| --- | --- | --- | --- |
| `message` | `string` | required | Banner text |
| `title` | `string` | - | Bold text before the message |
| `variant` | `BannerVariant` | `'default'` | `'default' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'announcement'` |
| `position` | `'top' \| 'bottom'` | `'top'` | Viewport edge |
| `sticky` | `boolean` | `true` | Sticky positioning classes on the banner (see Behaviour) |
| `dismissible` | `boolean` | `true` | Show the close button |
| `rememberDismiss` | `string` | - | `localStorage` key suffix that records a dismissal |
| `icon` | `ReactNode` | variant icon | Custom icon |
| `hideIcon` | `boolean` | `false` | Hide the icon |
| `actions` | `IBannerAction[]` | - | Buttons, in order |
| `onDismiss` | `() => void` | - | Called once on an explicit dismissal: the close button or `hide(id)` (see Behaviour) |
| `fullWidth` | `boolean` | `true` | Full-width content, or a centred `max-w-7xl` column |
| `centered` | `boolean` | `true` | Centre the content |
| `duration` | `number` | `0` | Remove the banner after this many ms; `0` keeps it until dismissed |

```typescript
interface IBannerAction {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'link';
}
```

### Hook (`IUseBannerReturn`)

| Member | Signature | Behaviour |
| --- | --- | --- |
| `show` | `(options: IBannerOptions) => string` | Merges the defaults and adds the banner; returns its id, or `''` when `rememberDismiss` names a stored dismissal |
| `info`, `success`, `warning`, `error`, `announcement` | `(message: string, options?: Partial<IBannerOptions>) => string` | `show` with that variant |
| `hide` | `(id: string) => void` | For a live banner: stores the `rememberDismiss` key, calls `onDismiss` once, removes the banner. Ignored for a banner that is already closing |
| `hideAll` | `() => void` | Removes every banner; does not call `onDismiss` or store dismissals |
| `update` | `(id: string, options: Partial<IBannerOptions>) => void` | Merges options into an existing banner; a new `duration` restarts auto-dismiss from the update (`0` keeps it) |
| `banners` | `IBannerItem[]` | Banner items whose status is not `'removed'` |
| `isDismissed` | `(key: string) => boolean` | Whether `key` has a stored dismissal |
| `clearDismissed` | `(key: string) => void` | Deletes the stored dismissal for `key` |

`useBanner` throws `useBanner must be used within FeedbackProvider` outside a
provider.

### Adapter contract

With an adapter, `BannerContainer` renders `adapter.BannerComponent` with
`IAdapterBannerProps`: `message`, `title`, `variant`, `position`,
`dismissible`, `icon`, `status`, `onDismiss`, `className`, `style`, `testId`,
and, when set, `actions`, `hideIcon`, `sticky`, `fullWidth` and `centered`.
All six themes render every action with its variant. The themes imitate the
look of shadcn/ui, Mantine, Chakra UI, MUI and Ant Design with Tailwind
classes, plus a headless theme; they do not import those libraries.

## Behaviour

- **One banner at a time.** The manager keeps one banner item
  (`maxVisible.banner = 1`, configurable through the provider's `config`).
  Showing a new banner removes the current one without calling its
  `onDismiss` or storing its `rememberDismiss`. The container additionally caps each edge at three banners,
  which only matters when the limit is raised.
- **Placement.** Top banners render in a `position: fixed` container at the top
  of the viewport (stacked downward); bottom banners in one at the bottom
  (stacked upward, `flex-col-reverse`). Both are portaled into `document.body`
  with `z-index: Z_INDEX.BANNER` (9000), the lowest layer. Because the container is fixed, banners stay at the
  viewport edge whatever `sticky` is; `sticky` only changes the banner's own
  positioning classes, which some themes use differently. Banners overlay page
  content and do not reserve space.
- **Dismissal.** The close button calls the container's dismiss handler, which
  goes through `manager.dismiss(id)` (calls `onDismiss` once and removes the
  banner) and then writes `omnifeedback_banner_dismissed_<rememberDismiss>`
  = `'true'` to `localStorage` when `rememberDismiss` is set. A click on a
  banner that is already closing does nothing. Action buttons only call their
  own `onClick`; to close the banner from an action, call `hide(id)`.
- **The `onDismiss` rule.** Toasts, alerts and banners share one rule:
  `onDismiss` runs once, and `rememberDismiss` is stored, only on an explicit
  dismissal (the close button or `hide(id)`). Auto-dismiss, `hideAll()`,
  `maxVisible` eviction and replacement by a banner with the same `id` neither
  call `onDismiss` nor store the dismissal.
- **Auto-dismiss.** With `duration` greater than 0, the manager removes the
  banner after `duration` plus the 200 ms enter transition, with the same
  timer mechanism as toasts. The timer is cleared when the banner is dismissed
  or hidden first, and when the manager is destroyed. With the default `0` the
  banner stays until it is dismissed, hidden or replaced.
- **Storage errors.** All `localStorage` access is wrapped in `try`/`catch`. When
  storage is unavailable, `isDismissed` returns `false` and nothing is stored.
- **Animation.** The built-in banner slides in from its edge and fades, using
  the item status (`entering`, `visible`, `exiting`).
- **Announcement variant.** The built-in banner uses a purple-to-blue gradient
  with white text; `primary` actions get a translucent white style on it.
- **SSR.** The container renders nothing when `document` is undefined.

## Accessibility

- `warning` and `error` banners have `role="alert"` with `aria-live="assertive"`;
  every other variant has `role="status"` with `aria-live="polite"`. The text is
  announced when the banner appears. The built-in banner and all six themes use
  the same roles.
- The built-in close button has `aria-label="Dismiss banner"`; theme labels
  vary (for example `"Close banner"`).
- Icons are decorative.

## Testing

| File | Covers |
| --- | --- |
| `src/hooks/useBanner.test.tsx` | Defaults, variant shortcuts, `hide` (once when called twice), `hideAll`, `update`, `rememberDismiss`, `isDismissed`, `clearDismissed`, `duration` (removal, timer cleared on hide and unmount), and that auto-dismiss, `hideAll` and replacement do not call `onDismiss` or store the dismissal |
| `src/components/Banner/Banner.test.tsx` | Rendering, variants, icons, actions, positions, dismissal |
| `src/components/containerParity.test.tsx` | Actions and layout options reach the adapter; hook defaults reach the adapter |
| `src/adapters/adapters.test.tsx`, `src/adapters/parity.test.tsx` | Every theme: distinct variants, every action, action variants, `hideIcon`, `sticky`, `fullWidth`, `centered` |

## Examples

```tsx
import { useFeedback } from 'omnifeedback';

function SiteNotices(): JSX.Element {
  const { banner } = useFeedback();

  const announce = (): void => {
    banner.announcement('New features are available.', {
      actions: [{ label: 'See changes', onClick: () => window.open('/changelog') }],
    });
  };

  const maintenance = (): void => {
    banner.warning('Scheduled maintenance tonight from 22:00 to 02:00.', {
      dismissible: false,
    });
  };

  const cookies = (): void => {
    const id = banner.show({
      message: 'This site uses cookies.',
      variant: 'info',
      position: 'bottom',
      rememberDismiss: 'cookie-consent',
      actions: [
        { label: 'Accept', variant: 'primary', onClick: () => banner.hide(id) },
        { label: 'Settings', variant: 'secondary', onClick: () => { /* open settings */ } },
      ],
    });
  };

  return (
    <>
      <button onClick={announce}>Announce</button>
      <button onClick={maintenance}>Maintenance</button>
      <button onClick={cookies}>Cookies</button>
    </>
  );
}
```

`banner.hide(id)` stores the `cookie-consent` dismissal, so later calls to
`show` with the same key return `''` until `banner.clearDismissed('cookie-consent')`.
