/**
 * Option parity for Result and Sheet: every theme honours the Result options
 * the built-in component supports (size, action loading/disabled/icon) and
 * renders a ReactNode sheet title as markup.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, act, within, fireEvent } from '@testing-library/react';
import type { ReactElement } from 'react';
import { headlessAdapter } from './headless';
import { shadcnAdapter } from './shadcn';
import { mantineAdapter } from './mantine';
import { chakraAdapter } from './chakra';
import { muiAdapter } from './mui';
import { antdAdapter } from './antd';
import { FeedbackProvider } from '../providers/FeedbackProvider';
import { FeedbackManager } from '../core/FeedbackManager';
import { useFeedbackStore } from '../core/FeedbackStore';
import { Result } from '../components/Result/Result';
import type { IFeedbackAdapter, IAdapterResultProps, IAdapterSheetProps } from './types';

const ADAPTERS: [string, IFeedbackAdapter][] = [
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
  document.body.style.overflow = '';
  document.body.style.position = '';
});

/** Markup of an element rendered alone */
function markup(element: ReactElement): string {
  const { container, unmount } = render(element);
  const html = container.innerHTML;
  unmount();
  cleanup();
  return html;
}

const baseResult: IAdapterResultProps = {
  status: 'visible',
  resultStatus: 'success',
  title: 'Done',
};

const baseSheet: IAdapterSheetProps = {
  status: 'visible',
  content: <p>Body</p>,
  snapPoints: [50, 90],
  defaultSnapPoint: 0,
  closeOnBackdropClick: true,
  showHandle: true,
  currentSnapIndex: 0,
  onRequestClose: () => undefined,
};

