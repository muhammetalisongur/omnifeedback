/**
 * Utilities module exports
 * Contains helper functions used across the library
 */

// ID generation
export { generateId, resetIdCounter, getIdCounter } from './generateId';

// CSS class name utilities
// classNames stays exported (deprecated alias of cn) until the next major
// eslint-disable-next-line @typescript-eslint/no-deprecated
export { cn, classNames } from './cn';

// Constants (z-index, durations, etc.)
export * from './constants';

// Positioning utilities
export * from './positioning';
