/**
 * Copies the hand-written files that are not part of the Vite build into
 * dist/: the Tailwind preset and its types (`omnifeedback/tailwind-preset`)
 * and the types of the stylesheet (`omnifeedback/styles.css`).
 */
import { copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
for (const [from, to] of [
  ['src/tailwind/preset.cjs', 'dist/tailwind-preset.cjs'],
  ['src/tailwind/preset.d.cts', 'dist/tailwind-preset.d.cts'],
  ['src/styles/styles.css.d.ts', 'dist/styles.css.d.ts'],
]) {
  copyFileSync(resolve(root, from), resolve(root, to));
  console.log(`copy: ${to}`);
}
