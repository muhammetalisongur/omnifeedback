import { describe, it, expect } from 'vitest';
import { isRenderable } from './isRenderable';

describe('isRenderable', () => {
  it('is false for what React renders as nothing, and for an empty string', () => {
    expect(isRenderable(null)).toBe(false);
    expect(isRenderable(undefined)).toBe(false);
    expect(isRenderable(false)).toBe(false);
    expect(isRenderable(true)).toBe(false);
    expect(isRenderable('')).toBe(false);
  });

  it('is true for 0, text and elements', () => {
    expect(isRenderable(0)).toBe(true);
    expect(isRenderable('Title')).toBe(true);
    expect(isRenderable(<span />)).toBe(true);
  });
});
