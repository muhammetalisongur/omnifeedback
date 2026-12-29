import React, { useState } from 'react';
import { Result, useToast, type ResultSize, type ResultStatus } from 'omnifeedback';
import { PlaygroundLayout } from '../components/playground/PlaygroundLayout';
import { ConfigWrapper, SelectField } from '../components/playground/FormFields';
import { usePlaygroundStore } from '../stores/playground-store';
import { getResultCode, getSetupCode } from '../lib/code-templates';

const TEXTS: Record<ResultStatus, { label: string; title: string; description: string }> = {
  success: { label: 'Success', title: 'Payment received', description: 'The receipt is on its way to your inbox.' },
  error: { label: 'Error', title: 'Payment failed', description: 'Your card was declined. Nothing was charged.' },
  info: { label: 'Info', title: 'Check your inbox', description: 'Open the link in the mail to finish.' },
  warning: { label: 'Warning', title: 'Payment pending', description: 'Your bank is still checking it.' },
  '404': { label: '404', title: 'Page not found', description: 'The address may have changed.' },
  '403': { label: '403', title: 'No access', description: 'Ask the owner to share this page with you.' },
  '500': { label: '500', title: 'Server error', description: 'Please try again in a few minutes.' },
};
const STATUSES = Object.keys(TEXTS).sort((a, b) => Number(/^\d/.test(a)) - Number(/^\d/.test(b))) as ResultStatus[];

export function ResultPage(): React.ReactElement {
  const adapterType = usePlaygroundStore((s) => s.adapterType);
  const toast = useToast();
  const [status, setStatus] = useState<ResultStatus>('success');
  const [size, setSize] = useState<ResultSize>('md');
  const { title, description } = TEXTS[status];

  return (
    <PlaygroundLayout
      title="Result"
      description="The page after an operation: success, error, 404, 403 and 500."
      configPanel={
        <ConfigWrapper>
          <SelectField label="Status" value={status} options={STATUSES.map((s) => ({ value: s, label: TEXTS[s].label }))} onChange={(v) => setStatus(v as ResultStatus)} />
          <SelectField label="Size" value={size} options={[{ value: 'sm', label: 'Small' }, { value: 'md', label: 'Medium' }, { value: 'lg', label: 'Large' }]} onChange={(v) => setSize(v as ResultSize)} />
        </ConfigWrapper>
      }
      preview={
        <Result
          status={status}
          size={size}
          title={title}
          description={description}
          primaryAction={{ label: 'Continue', onClick: () => toast.info('You pressed Continue') }}
          secondaryAction={{ label: 'Back', onClick: () => toast.info('You pressed Back') }}
        />
      }
      usageCode={getResultCode({ status, size, title, description })}
      setupCode={getSetupCode({ adapter: adapterType })}
    />
  );
}
