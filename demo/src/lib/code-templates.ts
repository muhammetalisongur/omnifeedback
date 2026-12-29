/**
 * Code template generator for the Playground.
 * Generates copy-ready code snippets based on user configuration.
 */

import type { AdapterType } from '../stores/playground-store';
import {
  DURATIONS,
  POSITIONS,
  MAX_VISIBLE,
  TOAST_DEFAULTS,
} from 'omnifeedback';

// ============================================================================
// Types
// ============================================================================

interface ToastCodeParams {
  message: string;
  type: string;
  position: string;
  duration: number;
  // Progress bar options
  showProgress: boolean;
  progressPosition: 'top' | 'bottom';
  // Behavior options
  dismissible: boolean;
  pauseOnHover: boolean;
  // Persistent mode
  persistent: boolean;
  // Animation options
  animation: 'slide' | 'fade' | 'scale' | 'bounce' | 'none';
  // Stacking options
  stacked: boolean;
  maxVisible: number;
  // Styling options
  showLeftBorder: boolean;
  theme: 'light' | 'dark' | 'colored' | 'auto';
}

interface SetupCodeParams {
  adapter: AdapterType;
  toastPosition?: string;
  toastStacked?: boolean;
  toastMaxVisible?: number;
  /** One more prop, e.g. for a component that is placed by hand */
  extra?: string;
}

interface ConfirmCodeParams {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  variant: string;
}

interface AlertCodeParams {
  title: string;
  message: string;
  variant: string;
}

interface PromptCodeParams {
  title: string;
  description: string;
  placeholder: string;
  defaultValue: string;
}

interface LoadingCodeParams {
  message: string;
  spinner: string;
}

interface ProgressCodeParams {
  label: string;
  value: number;
  showPercentage: boolean;
  indeterminate: boolean;
}

interface ModalCodeParams {
  title: string;
  content: string;
  size: string;
  closeOnBackdropClick: boolean;
}

interface DrawerCodeParams {
  title: string;
  content: string;
  position: string;
  size: string;
}

interface BannerCodeParams {
  message: string;
  variant: string;
  dismissible: boolean;
  position: string;
}

interface PopconfirmCodeParams {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
}

// ============================================================================
// Helpers
// ============================================================================

/** A string literal in single quotes, whatever the visitor typed */
function str(value: string): string {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
}

/** Text between JSX tags; what JSX would read as code goes into braces */
function jsxText(value: string): string {
  return /[{}<>&]/.test(value) ? `{${str(value)}}` : value;
}

