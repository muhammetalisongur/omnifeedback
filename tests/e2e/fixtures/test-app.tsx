/**
 * E2E Test Fixture Application
 *
 * Minimal React app that renders OmniFeedback components with
 * trigger buttons for Playwright E2E tests.
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../../src/styles/index.css';
import { FeedbackProvider } from '@providers/FeedbackProvider';
import { useToast } from '@hooks/useToast';
import { useModal } from '@hooks/useModal';
import { useConfirm } from '@hooks/useConfirm';
import { usePrompt } from '@hooks/usePrompt';
import { useDrawer } from '@hooks/useDrawer';
import { useSheet } from '@hooks/useSheet';
import { useLoading } from '@hooks/useLoading';
import { useProgress } from '@hooks/useProgress';
import { useBanner } from '@hooks/useBanner';
import { usePopconfirm } from '@hooks/usePopconfirm';
import { headlessAdapter } from '@adapters/headless';
import { shadcnAdapter } from '@adapters/shadcn';
import { mantineAdapter } from '@adapters/mantine';
import { chakraAdapter } from '@adapters/chakra';
import { muiAdapter } from '@adapters/mui';
import { antdAdapter } from '@adapters/antd';
import type { IFeedbackAdapter } from '@adapters/types';

/**
 * Adapter chosen with ?adapter=<name>; none renders the built-in components
 */
const ADAPTERS: Record<string, IFeedbackAdapter> = {
  headless: headlessAdapter,
  shadcn: shadcnAdapter,
  mantine: mantineAdapter,
  chakra: chakraAdapter,
  mui: muiAdapter,
  antd: antdAdapter,
};
const adapter = ADAPTERS[new URLSearchParams(window.location.search).get('adapter') ?? ''];

/**
 * Toast test controls
 */
function ToastControls(): React.ReactElement {
  const toast = useToast();

  return (
    <div className="section">
      <h2>Toast Controls</h2>
      <div className="controls">
        <button
          data-testid="trigger-toast-success"
          onClick={() => toast.success('Operation completed successfully')}
        >
          Success Toast
        </button>

        <button
          data-testid="trigger-toast-error"
          onClick={() => toast.error('An error occurred')}
        >
          Error Toast
        </button>

        <button
          data-testid="trigger-toast-warning"
          onClick={() => toast.warning('Please be careful')}
        >
          Warning Toast
        </button>

        <button
          data-testid="trigger-toast-info"
          onClick={() => toast.info('Here is some information')}
        >
          Info Toast
        </button>

        <button
          data-testid="trigger-toast-custom-duration"
          onClick={() =>
            toast.success('Short toast', {
              duration: 1000,
              testId: 'toast-custom-duration',
            })
          }
        >
          Short Duration (1s)
        </button>

        <button
          data-testid="trigger-toast-no-dismiss"
          onClick={() =>
            toast.show({
              message: 'Persistent toast',
              duration: 0,
              dismissible: false,
              testId: 'toast-no-dismiss',
            })
          }
        >
          No Auto-Dismiss
        </button>

        <button
          data-testid="trigger-toast-top-left"
          onClick={() =>
            toast.success('Top left toast', {
              position: 'top-left',
              testId: 'toast-top-left',
            })
          }
        >
          Top Left
        </button>

        <button
          data-testid="trigger-toast-bottom-left"
          onClick={() =>
            toast.success('Bottom left toast', {
              position: 'bottom-left',
              testId: 'toast-bottom-left',
            })
          }
        >
          Bottom Left
        </button>

        <button
          data-testid="trigger-toast-bottom-right"
          onClick={() =>
            toast.success('Bottom right toast', {
              position: 'bottom-right',
              testId: 'toast-bottom-right',
            })
          }
        >
          Bottom Right
        </button>

        <button
          data-testid="trigger-toast-with-testid"
          onClick={() =>
            toast.success('Tracked toast', {
              testId: 'toast-tracked',
              duration: 5000,
            })
          }
        >
          Toast with TestID
        </button>

        <button
          data-testid="trigger-multiple-toasts"
          onClick={() => {
            toast.success('First toast', { testId: 'toast-multi-1' });
            toast.error('Second toast', { testId: 'toast-multi-2' });
            toast.warning('Third toast', { testId: 'toast-multi-3' });
          }}
        >
          Multiple Toasts
        </button>

        <button data-testid="dismiss-all-toasts" onClick={() => toast.dismissAll()}>
          Dismiss All
        </button>
      </div>
    </div>
  );
}

/**
 * Modal test controls
 */
