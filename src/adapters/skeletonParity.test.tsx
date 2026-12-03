/**
 * Skeleton option parity: baseColor, highlightColor and duration reach every
 * theme, both directly and through the built-in Skeleton's adapter path.
 */

import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import type { ReactElement } from 'react';
import { headlessAdapter } from './headless';
import { shadcnAdapter } from './shadcn';
import { mantineAdapter } from './mantine';
import { chakraAdapter } from './chakra';
import { muiAdapter } from './mui';
import { antdAdapter } from './antd';
import { FeedbackProvider } from '../providers/FeedbackProvider';
import { Skeleton } from '../components/Skeleton/Skeleton';
import type { IFeedbackAdapter, IAdapterSkeletonProps, SkeletonShape } from './types';

const ADAPTERS: [string, IFeedbackAdapter][] = [
  ['headless', headlessAdapter],
  ['shadcn', shadcnAdapter],
  ['mantine', mantineAdapter],
  ['chakra', chakraAdapter],
  ['mui', muiAdapter],
  ['antd', antdAdapter],
];

const SHAPES: SkeletonShape[] = ['text', 'circle', 'rectangle', 'avatar', 'button', 'card'];

afterEach(() => {
  cleanup();
});

/** Markup of an element rendered alone */
function markup(element: ReactElement): string {
  const { container, unmount } = render(element);
  const html = container.innerHTML;
  unmount();
  return html;
}

/** Inline styles of every element of a render */
function styles(element: ReactElement): string[] {
  const { container, unmount } = render(element);
  const list = Array.from(container.querySelectorAll<HTMLElement>('[aria-hidden="true"]')).map(
    (el) => el.getAttribute('style') ?? ''
  );
  unmount();
  return list;
}

describe.each(ADAPTERS)('%s: skeleton option parity', (_name, adapter) => {
  const Skeleton$ = adapter.SkeletonComponent;
  const base: IAdapterSkeletonProps = {
    shape: 'rectangle',
    width: 120,
    height: 20,
    animate: true,
    animationType: 'pulse',
    status: 'visible',
  };

  it('baseColor changes the output', () => {
    expect(markup(<Skeleton$ {...base} baseColor="rgb(1, 2, 3)" />)).not.toBe(markup(<Skeleton$ {...base} />));
  });

  it.each(SHAPES)('baseColor paints every bone of the %s shape', (shape) => {
    const bones = styles(<Skeleton$ {...base} shape={shape} lines={3} baseColor="rgb(1, 2, 3)" />);
    expect(bones.length).toBeGreaterThan(0);
    for (const style of bones) {
      expect(style).toMatch(/background-color:\s*rgb\(1, 2, 3\)/);
    }
  });

  it('highlightColor changes the wave', () => {
    const wave: IAdapterSkeletonProps = { ...base, animationType: 'wave' };
    const html = markup(<Skeleton$ {...wave} highlightColor="rgb(4, 5, 6)" />);
    expect(html).not.toBe(markup(<Skeleton$ {...wave} />));
    expect(html).toContain('rgb(4, 5, 6)');
  });

  it('wave draws a highlight band by default', () => {
    adapter.injectStyles();
    const css = Array.from(document.head.querySelectorAll('style'))
      .map((el) => el.textContent)
      .join('\n');
    const { container, unmount } = render(<Skeleton$ {...base} animationType="wave" />);
    const classes = (container.firstElementChild?.getAttribute('class') ?? '').split(/\s+/);
    unmount();
    // The band is either a gradient utility class or a theme class whose
    // injected CSS rule paints a gradient
    const hasGradient = classes.some((cls) => {
      if (cls.includes('gradient')) {
        return true;
      }
      const escaped = cls.replace(/[^\w-]/g, (ch) => `\\${ch}`);
      return new RegExp(`\\.${escaped}\\s*\\{[^}]*gradient`).test(css);
    });
    expect(hasGradient).toBe(true);
  });

  it('highlightColor is not drawn without a wave', () => {
    expect(markup(<Skeleton$ {...base} highlightColor="rgb(4, 5, 6)" />)).not.toContain('rgb(4, 5, 6)');
  });

  it.each(['pulse', 'wave'] as const)('duration sets the %s animation length', (animationType) => {
    const html = markup(<Skeleton$ {...base} animationType={animationType} duration={900} />);
    expect(html).toMatch(/animation-duration:\s*900ms/);
    expect(html).not.toBe(markup(<Skeleton$ {...base} animationType={animationType} />));
  });

  it('duration is ignored when nothing animates', () => {
    expect(markup(<Skeleton$ {...base} animate={false} duration={900} />)).not.toMatch(/animation-duration/);
  });

  it('the built-in Skeleton passes the options to the theme', () => {
    const themed = (props: Parameters<typeof Skeleton>[0]): string =>
      markup(
        <FeedbackProvider adapter={adapter}>
          <Skeleton {...props} />
        </FeedbackProvider>
      );
    expect(themed({ baseColor: 'rgb(1, 2, 3)' })).toMatch(/background-color:\s*rgb\(1, 2, 3\)/);
    expect(themed({ animation: 'wave', highlightColor: 'rgb(4, 5, 6)' })).toContain('rgb(4, 5, 6)');
    expect(themed({ duration: 900 })).toMatch(/animation-duration:\s*900ms/);
    // Unset options keep the theme's own colors and timing
    const plain = themed({});
    expect(plain).not.toMatch(/background-color/);
    expect(plain).not.toMatch(/animation-duration/);
  });
});
