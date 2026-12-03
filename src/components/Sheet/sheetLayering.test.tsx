/**
 * Sheet layering: one Escape closes only the topmost sheet, sheets sit on
 * the shared Z_INDEX scale, and long action sheets scroll inside a capped
 * height. Built-in sheet and every theme alike.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act, renderHook } from '@testing-library/react';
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
import { Z_INDEX } from '../../utils/constants';
import { Sheet } from './Sheet';
import { ActionSheetContent } from './ActionSheetContent';
import type { IFeedbackAdapter, IAdapterSheetProps, IAdapterActionSheetProps } from '../../adapters/types';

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

const sheetProps: Omit<IAdapterSheetProps, 'onRequestClose'> = {
  status: 'visible',
  content: <p>Body</p>,
  snapPoints: [50],
  defaultSnapPoint: 0,
  closeOnBackdropClick: true,
  showHandle: true,
  currentSnapIndex: 0,
};

const manyActions = Array.from({ length: 30 }, (_, i) => ({ key: `a${String(i)}`, label: `Action ${String(i)}` }));

const actionSheetProps: Omit<IAdapterActionSheetProps, 'onSelect'> = {
  status: 'visible',
  actions: manyActions,
  showCancel: true,
  cancelText: 'Cancel',
};

/** Whether the element or an ancestor up to `stop` has a class matching the pattern */
function closestWithClass(el: Element, pattern: RegExp, stop: Element | null = null): Element | null {
  let node: Element | null = el;
  while (node && node !== stop) {
    if (typeof node.className === 'string' && pattern.test(node.className)) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

describe.each(ADAPTERS)('%s theme sheets', (_name, adapter) => {
  const AdapterSheet = adapter.SheetComponent;
  const AdapterActionSheet = adapter.ActionSheetComponent;

  it('Escape closes only the topmost sheet', () => {
    const bottom = vi.fn();
    const top = vi.fn();
    render(
      <>
        <AdapterSheet {...sheetProps} onRequestClose={bottom} />
        <AdapterSheet {...sheetProps} onRequestClose={top} />
      </>
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(top).toHaveBeenCalledTimes(1);
    expect(bottom).not.toHaveBeenCalled();
  });

  it('Escape closes only the topmost action sheet', () => {
    const bottom = vi.fn();
    const top = vi.fn();
    render(
      <>
        <AdapterActionSheet {...actionSheetProps} onSelect={bottom} />
        <AdapterActionSheet {...actionSheetProps} onSelect={top} />
      </>
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(top).toHaveBeenCalledWith(null);
    expect(bottom).not.toHaveBeenCalled();
  });

  it('a long action sheet scrolls inside a capped height and keeps Cancel outside the scroll area', () => {
    render(<AdapterActionSheet {...actionSheetProps} onSelect={vi.fn()} />);
    const first = screen.getByRole('button', { name: 'Action 0' });
    const scroller = closestWithClass(first, /\boverflow-y-auto\b/);
    expect(scroller).not.toBeNull();
    expect(closestWithClass(scroller!, /\bmax-h-/)).not.toBeNull();
    const cancel = screen.getByRole('button', { name: 'Cancel' });
    expect((scroller!).contains(cancel)).toBe(false);
  });

  it('SheetContainer puts the theme sheet on Z_INDEX.SHEET', () => {
    render(<FeedbackProvider adapter={adapter}><span /></FeedbackProvider>);
    act(() => {
      FeedbackManager.getInstance().add('sheet', { content: 'Themed', testId: 'zs' });
    });
    // The container wraps the theme sheet in the sheet layer, so the theme's
    // own z-index only orders elements inside that layer
    const layer = screen.getByTestId('zs').closest<HTMLElement>('[data-of-layer="sheet"]');
    expect(layer?.style.zIndex).toBe(String(Z_INDEX.SHEET));
  });

  it('closes only the top sheet through the provider on Escape', () => {
    render(<FeedbackProvider adapter={adapter}><span /></FeedbackProvider>);
    let first = '';
    let second = '';
    act(() => {
      // One sheet at a time by default; allow two to stack
      FeedbackManager.getInstance().updateConfig({ maxVisible: { sheet: 2 } });
      first = FeedbackManager.getInstance().add('sheet', { content: 'One' });
      second = FeedbackManager.getInstance().add('sheet', { content: 'Two' });
    });
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(useFeedbackStore.getState().get(second)?.status).toBe('exiting');
    expect(useFeedbackStore.getState().get(first)?.status).not.toBe('exiting');
  });
});

describe('built-in Sheet layering', () => {
  it('Escape closes only the topmost sheet', () => {
    const bottom = vi.fn();
    const top = vi.fn();
    render(
      <>
        <Sheet content="A" status="visible" onRequestClose={bottom} />
        <Sheet content="B" status="visible" onRequestClose={top} />
      </>
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(top).toHaveBeenCalledTimes(1);
    expect(bottom).not.toHaveBeenCalled();
  });

  it('a top sheet with closeOnEscape false keeps Escape from the sheet below', () => {
    const bottom = vi.fn();
    const top = vi.fn();
    render(
      <>
        <Sheet content="A" status="visible" onRequestClose={bottom} />
        <Sheet content="B" status="visible" closeOnEscape={false} onRequestClose={top} />
      </>
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(top).not.toHaveBeenCalled();
    expect(bottom).not.toHaveBeenCalled();
  });

  it('uses Z_INDEX.SHEET instead of a Tailwind z class', () => {
    render(<Sheet content="A" status="visible" onRequestClose={vi.fn()} testId="bz" />);
    const root = screen.getByTestId('bz');
    expect(root.className).not.toMatch(/\bz-50\b/);
    expect(root.style.zIndex).toBe(String(Z_INDEX.SHEET));
  });

  it('keeps a caller z-index from style', () => {
    render(<Sheet content="A" status="visible" onRequestClose={vi.fn()} testId="bz" style={{ zIndex: 5 }} />);
    expect(screen.getByTestId('bz').style.zIndex).toBe('5');
  });

  it('sheets sit above drawers and below confirm dialogs', () => {
    expect(Z_INDEX.SHEET).toBeGreaterThan(Z_INDEX.DRAWER);
    expect(Z_INDEX.SHEET).toBeLessThan(Z_INDEX.CONFIRM);
  });

  it('closes only the top sheet through the provider on Escape', () => {
    render(<FeedbackProvider><span /></FeedbackProvider>);
    let first = '';
    let second = '';
    act(() => {
      // One sheet at a time by default; allow two to stack
      FeedbackManager.getInstance().updateConfig({ maxVisible: { sheet: 2 } });
      first = FeedbackManager.getInstance().add('sheet', { content: 'One' });
      second = FeedbackManager.getInstance().add('sheet', { content: 'Two' });
    });
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(useFeedbackStore.getState().get(second)?.status).toBe('exiting');
    expect(useFeedbackStore.getState().get(first)?.status).not.toBe('exiting');
  });
});

describe('built-in action sheet height', () => {
  it('scrolls a long action list and keeps Cancel visible', () => {
    render(<ActionSheetContent actions={manyActions} onSelect={vi.fn()} testId="as" />);
    const list = screen.getByTestId('as-actions');
    expect(list.className).toMatch(/\boverflow-y-auto\b/);
    expect(list.className).toMatch(/\bmax-h-/);
    expect(list.contains(screen.getByTestId('as-cancel'))).toBe(false);
  });

  it('useSheet().showActions never asks for more than 90% of the screen', () => {
    const wrapper = ({ children }: { children: ReactNode }): JSX.Element => (
      <FeedbackProvider>{children}</FeedbackProvider>
    );
    const { result } = renderHook(() => useSheet(), { wrapper });
    act(() => {
      void result.current.showActions({ actions: manyActions });
    });
    const item = Array.from(useFeedbackStore.getState().items.values()).find((i) => i.type === 'sheet');
    const snapPoints = (item?.options as { snapPoints?: number[] }).snapPoints ?? [];
    expect(Math.max(...snapPoints)).toBeLessThanOrEqual(90);
  });
});

/** The element the dialog's aria-labelledby points at */
function labelOf(dialog: Element): HTMLElement | null {
  const id = dialog.getAttribute('aria-labelledby');
  return id ? document.getElementById(id) : null;
}

/** The element the dialog's aria-describedby points at */
function descriptionOf(dialog: Element): HTMLElement | null {
  const id = dialog.getAttribute('aria-describedby');
  return id ? document.getElementById(id) : null;
}

describe.each(ADAPTERS)('%s theme sheet ids', (_name, adapter) => {
  const AdapterSheet = adapter.SheetComponent;
  const AdapterActionSheet = adapter.ActionSheetComponent;

  it('two open sheets get different title ids, each pointing at its own title', () => {
    render(
      <>
        <AdapterSheet {...sheetProps} title="First title" onRequestClose={vi.fn()} />
        <AdapterSheet {...sheetProps} title="Second title" onRequestClose={vi.fn()} />
      </>
    );
    const [a, b] = screen.getAllByRole('dialog');
    expect(a?.getAttribute('aria-labelledby')).not.toBe(b?.getAttribute('aria-labelledby'));
    expect(labelOf(a as Element)).toHaveTextContent('First title');
    expect(labelOf(b as Element)).toHaveTextContent('Second title');
  });

  it('two open action sheets get their own title and description ids', () => {
    render(
      <>
        <AdapterActionSheet {...actionSheetProps} actions={[]} title="T1" description="D1" onSelect={vi.fn()} />
        <AdapterActionSheet {...actionSheetProps} actions={[]} title="T2" description="D2" onSelect={vi.fn()} />
      </>
    );
    const [a, b] = screen.getAllByRole('dialog');
    expect(labelOf(a as Element)).toHaveTextContent('T1');
    expect(labelOf(b as Element)).toHaveTextContent('T2');
    expect(descriptionOf(a as Element)).toHaveTextContent('D1');
    expect(descriptionOf(b as Element)).toHaveTextContent('D2');
  });
});

describe('built-in Sheet ids', () => {
  it('two open sheets get different title ids, even with the same testId', () => {
    render(
      <>
        <Sheet content="A" title="First title" status="visible" onRequestClose={vi.fn()} testId="same" />
        <Sheet content="B" title="Second title" status="visible" onRequestClose={vi.fn()} testId="same" />
      </>
    );
    const [a, b] = screen.getAllByRole('dialog');
    expect(a?.getAttribute('aria-labelledby')).not.toBe(b?.getAttribute('aria-labelledby'));
    expect(labelOf(a as Element)).toHaveTextContent('First title');
    expect(labelOf(b as Element)).toHaveTextContent('Second title');
  });
});

describe.each<[string, IFeedbackAdapter | undefined]>([
  ['built-in', undefined],
  ...ADAPTERS,
])('modal and sheet stacked (%s)', (_name, adapter) => {
  it('Escape closes only the layer on top', () => {
    render(<FeedbackProvider {...(adapter && { adapter })}><span /></FeedbackProvider>);
    const manager = FeedbackManager.getInstance();
    let modal = '';
    let sheet = '';
    act(() => {
      modal = manager.add('modal', { content: 'Modal body' });
    });
    act(() => {
      sheet = manager.add('sheet', { content: 'Sheet body' });
    });
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(useFeedbackStore.getState().get(sheet)?.status).toBe('exiting');
    expect(useFeedbackStore.getState().get(modal)?.status).not.toBe('exiting');
  });

  it('Escape closes a modal opened over a sheet, not the sheet', () => {
    render(<FeedbackProvider {...(adapter && { adapter })}><span /></FeedbackProvider>);
    const manager = FeedbackManager.getInstance();
    let modal = '';
    let sheet = '';
    act(() => {
      sheet = manager.add('sheet', { content: 'Sheet body' });
    });
    act(() => {
      modal = manager.add('modal', { content: 'Modal body' });
    });
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(useFeedbackStore.getState().get(modal)?.status).toBe('exiting');
    expect(useFeedbackStore.getState().get(sheet)?.status).not.toBe('exiting');
  });
});
