/**
 * Theme modals: stacked Escape handling and outside scrolling
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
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
import type { IFeedbackAdapter, IAdapterModalProps } from './types';

const ADAPTERS: [string, IFeedbackAdapter][] = [
  ['headless', headlessAdapter],
  ['shadcn', shadcnAdapter],
  ['mantine', mantineAdapter],
  ['chakra', chakraAdapter],
  ['mui', muiAdapter],
  ['antd', antdAdapter],
];

const BASE_PROPS: IAdapterModalProps = {
  content: 'Body',
  size: 'md',
  closable: true,
  closeOnBackdropClick: true,
  closeOnEscape: true,
  centered: true,
  scrollBehavior: 'inside',
  status: 'visible',
  onRequestClose: () => undefined,
};

afterEach(() => {
  cleanup();
  resetScrollLockState();
  FeedbackManager.resetInstance();
  useFeedbackStore.getState().clear();
  vi.useRealTimers();
});

describe.each(ADAPTERS)('%s modal', (_name, adapter) => {
  const { ModalComponent } = adapter;

  it('closes only the topmost modal on Escape', () => {
    const closeBottom = vi.fn();
    const closeTop = vi.fn();
    render(
      <>
        <ModalComponent {...BASE_PROPS} content="Bottom" onRequestClose={closeBottom} />
        <ModalComponent {...BASE_PROPS} content="Top" onRequestClose={closeTop} />
      </>
    );

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(closeTop).toHaveBeenCalledTimes(1);
    expect(closeBottom).not.toHaveBeenCalled();
  });

  it('ignores Escape while exiting and passes it to the modal below', () => {
    const closeBottom = vi.fn();
    const closeTop = vi.fn();
    render(
      <>
        <ModalComponent {...BASE_PROPS} content="Bottom" onRequestClose={closeBottom} />
        <ModalComponent {...BASE_PROPS} content="Top" status="exiting" onRequestClose={closeTop} />
      </>
    );

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(closeTop).not.toHaveBeenCalled();
    expect(closeBottom).toHaveBeenCalledTimes(1);
  });

  it('scrolls a fixed layer when scrollBehavior is outside', () => {
    render(<ModalComponent {...BASE_PROPS} scrollBehavior="outside" />);

    let scroller: HTMLElement | null = null;
    for (let el: HTMLElement | null = screen.getByText('Body'); el; el = el.parentElement) {
      if (el.classList.contains('fixed') && el.classList.contains('overflow-y-auto')) {
        scroller = el;
        break;
      }
    }
    expect(scroller).not.toBeNull();
    // Top-aligned so the top of tall content can be scrolled to
    expect(scroller).not.toHaveClass('items-center');
  });

  it('closes only the top modal through the provider on Escape', () => {
    vi.useFakeTimers();
    const config = { maxVisible: { modal: 2 } };
    const closeBottom = vi.fn();
    const closeTop = vi.fn();
    render(
      <FeedbackProvider adapter={adapter} config={config}>
        <div />
      </FeedbackProvider>
    );
    const manager = FeedbackManager.getInstance();
    act(() => {
      manager.add('modal', { content: 'Bottom', onClose: closeBottom });
      manager.add('modal', { content: 'Top', onClose: closeTop });
      vi.advanceTimersByTime(500);
    });

    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
      vi.advanceTimersByTime(1000);
    });

    expect(closeTop).toHaveBeenCalledTimes(1);
    expect(closeBottom).not.toHaveBeenCalled();
    expect(screen.queryByText('Top')).toBeNull();
    expect(screen.getByText('Bottom')).toBeInTheDocument();
  });

  it('gives each open modal its own title id', () => {
    render(
      <>
        <ModalComponent {...BASE_PROPS} title="First title" />
        <ModalComponent {...BASE_PROPS} title="Second title" />
      </>
    );

    const dialogs = screen.getAllByRole('dialog');
    expect(dialogs).toHaveLength(2);
    const ids = dialogs.map((dialog) => dialog.getAttribute('aria-labelledby'));
    expect(ids[0]).toBeTruthy();
    expect(ids[0]).not.toBe(ids[1]);
    expect(document.getElementById(ids[0]!)).toHaveTextContent('First title');
    expect(document.getElementById(ids[1]!)).toHaveTextContent('Second title');
  });

  it('does not point aria-labelledby at a title a custom header replaced', () => {
    render(<ModalComponent {...BASE_PROPS} title="Hidden" header={<div>Custom</div>} />);

    const labelledBy = screen.getByRole('dialog').getAttribute('aria-labelledby');
    expect(labelledBy === null || document.getElementById(labelledBy) !== null).toBe(true);
  });

  it.each([
    ['no title', {}],
    ['a custom header', { header: <div>Custom header</div> }],
  ])('shows a working close button with %s', (_case, extra) => {
    const onRequestClose = vi.fn();
    render(<ModalComponent {...BASE_PROPS} {...extra} closable onRequestClose={onRequestClose} />);

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });

  it('shows no close button when closable is false', () => {
    render(<ModalComponent {...BASE_PROPS} closable={false} />);

    expect(screen.queryByRole('button', { name: /close/i })).toBeNull();
  });
});

describe('built-in Modal ids and close button', () => {
  it('gives each open modal its own title id', async () => {
    const { Modal } = await import('../components/Modal/Modal');
    render(
      <>
        <Modal content="A" status="visible" onRequestClose={vi.fn()} title="First title" />
        <Modal content="B" status="visible" onRequestClose={vi.fn()} title="Second title" />
      </>
    );

    const ids = screen.getAllByRole('dialog').map((dialog) => dialog.getAttribute('aria-labelledby'));
    expect(ids[0]).not.toBe(ids[1]);
    expect(document.getElementById(ids[0]!)).toHaveTextContent('First title');
    expect(document.getElementById(ids[1]!)).toHaveTextContent('Second title');
  });

  it('shows a working close button next to a custom header', async () => {
    const { Modal } = await import('../components/Modal/Modal');
    const onRequestClose = vi.fn();
    render(
      <Modal content="A" status="visible" header={<div>Custom</div>} onRequestClose={onRequestClose} />
    );

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });
});

describe('Chakra modal overlay', () => {
  it('uses Tailwind colors that generate CSS, without an inline override', () => {
    render(<chakraAdapter.ModalComponent {...BASE_PROPS} testId="chakra-modal" />);

    const overlay = screen.getByTestId('chakra-modal');
    expect(overlay.className).not.toContain('blackAlpha');
    expect(overlay).toHaveClass('bg-black/[0.48]', 'dark:bg-black/60');
    expect(overlay.style.backgroundColor).toBe('');
  });
});
