/**
 * Escape across feedback types: drawers, confirms, prompts and popconfirms
 * share the modal escape stack, so one Escape closes only the topmost layer.
 * Runs for every theme and for the built-in components (no adapter).
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { createRef } from 'react';
import { headlessAdapter } from './headless';
import { shadcnAdapter } from './shadcn';
import { mantineAdapter } from './mantine';
import { chakraAdapter } from './chakra';
import { muiAdapter } from './mui';
import { antdAdapter } from './antd';
import { FeedbackProvider } from '../providers/FeedbackProvider';
import { FeedbackManager } from '../core/FeedbackManager';
import { useFeedbackStore } from '../core/FeedbackStore';
import { resetScrollLockState } from '../hooks/useScrollLock';
import { useConfirm, type IUseConfirmReturn } from '../hooks/useConfirm';
import { usePrompt, type IUsePromptReturn } from '../hooks/usePrompt';
import { Modal } from '../components/Modal/Modal';
import { Popconfirm } from '../components/Popconfirm/Popconfirm';
import type { IFeedbackAdapter } from './types';

const THEMES: [string, IFeedbackAdapter | undefined][] = [
  ['built-in', undefined],
  ['headless', headlessAdapter],
  ['shadcn', shadcnAdapter],
  ['mantine', mantineAdapter],
  ['chakra', chakraAdapter],
  ['mui', muiAdapter],
  ['antd', antdAdapter],
];

afterEach(() => {
  cleanup();
  resetScrollLockState();
  FeedbackManager.resetInstance();
  useFeedbackStore.getState().clear();
  vi.useRealTimers();
});

/** Hooks captured from inside the provider */
interface IHooks {
  confirm: IUseConfirmReturn;
  prompt: IUsePromptReturn;
}

function renderProvider(adapter: IFeedbackAdapter | undefined): IHooks {
  const hooks = {} as IHooks;
  function Capture(): null {
    hooks.confirm = useConfirm();
    hooks.prompt = usePrompt();
    return null;
  }
  render(
    <FeedbackProvider {...(adapter && { adapter })}>
      <Capture />
    </FeedbackProvider>
  );
  return hooks;
}

/** Let enter and exit animations run their course */
function settle(): void {
  act(() => {
    vi.advanceTimersByTime(1000);
  });
}

function pressEscape(): void {
  act(() => {
    fireEvent.keyDown(document, { key: 'Escape' });
  });
  settle();
}

describe.each(THEMES)('%s: Escape over a modal', (_name, adapter) => {
  it('a drawer opened over a modal closes alone', () => {
    vi.useFakeTimers();
    renderProvider(adapter);
    const manager = FeedbackManager.getInstance();
    act(() => {
      manager.add('modal', { content: 'Modal body' });
    });
    settle();
    act(() => {
      manager.add('drawer', { content: 'Drawer body' });
    });
    settle();
    expect(screen.getByText('Drawer body')).toBeInTheDocument();

    pressEscape();

    expect(screen.queryByText('Drawer body')).toBeNull();
    expect(screen.getByText('Modal body')).toBeInTheDocument();

    pressEscape();
    expect(screen.queryByText('Modal body')).toBeNull();
  });

  it('a confirm opened over a modal closes alone and resolves false', async () => {
    vi.useFakeTimers();
    const hooks = renderProvider(adapter);
    act(() => {
      FeedbackManager.getInstance().add('modal', { content: 'Modal body' });
    });
    settle();
    let answer: Promise<boolean> | undefined;
    act(() => {
      answer = hooks.confirm.show({ message: 'Really?' });
    });
    settle();
    expect(screen.getByText('Really?')).toBeInTheDocument();

    pressEscape();

    await expect(answer).resolves.toBe(false);
    expect(screen.queryByText('Really?')).toBeNull();
    expect(screen.getByText('Modal body')).toBeInTheDocument();
  });

  it('a prompt opened over a modal closes alone and resolves null', async () => {
    vi.useFakeTimers();
    const hooks = renderProvider(adapter);
    act(() => {
      FeedbackManager.getInstance().add('modal', { content: 'Modal body' });
    });
    settle();
    let answer: Promise<string | null> | undefined;
    act(() => {
      answer = hooks.prompt.show({ title: 'Your name' });
    });
    settle();
    expect(screen.getByText('Your name')).toBeInTheDocument();

    pressEscape();

    await expect(answer).resolves.toBeNull();
    expect(screen.queryByText('Your name')).toBeNull();
    expect(screen.getByText('Modal body')).toBeInTheDocument();
  });

  it('a popconfirm opened over a modal cancels alone', () => {
    const closeModal = vi.fn();
    const cancelPop = vi.fn();
    const triggerRef = createRef<HTMLButtonElement>();
    const modal = adapter ? (
      <adapter.ModalComponent
        content="Modal body"
        size="md"
        closable
        closeOnBackdropClick
        closeOnEscape
        centered
        scrollBehavior="inside"
        status="visible"
        onRequestClose={closeModal}
      />
    ) : (
      <Modal content="Modal body" status="visible" onRequestClose={closeModal} />
    );
    const { rerender } = render(<>{modal}</>);
    const withPop = (
      <>
        {modal}
        <button ref={triggerRef}>trigger</button>
        {adapter ? (
          <adapter.PopconfirmComponent
            message="Remove?"
            confirmText="Yes"
            cancelText="No"
            confirmVariant="danger"
            placement="top"
            triggerRef={triggerRef as React.RefObject<HTMLElement>}
            status="visible"
            onConfirm={vi.fn()}
            onCancel={cancelPop}
          />
        ) : (
          <Popconfirm target={triggerRef as React.RefObject<HTMLElement>} message="Remove?" status="visible" onConfirm={vi.fn()} onCancel={cancelPop} />
        )}
      </>
    );
    rerender(withPop);

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(cancelPop).toHaveBeenCalledTimes(1);
    expect(closeModal).not.toHaveBeenCalled();
  });
});
