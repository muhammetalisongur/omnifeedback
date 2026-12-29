import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

/** GitHub Pages serves files only: every route of the demo gets its own copy of the page */
function routePages(): Plugin {
  const dist = resolve(import.meta.dirname, 'dist');
  return {
    name: 'route-pages',
    apply: 'build',
    closeBundle() {
      const routes = readFileSync(resolve(import.meta.dirname, 'src/App.tsx'), 'utf8').matchAll(/path="\/(\w+)"/g);
      for (const [, route] of routes) {
        mkdirSync(resolve(dist, route), { recursive: true });
        copyFileSync(resolve(dist, 'index.html'), resolve(dist, route, 'index.html'));
      }
      copyFileSync(resolve(dist, 'index.html'), resolve(dist, '404.html'));
    },
  };
}

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/omnifeedback/' : '/',
  plugins: [react(), routePages()],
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
}));
