/**
 * Adapter type definitions
 * Defines the interface that all UI library adapters must implement
 *
 * Adapters provide component implementations for different UI libraries.
 * Each adapter must implement all 16 feedback components.
 */

import type { ComponentType, ReactNode, CSSProperties } from 'react';
import type { FeedbackStatus, ToastPosition, ToastAnimation, ButtonVariant, ResultStatus, BannerVariant, IBannerAction, ProgressType } from '../core/types';

// Re-export shared types from core for consumers
export type { ButtonVariant, ResultStatus };

// =============================================================================
// Base Types
// =============================================================================

/**
 * Base props shared across all adapter components
 */
export interface IAdapterBaseProps {
  /** Current feedback status for animation control */
  status: FeedbackStatus;
  /** Additional CSS class names */
  className?: string;
  /** Inline styles */
  style?: CSSProperties;
  /** Test ID for testing */
  testId?: string;
}

/**
 * Feedback variant types
 */
export type FeedbackVariant = 'default' | 'success' | 'error' | 'warning' | 'info';

/**
 * Size variants
 */
export type SizeVariant = 'sm' | 'md' | 'lg';

// =============================================================================
// Toast Adapter Types
// =============================================================================

/**
 * Toast adapter component props
 */
/**
 * Countdown bar of an auto-dismissing toast
 */
export interface IAdapterToastProgress {
  /** Total time in ms the bar takes to empty */
  duration: number;
  /** Freeze the bar (hover / focus loss) */
  paused: boolean;
  /** Edge of the toast the bar sits on */
  position: 'top' | 'bottom';
  /** Custom CSS color; the theme's variant color when omitted */
  color?: string;
}

export interface IAdapterToastProps extends IAdapterBaseProps {
  /** Toast message content */
  message: ReactNode;
  /** Toast title */
  title?: string;
  /** Toast variant */
  variant: FeedbackVariant;
  /** Whether dismissible */
  dismissible: boolean;
  /**
   * Work in progress: render the theme's spinner (marked
   * `data-of-toast-spinner`) in place of the variant icon, unless `icon` is
   * set, and set `aria-busy="true"` on the toast
   */
  loading?: boolean;
  /** Custom icon */
  icon?: ReactNode;
  /** Action button */
  action?: {
    label: string;
    onClick: () => void;
  };
  /** Toast position for animation direction */
  position?: ToastPosition;
  /** Animation type */
  animation?: ToastAnimation;
  /** Dismiss handler */
  onDismiss?: () => void;
  /** Remove handler (after animation) */
  onRemove?: () => void;
  /** Accent border on the leading edge in the variant color */
  showLeftBorder?: boolean;
  /** Color scheme: light card, dark card, or variant-colored background ('auto' is resolved before) */
  theme?: 'light' | 'dark' | 'colored';
  /** Countdown bar; render it with ToastProgressBar when set */
  progress?: IAdapterToastProgress;
}

/**
 * Toast container adapter props
 */
export interface IAdapterToastContainerProps {
  /** Container position */
  position:
    | 'top-left'
    | 'top-center'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-center'
    | 'bottom-right';
  /** Gap between toasts */
  gap: number;
  /** Enable stacked/collapsed mode */
  stacked?: boolean;
  /** Expand stacked toasts on hover (requires stacked=true) */
  expandOnHover?: boolean;
  /** Toast elements */
  children: ReactNode;
}

// =============================================================================
// Modal Adapter Types
// =============================================================================

/**
 * Modal size variants
 */
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

/**
 * Modal scroll behavior
 */
export type ModalScrollBehavior = 'inside' | 'outside';

/**
 * Modal adapter component props
 */
export interface IAdapterModalProps extends IAdapterBaseProps {
  /** Modal title */
  title?: ReactNode;
  /** Modal content */
  content: ReactNode;
  /** Modal size */
  size: ModalSize;
  /** Whether closable */
  closable: boolean;
  /** Close on backdrop click */
  closeOnBackdropClick: boolean;
  /** Close on escape key */
  closeOnEscape: boolean;
  /** Custom header */
  header?: ReactNode;
  /** Custom footer */
  footer?: ReactNode;
  /** Center modal vertically */
  centered: boolean;
  /** Scroll behavior */
  scrollBehavior: ModalScrollBehavior;
  /** Close request handler */
  onRequestClose: () => void;
  /** Lock page scroll while open (default true) */
  preventScroll?: boolean;
  /** CSS selector of the element to focus first */
  initialFocus?: string;
  /** Focus the previously focused element after closing (default true) */
  returnFocus?: boolean;
}