function ModalControls(): React.ReactElement {
  const modal = useModal();

  return (
    <div className="section">
      <h2>Modal Controls</h2>
      <div className="controls">
        <button
          data-testid="trigger-modal-basic"
          onClick={() => {
            const id = modal.open({
              title: 'Test Modal',
              content: (
                <div data-testid="modal-content">
                  <p>This is a test modal content.</p>
                  <input
                    type="text"
                    data-testid="modal-input"
                    placeholder="Focus test input"
                  />
                  <button
                    data-testid="modal-action-button"
                    onClick={() => modal.close(id)}
                  >
                    Close from inside
                  </button>
                </div>
              ),
              testId: 'modal-basic',
            });
          }}
        >
          Open Basic Modal
        </button>

        <button
          data-testid="trigger-modal-no-escape"
          onClick={() => {
            modal.open({
              title: 'No ESC Modal',
              content: <p data-testid="modal-no-esc-content">Cannot close with ESC</p>,
              closeOnEscape: false,
              testId: 'modal-no-escape',
            });
          }}
        >
          Modal (No ESC)
        </button>

        <button
          data-testid="trigger-modal-no-backdrop"
          onClick={() => {
            modal.open({
              title: 'No Backdrop Close',
              content: <p>Cannot close with backdrop click</p>,
              closeOnBackdropClick: false,
              testId: 'modal-no-backdrop',
            });
          }}
        >
          Modal (No Backdrop Close)
        </button>

        <button
          data-testid="trigger-modal-with-footer"
          onClick={() => {
            const id = modal.open({
              title: 'Modal with Footer',
              content: <p>Modal content here</p>,
              footer: (
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button data-testid="modal-footer-cancel" onClick={() => modal.close(id)}>
                    Cancel
                  </button>
                  <button data-testid="modal-footer-save" onClick={() => modal.close(id)}>
                    Save
                  </button>
                </div>
              ),
              testId: 'modal-with-footer',
            });
          }}
        >
          Modal with Footer
        </button>

        <button data-testid="close-all-modals" onClick={() => modal.closeAll()}>
          Close All Modals
        </button>
      </div>
    </div>
  );
}

/**
 * Confirm test controls
 */
function ConfirmControls(): React.ReactElement {
  const confirm = useConfirm();

  return (
    <div className="section">
      <h2>Confirm Controls</h2>
      <div className="controls">
        <button
          data-testid="trigger-confirm-basic"
          onClick={() => {
            void (async (): Promise<void> => {
              const result = await confirm.show({
                message: 'Are you sure you want to proceed?',
                title: 'Confirm Action',
              });
              // Store result for test verification
              const el = document.getElementById('confirm-result');
              if (el) {el.textContent = result ? 'confirmed' : 'cancelled';}
            })();
          }}
        >
          Show Confirm
        </button>

        <button
          data-testid="trigger-confirm-danger"
          onClick={() => {
            void (async (): Promise<void> => {
              const result = await confirm.danger('This action cannot be undone.', {
                title: 'Delete Item',
                confirmText: 'Delete',
              });
              const el = document.getElementById('confirm-result');
              if (el) {el.textContent = result ? 'confirmed' : 'cancelled';}
            })();
          }}
        >
          Show Danger Confirm
        </button>
      </div>
      <p data-testid="confirm-result" id="confirm-result" style={{ marginTop: '8px' }}>
        (no result yet)
      </p>
    </div>
  );
}

/**
 * Prompt, drawer and sheet test controls
 */
function OverlayControls(): React.ReactElement {
  const prompt = usePrompt();
  const drawer = useDrawer();
  const sheet = useSheet();

  return (
    <div className="section">
      <h2>Overlay Controls</h2>
      <div className="controls">
        <button
          data-testid="trigger-prompt"
          onClick={() => {
            void (async (): Promise<void> => {
              const value = await prompt.show({ title: 'Your name', required: true, minLength: 2 });
              const el = document.getElementById('prompt-result');
              if (el) {el.textContent = value === null ? 'cancelled' : `value:${value}`;}
            })();
          }}
        >
          Show Prompt
        </button>
        <button
          data-testid="trigger-drawer"
          onClick={() => {
            drawer.open({ title: 'Drawer title', content: <p data-testid="drawer-content">Drawer content</p> });
          }}
        >
          Open Drawer
        </button>
        <button
          data-testid="trigger-sheet"
          onClick={() => {
            sheet.open({ title: 'Sheet title', content: <p data-testid="sheet-content">Sheet content</p> });
          }}
        >
          Open Sheet
        </button>
      </div>
      <p data-testid="prompt-result" id="prompt-result" style={{ marginTop: '8px' }}>
        (no result yet)
      </p>
    </div>
  );
}

/**
 * Options every theme must honour (tests/e2e/parity.spec.ts)
 */
