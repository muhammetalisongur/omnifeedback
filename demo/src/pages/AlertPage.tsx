import React from 'react';
import { AlertContainer, useAlert } from 'omnifeedback';
import { PlaygroundLayout } from '../components/playground/PlaygroundLayout';
import { AlertConfig } from '../components/configs';
import { usePlaygroundStore } from '../stores/playground-store';
import { getAlertCode, getSetupCode } from '../lib/code-templates';

export function AlertPage(): React.ReactElement {
  const { alertConfig, adapterType } = usePlaygroundStore();
  const shown = useAlert().alerts.length > 0;

  return (
    <PlaygroundLayout
      title="Alert"
      description="A message that stays in the page."
      configPanel={<AlertConfig />}
      preview={shown ? <AlertContainer /> : <p className="text-sm text-muted-foreground">Press the button: it appears here.</p>}
      usageCode={getAlertCode(alertConfig)}
      setupCode={getSetupCode({ adapter: adapterType, extra: 'renderAlerts={false}' })}
    />
  );
}