describe.each(ADAPTERS)('%s Result parity', (_name, adapter) => {
  const AdapterResult = adapter.ResultComponent;

  it('size changes the output', () => {
    const sm = markup(<AdapterResult {...baseResult} size="sm" />);
    const md = markup(<AdapterResult {...baseResult} size="md" />);
    const lg = markup(<AdapterResult {...baseResult} size="lg" />);
    expect(sm).not.toBe(md);
    expect(lg).not.toBe(md);
    expect(sm).not.toBe(lg);
    // No size renders like md
    expect(markup(<AdapterResult {...baseResult} />)).toBe(md);
  });

  it('a 0 title and subtitle render as text in their elements; an empty subtitle renders nothing', () => {
    const { container, unmount } = render(<AdapterResult {...baseResult} title={0} subtitle={0} />);
    // `{title && <h3>…}` would print a bare "0" and drop the heading
    const zeros = Array.from(container.querySelectorAll('*')).filter(
      (element) => element.children.length === 0 && element.textContent === '0'
    );
    expect(zeros).toHaveLength(2);
    expect(zeros.every((element) => element !== container.firstElementChild)).toBe(true);
    unmount();
    expect(markup(<AdapterResult {...baseResult} subtitle="" />)).toBe(markup(<AdapterResult {...baseResult} />));
  });

  it('a loading action is disabled and shows a spinner', () => {
    const onClick = vi.fn();
    render(
      <AdapterResult {...baseResult} actions={[{ label: 'Pay', onClick, variant: 'primary', loading: true }]} />
    );
    const button = screen.getByRole('button', { name: /Pay/ });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button.querySelector('[data-result-action-spinner]')).not.toBeNull();
    button.click();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading with disabled: false shows the spinner on a clickable button', () => {
    const onClick = vi.fn();
    render(
      <AdapterResult
        {...baseResult}
        actions={[{ label: 'Pay', onClick, loading: true, disabled: false }]}
      />
    );
    const button = screen.getByRole('button', { name: /Pay/ });
    expect(button).not.toBeDisabled();
    expect(button.querySelector('[data-result-action-spinner]')).not.toBeNull();
  });

  it('a disabled action is disabled', () => {
    const onClick = vi.fn();
    render(<AdapterResult {...baseResult} actions={[{ label: 'Retry', onClick, disabled: true }]} />);
    const button = screen.getByRole('button', { name: 'Retry' });
    expect(button).toBeDisabled();
    expect(button.querySelector('[data-result-action-spinner]')).toBeNull();
    button.click();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('an action icon renders before the label', () => {
    render(
      <AdapterResult
        {...baseResult}
        actions={[{ label: 'Download', onClick: () => undefined, icon: <svg data-testid="dl-icon" /> }]}
      />
    );
    const button = screen.getByRole('button', { name: 'Download' });
    const icon = within(button).getByTestId('dl-icon');
    const label = within(button).getByText('Download');
    expect(icon.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('Result passes size and action options to the theme', () => {
    const onClick = vi.fn();
    render(
      <FeedbackProvider adapter={adapter}>
        <Result
          status="success"
          title="Paid"
          size="lg"
          primaryAction={{ label: 'Wait', onClick, loading: true }}
          secondaryAction={{ label: 'Off', onClick, disabled: true }}
          extraActions={[{ label: 'Help', onClick, icon: <span data-testid="help-icon" /> }]}
        />
      </FeedbackProvider>
    );
    const wait = screen.getByRole('button', { name: /Wait/ });
    expect(wait).toBeDisabled();
    expect(wait.querySelector('[data-result-action-spinner]')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Off' })).toBeDisabled();
    expect(within(screen.getByRole('button', { name: 'Help' })).getByTestId('help-icon')).toBeInTheDocument();
    expect(document.querySelector('[data-result-size="lg"]')).not.toBeNull();
  });
});

describe.each(ADAPTERS)('%s Sheet title parity', (_name, adapter) => {
  const AdapterSheet = adapter.SheetComponent;

  it('renders a ReactNode title as an element and labels the dialog with it', () => {
    render(<AdapterSheet {...baseSheet} title={<span data-testid="rich-title">Rich <b>title</b></span>} />);
    const title = screen.getByTestId('rich-title');
    expect(title.tagName).toBe('SPAN');
    expect(document.body.textContent).not.toContain('[object Object]');
    const dialog = screen.getByRole('dialog');
    const labelId = dialog.getAttribute('aria-labelledby');
    expect(labelId).toBeTruthy();
    expect(document.getElementById(labelId!)?.contains(title)).toBe(true);
  });

  it('SheetContainer passes a ReactNode title through unchanged', () => {
    render(<FeedbackProvider adapter={adapter}><span /></FeedbackProvider>);
    act(() => {
      FeedbackManager.getInstance().add('sheet', {
        content: 'Body',
        title: <em data-testid="em-title">Pick one</em>,
      });
    });
    expect(screen.getByTestId('em-title').tagName).toBe('EM');
    expect(document.body.textContent).not.toContain('[object Object]');
  });
});

describe('built-in Sheet title', () => {
  it('renders a ReactNode title as an element', () => {
    render(<FeedbackProvider><span /></FeedbackProvider>);
    act(() => {
      FeedbackManager.getInstance().add('sheet', {
        content: 'Body',
        title: <em data-testid="builtin-title">Pick one</em>,
      });
    });
    const title = screen.getByTestId('builtin-title');
    expect(title.tagName).toBe('EM');
    const dialog = screen.getByRole('dialog');
    const labelId = dialog.getAttribute('aria-labelledby');
    expect(labelId).toBeTruthy();
    expect(document.getElementById(labelId!)?.contains(title)).toBe(true);
  });
});

describe.each<[string, IFeedbackAdapter | undefined]>([
  ['built-in', undefined],
  ['headless', headlessAdapter],
])('SheetContainer options (%s)', (_name, adapter) => {
  it('passes className, style, testId and sheet options through', () => {
    render(<FeedbackProvider {...(adapter && { adapter })}><span /></FeedbackProvider>);
    act(() => {
      FeedbackManager.getInstance().add('sheet', {
        content: <p>Body</p>,
        className: 'my-sheet',
        style: { color: 'rgb(4, 5, 6)' },
        testId: 'opt-sheet',
        snapPoints: [40, 80],
        defaultSnapPoint: 1,
        closeOnBackdropClick: false,
        showHandle: false,
      });
    });
    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(document.querySelector('.my-sheet')).not.toBeNull();
    expect(document.querySelector('[data-testid^="opt-sheet"]')).not.toBeNull();
    expect(document.body.innerHTML).toContain('rgb(4, 5, 6)');
  });
});

describe.each<[string, IFeedbackAdapter | undefined]>([
  ['built-in', undefined],
  ['headless', headlessAdapter],
])('SheetContainer close (%s)', (_name, adapter) => {
  it('calls onClose and starts removal on Escape', () => {
    const onClose = vi.fn();
    render(<FeedbackProvider {...(adapter && { adapter })}><span /></FeedbackProvider>);
    let id = '';
    act(() => {
      id = FeedbackManager.getInstance().add('sheet', { content: 'Closable', onClose });
    });
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(useFeedbackStore.getState().get(id)?.status).toBe('exiting');
  });
});
