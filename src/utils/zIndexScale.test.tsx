/**
 * One z-index scale: ordered, shared by the preset and the CSS variables,
 * and applied by every container on the built-in and the theme path
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, act, cleanup } from '@testing-library/react';
import { Z_INDEX } from './constants';
import * as packageRoot from '../index';
import { FeedbackProvider } from '../providers/FeedbackProvider';
import { FeedbackManager } from '../core/FeedbackManager';
import { useFeedbackStore } from '../core/FeedbackStore';
import { resetScrollLockState } from '../hooks/useScrollLock';
import { headlessAdapter } from '../adapters/headless';
import { shadcnAdapter } from '../adapters/shadcn';
import { mantineAdapter } from '../adapters/mantine';
import { chakraAdapter } from '../adapters/chakra';
import { muiAdapter } from '../adapters/mui';
import { antdAdapter } from '../adapters/antd';
import type { IFeedbackAdapter } from '../adapters/types';

const ORDER = [
  'BANNER',
  'DRAWER',
  'SHEET',
  'MODAL',
  'POPCONFIRM',
  'CONFIRM',
  'RESULT',
  'LOADING',
  'TOAST',
] as const;

const loadPreset = createRequire(import.meta.url);

describe('Z_INDEX scale', () => {
  it('is strictly ordered, 100 apart, within 9000-10200', () => {
    for (let i = 1; i < ORDER.length; i++) {
      const below = Z_INDEX[ORDER[i - 1]!];
      const above = Z_INDEX[ORDER[i]!];
      expect(above - below, `${ORDER[i - 1]!} < ${ORDER[i]!}`).toBeGreaterThanOrEqual(100);
    }
    expect(Z_INDEX.PROMPT).toBe(Z_INDEX.CONFIRM);
    expect(Z_INDEX.BANNER).toBeGreaterThanOrEqual(9000);
    expect(Z_INDEX.TOAST).toBeLessThanOrEqual(10200);
  });

  it('is exported from the package root', () => {
    expect(packageRoot.Z_INDEX).toBe(Z_INDEX);
  });

  it('matches the Tailwind preset zIndex values', () => {
    const preset = loadPreset('../tailwind/preset.cjs') as {
      theme: { extend: { zIndex: Record<string, string> } };
    };
    const zIndex = preset.theme.extend.zIndex;
    for (const [name, value] of Object.entries(Z_INDEX)) {
      expect(zIndex[name.toLowerCase()], name).toBe(String(value));
    }
  });

  it('matches the --of-z-* CSS variables', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/styles/base.css'), 'utf-8');
    for (const [name, value] of Object.entries(Z_INDEX)) {
      const match = new RegExp(`--of-z-${name.toLowerCase()}:\\s*(\\d+);`).exec(css);
      expect(match?.[1], name).toBe(String(value));
    }
  });
});

const THEMES: [string, IFeedbackAdapter | undefined][] = [
  ['built-in', undefined],
  ['headless', headlessAdapter],
  ['shadcn', shadcnAdapter],
  ['mantine', mantineAdapter],
  ['chakra', chakraAdapter],
  ['mui', muiAdapter],
  ['antd', antdAdapter],
];

/** Layer wrapper element: positioned, carries a z-index, holds content */
function layerElements(layer: string): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(`[data-of-layer="${layer}"]`));
}

function expectLayer(layer: string, expected: number[]): void {
  const elements = layerElements(layer);
  expect(elements.map((el) => Number(el.style.zIndex)), layer).toEqual(expected);
  for (const el of elements) {
    const positioned = el.style.position === 'relative' || el.className.includes('fixed');
    expect(positioned, `${layer} wrapper is positioned`).toBe(true);
    expect(el.childElementCount, `${layer} wrapper holds the item`).toBeGreaterThan(0);
  }
}

describe.each(THEMES)('containers on the %s path', (_name, adapter) => {
  afterEach(() => {
    cleanup();
    FeedbackManager.resetInstance();
    useFeedbackStore.getState().clear();
    resetScrollLockState();
    vi.useRealTimers();
  });

  it('put every layer on the shared scale, with stack indexes', () => {
    vi.useFakeTimers();
    const config = { maxVisible: { drawer: 2, sheet: 2, modal: 2 } };
    render(
      <FeedbackProvider config={config} {...(adapter !== undefined && { adapter })}>
        <div />
      </FeedbackProvider>
    );
    const manager = FeedbackManager.getInstance();
    const target = document.createElement('button');
    document.body.appendChild(target);

    act(() => {
      manager.add('banner', { message: 'Banner' });
      manager.add('drawer', { content: 'Drawer 1' });
      manager.add('drawer', { content: 'Drawer 2' });
      manager.add('sheet', { content: 'Sheet 1' });
      manager.add('sheet', { content: 'Sheet 2' });
      manager.add('modal', { content: 'Modal 1' });
      manager.add('modal', { content: 'Modal 2' });
      manager.add('popconfirm', { target, message: 'Sure?', onConfirm: () => undefined });
      manager.add('confirm', { message: 'Confirm?', onConfirm: () => undefined });
      manager.add('prompt', { title: 'Name', onConfirm: () => undefined });
      manager.add('result', { status: 'success', title: 'Done' });
      manager.add('loading', { overlay: true, message: 'Loading' });
      manager.add('toast', { message: 'Toast', duration: 0 });
      vi.advanceTimersByTime(500);
    });

    expectLayer('banner', [Z_INDEX.BANNER]);
    expectLayer('drawer', [Z_INDEX.DRAWER, Z_INDEX.DRAWER + 1]);
    expectLayer('sheet', [Z_INDEX.SHEET, Z_INDEX.SHEET + 1]);
    expectLayer('modal', [Z_INDEX.MODAL, Z_INDEX.MODAL + 1]);
    expectLayer('popconfirm', [Z_INDEX.POPCONFIRM]);
    expectLayer('confirm', [Z_INDEX.CONFIRM]);
    expectLayer('prompt', [Z_INDEX.PROMPT]);
    expectLayer('result', [Z_INDEX.RESULT]);
    expectLayer('loading', [Z_INDEX.LOADING]);
    expectLayer('toast', [Z_INDEX.TOAST]);

    target.remove();
  });
});
