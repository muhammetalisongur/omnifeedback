/**
 * VERSION follows package.json, and the deprecated aliases follow VERSION
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import * as packageRoot from './index';

const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8')) as {
  version: string;
};

describe('VERSION', () => {
  it('is the package.json version, exported from the package root', () => {
    expect(packageRoot.VERSION).toBe(pkg.version);
  });

  it('keeps the deprecated per-component aliases equal to it', () => {
    /* eslint-disable @typescript-eslint/no-deprecated -- the aliases are what this test checks */
    expect(packageRoot.TOAST_VERSION).toBe(packageRoot.VERSION);
    expect(packageRoot.MODAL_VERSION).toBe(packageRoot.VERSION);
    expect(packageRoot.CONNECTION_VERSION).toBe(packageRoot.VERSION);
    /* eslint-enable @typescript-eslint/no-deprecated */
  });
});