// =============================================================================
// Loading Adapter Types
// =============================================================================

/**
 * Loading spinner type
 */
export type SpinnerType = 'default' | 'dots' | 'bars' | 'ring' | 'pulse';

/**
 * Loading variant
 */
export type LoadingVariant = 'primary' | 'secondary' | 'white';

/**
 * Loading adapter component props
 */
export interface IAdapterLoadingProps extends IAdapterBaseProps {
  /** Loading message */
  message?: string;
  /** Spinner type */
  spinner: SpinnerType;
  /** Spinner size */
  size: SizeVariant;
  /** Spinner variant */
  variant: LoadingVariant;
  /** Whether fullscreen */
  fullscreen: boolean;
  /** Backdrop opacity */
  backdropOpacity: number;
  /** Blur the page behind the overlay */
  blur?: boolean;
  /** Blur radius, CSS length (default '4px') */
  blurAmount?: string;
  /** Show a cancel button */
  cancellable?: boolean;
  /** Cancel button label (default 'Cancel') */
  cancelText?: string;
  /** Cancel button handler */
  onCancel?: () => void;
}

// =============================================================================
// Alert Adapter Types
// =============================================================================

/**
 * Alert action button
 */
export interface IAlertAction {
  /** Button label */
  label: string;
  /** Click handler */
  onClick: () => void;
  /** Button variant */
  variant?: ButtonVariant;
}

/**
 * Alert adapter component props
 */
export interface IAdapterAlertProps extends IAdapterBaseProps {
  /** Alert message */
  message: ReactNode;
  /** Alert title */
  title?: string;
  /** Alert variant */
  variant: FeedbackVariant;
  /** Whether dismissible */
  dismissible: boolean;
  /** Custom icon */
  icon?: ReactNode;
  /** Hide icon */
  hideIcon?: boolean;
  /** Action buttons */
  actions?: IAlertAction[];
  /** Dismiss handler */
  onRequestDismiss?: () => void;
  /** Draw a border around the alert */
  bordered?: boolean;
  /** Use a stronger, filled background */
  filled?: boolean;
}

// =============================================================================
// Progress Adapter Types
// =============================================================================

/**
 * Progress variant
 */
export type ProgressVariant = 'default' | 'info' | 'success' | 'warning' | 'error';

/**
 * Progress adapter component props
 */
export interface IAdapterProgressProps extends IAdapterBaseProps {
  /** Current value */
  value: number;
  /** Maximum value */
  max: number;
  /** Progress label */
  label?: string;
  /** Show percentage */
  showPercentage: boolean;
  /** Progress variant */
  variant: ProgressVariant;
  /** Indeterminate mode */
  indeterminate: boolean;
  /** Progress size */
  size: SizeVariant;
  /** Bar or ring (default 'linear') */
  type?: ProgressType;
  /** Animate the stripes (with striped) */
  animated?: boolean;
  /** Diagonal stripes on the fill */
  striped?: boolean;
  /** Custom CSS color of the fill */
  color?: string;
}

// =============================================================================
// Confirm Adapter Types
// =============================================================================

/**
 * Confirm button variant
 */
export type ConfirmVariant = 'primary' | 'danger';

/**
 * Confirm adapter component props
 */
export interface IAdapterConfirmProps extends IAdapterBaseProps {
  /** Confirm message */
  message: ReactNode;
  /** Confirm title */
  title: string;
  /** Confirm button text */
  confirmText: string;
  /** Cancel button text */
  cancelText: string;
  /** Confirm button variant */
  confirmVariant: ConfirmVariant;
  /** Custom icon */
  icon?: ReactNode;
  /** Confirm handler */
  onConfirm: () => void | Promise<void>;
  /** Cancel handler */
  onCancel: () => void;
  /** Show the confirm button in its loading state from the start */
  confirmLoading?: boolean;
}

