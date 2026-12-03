import { useMemo, type ReactElement } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import type { LibraryProviderProps } from './types';

/** Material UI theme provider, loaded only when the MUI theme is chosen */
export default function MuiLibraryProvider({ isDark, children }: LibraryProviderProps): ReactElement {
  const theme = useMemo(() => createTheme({ palette: { mode: isDark ? 'dark' : 'light' } }), [isDark]);
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
