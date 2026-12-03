import type { ReactElement } from 'react';
import { ConfigProvider, theme } from 'antd';
import type { LibraryProviderProps } from './types';

/** Ant Design config provider, loaded only when the antd theme is chosen */
export default function AntdLibraryProvider({ isDark, children }: LibraryProviderProps): ReactElement {
  return (
    <ConfigProvider theme={{ algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm }}>
      {children}
    </ConfigProvider>
  );
}
