/**
 * Sheet options through the provider, built-in and every theme:
 * - useSheet().showActions renders the theme's ActionSheetComponent
 * - closeOnEscape, dismissThreshold, dismissVelocity and onSnapPointChange
 *   reach the sheet
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act, renderHook, cleanup } from '@testing-library/react';
import type { ReactNode, JSX } from 'react';
import { headlessAdapter } from '../../adapters/headless';
import { shadcnAdapter } from '../../adapters/shadcn';
import { mantineAdapter } from '../../adapters/mantine';
import { chakraAdapter } from '../../adapters/chakra';
import { muiAdapter } from '../../adapters/mui';
import { antdAdapter } from '../../adapters/antd';
import { FeedbackProvider } from '../../providers/FeedbackProvider';
import { FeedbackManager } from '../../core/FeedbackManager';
import { useFeedbackStore } from '../../core/FeedbackStore';
import { useSheet } from '../../hooks/useSheet';
import type { ISheetOptions } from '../../core/types';
import type { IFeedbackAdapter } from '../../adapters/types';

const ADAPTERS: [string, IFeedbackAdapter][] = [
  ['headless', headlessAdapter],
  ['shadcn', shadcnAdapter],
  ['mantine', mantineAdapter],
  ['chakra', chakraAdapter],
  ['mui', muiAdapter],
  ['antd', antdAdapter],
];

let nowSpy: { mockRestore: () => void } | null = null;

afterEach(() => {
  nowSpy?.mockRestore();
  nowSpy = null;
  cleanup();
  FeedbackManager.resetInstance();
  useFeedbackStore.getState().clear();
  document.body.style.overflow = '';
  document.body.style.position = '';
});

/** Make every Date.now() call `step` ms later than the previous one */
function clock(step: number): void {
  let now = 1_000_000;
  nowSpy = vi.spyOn(Date, 'now').mockImplementation(() => {
    now += step;
    return now;
  });
}

/** Drag the sheet handle down by `distance` px (last half between the last move and release) */
function dragHandle(distance: number): void {
  const handle = document.querySelector('.cursor-grab');
  if (!handle) {
    throw new Error('no drag handle');
  }
  act(() => {
    fireEvent.mouseDown(handle, { clientY: 100 });
  });
  act(() => {
    fireEvent.mouseMove(document, { clientY: 100 + distance / 2 });
  });
  act(() => {
    fireEvent.mouseUp(document, { clientY: 100 + distance });
  });
}

/** Open one sheet through the provider and return its id */
function openSheet(adapter: IFeedbackAdapter | undefined, options: Partial<ISheetOptions>): string {
  render(<FeedbackProvider {...(adapter && { adapter })}><span /></FeedbackProvider>);
  let id = '';
  act(() => {
    id = FeedbackManager.getInstance().add('sheet', { content: 'Body', ...options });
  });
  return id;
}

const status = (id: string): string | undefined => useFeedbackStore.getState().get(id)?.status;

