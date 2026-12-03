/**
 * MUI theme exports
 * Material Design look built with Tailwind classes; it does not use or
 * require the @mui packages.
 */

import type { IFeedbackAdapter } from '../types';

// Component imports
import { MuiToast } from './MuiToast';
import { MuiToastContainer } from './MuiToastContainer';
import { MuiModal } from './MuiModal';
import { MuiLoading } from './MuiLoading';
import { MuiAlert } from './MuiAlert';
import { MuiProgress } from './MuiProgress';
import { MuiConfirm } from './MuiConfirm';
import { MuiBanner } from './MuiBanner';
import { MuiDrawer } from './MuiDrawer';
import { MuiPopconfirm } from './MuiPopconfirm';
import { MuiSkeleton } from './MuiSkeleton';
import { MuiResult } from './MuiResult';
import { MuiPrompt } from './MuiPrompt';
import { MuiSheet } from './MuiSheet';
import { MuiActionSheet } from './MuiActionSheet';
import { MuiConnection } from './MuiConnection';

// Adapter version
export const MUI_ADAPTER_VERSION = '1.0.0';

/**
 * Inject the CSS the MUI theme needs beyond Tailwind: the indeterminate
 * progress and skeleton wave keyframes
 */
function injectStyles(): void {
  if (typeof document === 'undefined') {return;}

  const styleId = 'mui-adapter-styles';
  if (document.getElementById(styleId)) {return;}

  const styleSheet = document.createElement('style');
  styleSheet.id = styleId;
  styleSheet.textContent = `
    /* MUI Adapter Custom Animations */

    /* Indeterminate progress animation */
    @keyframes mui-indeterminate {
      0% {
        left: -35%;
        right: 100%;
      }
      60% {
        left: 100%;
        right: -90%;
      }
      100% {
        left: 100%;
        right: -90%;
      }
    }

    /* Wave animation for skeleton */
    @keyframes mui-wave {
      0% {
        transform: translateX(-100%);
      }
      50% {
        transform: translateX(100%);
      }
      100% {
        transform: translateX(100%);
      }
    }

    .animate-mui-indeterminate {
      animation: mui-indeterminate 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite;
    }

    .animate-wave::before {
      animation: mui-wave 1.6s linear 0.5s infinite;
    }
  `;

  document.head.appendChild(styleSheet);
}

/**
 * MUI theme adapter
 * Material Design styled feedback components
 */
export const muiAdapter: IFeedbackAdapter = {
  name: 'mui',
  version: MUI_ADAPTER_VERSION,

  // Notification Components
  ToastComponent: MuiToast,
  BannerComponent: MuiBanner,

  // Dialog Components
  ModalComponent: MuiModal,
  ConfirmComponent: MuiConfirm,
  PromptComponent: MuiPrompt,
  DrawerComponent: MuiDrawer,
  PopconfirmComponent: MuiPopconfirm,

  // Sheet Components
  SheetComponent: MuiSheet,
  ActionSheetComponent: MuiActionSheet,

  // Feedback Components
  AlertComponent: MuiAlert,
  LoadingComponent: MuiLoading,
  ProgressComponent: MuiProgress,
  SkeletonComponent: MuiSkeleton,
  ResultComponent: MuiResult,

  // Status Components

  // Utility Functions
  injectStyles,
};

// Re-export individual components for direct import
export {
  MuiToast,
  MuiToastContainer,
  MuiModal,
  MuiLoading,
  MuiAlert,
  MuiProgress,
  MuiConfirm,
  MuiBanner,
  MuiDrawer,
  MuiPopconfirm,
  MuiSkeleton,
  MuiResult,
  MuiPrompt,
  MuiSheet,
  MuiActionSheet,
  MuiConnection,
};
