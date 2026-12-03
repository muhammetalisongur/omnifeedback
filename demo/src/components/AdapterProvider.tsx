import { Suspense, use, useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { FeedbackProvider } from 'omnifeedback';
import type { AdapterName } from '../App';
import { usePlaygroundStore } from '../stores/playground-store';
import { LIBRARY_PROVIDERS, loadAdapter } from '../lib/theme-loader';

interface ThemedFeedbackProviderProps {
  adapter: AdapterName;
  children: ReactNode;
}

/** FeedbackProvider with the chosen theme; suspends while the theme loads */
function ThemedFeedbackProvider({ adapter, children }: ThemedFeedbackProviderProps): ReactElement {
  const { toastConfig } = usePlaygroundStore();
  return (
    <FeedbackProvider
      adapter={use(loadAdapter(adapter))}
      toastStacked={toastConfig.stacked}
      toastMaxVisible={toastConfig.maxVisible}
    >
      {children}
    </FeedbackProvider>
  );
}

interface AdapterProviderProps {
  adapter: AdapterName;
  children: ReactNode;
}

/** Renders the playground with the chosen OmniFeedback theme */
export function AdapterProvider({ adapter, children }: AdapterProviderProps): ReactElement {
  // Track dark mode reactively via MutationObserver on <html> class attribute
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  const content = <ThemedFeedbackProvider adapter={adapter}>{children}</ThemedFeedbackProvider>;
  const LibraryProvider = LIBRARY_PROVIDERS[adapter];

  return (
    <Suspense fallback={null}>
      {LibraryProvider === undefined ? (
        content
      ) : (
        <LibraryProvider isDark={isDark}>{content}</LibraryProvider>
      )}
    </Suspense>
  );
}
