/**
 * Result component exports
 * Provides result page feedback functionality
 */

// Result component
export { Result } from './Result';

// Overlay renderer for useResult (mounted by FeedbackProvider)
export { ResultContainer } from './ResultContainer';

// Result types
export type {
  IResultProps,
  IResultAction,
  ResultStatus,
  ResultSize,
  IResultStatusConfig,
} from './types';