function ParityControls(): React.ReactElement {
  const toast = useToast();
  const loading = useLoading();
  const progress = useProgress();
  const banner = useBanner();
  const drawer = useDrawer();
  const prompt = usePrompt();
  const popconfirm = usePopconfirm();
  const popTargetRef = React.useRef<HTMLButtonElement>(null);
  const setResult = (text: string): void => {
    const el = document.getElementById('parity-result');
    if (el) {el.textContent = text;}
  };

  return (
    <div className="section">
      <h2>Parity Controls</h2>
      <div className="controls">
        <button
          data-testid="parity-toast-loading"
          onClick={() => {
            let finish: () => void = () => undefined;
            const work = new Promise<void>((resolve) => {
              finish = resolve;
            });
            const button = document.getElementById('parity-toast-finish');
            if (button) {
              button.onclick = () => finish();
            }
            void toast.promise(work, {
              loading: 'Uploading',
              success: 'Uploaded',
              error: 'Upload failed',
              options: { testId: 'parity-loading-toast' },
            });
          }}
        >
          Toast with a promise
        </button>
        <button id="parity-toast-finish" data-testid="parity-toast-finish">
          Finish the promise
        </button>
        <button
          data-testid="parity-toast-hover"
          onClick={() =>
            toast.show({
              message: 'Hover me',
              duration: 1500,
              pauseOnHover: true,
              showProgress: true,
              progressColor: 'rgb(255, 0, 0)',
              testId: 'parity-toast',
            })
          }
        >
          Toast with countdown
        </button>
        <button
          data-testid="parity-loading"
          onClick={() => {
            loading.show({
              overlay: true,
              blur: true,
              blurAmount: '6px',
              cancellable: true,
              cancelText: 'Stop loading',
              onCancel: () => setResult('loading-cancelled'),
            });
          }}
        >
          Loading with blur and cancel
        </button>
        <button
          data-testid="parity-progress"
          onClick={() => {
            progress.show({ value: 40, label: 'Linear', striped: true, animated: true, color: 'rgb(0, 128, 0)' });
            progress.show({ value: 60, label: 'Ring', type: 'circular', showPercentage: true, color: 'rgb(0, 0, 255)' });
          }}
        >
          Progress variants
        </button>
        <button
          data-testid="parity-banner"
          onClick={() =>
            banner.show({
              message: 'Two actions',
              actions: [
                { label: 'First action', onClick: () => setResult('banner-first') },
                { label: 'Second action', onClick: () => setResult('banner-second'), variant: 'link' },
              ],
            })
          }
        >
          Banner with two actions
        </button>
        <button
          data-testid="parity-drawer"
          onClick={() =>
            drawer.open({
              title: 'Pushed',
              content: <p data-testid="parity-drawer-content">Custom size</p>,
              position: 'left',
              customSize: 333,
              push: true,
            })
          }
        >
          Drawer custom size and push
        </button>
        <button
          data-testid="parity-prompt"
          onClick={() => {
            void prompt.show({ title: 'Notes', label: 'Your notes', inputType: 'textarea', rows: 7, maxLength: 20 });
          }}
        >
          Prompt with label
        </button>
        <button
          ref={popTargetRef}
          data-testid="parity-popconfirm"
          onClick={() => {
            void (async (): Promise<void> => {
              const ok = await popconfirm.show({ target: popTargetRef, message: 'Delete it?', offset: 24 });
              setResult(ok ? 'pop-confirmed' : 'pop-cancelled');
            })();
          }}
        >
          Popconfirm
        </button>
      </div>
      <p data-testid="parity-result" id="parity-result" style={{ marginTop: '8px' }}>
        (no result yet)
      </p>
    </div>
  );
}

/**
 * Layering: a drawer opens a modal, the modal fires a toast
 * (tests/e2e/layering.spec.ts)
 */
function LayeringControls(): React.ReactElement {
  const toast = useToast();
  const modal = useModal();
  const drawer = useDrawer();

  const openModal = (): void => {
    modal.open({
      title: 'Layered modal',
      centered: true,
      content: (
        <div data-testid="layering-modal-content" style={{ padding: '24px' }}>
          <p>Opened from the drawer</p>
          <button
            data-testid="layering-fire-toast"
            onClick={() =>
              toast.info('Above everything', { duration: 0, testId: 'layering-toast' })
            }
          >
            Fire toast
          </button>
        </div>
      ),
    });
  };

  return (
    <div className="section">
      <h2>Layering Controls</h2>
      <div className="controls">
        <button
          data-testid="layering-open-drawer"
          onClick={() =>
            drawer.open({
              title: 'Layering drawer',
              size: 'full',
              content: (
                <div data-testid="layering-drawer-content">
                  <button data-testid="layering-open-modal" onClick={openModal}>
                    Open modal
                  </button>
                </div>
              ),
            })
          }
        >
          Drawer, then modal, then toast
        </button>
      </div>
    </div>
  );
}

/**
 * Main test application
 */
function TestApp(): React.ReactElement {
  return (
    <FeedbackProvider toastPosition="top-right" {...(adapter !== undefined && { adapter })}>
      <h1>OmniFeedback E2E Test Fixture</h1>
      <ToastControls />
      <ModalControls />
      <ConfirmControls />
      <OverlayControls />
      <ParityControls />
      <LayeringControls />
    </FeedbackProvider>
  );
}

/* Mount application */
const rootElement = document.getElementById('root');
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(<TestApp />);
}
