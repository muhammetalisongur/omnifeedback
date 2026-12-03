/**
 * ActionSheetContent and SheetConfirmContent without test ids, and the
 * useSheet promises when a sheet is removed from outside.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode, JSX } from 'react';
import { ActionSheetContent, SheetConfirmContent } from './ActionSheetContent';
import { Sheet } from './Sheet';
import { FeedbackProvider } from '../../providers/FeedbackProvider';
import { FeedbackManager } from '../../core/FeedbackManager';
import { useFeedbackStore } from '../../core/FeedbackStore';
import { useSheet } from '../../hooks/useSheet';

afterEach(() => {
  FeedbackManager.resetInstance();
  useFeedbackStore.getState().clear();
});

describe('ActionSheetContent without testId', () => {
  it('renders the header, icons and actions and reports clicks', () => {
    const onSelect = vi.fn();
    const onCancel = vi.fn();
    render(
      <ActionSheetContent
        title="Photo"
        description="Pick a source"
        actions={[
          { key: 'cam', label: 'Camera', icon: <span data-testid="cam-icon" /> },
          { key: 'del', label: 'Delete', destructive: true },
          { key: 'off', label: 'Off', disabled: true },
        ]}
        onSelect={onSelect}
        onCancel={onCancel}
      />
    );
    expect(screen.getByText('Photo')).not.toHaveAttribute('data-testid');
    expect(screen.getByText('Pick a source')).toBeInTheDocument();
    expect(screen.getByTestId('cam-icon')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.click(screen.getByRole('button', { name: 'Off' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('del');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('renders only a description header and no cancel', () => {
    render(<ActionSheetContent description="Only text" actions={[]} onSelect={vi.fn()} showCancel={false} />);
    expect(screen.getByText('Only text')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('SheetConfirmContent', () => {
  it.each([
    ['with', 'cf'],
    ['without', undefined],
  ])('renders and answers %s a testId', (_label, testId) => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <SheetConfirmContent
        title="Sign out?"
        description="You will need to sign in again."
        confirmText="Sign out"
        cancelText="Stay"
        destructive
        onConfirm={onConfirm}
        onCancel={onCancel}
        {...(testId !== undefined && { testId })}
      />
    );
    expect(screen.getByText('You will need to sign in again.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    fireEvent.click(screen.getByRole('button', { name: 'Stay' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('uses the default texts without a description', () => {
    render(<SheetConfirmContent title="Go?" onConfirm={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });
});

describe('useSheet promises on external removal', () => {
  const wrapper = ({ children }: { children: ReactNode }): JSX.Element => (
    <FeedbackProvider>{children}</FeedbackProvider>
  );

  it('showActions resolves null and confirm resolves false when closeAll removes them', async () => {
    vi.useFakeTimers();
    try {
      const { result } = renderHook(() => useSheet(), { wrapper });
      let actions: Promise<string | null> = Promise.resolve('x');
      act(() => {
        actions = result.current.showActions({ title: 'T', description: 'D', cancelText: 'No', actions: [{ key: 'a', label: 'A' }] });
      });
      act(() => {
        result.current.closeAll();
      });
      act(() => {
        vi.runAllTimers();
      });
      await expect(actions).resolves.toBeNull();

      let confirmed: Promise<boolean> = Promise.resolve(true);
      act(() => {
        confirmed = result.current.confirm({ title: 'Sure?', description: 'D', confirmText: 'Y', cancelText: 'N', destructive: true });
      });
      act(() => {
        result.current.closeAll();
      });
      act(() => {
        vi.runAllTimers();
      });
      await expect(confirmed).resolves.toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('built-in Sheet without testId', () => {
  it('labels the dialog with its title', () => {
    render(<Sheet content="Body" title="Filters" status="visible" onRequestClose={vi.fn()} />);
    const dialog = screen.getByRole('dialog');
    const labelId = dialog.getAttribute('aria-labelledby');
    expect(labelId).toBeTruthy();
    expect(document.getElementById(labelId!)).toHaveTextContent('Filters');
  });

  it('falls back to 50% without snap points', async () => {
    render(<Sheet content="Body" snapPoints={[]} defaultSnapPoint={3} status="visible" onRequestClose={vi.fn()} />);
    const panel = screen.getByRole('dialog');
    await waitFor(() => expect(panel.style.transform).toBe('translateY(50%)'));
  });
});
