import React from 'react';
import { Link } from 'react-router-dom';
import { useFeedback, useSheet } from 'omnifeedback';
import { Button } from '../components/Button';
import { COMPONENTS } from '../components/components';
import { AdapterTabs } from '../components/playground/AdapterTabs';

const INSTALL = 'npm install omnifeedback';
const EXAMPLE = `import { useFeedback } from 'omnifeedback';

function DeleteButton() {
  const { toast, confirm } = useFeedback();

  const remove = async () => {
    const ok = await confirm.danger('This cannot be undone.', { title: 'Delete item?' });
    if (ok) {
      toast.success('Deleted');
    }
  };

  return <button onClick={remove}>Delete</button>;
}`;

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export function HomePage(): React.ReactElement {
  const { toast, confirm, prompt, drawer, banner, loading } = useFeedback();
  const sheet = useSheet();

  const remove = async (): Promise<void> => {
    const ok = await confirm.danger('This cannot be undone.', { title: 'Delete item?' });
    if (ok) {
      toast.success('Deleted');
    } else {
      toast.info('Nothing was deleted');
    }
  };
  const rename = async (): Promise<void> => {
    const name = await prompt.show({ title: 'Rename file', label: 'File name', defaultValue: 'report.pdf', required: true });
    if (name !== null) {
      toast.success(`Renamed to ${name}`);
    }
  };
  const load = async (): Promise<void> => {
    await loading.wrap(() => wait(1500), { message: 'Saving…', overlay: true });
    toast.success('Saved');
  };
  const copyInstall = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(INSTALL);
      toast.success('Copied');
    } catch {
      toast.error('Could not copy. Select the command and copy it by hand.');
    }
  };

  const actions: { label: string; run: () => unknown }[] = [
    { label: 'Toast', run: () => toast.success('Your changes are saved') },
    { label: 'Confirm', run: remove },
    { label: 'Prompt', run: rename },
    { label: 'Loading', run: load },
    { label: 'Drawer', run: () => drawer.open({ title: 'Settings', content: <p>Any content of yours goes here.</p>, position: 'right', size: 'md' }) },
    { label: 'Sheet', run: () => sheet.open({ title: 'Order details', content: <p className="p-4 text-center">Drag me up, or down to close.</p>, snapPoints: [40, 90] }) },
    { label: 'Banner', run: () => banner.show({ message: 'Scheduled maintenance tonight at 23:00', variant: 'warning', dismissible: true }) },
  ];

  return (
    <div className="space-y-14 py-6">
      <section className="space-y-5">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight max-w-3xl text-balance">
          Toasts, dialogs and 13 more kinds of feedback for React, behind one hook
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl">
          Choose a look, press the buttons. The code stays the same in all six themes, and no UI library has to be installed.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <code className="h-10 px-4 inline-flex items-center rounded-md bg-muted text-sm">{INSTALL}</code>
          <Button variant="outline" onClick={() => void copyInstall()}>Copy</Button>
        </div>
      </section>

      <section className="p-5 sm:p-6 border rounded-lg bg-card space-y-6" aria-label="Try it">
        <div className="space-y-3">
          <h2 className="font-semibold">Look</h2>
          <AdapterTabs />
        </div>
        <div className="space-y-3">
          <h2 className="font-semibold">Show me</h2>
          <div className="flex flex-wrap gap-2">
            {actions.map((action) => (
              <Button key={action.label} variant="secondary" onClick={() => void action.run()}>
                {action.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">The code for the delete dialog</h2>
        <pre className="p-4 rounded-lg bg-muted font-mono text-sm overflow-x-auto" tabIndex={0}>{EXAMPLE}</pre>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-2">All 15 components</h2>
        <p className="text-muted-foreground mb-6">Set the options, try it, copy the code.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COMPONENTS.map((component) => (
            <Link
              key={component.path}
              to={component.path}
              className="group p-4 border rounded-lg bg-card hover:border-primary transition-colors"
            >
              <h3 className="font-semibold group-hover:text-primary transition-colors">{component.name}</h3>
              <p className="text-sm text-muted-foreground">{component.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
