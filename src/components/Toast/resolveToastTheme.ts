/**
 * resolveToastTheme - one 'auto' theme resolver for the built-in toast and
 * the theme (adapter) toasts
 */

import type { ToastTheme } from '../../core/types';

/**
 * Resolve a toast theme to a concrete one.
 *
 * 'auto' follows the same order as the stylesheet's dark mode
 * (the `dark` variant in src/styles/index.css): a `dark` or `light` class on `<html>`
 * first, then the `prefers-color-scheme` media query.
 *
 * @param theme - Toast theme option
 * @returns 'light', 'dark' or 'colored'
 */
export function resolveToastTheme(theme: ToastTheme): 'light' | 'dark' | 'colored' {
  if (theme !== 'auto') {
    return theme;
  }

  if (typeof document !== 'undefined') {
    const root = document.documentElement.classList;
    if (root.contains('dark')) {
      return 'dark';
    }
    if (root.contains('light')) {
      return 'light';
    }
  }

  const prefersDark =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}
