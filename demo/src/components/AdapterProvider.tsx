import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { FeedbackProvider } from 'omnifeedback';
import { usePlaygroundStore } from '../stores/playground-store';

interface AdapterProviderProps {
  children: ReactNode;
}

/** Renders the playground with the chosen OmniFeedback theme */
export function AdapterProvider({ children }: AdapterProviderProps): ReactElement {
  const toastConfig = usePlaygroundStore((s) => s.toastConfig);
  const { name, adapter, LibraryProvider } = usePlaygroundStore((s) => s.theme);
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

  // Another library provider draws the page anew: give the focus back to the theme button
  const shown = useRef(name);
  useEffect(() => {
    if (shown.current !== name && document.activeElement === document.body) {
      document.querySelector<HTMLElement>(`[data-theme-choice="${name}"]`)?.focus({ preventScroll: true });
    }
    shown.current = name;
  }, [name]);

  const content = (
    <FeedbackProvider
      adapter={adapter}
      toastStacked={toastConfig.stacked}
      toastMaxVisible={toastConfig.maxVisible}
      // Their pages place them beside the code
      renderAlerts={false}
      renderProgresses={false}
    >
      {children}
    </FeedbackProvider>
  );

  return LibraryProvider === undefined ? content : <LibraryProvider isDark={isDark}>{content}</LibraryProvider>;
}
