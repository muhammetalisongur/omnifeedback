import React from 'react';
import { useSheet, useToast } from 'omnifeedback';
import { PlaygroundLayout } from '../components/playground/PlaygroundLayout';
import { ConfigWrapper } from '../components/playground/FormFields';
import { Button } from '../components/Button';
import { usePlaygroundStore } from '../stores/playground-store';
import { getSetupCode, getSheetCode } from '../lib/code-templates';

export function SheetPage(): React.ReactElement {
  const sheet = useSheet();
  const toast = useToast();
  const { adapterType, addResult } = usePlaygroundStore();

  const showBasicSheet = (): void => {
    sheet.open({
      content: (
        <div className="p-6 space-y-4">
          <h3 className="text-lg font-semibold">Any content of yours</h3>
          <p className="text-muted-foreground">
            Drag it down or press Escape to close.
          </p>
          <Button onClick={() => sheet.closeAll()} className="w-full">
            Close
          </Button>
        </div>
      ),
    });
  };

  const showActionSheet = async (): Promise<void> => {
    const result = await sheet.showActions({
      title: 'Share',
      description: 'Choose how to share this item',
      actions: [
        { key: 'copy', label: 'Copy Link', icon: '📋' },
        { key: 'email', label: 'Email', icon: '✉️' },
        { key: 'message', label: 'Message', icon: '💬' },
      ],
    });

    addResult(`Sheet: ${result ?? 'closed without a choice'}`);
    if (result) {
      toast.success(`Shared: ${result}`);
    }
  };

  const showPhotoSheet = async (): Promise<void> => {
    const result = await sheet.showActions({
      title: 'Change Photo',
      actions: [
        { key: 'camera', label: 'Take Photo', icon: '📷' },
        { key: 'library', label: 'Choose from Library', icon: '🖼️' },
        { key: 'remove', label: 'Remove Photo', icon: '🗑️', destructive: true },
      ],
    });

    addResult(`Sheet: ${result ?? 'closed without a choice'}`);
    if (result) {
      toast.info(`Selected: ${result}`);
    }
  };

  const showConfirmSheet = async (): Promise<void> => {
    const confirmed = await sheet.confirm({
      title: 'Delete Item?',
      description: 'This action cannot be undone.',
      confirmText: 'Delete',
      destructive: true,
    });

    addResult(`Sheet: ${confirmed ? 'confirmed' : 'cancelled'}`);
    if (confirmed) {
      toast.success('Item deleted');
    }
  };

  return (
    <PlaygroundLayout
      title="Sheet"
      description="A panel from the bottom of the screen: your own content, a list of actions or a question."
      configPanel={
        <ConfigWrapper>
          <div className="flex flex-wrap gap-2">
            <Button onClick={showBasicSheet}>Own content</Button>
            <Button variant="outline" onClick={() => void showActionSheet()}>Share menu</Button>
            <Button variant="outline" onClick={() => void showPhotoSheet()}>Photo menu</Button>
            <Button variant="destructive" onClick={() => void showConfirmSheet()}>Delete</Button>
          </div>
        </ConfigWrapper>
      }
      usageCode={getSheetCode()}
      setupCode={getSetupCode({ adapter: adapterType })}
    />
  );
}
