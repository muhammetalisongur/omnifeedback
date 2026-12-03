/**
 * OmniFeedback Tailwind CSS preset (Tailwind v3).
 *
 * Adds the keyframes, animations, z-index scale and helpers that the
 * OmniFeedback components use. Use it when your app compiles OmniFeedback's
 * classes with its own Tailwind build instead of importing
 * `omnifeedback/styles.css`:
 *
 *   // tailwind.config.js
 *   import omnifeedback from 'omnifeedback/tailwind-preset';
 *   export default {
 *     presets: [omnifeedback],
 *     content: ['./src/**\/*.{ts,tsx}', './node_modules/omnifeedback/dist/**\/*.js'],
 *   };
 *
 * The shadcn theme preset also expects the shadcn color tokens and the
 * `tailwindcss-animate` plugin, which every shadcn/ui project already has.
 */

/** @type {import('tailwindcss').Config['theme']} */
const theme = {
  extend: {
    keyframes: {
      // Slide animations
      'slide-in-right': {
        '0%': { transform: 'translateX(100%)', opacity: '0' },
        '100%': { transform: 'translateX(0)', opacity: '1' },
      },
      'slide-out-right': {
        '0%': { transform: 'translateX(0)', opacity: '1' },
        '100%': { transform: 'translateX(100%)', opacity: '0' },
      },
      'slide-in-left': {
        '0%': { transform: 'translateX(-100%)', opacity: '0' },
        '100%': { transform: 'translateX(0)', opacity: '1' },
      },
      'slide-out-left': {
        '0%': { transform: 'translateX(0)', opacity: '1' },
        '100%': { transform: 'translateX(-100%)', opacity: '0' },
      },
      'slide-in-top': {
        '0%': { transform: 'translateY(-100%)', opacity: '0' },
        '100%': { transform: 'translateY(0)', opacity: '1' },
      },
      'slide-out-top': {
        '0%': { transform: 'translateY(0)', opacity: '1' },
        '100%': { transform: 'translateY(-100%)', opacity: '0' },
      },
      'slide-in-bottom': {
        '0%': { transform: 'translateY(100%)', opacity: '0' },
        '100%': { transform: 'translateY(0)', opacity: '1' },
      },
      'slide-out-bottom': {
        '0%': { transform: 'translateY(0)', opacity: '1' },
        '100%': { transform: 'translateY(100%)', opacity: '0' },
      },
      // Fade animations
      'fade-in': {
        '0%': { opacity: '0' },
        '100%': { opacity: '1' },
      },
      'fade-out': {
        '0%': { opacity: '1' },
        '100%': { opacity: '0' },
      },
      // Scale animations
      'scale-in': {
        '0%': { transform: 'scale(0.95)', opacity: '0' },
        '100%': { transform: 'scale(1)', opacity: '1' },
      },
      'scale-out': {
        '0%': { transform: 'scale(1)', opacity: '1' },
        '100%': { transform: 'scale(0.95)', opacity: '0' },
      },
      // Spin animation for loading
      spin: {
        from: { transform: 'rotate(0deg)' },
        to: { transform: 'rotate(360deg)' },
      },
      // Pulse animation for skeleton
      pulse: {
        '0%, 100%': { opacity: '1' },
        '50%': { opacity: '0.5' },
      },
      // Shimmer animation for skeleton
      shimmer: {
        '0%': { backgroundPosition: '-200% 0' },
        '100%': { backgroundPosition: '200% 0' },
      },
      // Wave animation for the built-in Skeleton (highlight band sweeps
      // left to right over a 200%-wide gradient)
      'skeleton-wave': {
        '0%': { backgroundPosition: '200% 0' },
        '100%': { backgroundPosition: '-100% 0' },
      },
      // Progress bar indeterminate animation
      'progress-indeterminate': {
        '0%': { transform: 'translateX(-100%)' },
        '100%': { transform: 'translateX(400%)' },
      },
      // Indeterminate bar used by LinearProgress and the adapters
      indeterminate: {
        '0%': { transform: 'translateX(-100%)' },
        '100%': { transform: 'translateX(200%)' },
      },
      // Moving stripes for striped progress bars
      striped: {
        '0%': { backgroundPosition: '1rem 0' },
        '100%': { backgroundPosition: '0 0' },
      },
      // Bounce animation for alerts
      'bounce-in': {
        '0%': { transform: 'scale(0.3)', opacity: '0' },
        '50%': { transform: 'scale(1.05)' },
        '70%': { transform: 'scale(0.9)' },
        '100%': { transform: 'scale(1)', opacity: '1' },
      },
    },
    animation: {
      'slide-in-right': 'slide-in-right 0.2s ease-out',
      'slide-out-right': 'slide-out-right 0.2s ease-in',
      'slide-in-left': 'slide-in-left 0.2s ease-out',
      'slide-out-left': 'slide-out-left 0.2s ease-in',
      'slide-in-top': 'slide-in-top 0.2s ease-out',
      'slide-out-top': 'slide-out-top 0.2s ease-in',
      'slide-in-bottom': 'slide-in-bottom 0.2s ease-out',
      'slide-out-bottom': 'slide-out-bottom 0.2s ease-in',
      'fade-in': 'fade-in 0.2s ease-out',
      'fade-out': 'fade-out 0.2s ease-in',
      'scale-in': 'scale-in 0.2s ease-out',
      'scale-out': 'scale-out 0.2s ease-in',
      spin: 'spin 1s linear infinite',
      pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      shimmer: 'shimmer 2s infinite',
      'skeleton-wave': 'skeleton-wave 1.5s ease-in-out infinite',
      'progress-indeterminate': 'progress-indeterminate 1.5s ease-in-out infinite',
      'bounce-in': 'bounce-in 0.5s ease-out',
      indeterminate: 'indeterminate 1.5s ease-in-out infinite',
      striped: 'striped 1s linear infinite',
    },
    backgroundImage: {
      striped:
        'linear-gradient(45deg, rgba(255,255,255,.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,.15) 50%, rgba(255,255,255,.15) 75%, transparent 75%, transparent)',
    },
    backgroundSize: {
      striped: '1rem 1rem',
    },
    // Same scale as Z_INDEX in src/utils/constants.ts (a test keeps them
    // equal). Low to high: banner < drawer < sheet < modal < popconfirm
    // < confirm = prompt < result < loading < toast, 100 apart.
    zIndex: {
      banner: '9000',
      drawer: '9100',
      sheet: '9200',
      'modal-backdrop': '9299',
      modal: '9300',
      popconfirm: '9400',
      confirm: '9500',
      prompt: '9500',
      result: '9600',
      loading: '9700',
      toast: '9800',
    },
    // Named, because tailwindcss-animate also claims duration-*/ease-*:
    // arbitrary values like duration-[225ms] are ambiguous and emit nothing
    transitionDuration: {
      225: '225ms',
    },
    transitionTimingFunction: {
      'out-back': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      'in-out-back': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    },
  },
};

// Shorthand form, so Node detects `theme` as a named export from ESM
module.exports = { theme };
