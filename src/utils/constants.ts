/**
 * Global constants for OmniFeedback
 * Centralized values for z-index, durations, and other settings
 */

/**
 * The z-index scale of every OmniFeedback layer, low to high.
 *
 * Each container renders its items inside a positioned wrapper with one of
 * these values, so a theme's own z-index classes only order elements inside
 * that layer and can never move it above or below another layer. Layers are
 * 100 apart; stacked items of one layer (drawers, sheets, modals, results)
 * add their stack index.
 *
 * Use it to place your own overlays relative to OmniFeedback, for example
 * `zIndex: Z_INDEX.MODAL - 1` for an element just below modals. The Tailwind
 * preset (`z-banner` ... `z-toast`) and the `--of-z-*` CSS variables use the
 * same values.
 *
 * Order: BANNER < DRAWER < SHEET < MODAL < POPCONFIRM < CONFIRM = PROMPT
 * < RESULT < LOADING < TOAST. Toasts stay visible above everything,
 * including a loading overlay.
 */
export const Z_INDEX = {
  /** Banners at the top or bottom edge */
  BANNER: 9000,
  /** Drawers (+ stack index) */
  DRAWER: 9100,
  /** Bottom sheets and action sheets (+ stack index), above drawers */
  SHEET: 9200,
  /** Modals (+ stack index), above drawers and sheets that open them */
  MODAL: 9300,
  /** Popconfirms, above modals they are anchored in */
  POPCONFIRM: 9400,
  /** Confirm dialogs, above every surface that can ask for confirmation */
  CONFIRM: 9500,
  /** Prompt dialogs, the same layer as confirm dialogs */
  PROMPT: 9500,
  /** Result overlays (+ stack index), above the flows that trigger them */
  RESULT: 9600,
  /** Loading overlays, above everything except toasts */
  LOADING: 9700,
  /** Toast notifications, the topmost layer */
  TOAST: 9800,
} as const;

/**
 * Name of a layer in the z-index scale
 */
export type ZIndexLayer = keyof typeof Z_INDEX;

/**
 * Default animation durations in milliseconds
 */
export const DURATIONS = {
  /** Very fast animations (hover effects) */
  FAST: 100,
  /** Standard transition duration */
  NORMAL: 200,
  /** Slower animations (modals, complex transitions) */
  SLOW: 300,
  /** Enter animation duration */
  ENTER: 200,
  /** Exit animation duration */
  EXIT: 150,
  /** Toast default display duration */
  TOAST_DEFAULT: 4000,
} as const;

/**
 * Default positions
 */
export const POSITIONS = {
  TOAST_DEFAULT: 'top-right',
} as const;

/**
 * Maximum visible items per type
 */
export const MAX_VISIBLE = {
  TOAST: 5,
  MODAL: 1,
  LOADING: 3,
  ALERT: 5,
  PROGRESS: 3,
  CONFIRM: 1,
  BANNER: 1,
  DRAWER: 1,
  POPCONFIRM: 1,
  PROMPT: 1,
  SHEET: 1,
} as const;

/**
 * Default toast container settings
 */
export const TOAST_DEFAULTS = {
  /** Gap between toasts in pixels */
  GAP: 12,
  /** Visible peek per background toast in card-stack mode (px) */
  STACK_PEEK: 10,
  /** Scale reduction per toast in card-stack mode (e.g., 0.05 = 5% per step) */
  STACK_SCALE_STEP: 0.05,
  /** Opacity reduction per toast in card-stack mode */
  STACK_OPACITY_STEP: 0.08,
  /** Fallback height for first render before ref measurement (px) */
  STACK_FALLBACK_HEIGHT: 64,
  /** Default animation type */
  ANIMATION: 'slide' as const,
  /** Default theme */
  THEME: 'colored' as const,
  /** Default progress bar position */
  PROGRESS_POSITION: 'bottom' as const,
} as const;