/** A JSX attribute value */
function attr(value: string): string {
  return /["&]/.test(value) ? `{${str(value)}}` : `"${value}"`;
}

export type SkeletonShape = 'text' | 'avatar' | 'card' | 'table';

// ============================================================================
// Setup Code
// ============================================================================

export function getSetupCode(params: SetupCodeParams): string {
  const adapter = `${params.adapter}Adapter`;
  const props = [`adapter={${adapter}}`];
  if (params.toastPosition && params.toastPosition !== POSITIONS.TOAST_DEFAULT) {
    props.push(`toastPosition="${params.toastPosition}"`);
  }
  if (params.toastStacked) {
    props.push('toastStacked');
  }
  if (params.toastMaxVisible !== undefined && params.toastMaxVisible !== MAX_VISIBLE.TOAST) {
    props.push(`toastMaxVisible={${String(params.toastMaxVisible)}}`);
  }
  if (params.extra !== undefined) {
    props.push(params.extra);
  }
  const open = props.length === 1
    ? `<FeedbackProvider ${props[0] ?? ''}>`
    : `<FeedbackProvider\n      ${props.join('\n      ')}\n    >`;

  return `import { FeedbackProvider } from 'omnifeedback';
import { ${adapter} } from 'omnifeedback/adapters/${params.adapter}';
import 'omnifeedback/styles.css';

export function App() {
  return (
    ${open}
      <MyApplication />
    </FeedbackProvider>
  );
}`;
}

// ============================================================================
// Toast Code
// ============================================================================

export function getToastCode(params: ToastCodeParams): string {
  const options: string[] = [];

  // Persistent mode: duration=0, dismissible=true, no progress
  if (params.persistent) {
    options.push(`      duration: 0,`);
    options.push(`      dismissible: true,`);
  } else {
    // Duration (default from library constants)
    if (params.duration !== DURATIONS.TOAST_DEFAULT) {
      options.push(`      duration: ${String(params.duration)},`);
    }

    // Progress bar options
    if (params.showProgress) {
      options.push(`      showProgress: true,`);
      if (params.progressPosition !== TOAST_DEFAULTS.PROGRESS_POSITION) {
        options.push(`      progressPosition: '${params.progressPosition}',`);
      }
    }

    // Behavior options
    if (!params.dismissible) {
      options.push(`      dismissible: false,`);
    }
    if (params.pauseOnHover) {
      options.push(`      pauseOnHover: true,`);
    }
  }

  // Position (default from library constants)
  if (params.position !== POSITIONS.TOAST_DEFAULT) {
    options.push(`      position: '${params.position}',`);
  }

  // Animation options (default from library constants)
  if (params.animation !== TOAST_DEFAULTS.ANIMATION) {
    options.push(`      animation: '${params.animation}',`);
  }

  // Styling options
  if (params.showLeftBorder) {
    options.push(`      showLeftBorder: true,`);
  }
  if (params.theme !== TOAST_DEFAULTS.THEME) {
    options.push(`      theme: '${params.theme}',`);
  }

  const typeMethod = params.type === 'info' ? 'info' : params.type;
  const hasOptions = options.length > 0;

  // Stacked mode is a provider-level setting — add a comment pointing to Setup tab
  const stackedComment = params.stacked
    ? '// Stacked mode is configured at the provider level (see Setup tab)\n'
    : '';

  return `${stackedComment}import { useToast } from 'omnifeedback';

function MyComponent() {
  const toast = useToast();

  const handleClick = () => {
    toast.${typeMethod}(${str(params.message)}${hasOptions ? `, {
${options.join('\n')}
    }` : ''});
  };

  return <button onClick={handleClick}>Show Toast</button>;
}`;
}

// ============================================================================
// Confirm Code
// ============================================================================

export function getConfirmCode(params: ConfirmCodeParams): string {
  const options: string[] = [];

  if (params.title) options.push(`      title: ${str(params.title)},`);
  if (params.confirmText !== 'Confirm') options.push(`      confirmText: ${str(params.confirmText)},`);
  if (params.cancelText !== 'Cancel') options.push(`      cancelText: ${str(params.cancelText)},`);

  return `import { useConfirm, useToast } from 'omnifeedback';

function MyComponent() {
  const confirm = useConfirm();
  const toast = useToast();

  const handleDelete = async () => {
    const confirmed = await confirm.show({
      message: ${str(params.message)},
${options.join('\n')}
    });

    if (confirmed) {
      toast.success('Action confirmed!');
      // Proceed with action
    } else {
      toast.info('Action cancelled');
    }
  };

  return <button onClick={handleDelete}>Delete Item</button>;
}`;
}

// ============================================================================
// Alert Code
// ============================================================================

export function getAlertCode(params: AlertCodeParams): string {
  const options: string[] = [];

  if (params.title) options.push(`      title: ${str(params.title)},`);
  if (params.variant !== 'default') options.push(`      variant: '${params.variant}',`);

  return `import { AlertContainer, useAlert } from 'omnifeedback';

function MyComponent() {
  const alert = useAlert();

  const showAlert = () => {
    alert.show({
      message: ${str(params.message)},
${options.join('\n')}
    });
  };

  return (
    <>
      <button onClick={showAlert}>Show alert</button>
      <AlertContainer />
    </>
  );
}`;
}

// ============================================================================
// Prompt Code
// ============================================================================

export function getPromptCode(params: PromptCodeParams): string {
  return `import { usePrompt, useToast } from 'omnifeedback';

function MyComponent() {
  const prompt = usePrompt();
  const toast = useToast();

  const handlePrompt = async () => {
    const value = await prompt.show({
      title: ${str(params.title)},
      description: ${str(params.description)},
      placeholder: ${str(params.placeholder)},${params.defaultValue ? `
      defaultValue: ${str(params.defaultValue)},` : ''}
    });

    if (value !== null) {
      toast.success(\`You entered: \${value}\`);
    } else {
      toast.info('Prompt cancelled');
    }
  };

  return <button onClick={handlePrompt}>Open Prompt</button>;
}`;
}

// ============================================================================
// Loading Code
// ============================================================================

export function getLoadingCode(params: LoadingCodeParams): string {
  return `import { useLoading, useToast } from 'omnifeedback';

function MyComponent() {
  const loading = useLoading();
  const toast = useToast();

  const handleSubmit = async () => {
    const id = loading.show({
      message: ${str(params.message)},
${params.spinner === 'default' ? '' : `      spinner: '${params.spinner}',\n`}      overlay: true,
    });

    try {
      // Simulate async work
      await new Promise(r => setTimeout(r, 2000));

      toast.success('Operation completed!');
    } finally {
      loading.hide(id);
    }
  };

  return <button onClick={handleSubmit}>Submit</button>;
}`;
}

// ============================================================================
// Progress Code
// ============================================================================

export function getProgressCode(params: ProgressCodeParams): string {
  if (params.indeterminate) {
    return `import { ProgressContainer, useProgress, useToast } from 'omnifeedback';

function MyComponent() {
  const progress = useProgress();
  const toast = useToast();

  const handleProcess = async () => {
    const id = progress.show({
      value: 0,
      label: ${str(params.label)},
      indeterminate: true,
    });

    // Simulate work
    await new Promise(r => setTimeout(r, 3000));

    progress.complete(id);
    toast.success('Process complete!');
  };

  return (
    <>
      <button onClick={handleProcess}>Start</button>
      <ProgressContainer />
    </>
  );
}`;
  }

  return `import { ProgressContainer, useProgress, useToast } from 'omnifeedback';

function MyComponent() {
  const progress = useProgress();
  const toast = useToast();

  const handleUpload = async () => {
    const id = progress.show({
      value: 0,
      label: ${str(params.label)},${params.showPercentage ? `
      showPercentage: true,` : ''}
    });

    // Simulate progress
    for (let i = 0; i <= 100; i += 10) {
      progress.update(id, i);
      await new Promise(r => setTimeout(r, 200));
    }

    progress.complete(id);
    toast.success('Upload complete!');
  };

  return (
    <>
      <button onClick={handleUpload}>Upload</button>
      <ProgressContainer />
    </>
  );
}`;
}

// ============================================================================
// Modal Code
// ============================================================================

export function getModalCode(params: ModalCodeParams): string {
  return `import { useModal } from 'omnifeedback';

function MyComponent() {
  const modal = useModal();

  const openModal = () => {
    modal.open({
      title: ${str(params.title)},
      content: (
        <div>
          <p>${jsxText(params.content)}</p>
          <button onClick={() => modal.closeAll()}>Close</button>
        </div>
      ),
      size: '${params.size}',
      closeOnBackdropClick: ${params.closeOnBackdropClick},
    });
  };

  return <button onClick={openModal}>Open Modal</button>;
}`;
}

// ============================================================================
// Drawer Code
// ============================================================================

export function getDrawerCode(params: DrawerCodeParams): string {
  return `import { useDrawer } from 'omnifeedback';

function MyComponent() {
  const drawer = useDrawer();

  const openDrawer = () => {
    drawer.open({
      title: ${str(params.title)},
      content: <div>${jsxText(params.content)}</div>,
      position: '${params.position}',
      size: '${params.size}',
    });
  };

  return <button onClick={openDrawer}>Open Drawer</button>;
}`;
}

// ============================================================================
// Banner Code
// ============================================================================

export function getBannerCode(params: BannerCodeParams): string {
  return `import { useBanner } from 'omnifeedback';

function MyComponent() {
  const banner = useBanner();

  const showBanner = () => {
    banner.show({
      message: ${str(params.message)},
      variant: '${params.variant}',
      dismissible: ${params.dismissible},
      position: '${params.position}',
    });
  };

  return <button onClick={showBanner}>Show Banner</button>;
}`;
}

// ============================================================================
// Popconfirm Code
// ============================================================================

export function getPopconfirmCode(params: PopconfirmCodeParams): string {
  return `import type { MouseEvent } from 'react';
import { usePopconfirm, useToast } from 'omnifeedback';

function MyComponent() {
  const popconfirm = usePopconfirm();
  const toast = useToast();

  const handleDelete = async (event: MouseEvent<HTMLElement>) => {
    const confirmed = await popconfirm.show({
      target: event.currentTarget,
      title: ${str(params.title)},
      message: ${str(params.message)},
      confirmText: ${str(params.confirmText)},
      cancelText: ${str(params.cancelText)},
    });

    if (confirmed) {
      toast.success('Item deleted!');
    }
  };

  return <button onClick={handleDelete}>Delete</button>;
}`;
}


// ============================================================================
// Components that stay in the page
// ============================================================================

export function getSheetCode(): string {
  return `import { useSheet, useToast } from 'omnifeedback';

function ShareButton() {
  const sheet = useSheet();
  const toast = useToast();

  const share = async () => {
    const choice = await sheet.showActions({
      title: 'Share',
      actions: [
        { key: 'copy', label: 'Copy link' },
        { key: 'email', label: 'Email' },
      ],
    });

    if (choice) {
      toast.success(\`Shared: \${choice}\`);
    }
  };

  return <button onClick={share}>Share</button>;
}`;
}

export function getResultCode(params: { status: string; size: string; title: string; description: string }): string {
  return `import { Result } from 'omnifeedback';

function PaymentResult() {
  return (
    <Result
      status="${params.status}"
      size="${params.size}"
      title=${attr(params.title)}
      description=${attr(params.description)}
      primaryAction={{ label: 'Continue', onClick: () => console.log('continue') }}
      secondaryAction={{ label: 'Back', onClick: () => console.log('back') }}
    />
  );
}`;
}

export function getEmptyCode(params: { type: string; size: string; action: boolean }): string {
  return `import { Empty } from 'omnifeedback';

function EmptyList() {
  return (
    <Empty
      type="${params.type}"
      size="${params.size}"${params.action ? `
      action={{ label: 'Try again', onClick: () => console.log('again') }}` : ''}
    />
  );
}`;
}

export function getSkeletonCode(params: { shape: SkeletonShape; animation: string }): string {
  const part = { text: 'SkeletonText', avatar: 'SkeletonAvatar', card: 'SkeletonCard', table: 'SkeletonTable' }[params.shape];
  const props = { text: 'lines={3}', avatar: 'size="lg"', card: 'lines={3}', table: 'rows={4} columns={3}' }[params.shape];
  return `import type { ReactNode } from 'react';
import { ${part} } from 'omnifeedback';

function Loadable({ loading, children }: { loading: boolean; children: ReactNode }) {
  if (loading) {
    return <${part} ${props} animation="${params.animation}" />;
  }
  return <>{children}</>;
}`;
}

export function getConnectionCode(): string {
  return `import { useConnection, useToast } from 'omnifeedback';

function SaveButton({ save }: { save: () => Promise<void> }) {
  const { isOnline, queueAction } = useConnection();
  const toast = useToast();

  const handleSave = async () => {
    if (isOnline) {
      await save();
      toast.success('Saved');
    } else {
      queueAction(save);
      toast.info('Will be saved when you are back online');
    }
  };

  return <button onClick={handleSave}>Save</button>;
}`;
}
