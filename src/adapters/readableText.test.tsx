/**
 * Messages can be read in every theme: white on the dark backdrop of a loading
 * overlay, whole in a banner; useConnection's banners are laid out like others
 */

import { describe, it, expect, afterEach } from 'vitest';
import { render, act, cleanup, screen } from '@testing-library/react';
import { FeedbackProvider } from '../providers/FeedbackProvider';
import { FeedbackManager } from '../core/FeedbackManager';
import { useFeedbackStore } from '../core/FeedbackStore';
import { useLoading, type IUseLoadingReturn } from '../hooks/useLoading';
import { useBanner, type IUseBannerReturn } from '../hooks/useBanner';
import { useConnection } from '../hooks/useConnection';
import { headlessAdapter } from './headless';
import { shadcnAdapter } from './shadcn';
import { mantineAdapter } from './mantine';
import { chakraAdapter } from './chakra';
import { muiAdapter } from './mui';
import { antdAdapter } from './antd';
import type { IFeedbackAdapter } from './types';

// Ant Design is not here: its backdrop is light, with dark text
const DARK_BACKDROP: [string, IFeedbackAdapter | undefined][] = [
  ['built-in', undefined],
  ['headless', headlessAdapter],
  ['shadcn', shadcnAdapter],
  ['mantine', mantineAdapter],
  ['chakra', chakraAdapter],
  ['mui', muiAdapter],
];

afterEach(() => {
  cleanup();
  FeedbackManager.resetInstance();
  useFeedbackStore.getState().clear();
});

describe('loading overlay', () => {
  it.each(DARK_BACKDROP)('%s: the message is white', (_name, adapter) => {
    let loading!: IUseLoadingReturn;
    function Grab(): null {
      loading = useLoading();
      return null;
    }
    render(
      <FeedbackProvider {...(adapter && { adapter })}>
        <Grab />
      </FeedbackProvider>
    );
    act(() => {
      loading.show({ message: 'Saving', overlay: true });
    });
    const message = screen.getByText('Saving');
    expect(`${message.className} ${message.parentElement?.className ?? ''}`).toContain('text-white');
  });
});

describe('useConnection', () => {
  it('centres the offline banner', () => {
    function Watch(): null {
      useConnection();
      return null;
    }
    render(
      <FeedbackProvider>
        <Watch />
      </FeedbackProvider>
    );
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    const banner = [...useFeedbackStore.getState().items.values()].find((item) => item.type === 'banner');
    expect(banner?.options).toMatchObject({ centered: true });
  });
});

describe('banner', () => {
  it.each([...DARK_BACKDROP, ['antd', antdAdapter] as [string, IFeedbackAdapter]])('%s: a long message is not cut', (_name, adapter) => {
    let banner!: IUseBannerReturn;
    function Grab(): null {
      banner = useBanner();
      return null;
    }
    render(
      <FeedbackProvider {...(adapter && { adapter })}>
        <Grab />
      </FeedbackProvider>
    );
    act(() => {
      banner.show({ message: 'A long message' });
    });
    expect(screen.getByText('A long message').className).not.toContain('truncate');
  });
});
