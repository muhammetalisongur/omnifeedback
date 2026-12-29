import React from 'react';
import { PlaygroundLayout } from '../components/playground/PlaygroundLayout';
import { ConfirmConfig } from '../components/configs';
import { usePlaygroundStore } from '../stores/playground-store';
import { getConfirmCode, getSetupCode } from '../lib/code-templates';

export function ConfirmPage(): React.ReactElement {
  const { confirmConfig, adapterType } = usePlaygroundStore();

  return (
    <PlaygroundLayout
      title="Confirm"
      description="A yes or no question. The call resolves to true or false."
      configPanel={<ConfirmConfig />}
      usageCode={getConfirmCode(confirmConfig)}
      setupCode={getSetupCode({ adapter: adapterType })}
    />
  );
}