describe.each<[string, IFeedbackAdapter | undefined]>([['built-in', undefined], ...ADAPTERS])(
  'sheet options (%s)',
  (_name, adapter) => {
    it('closeOnEscape: false keeps the sheet open on Escape', () => {
      const id = openSheet(adapter, { closeOnEscape: false });
      act(() => {
        fireEvent.keyDown(document, { key: 'Escape' });
      });
      expect(status(id)).not.toBe('exiting');
    });

    it('closes on Escape by default', () => {
      const id = openSheet(adapter, {});
      act(() => {
        fireEvent.keyDown(document, { key: 'Escape' });
      });
      expect(status(id)).toBe('exiting');
    });

    it('a slow 200px drag closes the sheet by default', () => {
      clock(1000);
      const id = openSheet(adapter, { snapPoints: [90] });
      dragHandle(200);
      expect(status(id)).toBe('exiting');
    });

    it('a higher dismissThreshold keeps the sheet open after the same drag', () => {
      clock(1000);
      const id = openSheet(adapter, { snapPoints: [90], dismissThreshold: 50 });
      dragHandle(200);
      expect(status(id)).not.toBe('exiting');
    });

    it('a fast short drag closes the sheet by default', () => {
      clock(1);
      const id = openSheet(adapter, { snapPoints: [90] });
      dragHandle(40);
      expect(status(id)).toBe('exiting');
    });

    it('a higher dismissVelocity keeps the sheet open after the same fast drag', () => {
      clock(1);
      const id = openSheet(adapter, { snapPoints: [90], dismissVelocity: 1000 });
      dragHandle(40);
      expect(status(id)).not.toBe('exiting');
    });

    it('onSnapPointChange reports the new snap point', () => {
      clock(1000);
      const onSnapPointChange = vi.fn();
      openSheet(adapter, { snapPoints: [60, 90], defaultSnapPoint: 1, onSnapPointChange });
      dragHandle(150);
      expect(onSnapPointChange).toHaveBeenCalledWith(0);
    });
  }
);

describe.each(ADAPTERS)('%s useSheet().showActions', (_name, adapter) => {
  const wrapper = ({ children }: { children: ReactNode }): JSX.Element => (
    <FeedbackProvider adapter={adapter}>{children}</FeedbackProvider>
  );
  const actions = [
    { key: 'edit', label: 'Edit' },
    { key: 'delete', label: 'Delete', destructive: true },
  ];

  it('renders the theme action sheet and resolves with the chosen key', async () => {
    const { result } = renderHook(() => useSheet(), { wrapper });
    let choice: Promise<string | null> = Promise.resolve(null);
    act(() => {
      choice = result.current.showActions({ title: 'Post', description: 'Choose an action', actions, testId: 'as' });
    });

    // Theme action sheet markup: one dialog described by the description, no drag handle
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('data-testid', 'as');
    const describedBy = dialog.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy!)).toHaveTextContent('Choose an action');
    expect(document.querySelector('.cursor-grab')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await expect(choice).resolves.toBe('delete');
  });

  it('resolves null on Cancel, Escape and closeAll', async () => {
    const { result } = renderHook(() => useSheet(), { wrapper });

    let cancelled: Promise<string | null> = Promise.resolve('x');
    act(() => {
      cancelled = result.current.showActions({ actions, cancelText: 'Nope' });
    });
    fireEvent.click(screen.getByRole('button', { name: 'Nope' }));
    await expect(cancelled).resolves.toBeNull();

    let escaped: Promise<string | null> = Promise.resolve('x');
    act(() => {
      escaped = result.current.showActions({ actions });
    });
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    await expect(escaped).resolves.toBeNull();

    let removed: Promise<string | null> = Promise.resolve('x');
    act(() => {
      removed = result.current.showActions({ actions });
    });
    act(() => {
      result.current.closeAll();
    });
    act(() => {
      FeedbackManager.getInstance().removeAll();
    });
    await expect(removed).resolves.toBeNull();
  });

  it('does not offer a disabled action', () => {
    const { result } = renderHook(() => useSheet(), { wrapper });
    act(() => {
      void result.current.showActions({ actions: [{ key: 'off', label: 'Off', disabled: true }] });
    });
    expect(screen.getByRole('button', { name: 'Off' })).toBeDisabled();
  });
});

describe('built-in useSheet().showActions', () => {
  it('still renders ActionSheetContent inside the built-in sheet', async () => {
    const wrapper = ({ children }: { children: ReactNode }): JSX.Element => (
      <FeedbackProvider>{children}</FeedbackProvider>
    );
    const { result } = renderHook(() => useSheet(), { wrapper });
    let choice: Promise<string | null> = Promise.resolve(null);
    act(() => {
      choice = result.current.showActions({ actions: [{ key: 'a', label: 'Alpha' }] });
    });
    expect(document.querySelector('.cursor-grab')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Alpha' }));
    await expect(choice).resolves.toBe('a');
  });
});
