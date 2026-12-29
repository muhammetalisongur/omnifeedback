import React from 'react';
import { useLoading } from 'omnifeedback';
import { usePlaygroundStore } from '../../stores/playground-store';
import { InputField, SelectField, ConfigWrapper, TriggerButton } from '../playground/FormFields';

export function LoadingConfig(): React.ReactElement {
  const { loadingConfig, updateLoadingConfig, addResult } = usePlaygroundStore();
  const loading = useLoading();

  const handleTrigger = async (): Promise<void> => {
    addResult('Loading: shown');
    const id = loading.show({
      message: loadingConfig.message,
      spinner: loadingConfig.spinner,
      overlay: true,
    });

    // Simulate work
    await new Promise((r) => setTimeout(r, 2000));

    loading.hide(id);
    addResult('Loading: hidden after 2 seconds');
  };

  return (
    <ConfigWrapper>
      <InputField
        label="Message"
        value={loadingConfig.message}
        onChange={(v) => updateLoadingConfig({ message: v })}
      />
      <SelectField
        label="Spinner"
        value={loadingConfig.spinner}
        options={[
          { value: 'default', label: 'Default' },
          { value: 'dots', label: 'Dots' },
          { value: 'bars', label: 'Bars' },
          { value: 'ring', label: 'Ring' },
          { value: 'pulse', label: 'Pulse' },
        ]}
        onChange={(v) => updateLoadingConfig({ spinner: v as typeof loadingConfig.spinner })}
      />
      <TriggerButton onClick={handleTrigger}>Show loading for 2 seconds</TriggerButton>
    </ConfigWrapper>
  );
}
