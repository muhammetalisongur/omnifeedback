/**
 * shadcn/ui adapter exports
 *
 * Components written with Tailwind CSS in the shadcn/ui design language.
 * They do not use shadcn/ui or Radix UI themselves; colors come from the
 * --of-* CSS variables mapped to shadcn's tokens (bg-primary, border, …).
 */

import type { IFeedbackAdapter } from '../types';

// Component imports
import { ShadcnToast } from './ShadcnToast';
import { ShadcnModal } from './ShadcnModal';
import { ShadcnLoading } from './ShadcnLoading';
import { ShadcnAlert } from './ShadcnAlert';
import { ShadcnProgress } from './ShadcnProgress';
import { ShadcnConfirm } from './ShadcnConfirm';
import { ShadcnBanner } from './ShadcnBanner';
import { ShadcnDrawer } from './ShadcnDrawer';
import { ShadcnPopconfirm } from './ShadcnPopconfirm';
import { ShadcnSkeleton } from './ShadcnSkeleton';
import { ShadcnResult } from './ShadcnResult';
import { ShadcnPrompt } from './ShadcnPrompt';
import { ShadcnSheet } from './ShadcnSheet';
import { ShadcnActionSheet } from './ShadcnActionSheet';

/**
 * shadcn/ui adapter implementation (Tailwind CSS, shadcn/ui look)
 */
export const shadcnAdapter: IFeedbackAdapter = {
  name: 'shadcn',
  version: '1.0.0',

  // Notification Components
  ToastComponent: ShadcnToast,
  BannerComponent: ShadcnBanner,

  // Dialog Components
  ModalComponent: ShadcnModal,
  ConfirmComponent: ShadcnConfirm,
  PromptComponent: ShadcnPrompt,
  DrawerComponent: ShadcnDrawer,
  PopconfirmComponent: ShadcnPopconfirm,

  // Sheet Components
  SheetComponent: ShadcnSheet,
  ActionSheetComponent: ShadcnActionSheet,

  // Feedback Components
  AlertComponent: ShadcnAlert,
  LoadingComponent: ShadcnLoading,
  ProgressComponent: ShadcnProgress,
  SkeletonComponent: ShadcnSkeleton,
  ResultComponent: ShadcnResult,

  // Status Components

  // Utility Functions

  // Every class the components use ships in styles.css (and the Tailwind
  // preset), so there is nothing to inject
  injectStyles: () => undefined,
};

// Re-export individual components for customization
export { ShadcnToast } from './ShadcnToast';
export { ShadcnToastContainer } from './ShadcnToastContainer';
export { ShadcnModal } from './ShadcnModal';
export { ShadcnLoading } from './ShadcnLoading';
export { ShadcnAlert } from './ShadcnAlert';
export { ShadcnProgress } from './ShadcnProgress';
export { ShadcnConfirm } from './ShadcnConfirm';
export { ShadcnBanner } from './ShadcnBanner';
export { ShadcnDrawer } from './ShadcnDrawer';
export { ShadcnPopconfirm } from './ShadcnPopconfirm';
export { ShadcnSkeleton } from './ShadcnSkeleton';
export { ShadcnResult } from './ShadcnResult';
export { ShadcnPrompt } from './ShadcnPrompt';
export { ShadcnSheet } from './ShadcnSheet';
export { ShadcnActionSheet } from './ShadcnActionSheet';
export { ShadcnConnection } from './ShadcnConnection';
