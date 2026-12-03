/**
 * Check that every Tailwind utility used in src has a rule in dist/styles.css.
 *
 * Tailwind silently emits nothing for a class it cannot resolve: a typo, a
 * step that does not exist (`h-18`), an opacity modifier it cannot apply
 * (`bg-[var(--x)]/50`, `bg-current/10`), or an arbitrary value two plugins
 * both claim (`duration-[225ms]` with tailwindcss-animate). The component then
 * renders without that style and no test notices. Run after `pnpm build`.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const css = readFileSync(join(root, 'dist/styles.css'), 'utf8');

/** Undo CSS identifier escaping: `\[`, `\2c `, `\/` */
function unescapeCss(value) {
  return value
    .replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/\\(.)/g, '$1');
}

const defined = new Set();
for (const match of css.matchAll(/\.((?:\\[0-9a-fA-F]{1,6}\s?|\\.|[A-Za-z0-9_-])+)/g)) {
  defined.add(unescapeCss(match[1]));
}

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return sourceFiles(path);
    }
    return /\.(ts|tsx)$/.test(name) && !/\.test\.|\.d\.ts$/.test(name) ? [path] : [];
  });
}

const files = sourceFiles(join(root, 'src'));
const allText = files.map((file) => readFileSync(file, 'utf8')).join('\n');
// Classes defined by CSS the themes inject at runtime (".name {" in a string)
const injected = new Set([...allText.matchAll(/\.([a-z][a-z0-9-]+)[\s{:,.[>]/g)].map((m) => m[1]));

// Utilities only: a known prefix, optional variants, optional arbitrary value
const PREFIX =
  /^(bg|text|border|rounded|shadow|ring|p[xytblr]?|m[xytblr]?|w|h|min-[wh]|max-[wh]|gap|space-[xy]|items|justify|self|z|top|bottom|left|right|inset(-[xy])?|opacity|duration|ease|delay|animate|transition|-?translate-[xy]|scale|rotate|origin|font|leading|tracking|stroke|fill|outline|overflow(-[xy])?|backdrop|blur|cursor|select|whitespace|line-clamp|divide|from|via|to|fade|slide|zoom|spin|aspect|object|basis|order|col|row|grid-cols|grid-rows)-/;
const NAMES = /^(flex|grid|hidden|block|inline-flex|inline-block|relative|absolute|fixed|sticky|truncate|sr-only|transition|shrink-0|grow)$/;
// Values that look like utilities but are option strings (positions, placements)
const VALUES = /^((top|bottom|left|right)-(left|right|center|start|end)|left-accent|z-index)$/;

const missing = new Map();
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(/'([^'\n]*)'|"([^"\n]*)"|`([^`]*)`/g)) {
    const value = (match[1] ?? match[2] ?? match[3] ?? '').replace(/\$\{[^}]*\}/g, ' ');
    for (const token of value.split(/\s+/)) {
      const base = token.split(':').pop()?.replace(/^!/, '') ?? '';
      // Skip quoted fragments from JSDoc examples and template prefixes like `row-${i}`
      if (/["'<]/.test(token) || token.endsWith('-')) {
        continue;
      }
      if (!base || defined.has(token) || injected.has(base) || VALUES.test(base)) {
        continue;
      }
      if (!PREFIX.test(base) && !NAMES.test(base)) {
        continue;
      }
      const list = missing.get(token) ?? new Set();
      list.add(relative(root, file));
      missing.set(token, list);
    }
  }
}

if (missing.size > 0) {
  console.error(`${String(missing.size)} classes used in src have no rule in dist/styles.css:`);
  for (const [token, where] of [...missing].sort()) {
    console.error(`  ${token}  (${[...where].join(', ')})`);
  }
  process.exit(1);
}
console.log(`check:css: every utility used in src has a rule (${String(defined.size)} classes in dist/styles.css)`);
