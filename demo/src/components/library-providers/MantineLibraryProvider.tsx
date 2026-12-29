import type { ReactElement } from 'react';
import { MantineProvider } from '@mantine/core';
import type { LibraryProviderProps } from './types';

// Mantine's components need its stylesheet; the OmniFeedback themes do not
import '@mantine/core/styles.layer.css';

/** Mantine provider, loaded only when the Mantine theme is chosen */
export default function MantineLibraryProvider({ isDark, children }: LibraryProviderProps): ReactElement {
  return <MantineProvider forceColorScheme={isDark ? 'dark' : 'light'}>{children}</MantineProvider>;
}
