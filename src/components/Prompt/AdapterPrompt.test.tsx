/**
 * Prompt rendering through an adapter
 *
 * With an adapter set on FeedbackProvider, prompts render the adapter's
 * controlled PromptComponent through AdapterPrompt, which owns the value,
 * runs validation and resolves the usePrompt promise.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { FeedbackProvider } from '../../providers/FeedbackProvider';
import { FeedbackManager } from '../../core/FeedbackManager';
import { useFeedbackStore } from '../../core/FeedbackStore';
import { usePrompt } from '../../hooks/usePrompt';
import { muiAdapter } from '../../adapters/mui';
import type { IPromptShowOptions } from '../../hooks/usePrompt';

interface IResultBox {
  value?: string | null;
}

function Trigger({ options, box }: { options: IPromptShowOptions; box: IResultBox }): ReactNode {
  const prompt = usePrompt();
  return (
    <button
      type="button"
      onClick={() => {
        void prompt.show(options).then((value) => {
          box.value = value;
        });
      }}
    >
      open prompt
    </button>
  );
}

function setup(options: IPromptShowOptions): IResultBox {
  const box: IResultBox = {};
  render(
    <FeedbackProvider adapter={muiAdapter}>
      <Trigger options={options} box={box} />
    </FeedbackProvider>
  );
  act(() => {
    fireEvent.click(screen.getByText('open prompt'));
  });
  return box;
}

describe('Prompt with an adapter', () => {
  beforeEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
  });

  afterEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
  });

  it('renders the adapter prompt with title, message and defaults', () => {
    setup({ title: 'Rename file', description: 'Pick a new name', defaultValue: 'report.pdf' });

    expect(screen.getByText('Rename file')).toBeInTheDocument();
    expect(screen.getByText('Pick a new name')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('report.pdf');
    // MUI theme renders button labels in upper case
    expect(screen.getByRole('button', { name: /^ok$/i })).toBeInTheDocument();
  });

  it('resolves with the typed value', async () => {
    const box = setup({ title: 'Name?' });

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Ada' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^ok$/i }));
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(box.value).toBe('Ada');
    });
  });

  it('shows the validation error and does not resolve', async () => {
    const box = setup({ title: 'Code?', required: true, minLength: 3 });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^ok$/i }));
      await Promise.resolve();
    });
    expect(screen.getByText('This field is required')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ab' } });
    expect(screen.queryByText('This field is required')).not.toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^ok$/i }));
      await Promise.resolve();
    });
    expect(screen.getByText('Must be at least 3 characters')).toBeInTheDocument();
    expect(box.value).toBeUndefined();
  });

  it('resolves with null when cancelled', async () => {
    const box = setup({ title: 'Name?', cancelText: 'Never mind' });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /never mind/i }));
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(box.value).toBeNull();
    });
  });
});
