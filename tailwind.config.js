import omnifeedbackPreset from './src/tailwind/preset.cjs';
import tailwindcssAnimate from 'tailwindcss-animate';

/**
 * Tailwind config that compiles the shipped stylesheet (dist/styles.css).
 *
 * - No preflight: the stylesheet must not reset the host application.
 *   A small reset scoped to [data-omnifeedback] lives in src/styles/base.css.
 * - Dark mode follows a `.dark` ancestor, or the OS setting unless a `.light`
 *   ancestor opts out.
 * - The shadcn theme's color tokens read --of-* variables (defaults in
 *   base.css), so they do not depend on the host's shadcn variable format.
 *
 * @type {import('tailwindcss').Config}
 */
const token = (name) => `hsl(var(--of-${name}) / <alpha-value>)`;

export default {
  presets: [omnifeedbackPreset],
  content: ['./src/**/*.{ts,tsx}', '!./src/**/*.test.{ts,tsx}'],
  darkMode: [
    'variant',
    ['@media (prefers-color-scheme: dark) { &:not(.light *) }', '&:is(.dark *)'],
  ],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        border: token('border'),
        input: token('input'),
        ring: token('ring'),
        background: token('background'),
        foreground: token('foreground'),
        primary: { DEFAULT: token('primary'), foreground: token('primary-foreground') },
        secondary: { DEFAULT: token('secondary'), foreground: token('secondary-foreground') },
        destructive: { DEFAULT: token('destructive'), foreground: token('destructive-foreground') },
        muted: { DEFAULT: token('muted'), foreground: token('muted-foreground') },
        accent: { DEFAULT: token('accent'), foreground: token('accent-foreground') },
        popover: { DEFAULT: token('popover'), foreground: token('popover-foreground') },
        card: { DEFAULT: token('card'), foreground: token('card-foreground') },
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
