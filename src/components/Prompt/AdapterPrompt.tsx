/**
 * AdapterPrompt - Drives an adapter's controlled prompt component
 *
 * Adapter prompts are controlled (value, onValueChange, error). This bridge
 * owns that state, runs the same validation as the built-in Prompt and
 * forwards confirm/cancel to the prompt item's options.
 */

import { memo, useCallback, useState } from 'react';
import { validatePromptValue } from './validation';
import type { ComponentType } from 'react';
import type { IAdapterPromptProps } from '../../adapters/types';
import type { FeedbackStatus, IPromptOptions } from '../../core/types';
import { pickDefined } from '../../utils/pickDefined';

/**
 * AdapterPrompt props
 */
export interface IAdapterPromptBridgeProps {
  /** Adapter prompt component to render */
  component: ComponentType<IAdapterPromptProps>;
  /** Prompt item options */
  options: IPromptOptions;
  /** Prompt item status */
  status: FeedbackStatus;
  /** Test ID */
  testId: string;
}

/**
 * Renders an adapter prompt with built-in value, validation and error state
 */
export const AdapterPrompt = memo(function AdapterPrompt({
  component: Component,
  options,
  status,
  testId,
}: IAdapterPromptBridgeProps) {
  const [value, setValue] = useState(options.defaultValue ?? '');
  const [error, setError] = useState<string | null>(null);

  const handleValueChange = useCallback((next: string) => {
    setValue(next);
    setError(null);
  }, []);

  const handleConfirm = useCallback(async (): Promise<void> => {
    const validationError = validatePromptValue(value, {
      required: options.required,
      minLength: options.minLength,
      maxLength: options.maxLength,
      pattern: options.pattern,
      validate: options.validate,
    });
    if (validationError !== null) {
      setError(validationError);
      return;
    }
    await options.onConfirm(value);
  }, [value, options]);

  const handleCancel = useCallback(() => {
    options.onCancel?.();
  }, [options]);

  return (
    <Component
      title={options.title}
      inputType={options.inputType ?? 'text'}
      confirmText={options.confirmText ?? 'OK'}
      cancelText={options.cancelText ?? 'Cancel'}
      value={value}
      onValueChange={handleValueChange}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
      status={status}
      testId={testId}
      {...(options.description !== undefined && { message: options.description })}
      {...(options.placeholder !== undefined && { placeholder: options.placeholder })}
      {...(options.defaultValue !== undefined && { defaultValue: options.defaultValue })}
      {...(error !== null && { error })}
      {...(options.className !== undefined && { className: options.className })}
      {...(options.style !== undefined && { style: options.style })}
      {...pickDefined(options, ['label', 'icon', 'rows', 'autoFocus', 'selectOnFocus', 'maxLength', 'required'])}
    />
  );
});

AdapterPrompt.displayName = 'AdapterPrompt';
