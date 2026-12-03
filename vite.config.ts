import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ['src'],
      exclude: ['**/*.test.ts', '**/*.test.tsx', '**/*.stories.tsx'],
      entryRoot: 'src',
      tsconfigPath: './tsconfig.build.json',
      // One declaration file per source file. rollupTypes merges every entry
      // into the same dist/index.d.ts, so the last entry (an adapter)
      // overwrote the main package's types.
      rollupTypes: false,
    }),
  ],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
      '@core': resolve(import.meta.dirname, 'src/core'),
      '@hooks': resolve(import.meta.dirname, 'src/hooks'),
      '@providers': resolve(import.meta.dirname, 'src/providers'),
      '@components': resolve(import.meta.dirname, 'src/components'),
      '@adapters': resolve(import.meta.dirname, 'src/adapters'),
      '@utils': resolve(import.meta.dirname, 'src/utils'),
      '@styles': resolve(import.meta.dirname, 'src/styles'),
    },
  },
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        'adapters/shadcn/index': resolve(import.meta.dirname, 'src/adapters/shadcn/index.ts'),
        'adapters/mantine/index': resolve(import.meta.dirname, 'src/adapters/mantine/index.ts'),
        'adapters/chakra/index': resolve(import.meta.dirname, 'src/adapters/chakra/index.ts'),
        'adapters/mui/index': resolve(import.meta.dirname, 'src/adapters/mui/index.ts'),
        'adapters/antd/index': resolve(import.meta.dirname, 'src/adapters/antd/index.ts'),
        'adapters/headless/index': resolve(import.meta.dirname, 'src/adapters/headless/index.ts'),
      },
      formats: ['es', 'cjs'],
    },
    rolldownOptions: {
      // Rolldown prints a per-plugin timing table when plugins are slow;
      // declaration generation always is, so the table is only noise
      checks: { pluginTimings: false },
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        /^zustand/,
      ],
      output: {
        exports: 'named',
        // Every module is client code (hooks, context, portals). Marking them
        // lets Next.js server components import FeedbackProvider directly.
        banner: "'use client';",
        preserveModules: true,
        preserveModulesRoot: 'src',
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'jsxRuntime',
          zustand: 'zustand',
        },
      },
    },
    sourcemap: true,
    cssCodeSplit: true,
  },
  css: {
    postcss: './postcss.config.js',
  },
});
