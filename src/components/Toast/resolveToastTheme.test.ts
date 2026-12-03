/* eslint-disable @typescript-eslint/no-deprecated -- MediaQueryList mocks must implement the legacy addListener/removeListener */
/**
 * resolveToastTheme tests - one resolver for the built-in and theme toasts
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { resolveToastTheme } from './resolveToastTheme';

function mockPrefersDark(dark: boolean): void {
  vi.mocked(window.matchMedia).mockImplementation((query: string) => ({
    matches: dark && query === '(prefers-color-scheme: dark)',
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

describe('resolveToastTheme', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark', 'light');
    mockPrefersDark(false);
  });

  it('returns explicit themes unchanged', () => {
    expect(resolveToastTheme('light')).toBe('light');
    expect(resolveToastTheme('dark')).toBe('dark');
    expect(resolveToastTheme('colored')).toBe('colored');
  });

  it('follows a dark class on <html> over the system preference', () => {
    mockPrefersDark(false);
    document.documentElement.classList.add('dark');
    expect(resolveToastTheme('auto')).toBe('dark');
  });

  it('follows a light class on <html> over the system preference', () => {
    mockPrefersDark(true);
    document.documentElement.classList.add('light');
    expect(resolveToastTheme('auto')).toBe('light');
  });

  it('falls back to prefers-color-scheme without a class', () => {
    mockPrefersDark(true);
    expect(resolveToastTheme('auto')).toBe('dark');
    mockPrefersDark(false);
    expect(resolveToastTheme('auto')).toBe('light');
  });
});
