# Design: Empty State

Status: implemented (since v0.1.0)

## Overview

`Empty` is a presentational component for places that have nothing to show:
an empty list, a search without matches, a failed load, a missing page. It
renders an icon, a title, a description, optional action buttons and optional
custom children.

Empty is not managed by the feedback store. There is no hook, no container and
no portal: you render it inline, where the empty content would be. It does not
need a `FeedbackProvider`.

Empty is not part of the adapter contract (`IFeedbackAdapter` in
`src/adapters/types.ts` has no Empty component). It always renders its own
Tailwind markup and looks the same under every theme.

Source files:

| File | Purpose |
|------|---------|
| `src/components/Empty/Empty.tsx` | `Empty` component, `IEmptyProps`, `IEmptyAction`, `EmptySize` |
| `src/components/Empty/presets.tsx` | Preset icons, titles and descriptions (`emptyPresets`) |
| `src/components/Empty/index.tsx` | Compound component (`Empty.NoData` etc.) and exports |

## API

All names below are exported from `'omnifeedback'`.

### `Empty` props (`IEmptyProps`)

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `EmptyPresetType \| 'custom'` | `'no-data'` | Preset that supplies the default icon, title and description. `'custom'` loads no preset. |
| `title` | `string` | preset title | Overrides the preset title. |
| `description` | `string` | preset description | Overrides the preset description. |
| `icon` | `ReactNode` | preset icon | Overrides the preset icon. |
| `hideIcon` | `boolean` | `false` | Renders no icon. |
| `action` | `IEmptyAction \| IEmptyAction[]` | none | One action button or several. |
| `size` | `'sm' \| 'md' \| 'lg'` (`EmptySize`) | `'md'` | Spacing and text size. |
| `className` | `string` | none | Extra classes on the root element. |
| `style` | `CSSProperties` | none | Inline style on the root element. |
| `children` | `ReactNode` | none | Rendered between the description and the actions. |
| `testId` | `string` | none | `data-testid` of the root; parts get `-icon`, `-title`, `-description`. |

`Empty` forwards a ref to its root `<div>`.

### `IEmptyAction`

```typescript
interface IEmptyAction {
  label: string;
  onClick: () => void;
  /** Default 'primary' */
  variant?: 'primary' | 'secondary' | 'link';
  /** Rendered before the label */
  icon?: ReactNode;
}
```

### Presets (`EmptyPresetType`)

| Type | Compound component | Default title | Default description |
|------|--------------------|---------------|---------------------|
| `no-data` | `Empty.NoData` | No data yet | There is no data to display at the moment. |
| `no-results` | `Empty.NoResults` | No results found | Try adjusting your search or filter criteria. |
| `no-permission` | `Empty.NoPermission` | Access denied | You do not have permission to view this content. |
| `error` | `Empty.Error` | Something went wrong | An error occurred while loading this content. |
| `offline` | `Empty.Offline` | No connection | Please check your internet connection and try again. |
| `404` | `Empty.NotFound` | Page not found | The page you are looking for does not exist. |
| `403` | `Empty.Forbidden` | Access forbidden | You are not authorized to access this resource. |
| `500` | `Empty.ServerError` | Server error | Something went wrong on our end. Please try again later. |

Each preset has an inline SVG icon. The preset table is exported as
`emptyPresets: Record<EmptyPresetType, IEmptyPreset>`, where `IEmptyPreset` is
`{ icon: ReactNode; title: string; description: string }`.

The compound components accept every `IEmptyProps` prop except `type`.

### Sizes

| Size | Vertical padding | Icon box | Title | Description | Actions spacing |
|------|------------------|----------|-------|-------------|-----------------|
| `sm` | `py-8` | `w-12 h-12` | `text-base` | `text-sm` | `mt-4`, smaller buttons |
| `md` | `py-12` | `w-16 h-16` | `text-lg` | `text-base` | `mt-6` |
| `lg` | `py-16` | `w-20 h-20` | `text-xl` | `text-base` | `mt-6` |

## Behaviour

- Each of `icon`, `title` and `description` overrides only its own preset
  value; the others still come from the preset.
- With `type="custom"` nothing comes from a preset. Pass at least a `title`,
  otherwise only the children and actions render.
- An element is rendered only when it has content: no icon when `hideIcon` is
  set or no icon is available, no heading without a title, and so on.
- `action` accepts a single object or an array; both render as a centred,
  wrapping row of `<button type="button">` elements. `primary` is the default
  variant; `link` buttons have no padding or background.
- The root carries `data-empty-type` with the `type` value and the
  `data-omnifeedback` attribute, so the scoped stylesheet reset applies.
- Dark mode uses Tailwind `dark:` variants.
- The built module starts with `'use client'`, like every module of the
  package. A server component can render `<Empty />`, but it cannot pass
  `onClick` functions across the server/client boundary; put actions in a
  client component.

## Accessibility

- The root has `role="status"`, so assistive technology announces the empty
  state when it appears.
- The title is an `<h3>`. Pick a size and placement that fits the page's
  heading order, or pass a custom layout through `children`.
- All preset SVG icons have `aria-hidden="true"`. A custom `icon` is rendered
  as given; mark decorative icons `aria-hidden` yourself.
- Actions are native buttons with visible labels; `primary` and `secondary`
  have a focus ring. Tab moves between them, Enter and Space activate them.

## Testing

`src/components/Empty/Empty.test.tsx` covers default rendering and
`role="status"`, overriding title, description and icon, `hideIcon`,
children, all eight presets and `type="custom"`, single and multiple actions,
action icons and variants, the three sizes, every compound component, and
`className` / `style`.

Empty is not rendered through adapters, so it has no per-theme tests.

## Examples

```tsx
import { Empty } from 'omnifeedback';

function OrdersTable({ orders, goToShop }: { orders: Order[]; goToShop: () => void }) {
  if (orders.length === 0) {
    return (
      <Empty
        type="no-data"
        title="No orders yet"
        description="Orders you place will appear here."
        action={{ label: 'Start shopping', onClick: goToShop }}
      />
    );
  }
  return <Table rows={orders} />;
}

// Compound preset with a custom description
<Empty.NoResults
  description={`No results for "${query}"`}
  action={{ label: 'Clear search', onClick: clearSearch, variant: 'secondary' }}
/>

// Several actions
<Empty.Error
  action={[
    { label: 'Retry', onClick: retry },
    { label: 'Go back', onClick: goBack, variant: 'secondary' },
  ]}
/>

// Fully custom content
<Empty
  type="custom"
  icon={<RocketIllustration aria-hidden="true" />}
  title="Ready for launch?"
  description="Create your first project to get started."
  action={{ label: 'Create project', onClick: createProject }}
/>

// Small, inside a sidebar, with extra content
<Empty.NoData size="sm" title="No bookmarks">
  <p className="mt-2 text-sm text-gray-400">Bookmarked pages show up here.</p>
</Empty.NoData>
```

## Limitations

- Empty does not follow the provider's theme; it uses the same neutral
  Tailwind styling under every adapter.
- Preset texts are English and cannot be changed globally; override `title`
  and `description` per use.
