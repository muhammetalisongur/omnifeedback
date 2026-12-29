import React from 'react';
import { PlaygroundLayout } from '../components/playground/PlaygroundLayout';
import { PromptConfig } from '../components/configs';
import { usePlaygroundStore } from '../stores/playground-store';
import { getPromptCode, getSetupCode } from '../lib/code-templates';

export function PromptPage(): React.ReactElement {
  const { promptConfig, adapterType } = usePlaygroundStore();

  return (
    <PlaygroundLayout
      title="Prompt"
      description="Asks for a text. The call resolves to it, or to null when cancelled."
      configPanel={<PromptConfig />}
      usageCode={getPromptCode(promptConfig)}
      setupCode={getSetupCode({ adapter: adapterType })}
    />
  );
}
