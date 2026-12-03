import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { ToastProgressBar } from './ToastProgressBar';
import { ProgressRing } from './ProgressRing';

afterEach(cleanup);

describe('ToastProgressBar', () => {
  it('animates, pauses and resumes the bar; cancelling on unmount rejects nothing unhandled', async () => {
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    const pause = vi.fn();
    const play = vi.fn();
    // Like a browser, cancel() rejects `finished` with an AbortError
    let rejectFinished: (reason: unknown) => void = () => undefined;
    const finished = new Promise<Animation>((_resolve, reject) => {
      rejectFinished = reject;
    });
    const cancel = vi.fn(() => {
      rejectFinished(new DOMException('The animation was canceled.', 'AbortError'));
    });
    const animate = vi.fn(() => ({ pause, play, cancel, finished }) as unknown as Animation);
    const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'animate');
    HTMLElement.prototype.animate = animate;

    const { rerender, unmount } = render(<ToastProgressBar duration={2000} paused={false} position="bottom" colorClassName="bg-blue-500" />);
    expect(animate).toHaveBeenCalledWith(
      [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
      expect.objectContaining({ duration: 2000, easing: 'linear' })
    );
    rerender(<ToastProgressBar duration={2000} paused position="bottom" colorClassName="bg-blue-500" />);
    expect(pause).toHaveBeenCalled();
    rerender(<ToastProgressBar duration={2000} paused={false} position="bottom" colorClassName="bg-blue-500" />);
    expect(play).toHaveBeenCalled();
    unmount();
    expect(cancel).toHaveBeenCalled();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(unhandled).not.toHaveBeenCalled();
    process.off('unhandledRejection', unhandled);

    if (original) {
      Object.defineProperty(HTMLElement.prototype, 'animate', original);
    }
  });

  it('sits on the requested edge and uses a custom color over the class', () => {
    const { container } = render(<ToastProgressBar duration={1000} paused position="top" color="rgb(9, 9, 9)" colorClassName="bg-blue-500" />);
    const wrapper = container.querySelector('[data-of-toast-progress="top"]');
    expect(wrapper).toHaveClass('top-0');
    expect(wrapper).toHaveAttribute('data-paused', 'true');
    const bar = wrapper?.firstElementChild as HTMLElement;
    expect(bar.style.backgroundColor).toBe('rgb(9, 9, 9)');
    expect(bar).not.toHaveClass('bg-blue-500');
  });

  it('works without the Web Animations API', () => {
    const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'animate');
    // @ts-expect-error simulate an environment without element.animate
    delete HTMLElement.prototype.animate;
    expect(() => render(<ToastProgressBar duration={1000} paused={false} position="bottom" />)).not.toThrow();
    if (original) {
      Object.defineProperty(HTMLElement.prototype, 'animate', original);
    }
  });
});

describe('ProgressRing', () => {
  const base = {
    value: 25,
    max: 100,
    indeterminate: false,
    size: 'md' as const,
    showPercentage: true,
    strokeClassName: 'stroke-blue-500',
    trackClassName: 'stroke-gray-200',
  };

  it('draws track and fill with the percentage and label', () => {
    const { container } = render(<ProgressRing {...base} label="Upload" />);
    expect(container.querySelectorAll('circle')).toHaveLength(2);
    expect(screen.getByText('25%')).toBeInTheDocument();
    expect(screen.getByText('Upload')).toBeInTheDocument();
  });

  it('sizes the ring-3', () => {
    const { container } = render(<ProgressRing {...base} size="lg" />);
    expect(container.querySelector('svg')).toHaveAttribute('width', '64');
  });

  it('spins without a percentage when indeterminate', () => {
    const { container } = render(<ProgressRing {...base} indeterminate />);
    expect(container.querySelector('svg')).toHaveClass('animate-spin');
    expect(screen.queryByText('25%')).toBeNull();
  });

  it('clamps values and handles max 0', () => {
    const { container, rerender } = render(<ProgressRing {...base} value={150} />);
    expect(screen.getByText('100%')).toBeInTheDocument();
    rerender(<ProgressRing {...base} max={0} />);
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(container).toBeTruthy();
  });

  it('a custom color replaces the fill class', () => {
    const { container } = render(<ProgressRing {...base} color="rgb(1, 2, 3)" />);
    const fill = container.querySelectorAll('circle')[1]!;
    expect(fill.getAttribute('style')).toContain('rgb(1, 2, 3)');
    expect(fill.getAttribute('class')).not.toContain('stroke-blue-500');
  });
});
