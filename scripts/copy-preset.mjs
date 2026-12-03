/**
 * Copies the Tailwind preset and its type declaration into dist/
 * (exported as `omnifeedback/tailwind-preset`).
 */
import { copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
for (const [from, to] of [
  ['src/tailwind/preset.cjs', 'dist/tailwind-preset.cjs'],
  ['src/tailwind/preset.d.cts', 'dist/tailwind-preset.d.cts'],
]) {
  copyFileSync(resolve(root, from), resolve(root, to));
  console.log(`copy-preset: ${to}`);
}
