import type { ComponentType } from 'react';
import type { IFeedbackAdapter } from 'omnifeedback';
import { headlessAdapter } from 'omnifeedback/adapters/headless';
import type { AdapterType } from '../stores/playground-store';
import type { LibraryProviderProps } from '../components/library-providers/types';

/**
 * Loads the OmniFeedback themes and the real UI libraries on demand, so a
 * visitor downloads only the ones they choose. Each theme is its own entry
 * point of the package.
 */

const ADAPTER_LOADERS: Record<AdapterType, () => Promise<IFeedbackAdapter>> = {
  headless: () => Promise.resolve(headlessAdapter),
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

/** A theme that is ready to be shown */
export interface LoadedTheme {
  name: AdapterType;
  adapter: IFeedbackAdapter;
  /** The real UI library provider around the playground (none for headless and shadcn) */
  LibraryProvider?: ComponentType<LibraryProviderProps>;
}

/** Loads a theme and its UI library; the page keeps the current theme until this is done */
export async function loadTheme(name: AdapterType): Promise<LoadedTheme> {
  const [adapter, library] = await Promise.all([ADAPTER_LOADERS[name](), LIBRARY_LOADERS[name]?.()]);
  return library === undefined ? { name, adapter } : { name, adapter, LibraryProvider: library.default };
}