// =============================================================================
// Banner Adapter Types
// =============================================================================

/**
 * Banner position
 */
export type BannerPosition = 'top' | 'bottom';

/**
 * Banner adapter component props
 */
export interface IAdapterBannerProps extends IAdapterBaseProps {
  /** Banner message */
  message: ReactNode;
  /** Banner title */
  title?: string;
  /** Banner variant */
  variant: BannerVariant;
  /** Banner position */
  position: BannerPosition;
  /** Whether dismissible */
  dismissible: boolean;
  /** Custom icon */
  icon?: ReactNode;
  /** Action buttons, in order */
  actions?: IBannerAction[];
  /** Hide the icon */
  hideIcon?: boolean;
  /** Stick to the viewport edge while the page scrolls (default true in the built-in banner) */
  sticky?: boolean;
  /** Span the full width (true) or a centered max-width column (false) */
  fullWidth?: boolean;
  /** Center the content */
  centered?: boolean;
  /** Dismiss handler */
  onDismiss?: () => void;
}

// =============================================================================
// Drawer Adapter Types
// =============================================================================

/**
 * Drawer placement
 */
export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom';

/**
 * Drawer size
 */
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

/**
 * Drawer adapter component props
 */
export interface IAdapterDrawerProps extends IAdapterBaseProps {
  /** Drawer title */
  title?: ReactNode;
  /** Drawer content */
  content: ReactNode;
  /** Drawer placement */
  placement: DrawerPlacement;
  /** Drawer size */
  size: DrawerSize;
  /** Whether closable */
  closable: boolean;
  /** Close on backdrop click */
  closeOnBackdropClick: boolean;
  /** Close on escape key */
  closeOnEscape: boolean;
  /** Custom header */
  header?: ReactNode;
  /** Custom footer */
  footer?: ReactNode;
  /** Close request handler */
  onRequestClose: () => void;
  /** Size as a CSS length or px number; overrides size */
  customSize?: string | number;
  /** Dim the page behind the drawer (default true) */
  overlay?: boolean;
  /** Overlay opacity 0-1 (default 0.5) */
  overlayOpacity?: number;
  /** CSS selector of the element to focus when the drawer opens */
  initialFocus?: string;
  /** Focus the previously focused element after closing (default true) */
  returnFocus?: boolean;
  /** Lock page scroll while open (default true) */
  preventScroll?: boolean;
}

// =============================================================================
// Popconfirm Adapter Types
// =============================================================================

/**
 * Popconfirm placement
 */
export type PopconfirmPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end';

/**
 * Popconfirm adapter component props
 */
export interface IAdapterPopconfirmProps extends IAdapterBaseProps {
  /** Popconfirm message */
  message: ReactNode;
  /** Popconfirm title */
  title?: string;
  /** Confirm button text */
  confirmText: string;
  /** Cancel button text */
  cancelText: string;
  /** Confirm button variant */
  confirmVariant: ConfirmVariant;
  /** Custom icon */
  icon?: ReactNode;
  /** Placement relative to trigger */
  placement: PopconfirmPlacement;
  /** Trigger element ref */
  triggerRef: React.RefObject<HTMLElement | null>;
  /** Confirm handler */
  onConfirm: () => void | Promise<void>;
  /** Cancel handler */
  onCancel: () => void;
  /** Draw an arrow pointing at the trigger (default true) */
  showArrow?: boolean;
  /** Gap to the trigger in px (default 8) */
  offset?: number;
  /** Cancel on a click outside (default true) */
  closeOnClickOutside?: boolean;
}

// =============================================================================
// Skeleton Adapter Types
// =============================================================================

/**
 * Skeleton shape
 */
export type SkeletonShape = 'text' | 'circle' | 'rectangle' | 'avatar' | 'button' | 'card';

/**
 * Skeleton adapter component props
 */
