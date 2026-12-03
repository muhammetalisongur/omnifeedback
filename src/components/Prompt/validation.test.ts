/**
 * validatePromptValue unit tests
 */

import { describe, it, expect, vi } from 'vitest';
import { validatePromptValue } from './validation';

describe('validatePromptValue', () => {
  it('accepts any value when there are no rules', () => {
    expect(validatePromptValue('', {})).toBeNull();
    expect(validatePromptValue('anything', {})).toBeNull();
  });

  it('rejects empty and whitespace-only values when required', () => {
    expect(validatePromptValue('', { required: true })).toBe('This field is required');
    expect(validatePromptValue('   ', { required: true })).toBe('This field is required');
    expect(validatePromptValue('x', { required: true })).toBeNull();
  });

  it('checks minimum and maximum length', () => {
    expect(validatePromptValue('ab', { minLength: 3 })).toBe('Must be at least 3 characters');
    expect(validatePromptValue('abc', { minLength: 3 })).toBeNull();
    expect(validatePromptValue('abcd', { maxLength: 3 })).toBe('Must be at most 3 characters');
    expect(validatePromptValue('abc', { maxLength: 3 })).toBeNull();
  });

  it('checks the pattern', () => {
    expect(validatePromptValue('abc', { pattern: /^\d+$/ })).toBe('Invalid format');
    expect(validatePromptValue('123', { pattern: /^\d+$/ })).toBeNull();
  });

  it('returns the custom validator message, or null when it returns true', () => {
    const validate = vi.fn((value: string) => (value === 'ok' ? true : 'Not ok'));
    expect(validatePromptValue('no', { validate })).toBe('Not ok');
    expect(validatePromptValue('ok', { validate })).toBeNull();
  });

  it('applies the rules in order and stops at the first failure', () => {
    const validate = vi.fn(() => 'custom' as const);
    expect(validatePromptValue('', { required: true, minLength: 5, validate })).toBe('This field is required');
    expect(validate).not.toHaveBeenCalled();
  });
});
