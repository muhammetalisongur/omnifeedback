import type { ReactElement } from 'react';
import { ChakraProvider, createSystem, defaultConfig } from '@chakra-ui/react';
import type { LibraryProviderProps } from './types';

/**
 * Chakra UI 3 system without its global reset, with its CSS variables scoped
 * to the wrapper, so the demo page keeps its own styles
 */
const chakraSystem = createSystem(defaultConfig, {
  preflight: false,
  cssVarsRoot: '#chakra-scope',
});

/** Chakra UI provider, loaded only when the Chakra theme is chosen (color mode follows `.dark`) */
export default function ChakraLibraryProvider({ children }: LibraryProviderProps): ReactElement {
  return (
    <ChakraProvider value={chakraSystem}>
      <div id="chakra-scope">{children}</div>
    </ChakraProvider>
  );
}