export interface IAdapterSkeletonProps extends IAdapterBaseProps {
  /** Skeleton shape */
  shape: SkeletonShape;
  /** Width (CSS value) */
  width?: string | number;
  /** Height (CSS value) */
  height?: string | number;
  /** Number of lines (for text shape) */
  lines?: number;
  /** Enable animation */
  animate: boolean;
  /** Animation type */
  animationType: 'pulse' | 'wave' | 'none';
  /** Bone color (CSS color); the theme's own color when omitted */
  baseColor?: string;
  /** Color of the wave's sweeping highlight (CSS color); wave only */
  highlightColor?: string;
  /** Animation length in ms; the theme's own timing when omitted */
  duration?: number;
}

// =============================================================================
// Result Adapter Types
// =============================================================================

// ResultStatus imported and re-exported from core (see top of file)

/**
 * Result action button
 */
export interface IResultAction {
  /** Button label */
  label: string;
  /** Click handler */
  onClick: () => void;
  /** Button variant */
  variant?: ButtonVariant;
  /** Show a spinner in place of the icon; disables the button unless `disabled` is set */
  loading?: boolean;
  /** Disabled state; when set it decides, even while loading */
  disabled?: boolean;
  /** Icon shown before the label */
  icon?: ReactNode;
}

/**
 * Result size: spacing and text size of the result
 */
export type AdapterResultSize = 'sm' | 'md' | 'lg';

/**
 * Result adapter component props
 */
export interface IAdapterResultProps extends IAdapterBaseProps {
  /** Result status */
  resultStatus: ResultStatus;
  /** Result title */
  title: ReactNode;
  /** Result subtitle */
  subtitle?: ReactNode;
  /** Custom icon */
  icon?: ReactNode;
  /** Extra content below subtitle */
  extra?: ReactNode;
  /** Action buttons */
  actions?: IResultAction[];
  /** Spacing and text size (default 'md') */
  size?: AdapterResultSize;
}

// =============================================================================
// Prompt Adapter Types
// =============================================================================

/**
 * Prompt input type
 */
export type PromptInputType = 'text' | 'textarea' | 'email' | 'number' | 'password' | 'tel' | 'url';

/**
 * Prompt adapter component props
 */
export interface IAdapterPromptProps extends IAdapterBaseProps {
  /** Prompt title */
  title: string;
  /** Prompt message */
  message?: ReactNode;
  /** Input type */
  inputType: PromptInputType;
  /** Input placeholder */
  placeholder?: string;
  /** Default value */
  defaultValue?: string;
  /** Confirm button text */
  confirmText: string;
  /** Cancel button text */
  cancelText: string;
  /** Validation function */
  validate?: (value: string) => string | null | Promise<string | null>;
  /** Current input value */
  value: string;
  /** Value change handler */
  onValueChange: (value: string) => void;
  /** Current error message */
  error?: string;
  /** Confirm handler */
  onConfirm: () => void | Promise<void>;
  /** Cancel handler */
  onCancel: () => void;
  /** Label above the input */
  label?: string;
  /** Icon next to the title */
  icon?: ReactNode;
  /** Rows of a textarea (default 4) */
  rows?: number;
  /** Focus the input when shown (default true) */
  autoFocus?: boolean;
  /** Select the default value when focused */
  selectOnFocus?: boolean;
  /** Maximum length, also set on the input */
  maxLength?: number;
  /** Mark the input as required */
  required?: boolean;
}

// =============================================================================
// Sheet Adapter Types
// =============================================================================

/**
 * Sheet adapter component props
 */
export interface IAdapterSheetProps extends IAdapterBaseProps {
  /** Sheet title (any React node; themes label the dialog with it) */
  title?: ReactNode;
  /** Sheet content */
  content: ReactNode;
  /** Snap points (percentages) */
  snapPoints: number[];
  /** Default snap point index */
  defaultSnapPoint: number;
  /** Close on backdrop click */
  closeOnBackdropClick: boolean;
  /** Show drag handle */
  showHandle: boolean;
  /** Current snap index */
  currentSnapIndex: number;
  /** Snap change handler */
  onSnapChange?: (index: number) => void;
  /** Close request handler */
  onRequestClose: () => void;
  /** Close on Escape (default true) */
  closeOnEscape?: boolean;
  /**
   * Drag distance, in percent of the viewport height, past which a drag
   * moves the sheet down a snap point or closes it (theme default: 50px)
   */
  dismissThreshold?: number;
  /** Drag velocity in px/ms past which a drag moves the sheet down or closes it (default 0.5) */
  dismissVelocity?: number;
}

