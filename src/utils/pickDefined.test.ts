import { describe, it, expect } from 'vitest';
import { pickDefined } from './pickDefined';

describe('pickDefined', () => {
  it('keeps only listed keys that are defined', () => {
    const source: { a?: number; b?: number | undefined; c?: boolean; d?: string } = { a: 1, b: undefined, c: false, d: 'x' };
    expect(pickDefined(source, ['a', 'b', 'c'])).toEqual({ a: 1, c: false });
  });

  it('returns an empty object when nothing is set', () => {
    const empty: { a?: number } = {};
    expect(pickDefined(empty, ['a'])).toEqual({});
  });
});
