/**
 * Prompt input validation, shared by the built-in Prompt and adapter prompts
 */

/**
 * Validation rules of a prompt input
 */
export interface IPromptValidationRules {
  /** Value must not be empty or whitespace */
  required?: boolean | undefined;
  /** Minimum length */
  minLength?: number | undefined;
  /** Maximum length */
  maxLength?: number | undefined;
  /** Pattern the value must match */
  pattern?: RegExp | undefined;
  /** Custom validation: return true when valid, or an error message */
  validate?: ((value: string) => string | true) | undefined;
}

/**
 * Validates a prompt value against its rules, in order: required,
 * minLength, maxLength, pattern, custom validate.
 *
 * @param value - Current input value
 * @param rules - Validation rules
 * @returns Error message, or null when the value is valid
 */
export function validatePromptValue(value: string, rules: IPromptValidationRules): string | null {
  const { required, minLength, maxLength, pattern, validate } = rules;

  if (required && !value.trim()) {
    return 'This field is required';
  }

  if (minLength !== undefined && value.length < minLength) {
    return `Must be at least ${String(minLength)} characters`;
  }

  if (maxLength !== undefined && value.length > maxLength) {
    return `Must be at most ${String(maxLength)} characters`;
  }

  if (pattern && !pattern.test(value)) {
    return 'Invalid format';
  }

  if (validate) {
    const result = validate(value);
    if (result !== true) {
      return result;
    }
  }

  return null;
}
