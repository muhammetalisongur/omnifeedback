/**
 * OmniFeedback - Universal React Feedback Management Library
 *
 * Provides Toast, Modal, Loading, Alert, Progress, Confirm, Banner, Drawer,
 * Popconfirm, Skeleton, Empty, Result, Connection, Prompt, and Sheet components
 * through a single unified API with multi-library adapter support.
 *
 * @packageDocumentation
 */

// Core exports
export { VERSION } from './version';
export * from './core';

// Hook exports
export * from './hooks';

// Provider exports
export * from './providers';

// Component exports
export * from './components/Toast';
export * from './components/Modal';
export * from './components/Loading';
export * from './components/Alert';
export * from './components/Progress';
export * from './components/Confirm';
export * from './components/Banner';
export * from './components/Drawer';
export * from './components/Popconfirm';
export * from './components/Skeleton';
export * from './components/Empty';
export * from './components/Result';
export * from './components/Connection';
export * from './components/Prompt';
export * from './components/Sheet';

// Utility exports
export * from './utils';

// Adapter contract, for writing a custom adapter (built-in adapters live in
// the `omnifeedback/adapters/*` entry points)
export type {
  IFeedbackAdapter,
  IAdapterBaseProps,
  IAdapterToastProps,
  IAdapterToastContainerProps,
  IAdapterModalProps,
  IAdapterLoadingProps,
  IAdapterAlertProps,
  IAdapterProgressProps,
  IAdapterConfirmProps,
  IAdapterBannerProps,
  IAdapterDrawerProps,
  IAdapterPopconfirmProps,
  IAdapterSkeletonProps,
  IAdapterResultProps,
  IAdapterPromptProps,
  IAdapterSheetProps,
  IAdapterActionSheetProps,
  IAdapterConnectionProps,
} from './adapters/types';

// Building blocks for custom adapters
export { ToastProgressBar, ProgressRing } from './adapters/shared';
export type { IToastProgressBarProps, IProgressRingProps } from './adapters/shared';
export type { IAdapterToastProgress } from './adapters/types';
