/**
 * ResultContainer: useResult() items are rendered by FeedbackProvider
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import type { ReactElement } from 'react';
import { FeedbackProvider } from '../../providers/FeedbackProvider';
import { FeedbackManager } from '../../core/FeedbackManager';
import { useFeedbackStore } from '../../core/FeedbackStore';
import { useResult, type IUseResultReturn } from '../../hooks/useResult';
import { headlessAdapter } from '../../adapters/headless';
import { Result } from './Result';
import type { IFeedbackAdapter } from '../../adapters/types';

let api: IUseResultReturn | null = null;

function Capture(): null {
  api = useResult();
  return null;
}

function renderWith(adapter?: IFeedbackAdapter): void {
  render(
    <FeedbackProvider {...(adapter && { adapter })}>
      <Capture />
    </FeedbackProvider>
  );
}

function result(): IUseResultReturn {
  if (!api) {
    throw new Error('useResult not captured');
  }
  return api;
}

/** Runs the manager's exit timer so the item leaves the store */
function finishExit(): void {
  act(() => {
    vi.advanceTimersByTime(1000);
  });
}

const cases: [string, IFeedbackAdapter | undefined][] = [
  ['built-in', undefined],
  ['headless adapter', headlessAdapter],
];

describe.each(cases)('ResultContainer (%s)', (_name, adapter) => {
  beforeEach(() => {
    vi.useFakeTimers();
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
    api = null;
  });

  afterEach(() => {
    act(() => {
      vi.runOnlyPendingTimers();
    });
    vi.useRealTimers();
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
    document.body.style.overflow = '';
    document.body.style.position = '';
  });

  it('renders a result added with useResult().success', () => {
    renderWith(adapter);
    act(() => {
      result().success({ title: 'Payment done', description: 'Order placed', id: 'r1' });
    });

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveTextContent('Payment done');
    expect(dialog).toHaveTextContent('Order placed');
    expect(screen.getByTestId('result-r1-overlay')).toHaveClass('fixed', 'inset-0');
    // Rendered in a portal under body, outside the provider's children
    expect(dialog.closest('[data-omnifeedback]')).not.toBeNull();
  });

  it('hides the result with hide() and removes it from the DOM', () => {
    renderWith(adapter);
    let id = '';
    act(() => {
      id = result().error({ title: 'Failed' });
    });
    expect(screen.getByText('Failed')).toBeInTheDocument();

    act(() => {
      result().hide(id);
    });
    finishExit();
    expect(screen.queryByText('Failed')).not.toBeInTheDocument();
    expect(result().isVisible(id)).toBe(false);
  });

  it('closes with the close button and calls onClose', () => {
    renderWith(adapter);
    const onClose = vi.fn();
    act(() => {
      result().info({ title: 'Heads up', id: 'r2', onClose });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    finishExit();
    expect(screen.queryByText('Heads up')).not.toBeInTheDocument();
  });

  it('closes on Escape', () => {
    renderWith(adapter);
    const onClose = vi.fn();
    act(() => {
      result().warning({ title: 'Careful', id: 'r3', onClose });
    });

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    finishExit();
    expect(screen.queryByText('Careful')).not.toBeInTheDocument();
  });

  it('fires action callbacks and then closes the result', () => {
    renderWith(adapter);
    const primary = vi.fn();
    const secondary = vi.fn();
    act(() => {
      result().success({
        title: 'Saved',
        primaryAction: { label: 'View', onClick: primary },
        secondaryAction: { label: 'Back', onClick: secondary },
      });
    });

    fireEvent.click(screen.getByRole('button', { name: 'View' }));
    expect(primary).toHaveBeenCalledTimes(1);
    expect(secondary).not.toHaveBeenCalled();
    finishExit();
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
  });

  it('stacks several results and closes only the top one on Escape', () => {
    renderWith(adapter);
    act(() => {
      result().success({ title: 'First', id: 'a' });
      result().error({ title: 'Second', id: 'b' });
    });
    expect(screen.getAllByRole('dialog')).toHaveLength(2);

    const dialogs = screen.getAllByRole('dialog');
    fireEvent.keyDown(dialogs[1]!, { key: 'Escape' });
    finishExit();
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.queryByText('Second')).not.toBeInTheDocument();
  });

  it('passes size through', () => {
    renderWith(adapter);
    act(() => {
      result().success({ title: 'Small', size: 'sm', id: 's' });
    });
    expect(screen.getByText('Small')).toBeInTheDocument();
  });
});

describe('ResultContainer rendering opt-out', () => {
  afterEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
  });

  it('renders nothing with renderResults={false}', () => {
    const tree: ReactElement = (
      <FeedbackProvider renderResults={false}>
        <Capture />
      </FeedbackProvider>
    );
    render(tree);
    act(() => {
      result().success({ title: 'Hidden' });
    });
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
  });
});

describe('ResultContainer options', () => {
  afterEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
    document.body.style.overflow = '';
    document.body.style.position = '';
  });

  it.each(cases)('passes className, style, icon, extra and testId through (%s)', (_name, adapter) => {
    renderWith(adapter);
    act(() => {
      FeedbackManager.getInstance().add('result', {
        status: 'success',
        title: 'Styled',
        description: 'With extras',
        icon: <span data-testid="custom-icon" />,
        extra: <span data-testid="custom-extra" />,
        className: 'my-result',
        style: { color: 'rgb(1, 2, 3)' },
        testId: 'styled',
      });
    });
    expect(screen.getByTestId('styled-overlay')).toBeInTheDocument();
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
    expect(screen.getByTestId('custom-extra')).toBeInTheDocument();
    const root = document.querySelector<HTMLElement>('.my-result')!;
    expect(root).not.toBeNull();
    expect(root.style.color).toBe('rgb(1, 2, 3)');
  });
});

describe('Result built-in markup without testId', () => {
  it('renders every part without test ids', () => {
    const onClick = vi.fn();
    render(
      <Result
        status="500"
        title="Broken"
        description="Server error"
        primaryAction={{ label: 'Retry', onClick }}
        extraActions={[{ label: 'Help', onClick }]}
        extra={<span>More</span>}
      />
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Broken');
    expect(screen.getByText('Server error')).not.toHaveAttribute('data-testid');
    fireEvent.click(screen.getByRole('button', { name: 'Help' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText('More')).toBeInTheDocument();
  });
});

describe.each(cases)('ResultContainer layered over other overlays (%s)', (_name, adapter) => {
  afterEach(() => {
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
    document.body.style.overflow = '';
    document.body.style.position = '';
  });

  it.each(['modal', 'sheet'] as const)('Escape closes a result opened over a %s, and only the result', (type) => {
    renderWith(adapter);
    const manager = FeedbackManager.getInstance();
    let below = '';
    let top = '';
    act(() => {
      below = manager.add(type, { content: 'Below' });
    });
    act(() => {
      top = result().success({ title: 'On top' });
    });
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(useFeedbackStore.getState().get(top)?.status).toBe('exiting');
    expect(useFeedbackStore.getState().get(below)?.status).not.toBe('exiting');
  });
});
