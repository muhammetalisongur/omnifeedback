/**
 * Hooks module exports
 * Contains all React hooks for feedback management
 */

// Main feedback hook - combines all hooks
export { useFeedback } from './useFeedback';
export type { IUseFeedbackReturn, IUseFeedbackOptions } from './useFeedback';

// Individual component hooks
export { useToast } from './useToast';
export type { IUseToastReturn, IToastPromiseOptions } from './useToast';
export { useModal } from './useModal';
export type { IUseModalReturn } from './useModal';

// Loading hook
export { useLoading } from './useLoading';
export type { IUseLoadingReturn } from './useLoading';

// Alert hook
export { useAlert } from './useAlert';
export type { IUseAlertReturn, IAlertItem } from './useAlert';

// Progress hook
export { useProgress } from './useProgress';
export type { IUseProgressReturn, IProgressItem } from './useProgress';

// Confirm hook
export { useConfirm } from './useConfirm';
export type { IUseConfirmReturn, IConfirmShowOptions } from './useConfirm';

// Banner hook
export { useBanner } from './useBanner';
export type { IUseBannerReturn, IBannerItem } from './useBanner';

// Drawer hook
export { useDrawer } from './useDrawer';
export type { IUseDrawerReturn, IDrawerItem } from './useDrawer';

// Popconfirm hook
export { usePopconfirm } from './usePopconfirm';
export type { IUsePopconfirmReturn, IPopconfirmItem, IPopconfirmShowOptions } from './usePopconfirm';

// Overlay building blocks for custom adapters and custom overlays: a
// component that uses them joins the same Escape stack (only the topmost
// layer closes) and focus-trap stack as the library's own overlays
export { useEscapeLayer } from './useEscapeLayer';
export { useFocusTrap } from './useFocusTrap';
export type { IFocusTrapOptions } from './useFocusTrap';
export { useScrollLock, getActiveScrollLocks, resetScrollLockState } from './useScrollLock';
// Skeleton hook
export { useSkeleton } from './useSkeleton';
export type { IUseSkeletonReturn, ISkeletonItem } from './useSkeleton';

// Result hook
export { useResult } from './useResult';
export type { IUseResultReturn, IResultItem, IResultShowOptions } from './useResult';

// Connection hook
export { useConnection } from './useConnection';
export type { IUseConnectionReturn, QueuedAction } from './useConnection';

// Prompt hook
export { usePrompt } from './usePrompt';
export type { IUsePromptReturn, IPromptShowOptions } from './usePrompt';

// Sheet hook
export { useSheet } from './useSheet';
export type {
  IUseSheetReturn,
  ISheetShowOptions,
  IActionSheetOptions,
  ISheetConfirmOptions,
  ISheetItem,
} from './useSheet';

// Adapter hook
export { useAdapter } from './useAdapter';
export type { IUseAdapterReturn } from './useAdapter';

// Drag hook
export { useDrag } from './useDrag';
export type { IDragState, IUseDragOptions, IUseDragReturn } from './useDrag';
