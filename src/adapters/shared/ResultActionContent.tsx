/**
 * ResultActionContent - inside of a result action button, shared by every theme
 *
 * Shows a spinner while the action is loading, otherwise its icon, then the
 * label. Themes style the button; `resultActionState` gives them the
 * disabled and busy state the built-in Result uses.
 */

import { memo, type JSX } from 'react';
import { cn } from '../../utils/cn';
import type { IResultAction } from '../types';

export interface IResultActionContentProps {
  /** The action to render */
  action: IResultAction;
  /** Theme class for the spinner, e.g. 'w-4 h-4' */
  spinnerClassName?: string;
}

/**
 * Disabled and busy state of a result action: `disabled` decides when it is
 * set, otherwise a loading action is disabled.
 */
export function resultActionState(action: IResultAction): { disabled: boolean; 'aria-busy'?: true } {
  return {
    disabled: action.disabled ?? action.loading ?? false,
    ...(action.loading === true && { 'aria-busy': true as const }),
  };
}

export const ResultActionContent = memo(function ResultActionContent({
  action,
  spinnerClassName,
}: IResultActionContentProps): JSX.Element {
  return (
    <>
      {action.loading ? (
        <svg
          data-result-action-spinner=""
          className={cn('w-4 h-4 animate-spin shrink-0', spinnerClassName)}
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      ) : (
        action.icon !== undefined && (
          <span data-result-action-icon="" className="inline-flex shrink-0" aria-hidden="true">
            {action.icon}
          </span>
        )
      )}
      <span>{action.label}</span>
    </>
  );
});
