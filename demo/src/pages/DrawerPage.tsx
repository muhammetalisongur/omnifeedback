import React from 'react';
import { PlaygroundLayout } from '../components/playground/PlaygroundLayout';
import { DrawerConfig } from '../components/configs';
import { usePlaygroundStore } from '../stores/playground-store';
import { getDrawerCode, getSetupCode } from '../lib/code-templates';

export function DrawerPage(): React.ReactElement {
  const { drawerConfig, adapterType } = usePlaygroundStore();

  return (
    <PlaygroundLayout
      title="Drawer"
      description="A panel from any edge of the screen."
      configPanel={<DrawerConfig />}
      usageCode={getDrawerCode(drawerConfig)}
      setupCode={getSetupCode({ adapter: adapterType })}
    />
  );
}
