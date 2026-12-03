/**
 * Drawer Escape: every theme (and the built-in drawer) closes on Escape only
 * while the drawer is open, never during its exit animation.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { headlessAdapter } from './headless';
import { shadcnAdapter } from './shadcn';
import { mantineAdapter } from './mantine';
import { chakraAdapter } from './chakra';
import { muiAdapter } from './mui';
import { antdAdapter } from './antd';
import { Drawer } from '../components/Drawer/Drawer';
import type { IFeedbackAdapter, IAdapterDrawerProps } from './types';
import type { FeedbackStatus } from '../core/types';

const ADAPTERS: [string, IFeedbackAdapter][] = [
  ['headless', headlessAdapter],
  ['shadcn', shadcnAdapter],
  ['mantine', mantineAdapter],
  ['chakra', chakraAdapter],
  ['mui', muiAdapter],
  ['antd', antdAdapter],
];

const OPEN: FeedbackStatus[] = ['entering', 'visible'];

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
  document.body.style.position = '';
});

describe.each(ADAPTERS)('%s drawer: Escape', (_name, adapter) => {
  const DrawerComponent = adapter.DrawerComponent;

  function renderDrawer(status: FeedbackStatus, extra: Partial<IAdapterDrawerProps> = {}): () => void {
    const onRequestClose = vi.fn();
    render(
      <DrawerComponent
        title="Panel"
        content={<p>Body</p>}
        placement="right"
        size="md"
        closable
        closeOnBackdropClick
        closeOnEscape
        status={status}
        onRequestClose={onRequestClose}
        {...extra}
      />
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    return onRequestClose;
  }

  it.each(OPEN)('closes on Escape while %s', (status) => {
    expect(renderDrawer(status)).toHaveBeenCalledTimes(1);
  });

  it('ignores Escape while exiting', () => {
    expect(renderDrawer('exiting')).not.toHaveBeenCalled();
  });

  it('ignores Escape when closeOnEscape is off', () => {
    expect(renderDrawer('visible', { closeOnEscape: false })).not.toHaveBeenCalled();
  });
});

describe('built-in drawer: Escape', () => {
  function renderDrawer(status: FeedbackStatus): () => void {
    const onRequestClose = vi.fn();
    render(<Drawer content={<p>Body</p>} status={status} onRequestClose={onRequestClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    return onRequestClose;
  }

  it.each(OPEN)('closes on Escape while %s', (status) => {
    expect(renderDrawer(status)).toHaveBeenCalledTimes(1);
  });

  it('ignores Escape while exiting', () => {
    expect(renderDrawer('exiting')).not.toHaveBeenCalled();
  });
});
