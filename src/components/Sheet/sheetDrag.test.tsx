/**
 * Sheet drag: dismissing and snapping by dragging the handle, built-in sheet
 * and every theme.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { headlessAdapter } from '../../adapters/headless';
import { shadcnAdapter } from '../../adapters/shadcn';
import { mantineAdapter } from '../../adapters/mantine';
import { chakraAdapter } from '../../adapters/chakra';
import { muiAdapter } from '../../adapters/mui';
import { antdAdapter } from '../../adapters/antd';
import { Sheet } from './Sheet';
import type { IFeedbackAdapter } from '../../adapters/types';

const ADAPTERS: [string, IFeedbackAdapter][] = [
  ['headless', headlessAdapter],
  ['shadcn', shadcnAdapter],
  ['mantine', mantineAdapter],
  ['chakra', chakraAdapter],
  ['mui', muiAdapter],
  ['antd', antdAdapter],
];

/** Date.now spy of the current test (restoreAllMocks would also wipe the global rAF mock) */
let nowSpy: { mockRestore: () => void } | null = null;

afterEach(() => {
  nowSpy?.mockRestore();
  nowSpy = null;
  cleanup();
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

/** One second between pointer events: a slow drag */
const slowClock = (): void => clock(1000);

/** Drag the handle from y=100 down by `distance` pixels (last half between the last move and release) */
function drag(handle: Element, distance: number): void {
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

const vh = (percent: number): number => (window.innerHeight * percent) / 100;

describe('built-in Sheet drag', () => {
  it('a fast short drag down closes the sheet', () => {
    clock(1);
    const onRequestClose = vi.fn();
    render(<Sheet content="A" status="visible" onRequestClose={onRequestClose} testId="d" />);
    drag(screen.getByTestId('d-handle'), vh(10));
    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });

  it('a slow drag snaps to the nearest lower snap point', () => {
    slowClock();
    const onRequestClose = vi.fn();
    const onSnapPointChange = vi.fn();
    render(
      <Sheet
        content="A"
        status="visible"
        snapPoints={[30, 60, 90]}
        defaultSnapPoint={1}
        onRequestClose={onRequestClose}
        onSnapPointChange={onSnapPointChange}
        testId="d"
      />
    );
    drag(screen.getByTestId('d-handle'), vh(20));
    expect(onRequestClose).not.toHaveBeenCalled();
    expect(onSnapPointChange).toHaveBeenCalledWith(0);
  });

  it('a slow drag below half of the lowest snap point closes the sheet', () => {
    slowClock();
    const onRequestClose = vi.fn();
    render(
      <Sheet content="A" status="visible" snapPoints={[30]} onRequestClose={onRequestClose} testId="d" />
    );
    drag(screen.getByTestId('d-handle'), vh(20));
    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });
});

describe.each(ADAPTERS)('%s theme sheet drag', (_name, adapter) => {
  const AdapterSheet = adapter.SheetComponent;
  const base = {
    status: 'visible' as const,
    content: <p>Body</p>,
    closeOnBackdropClick: true,
    showHandle: true,
  };

  /** The drag handle of the rendered theme sheet */
  function handle(): Element {
    const el = document.querySelector('.cursor-grab');
    if (!el) {
      throw new Error('no drag handle');
    }
    return el;
  }

  it('a slow drag down moves to the lower snap point', () => {
    slowClock();
    const onRequestClose = vi.fn();
    const onSnapChange = vi.fn();
    render(
      <AdapterSheet
        {...base}
        snapPoints={[30, 60]}
        defaultSnapPoint={1}
        currentSnapIndex={1}
        onRequestClose={onRequestClose}
        onSnapChange={onSnapChange}
      />
    );
    drag(handle(), 200);
    expect(onSnapChange).toHaveBeenCalledWith(0);
    expect(onRequestClose).not.toHaveBeenCalled();
  });

  it('a drag down from the lowest snap point closes the sheet', () => {
    slowClock();
    const onRequestClose = vi.fn();
    render(
      <AdapterSheet
        {...base}
        snapPoints={[30, 60]}
        defaultSnapPoint={0}
        currentSnapIndex={0}
        onRequestClose={onRequestClose}
      />
    );
    drag(handle(), 200);
    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });

  it('a short slow drag keeps the snap point', () => {
    slowClock();
    const onRequestClose = vi.fn();
    const onSnapChange = vi.fn();
    render(
      <AdapterSheet
        {...base}
        snapPoints={[30, 60]}
        defaultSnapPoint={0}
        currentSnapIndex={0}
        onRequestClose={onRequestClose}
        onSnapChange={onSnapChange}
      />
    );
    drag(handle(), 20);
    expect(onSnapChange).not.toHaveBeenCalled();
    expect(onRequestClose).not.toHaveBeenCalled();
  });
});

describe('built-in Sheet while dragging', () => {
  it('follows the pointer during the drag', () => {
    slowClock();
    render(<Sheet content="A" status="visible" snapPoints={[50]} onRequestClose={vi.fn()} testId="f" />);
    const panel = screen.getByTestId('f-panel');
    act(() => {
      fireEvent.mouseDown(screen.getByTestId('f-handle'), { clientY: 100 });
    });
    act(() => {
      fireEvent.mouseMove(document, { clientY: 100 + vh(10) });
    });
    // 100 - 50 (snap) + 10 (offset)
    expect(panel.style.transform).toBe('translateY(60%)');
    act(() => {
      fireEvent.mouseUp(document, { clientY: 100 + vh(10) });
    });
  });
});

describe('built-in Sheet enter animation', () => {
  it('moves the panel to the default snap point after the first frame', () => {
    vi.useFakeTimers();
    try {
      render(<Sheet content="A" status="entering" snapPoints={[40, 80]} defaultSnapPoint={1} onRequestClose={vi.fn()} testId="e" />);
      act(() => {
        vi.advanceTimersByTime(400);
      });
      expect(screen.getByTestId('e-panel').style.transform).toBe('translateY(20%)');
    } finally {
      vi.useRealTimers();
    }
  });
});
