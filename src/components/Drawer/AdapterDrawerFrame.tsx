/**
 * AdapterDrawerFrame - renders an adapter drawer with the `push` option
 */

import { memo, type ComponentType, type JSX } from 'react';
import { useDrawerPush } from '../../hooks/useDrawerPush';
import type { IAdapterDrawerProps } from '../../adapters/types';

export interface IAdapterDrawerFrameProps {
  /** The theme's drawer component */
  component: ComponentType<IAdapterDrawerProps>;
  /** Props already mapped for the theme */
  adapterProps: IAdapterDrawerProps;
  /** Move the page with the drawer */
  push: boolean;
}

export const AdapterDrawerFrame = memo(function AdapterDrawerFrame(
  props: IAdapterDrawerFrameProps
): JSX.Element {
  const { component: Component, adapterProps, push } = props;
  useDrawerPush({
    push,
    status: adapterProps.status,
    position: adapterProps.placement,
    size: adapterProps.size,
    customSize: adapterProps.customSize,
  });
  return <Component {...adapterProps} />;
});

AdapterDrawerFrame.displayName = 'AdapterDrawerFrame';
