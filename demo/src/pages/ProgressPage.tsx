import React from 'react';
import { ProgressContainer, useProgress } from 'omnifeedback';
import { PlaygroundLayout } from '../components/playground/PlaygroundLayout';
import { ProgressConfig } from '../components/configs';
import { usePlaygroundStore } from '../stores/playground-store';
import { getProgressCode, getSetupCode } from '../lib/code-templates';

export function ProgressPage(): React.ReactElement {
  const { progressConfig, adapterType } = usePlaygroundStore();
  const shown = useProgress().indicators.length > 0;

  return (
    <PlaygroundLayout
      title="Progress"
      description="A bar that follows the work, with or without a percentage."
      configPanel={<ProgressConfig />}
      preview={shown ? <ProgressContainer /> : <p className="text-sm text-muted-foreground">Press the button: it appears here.</p>}
      usageCode={getProgressCode(progressConfig)}
      setupCode={getSetupCode({ adapter: adapterType, extra: 'renderProgresses={false}' })}
    />
  );
}
