/**
 * Standalone components (Result, Skeleton and the composites built on it)
 * follow the provider's adapter, like the overlay containers do.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { ReactElement } from 'react';
import { FeedbackProvider } from '../providers/FeedbackProvider';
import { headlessAdapter } from '../adapters/headless';
import { muiAdapter } from '../adapters/mui';
import type { IAdapterResultProps, IAdapterSkeletonProps, IFeedbackAdapter } from '../adapters/types';
import { Result } from './Result';
import { Skeleton } from './Skeleton';

function makeAdapter(): {
  adapter: IFeedbackAdapter;
  resultProps: IAdapterResultProps[];
  skeletonProps: IAdapterSkeletonProps[];
} {
  const resultProps: IAdapterResultProps[] = [];
  const skeletonProps: IAdapterSkeletonProps[] = [];
  const adapter: IFeedbackAdapter = {
    ...headlessAdapter,
    ResultComponent: (props: IAdapterResultProps): ReactElement => {
      resultProps.push(props);
      return (
        <div data-testid="adapter-result">
          {props.actions?.map((action) => (
            <button key={action.label} onClick={action.onClick}>
              {action.label}
            </button>
          ))}
        </div>
      );
    },
    SkeletonComponent: (props: IAdapterSkeletonProps): ReactElement => {
      skeletonProps.push(props);
      return <div data-testid={props.testId ?? 'adapter-skeleton'} />;
    },
  };
  return { adapter, resultProps, skeletonProps };
}

describe('Result with an adapter', () => {
  it('renders the adapter result with mapped props', () => {
    const { adapter, resultProps } = makeAdapter();
    const onPrimary = vi.fn();
    const onSecondary = vi.fn();
    const onExtra = vi.fn();

    render(
      <FeedbackProvider adapter={adapter}>
        <Result
          status="404"
          title="Not found"
          description="Nothing here"
          extra={<span>extra</span>}
          primaryAction={{ label: 'Home', onClick: onPrimary }}
          secondaryAction={{ label: 'Back', onClick: onSecondary }}
          extraActions={[{ label: 'Report', onClick: onExtra }]}
          testId="result"
        />
      </FeedbackProvider>
    );

    expect(screen.getByTestId('adapter-result')).toBeInTheDocument();
    const props = resultProps[resultProps.length - 1];
    expect(props).toMatchObject({
      status: 'visible',
      resultStatus: '404',
      title: 'Not found',
      subtitle: 'Nothing here',
      testId: 'result',
    });
    expect(props?.actions?.map((a) => [a.label, a.variant])).toEqual([
      ['Home', 'primary'],
      ['Back', 'secondary'],
      ['Report', 'ghost'],
    ]);

    fireEvent.click(screen.getByRole('button', { name: 'Home' }));
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    fireEvent.click(screen.getByRole('button', { name: 'Report' }));
    expect(onPrimary).toHaveBeenCalledTimes(1);
    expect(onSecondary).toHaveBeenCalledTimes(1);
    expect(onExtra).toHaveBeenCalledTimes(1);
  });

  it('passes no actions when none are given', () => {
    const { adapter, resultProps } = makeAdapter();
    render(
      <FeedbackProvider adapter={adapter}>
        <Result status="success" title="Done" />
      </FeedbackProvider>
    );
    expect(resultProps[resultProps.length - 1]?.actions).toBeUndefined();
  });

  it('keeps the built-in result without an adapter', () => {
    render(
      <FeedbackProvider>
        <Result status="success" title="Done" testId="result" />
      </FeedbackProvider>
    );
    expect(screen.getByTestId('result')).toHaveAttribute('data-result-status', 'success');
  });

  it('renders a real adapter result inside the scoped root', () => {
    const { container } = render(
      <FeedbackProvider adapter={muiAdapter}>
        <Result status="error" title="Payment failed" />
      </FeedbackProvider>
    );
    expect(screen.getByText('Payment failed')).toBeInTheDocument();
    expect(container.querySelector('[data-omnifeedback]')).not.toBeNull();
  });
});

describe('Skeleton with an adapter', () => {
  it('maps size, shape and animation', () => {
    const { adapter, skeletonProps } = makeAdapter();
    render(
      <FeedbackProvider adapter={adapter}>
        <Skeleton width={120} height={20} animation="wave" borderRadius={8} />
      </FeedbackProvider>
    );
    expect(skeletonProps[skeletonProps.length - 1]).toMatchObject({
      status: 'visible',
      shape: 'rectangle',
      width: 120,
      height: 20,
      animate: true,
      animationType: 'wave',
      style: { borderRadius: 8 },
    });
  });

  it('maps circle and no animation', () => {
    const { adapter, skeletonProps } = makeAdapter();
    render(
      <FeedbackProvider adapter={adapter}>
        <Skeleton circle height={40} animation="none" inline />
      </FeedbackProvider>
    );
    expect(skeletonProps[skeletonProps.length - 1]).toMatchObject({
      shape: 'circle',
      width: 40,
      height: 40,
      animate: false,
    });
  });

  it('renders count copies with indexed test ids', () => {
    const { adapter } = makeAdapter();
    render(
      <FeedbackProvider adapter={adapter}>
        <Skeleton count={3} testId="sk" />
      </FeedbackProvider>
    );
    expect(screen.getByTestId('sk-0')).toBeInTheDocument();
    expect(screen.getByTestId('sk-2')).toBeInTheDocument();
  });

  it('themes the composites built on Skeleton', () => {
    const { adapter, skeletonProps } = makeAdapter();
    render(
      <FeedbackProvider adapter={adapter}>
        <Skeleton.Text lines={3} />
      </FeedbackProvider>
    );
    expect(skeletonProps.length).toBeGreaterThanOrEqual(3);
  });
});

describe('Skeleton parts by name', () => {
  it('exports the same components as the compound properties', async () => {
    const mod = await import('./Skeleton');
    expect(mod.SkeletonText).toBe(mod.Skeleton.Text);
    expect(mod.SkeletonAvatar).toBe(mod.Skeleton.Avatar);
    expect(mod.SkeletonCard).toBe(mod.Skeleton.Card);
    expect(mod.SkeletonTable).toBe(mod.Skeleton.Table);
  });
});
