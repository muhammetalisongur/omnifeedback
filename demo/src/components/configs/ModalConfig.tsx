import React from 'react';
import { useModal } from 'omnifeedback';
import { usePlaygroundStore } from '../../stores/playground-store';
import { InputField, SelectField, CheckboxField, ConfigWrapper, TriggerButton } from '../playground/FormFields';

export function ModalConfig(): React.ReactElement {
  const { modalConfig, updateModalConfig, addResult } = usePlaygroundStore();
  const modal = useModal();

  const handleTrigger = (): void => {
    modal.open({
      title: modalConfig.title,
      content: <p>{modalConfig.content}</p>,
      size: modalConfig.size,
      closeOnBackdropClick: modalConfig.closeOnBackdropClick,
    });
    addResult('Modal: Opened');
  };

  return (
    <ConfigWrapper>
      <InputField
        label="Title"
        value={modalConfig.title}
        onChange={(v) => updateModalConfig({ title: v })}
      />
      <InputField
        label="Content"
        value={modalConfig.content}
        onChange={(v) => updateModalConfig({ content: v })}
      />
      <SelectField
        label="Size"
        value={modalConfig.size}
        options={[
          { value: 'sm', label: 'Small' },
          { value: 'md', label: 'Medium' },
          { value: 'lg', label: 'Large' },
          { value: 'xl', label: 'Extra Large' },
          { value: 'full', label: 'Full' },
        ]}
        onChange={(v) => updateModalConfig({ size: v as typeof modalConfig.size })}
      />
      <CheckboxField
        label="Close on a click beside it"
        checked={modalConfig.closeOnBackdropClick}
        onChange={(v) => updateModalConfig({ closeOnBackdropClick: v })}
      />
      <TriggerButton onClick={handleTrigger}>Open modal</TriggerButton>
    </ConfigWrapper>
  );
}
