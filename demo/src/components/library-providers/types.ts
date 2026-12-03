import type { ReactNode } from 'react';

/** Props of a UI library provider wrapper */
export interface LibraryProviderProps {
  /** Whether the demo is in dark mode */
  isDark: boolean;
  children: ReactNode;
}
