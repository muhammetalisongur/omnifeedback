import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
      'omnifeedback': resolve(import.meta.dirname, '../src'),
      'omnifeedback/adapters/headless': resolve(import.meta.dirname, '../src/adapters/headless'),
      'omnifeedback/adapters/shadcn': resolve(import.meta.dirname, '../src/adapters/shadcn'),
      'omnifeedback/adapters/mantine': resolve(import.meta.dirname, '../src/adapters/mantine'),
      'omnifeedback/adapters/chakra': resolve(import.meta.dirname, '../src/adapters/chakra'),
      'omnifeedback/adapters/mui': resolve(import.meta.dirname, '../src/adapters/mui'),
      'omnifeedback/adapters/antd': resolve(import.meta.dirname, '../src/adapters/antd'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
  },
});
