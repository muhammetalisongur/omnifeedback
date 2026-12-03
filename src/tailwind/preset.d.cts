/**
 * Type declaration for `omnifeedback/tailwind-preset`.
 * Structurally compatible with Tailwind's `Config` (theme.extend only).
 */
declare const omnifeedbackPreset: {
  theme: {
    extend: Record<string, Record<string, unknown>>;
  };
};

export = omnifeedbackPreset;
