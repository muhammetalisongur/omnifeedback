/**
 * toast.loading() and promise(): a spinner while loading, in the built-in
 * toast and every theme, gone once the toast is updated to a result
 */

import { describe, it, expect, afterEach } from 'vitest';
import { render, act, cleanup, screen, within } from '@testing-library/react';
import { FeedbackProvider } from '../providers/FeedbackProvider';
import { FeedbackManager } from '../core/FeedbackManager';
import { useFeedbackStore } from '../core/FeedbackStore';
import { useToast } from '../hooks/useToast';
import type { IUseToastReturn } from '../hooks/useToast';
import { headlessAdapter } from './headless';
import { shadcnAdapter } from './shadcn';
import { mantineAdapter } from './mantine';
import { chakraAdapter } from './chakra';
import { muiAdapter } from './mui';
import { antdAdapter } from './antd';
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
  FeedbackManager.resetInstance();
  useFeedbackStore.getState().clear();
});

const SPINNER = '[data-of-toast-spinner]';

describe.each(THEMES)('toast loading spinner (%s)', (_name, adapter) => {
  function setup(): { toast: () => IUseToastReturn } {
    const ref: { current: IUseToastReturn | null } = { current: null };
    function Probe(): null {
      ref.current = useToast();
      return null;
    }
    render(
      <FeedbackProvider {...(adapter !== undefined && { adapter })}>
        <Probe />
      </FeedbackProvider>
    );
    return { toast: () => ref.current! };
  }

  function toastElement(text: string): HTMLElement {
    return screen.getByText(text).closest<HTMLElement>('[role="alert"]')!;
  }

  it('shows a spinner for toast.loading() and removes it on update', () => {
    const { toast } = setup();
    let id = '';
    act(() => {
      id = toast().loading('Saving');
    });
    const el = toastElement('Saving');
    expect(el.querySelector(SPINNER)).not.toBeNull();
    expect(el).toHaveAttribute('aria-busy', 'true');

    act(() => {
      toast().update(id, { loading: false, variant: 'success', message: 'Saved' });
    });
    const done = toastElement('Saved');
    expect(done.querySelector(SPINNER)).toBeNull();
    expect(done).not.toHaveAttribute('aria-busy');
  });

  it('shows a spinner during promise() and replaces it with the result', async () => {
    const { toast } = setup();
    let finish: (value: string) => void = () => undefined;
    const pending = new Promise<string>((resolve) => {
      finish = resolve;
    });
    let done: Promise<string> = Promise.resolve('');
    act(() => {
      done = toast().promise(pending, { loading: 'Uploading', success: 'Uploaded', error: 'Failed' });
    });
    expect(toastElement('Uploading').querySelector(SPINNER)).not.toBeNull();

    await act(async () => {
      finish('ok');
      await done;
    });
    expect(screen.queryByText('Uploading')).toBeNull();
    expect(toastElement('Uploaded').querySelector(SPINNER)).toBeNull();
    // One toast, updated in place
    expect(useFeedbackStore.getState().getByType('toast')).toHaveLength(1);
  });

  it('keeps an explicit icon instead of the spinner', () => {
    const { toast } = setup();
    act(() => {
      toast().loading('Custom', { icon: <span data-testid="own-icon">*</span> });
    });
    const el = toastElement('Custom');
    expect(within(el).getByTestId('own-icon')).toBeInTheDocument();
    expect(el.querySelector(SPINNER)).toBeNull();
  });
});