/**
 * Action sheet item
 */
export interface IActionSheetItem {
  /** Unique key */
  key: string;
  /** Item label */
  label: ReactNode;
  /** Item icon */
  icon?: ReactNode;
  /** Whether destructive (red) */
  destructive?: boolean;
  /** Whether disabled */
  disabled?: boolean;
}

/**
 * Action sheet adapter component props
 */
export interface IAdapterActionSheetProps extends IAdapterBaseProps {
  /** Sheet title */
  title?: string;
  /** Description text */
  description?: string;
  /** Action items */
  actions: IActionSheetItem[];
  /** Show cancel button */
  showCancel: boolean;
  /** Cancel button text */
  cancelText: string;
  /** Selection handler */
  onSelect: (key: string | null) => void;
}

// =============================================================================
// Connection Adapter Types
// =============================================================================

/**
 * Connection status indicator adapter props
 */
export interface IAdapterConnectionProps extends IAdapterBaseProps {
  /** Whether online */
  isOnline: boolean;
  /** Offline message */
  offlineMessage: string;
  /** Online message */
  onlineMessage: string;
  /** Show indicator */
  showIndicator: boolean;
}

// =============================================================================
// Complete Adapter Interface
// =============================================================================

/**
 * Complete feedback adapter interface
 *
 * Each UI library adapter must implement all component types.
 * Components receive standardized props and render using their library's components.
 *
 * @example
 * ```typescript
 * const myAdapter: IFeedbackAdapter = {
 *   name: 'my-adapter',
 *   version: '1.0.0',
 *   ToastComponent: MyToast,
 *   // ... other components
 * };
 * ```
 */
export interface IFeedbackAdapter {
  /** Adapter name for identification */
  name: string;

  /** Adapter version */
  version: string;

  // -------------------------------------------------------------------------
  // Notification Components
  // -------------------------------------------------------------------------

  /** Toast notification component */
  ToastComponent: ComponentType<IAdapterToastProps>;

  /** Banner notification component */
  BannerComponent: ComponentType<IAdapterBannerProps>;

  // -------------------------------------------------------------------------
  // Dialog Components
  // -------------------------------------------------------------------------

  /** Modal dialog component */
  ModalComponent: ComponentType<IAdapterModalProps>;

  /** Confirm dialog component */
  ConfirmComponent: ComponentType<IAdapterConfirmProps>;

  /** Prompt dialog component */
  PromptComponent: ComponentType<IAdapterPromptProps>;

  /** Drawer panel component */
  DrawerComponent: ComponentType<IAdapterDrawerProps>;

  /** Popconfirm component */
  PopconfirmComponent: ComponentType<IAdapterPopconfirmProps>;

  // -------------------------------------------------------------------------
  // Sheet Components
  // -------------------------------------------------------------------------

  /** Bottom sheet component */
  SheetComponent: ComponentType<IAdapterSheetProps>;

  /** Action sheet component */
  ActionSheetComponent: ComponentType<IAdapterActionSheetProps>;

  // -------------------------------------------------------------------------
  // Feedback Components
  // -------------------------------------------------------------------------

  /** Alert component */
  AlertComponent: ComponentType<IAdapterAlertProps>;

  /** Loading indicator component */
  LoadingComponent: ComponentType<IAdapterLoadingProps>;

  /** Progress indicator component */
  ProgressComponent: ComponentType<IAdapterProgressProps>;

  /** Skeleton loader component */
  SkeletonComponent: ComponentType<IAdapterSkeletonProps>;

  /** Result page component */
  ResultComponent: ComponentType<IAdapterResultProps>;

  // -------------------------------------------------------------------------
  // Utility Functions
  // -------------------------------------------------------------------------

  /**
   * Inject required styles into document
   * Called once when adapter is initialized
   */
  injectStyles: () => void;
}

// =============================================================================
// Re-exports for convenience
// =============================================================================

export type {
  FeedbackStatus,
} from '../core/types';
