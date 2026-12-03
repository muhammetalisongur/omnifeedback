/**
 * Copies the hand-written files that are not part of the Vite build into
 * dist/: the Tailwind v4 theme (`omnifeedback/theme.css`) and the types of the
 * stylesheet (`omnifeedback/styles.css`).
 */
import { copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
for (const [from, to] of [
  ['src/styles/theme.css', 'dist/theme.css'],
  ['src/styles/styles.css.d.ts', 'dist/styles.css.d.ts'],
]) {
  copyFileSync(resolve(root, from), resolve(root, to));
  console.log(`copy: ${to}`);
}
