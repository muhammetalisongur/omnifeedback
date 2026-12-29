import React, { useState } from 'react';
import { Empty, emptyPresets, useToast, type EmptyPresetType, type EmptySize } from 'omnifeedback';
import { PlaygroundLayout } from '../components/playground/PlaygroundLayout';
import { CheckboxField, ConfigWrapper, SelectField } from '../components/playground/FormFields';
import { usePlaygroundStore } from '../stores/playground-store';
import { getEmptyCode, getSetupCode } from '../lib/code-templates';

const TYPES: EmptyPresetType[] = ['no-data', 'no-results', 'no-permission', 'error', 'offline', '404', '403', '500'];

export function EmptyPage(): React.ReactElement {
  const adapterType = usePlaygroundStore((s) => s.adapterType);
  const toast = useToast();
  const [type, setType] = useState<EmptyPresetType>('no-data');
  const [size, setSize] = useState<EmptySize>('md');
  const [action, setAction] = useState(true);

  return (
    <PlaygroundLayout
      title="Empty"
      description="What to show when there is nothing to show. Eight ready texts with icons, or your own."
      configPanel={
        <ConfigWrapper>
          <SelectField label="Type" value={type} options={TYPES.map((t) => ({ value: t, label: emptyPresets[t].title }))} onChange={(v) => setType(v as EmptyPresetType)} />
          <SelectField label="Size" value={size} options={[{ value: 'sm', label: 'Small' }, { value: 'md', label: 'Medium' }, { value: 'lg', label: 'Large' }]} onChange={(v) => setSize(v as EmptySize)} />
          <CheckboxField label="With a button" checked={action} onChange={setAction} />
        </ConfigWrapper>
      }
      preview={
        <Empty type={type} size={size} {...(action && { action: { label: 'Try again', onClick: () => { toast.info('You pressed Try again'); } } })} />
      }
      usageCode={getEmptyCode({ type, size, action })}
      setupCode={getSetupCode({ adapter: adapterType })}
    />
  );
}
