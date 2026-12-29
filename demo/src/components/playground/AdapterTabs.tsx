import React from 'react';
import { usePlaygroundStore } from '../../stores/playground-store';
import { Button } from '../Button';
import { THEMES } from '../themes';

/** Theme buttons, the same on the home page and on every component page */
export function AdapterTabs(): React.ReactElement {
  const adapterType = usePlaygroundStore((s) => s.adapterType);
  const pending = usePlaygroundStore((s) => s.pendingAdapter);
  const failed = usePlaygroundStore((s) => s.failedAdapter);
  const setAdapterType = usePlaygroundStore((s) => s.setAdapterType);

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Look">
        {THEMES.map((theme) => (
          <Button
            key={theme.value}
            size="sm"
            variant={adapterType === theme.value ? 'default' : 'outline'}
            className={pending === theme.value && adapterType !== theme.value ? 'animate-pulse border-primary' : ''}
            aria-pressed={adapterType === theme.value}
            aria-busy={pending === theme.value}
            data-theme-choice={theme.value}
            onClick={() => setAdapterType(theme.value)}
          >
            {theme.label}
          </Button>
        ))}
      </div>
      <p role="alert" className="text-sm text-destructive">
        {failed !== null && `${THEMES.find((t) => t.value === failed)?.label} could not be loaded. Choose it again to retry.`}
      </p>
    </div>
  );
}
