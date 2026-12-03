/**
 * Post-build step for the type declarations in dist/.
 *
 * vite-plugin-dts writes one extensionless .d.ts per source file. That works
 * for `moduleResolution: bundler`, but not for Node16/NodeNext, which need
 * explicit extensions, and the package (type: module) also ships CommonJS.
 * This script:
 *   1. rewrites every relative specifier in dist/**\/*.d.ts to an explicit
 *      `.js` path (`./Toast` -> `./Toast.js`, `./components` -> `./components/index.js`);
 *   2. writes a `.d.cts` twin of each file with `.cjs` specifiers, so the
 *      `require` export condition gets CommonJS-flavoured types.
 */

import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

// from '...' / import('...') / export ... from '...'
const SPECIFIER = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"]*)\2/g;

/**
 * Lists every .d.ts file under a directory, recursively.
 * @param {string} dir
 * @returns {string[]}
 */
function listDts(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      return listDts(full);
    }
    return name.endsWith('.d.ts') ? [full] : [];
  });
}

/**
 * Resolves an extensionless relative specifier to its declaration target.
 * @param {string} fromFile
 * @param {string} spec
 * @returns {string | null} specifier without extension, e.g. `./components/index`
 */
function resolveSpecifier(fromFile, spec) {
  const base = join(dirname(fromFile), spec);
  if (existsSync(`${base}.d.ts`)) {
    return spec;
  }
  if (existsSync(join(base, 'index.d.ts'))) {
    return `${spec.replace(/\/$/, '')}/index`;
  }
  return null;
}

const files = listDts(DIST);
const unresolved = [];

for (const file of files) {
  const source = readFileSync(file, 'utf8');
  const rewrite = (ext) =>
    source.replace(SPECIFIER, (match, prefix, quote, spec) => {
      if (/\.(c|m)?js$/.test(spec)) {
        return match;
      }
      const target = resolveSpecifier(file, spec);
      if (target === null) {
        unresolved.push(`${file}: ${spec}`);
        return match;
      }
      return `${prefix}${quote}${target}${ext}${quote}`;
    });

  writeFileSync(file, rewrite('.js'));
  writeFileSync(file.replace(/\.d\.ts$/, '.d.cts'), rewrite('.cjs'));
}

if (unresolved.length > 0) {
  console.error(
    `fix-dts: ${String(unresolved.length)} unresolved specifier(s):\n${unresolved.join('\n')}`
  );
  process.exit(1);
}

console.log(`fix-dts: rewrote ${String(files.length)} declaration files (+ .d.cts twins)`);
