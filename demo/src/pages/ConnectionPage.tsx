import React, { useState } from 'react';
import { useConnection, useToast } from 'omnifeedback';
import { PlaygroundLayout } from '../components/playground/PlaygroundLayout';
import { ConfigWrapper } from '../components/playground/FormFields';
import { Button } from '../components/Button';
import { usePlaygroundStore } from '../stores/playground-store';
import { getConnectionCode, getSetupCode } from '../lib/code-templates';

export function ConnectionPage(): React.ReactElement {
  const { adapterType, addResult } = usePlaygroundStore();
  const { isOnline, queueAction, getQueueSize } = useConnection();
  const toast = useToast();
  // The queue is not React state: draw again after adding to it
  const [, redraw] = useState(0);

  const save = (): void => {
    if (isOnline) {
      toast.success('Saved');
      addResult('Connection: saved at once');
      return;
    }
    queueAction(async () => {
      toast.success('Saved');
      addResult('Connection: queued action ran');
    });
    redraw((n) => n + 1);
    addResult('Connection: action queued');
  };

  return (
    <PlaygroundLayout
      title="Connection"
      description="Says when the network is gone and runs what was queued once it is back."
      configPanel={
        <ConfigWrapper>
          <p className="flex items-center gap-3 font-medium" role="status">
            <span className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} aria-hidden="true" />
            {isOnline ? 'Online' : 'Offline'}, {getQueueSize()} queued
          </p>
          <div className="flex flex-wrap gap-2">
            <Button disabled={!isOnline} onClick={() => window.dispatchEvent(new Event('offline'))}>
              Go offline for 5 seconds
            </Button>
            <Button variant="outline" onClick={save}>Save</Button>
          </div>
          <p className="text-sm text-muted-foreground">Press Save while offline: it waits and runs when the connection is back.</p>
        </ConfigWrapper>
      }
      usageCode={getConnectionCode()}
      setupCode={getSetupCode({ adapter: adapterType })}
    />
  );
}
