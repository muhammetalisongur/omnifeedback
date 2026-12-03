/**
 * useDrawerPush - moves the page with an open drawer (`push` option)
 *
 * Shared by the built-in Drawer and adapter drawers, so `push` behaves the
 * same with every theme.
 */

import { useEffect } from 'react';
import type { DrawerPlacement, DrawerSize, FeedbackStatus } from '../core/types';

/** Drawer widths of the left/right sizes */
export const DRAWER_HORIZONTAL_SIZE_PX: Record<DrawerSize, string> = {
  sm: '280px',
  md: '400px',
  lg: '600px',
  xl: '800px',
  full: '100vw',
};

/** Drawer heights of the top/bottom sizes */
export const DRAWER_VERTICAL_SIZE_PX: Record<DrawerSize, string> = {
  sm: '200px',
  md: '300px',
  lg: '400px',
  xl: '500px',
  full: '100vh',
};

export interface IDrawerPushOptions {
  /** Turn the effect on */
  push: boolean;
  /** Drawer lifecycle status */
  status: FeedbackStatus;
  /** Edge the drawer comes from */
  position: DrawerPlacement;
  /** Preset size */
  size: DrawerSize;
  /** CSS length or px number; overrides size */
  customSize?: string | number | undefined;
}

/**
 * Translate document.body by the drawer's size while it is open
 */
export function useDrawerPush(options: IDrawerPushOptions): void {
  const { push, status, position, size, customSize } = options;

  useEffect(() => {
    if (!push) {
      return undefined;
    }

    const isHorizontal = position === 'left' || position === 'right';
    const pushSize = customSize
      ? typeof customSize === 'number'
        ? `${String(customSize)}px`
        : customSize
      : isHorizontal
        ? DRAWER_HORIZONTAL_SIZE_PX[size]
        : DRAWER_VERTICAL_SIZE_PX[size];

    const pushTransforms: Record<DrawerPlacement, string> = {
      left: `translateX(${pushSize})`,
      right: `translateX(-${pushSize})`,
      top: `translateY(${pushSize})`,
      bottom: `translateY(-${pushSize})`,
    };

    const isActive = status === 'entering' || status === 'visible';
    document.body.style.transition = 'transform 300ms ease-out';
    if (isActive) {
      document.body.style.transform = pushTransforms[position];
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.transform = '';
    }

    return () => {
      document.body.style.transition = '';
      document.body.style.transform = '';
      document.body.style.overflow = '';
    };
  }, [push, status, position, size, customSize]);
}
