import { lazy, type ComponentType } from 'react';
import type { IFeedbackAdapter } from 'omnifeedback';
import type { AdapterType } from '../stores/playground-store';
import type { LibraryProviderProps } from '../components/library-providers/types';

/**
 * Loads the OmniFeedback themes and the real UI libraries on demand, so a
 * visitor downloads only the ones they choose. Each theme is its own entry
 * point of the package.
 */

const ADAPTER_LOADERS: Record<AdapterType, () => Promise<IFeedbackAdapter>> = {
  headless: () => import('omnifeedback/adapters/headless').then((m) => m.headlessAdapter),
  shadcn: () => import('omnifeedback/adapters/shadcn').then((m) => m.shadcnAdapter),
  mantine: () => import('omnifeedback/adapters/mantine').then((m) => m.mantineAdapter),
  chakra: () => import('omnifeedback/adapters/chakra').then((m) => m.chakraAdapter),
  mui: () => import('omnifeedback/adapters/mui').then((m) => m.muiAdapter),
  antd: () => import('omnifeedback/adapters/antd').then((m) => m.antdAdapter),
};

type LibraryModule = { default: ComponentType<LibraryProviderProps> };

const LIBRARY_LOADERS: Partial<Record<AdapterType, () => Promise<LibraryModule>>> = {
  mantine: () => import('../components/library-providers/MantineLibraryProvider'),
  chakra: () => import('../components/library-providers/ChakraLibraryProvider'),
  mui: () => import('../components/library-providers/MuiLibraryProvider'),
  antd: () => import('../components/library-providers/AntdLibraryProvider'),
};

/** One promise per theme, so React's use() sees the same promise on every render */
const adapterPromises = new Map<AdapterType, Promise<IFeedbackAdapter>>();

/** The theme's adapter, loaded once */
export function loadAdapter(name: AdapterType): Promise<IFeedbackAdapter> {
  let promise = adapterPromises.get(name);
  if (promise === undefined) {
    promise = ADAPTER_LOADERS[name]();
    adapterPromises.set(name, promise);
  }
  return promise;
}

/** The real UI library provider around the playground (none for headless and shadcn) */
export const LIBRARY_PROVIDERS: Partial<Record<AdapterType, ComponentType<LibraryProviderProps>>> =
  Object.fromEntries(
    Object.entries(LIBRARY_LOADERS).map(([name, loader]) => [name, lazy(loader)])
  );

/**
 * Loads a theme and its UI library before it is shown, so switching themes
 * keeps the page on screen instead of suspending it.
 */
export async function preloadTheme(name: AdapterType): Promise<void> {
  await Promise.all([loadAdapter(name), LIBRARY_LOADERS[name]?.()]);
}
