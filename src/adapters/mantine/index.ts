/**
 * Mantine adapter exports
 * Provides integration with Mantine UI components and design system
 *
 * This adapter uses Mantine CSS variables for consistent theming.
 */

import type { IFeedbackAdapter } from '../types';

// Component imports
import { MantineToast } from './MantineToast';
import { MantineToastContainer } from './MantineToastContainer';
import { MantineModal } from './MantineModal';
import { MantineLoading } from './MantineLoading';
import { MantineAlert } from './MantineAlert';
import { MantineProgress } from './MantineProgress';
import { MantineConfirm } from './MantineConfirm';
import { MantineBanner } from './MantineBanner';
import { MantineDrawer } from './MantineDrawer';
import { MantinePopconfirm } from './MantinePopconfirm';
import { MantineSkeleton } from './MantineSkeleton';
import { MantineResult } from './MantineResult';
import { MantinePrompt } from './MantinePrompt';
import { MantineSheet } from './MantineSheet';
import { MantineActionSheet } from './MantineActionSheet';
import { MantineConnection } from './MantineConnection';

/**
 * Mantine adapter version
 */
export const MANTINE_ADAPTER_VERSION = '1.0.0';

/**
 * Mantine adapter implementation
 * Uses Mantine CSS variables for theming
 */
export const mantineAdapter: IFeedbackAdapter = {
  name: 'mantine',
  version: MANTINE_ADAPTER_VERSION,

  // Notification Components
  ToastComponent: MantineToast,
  ToastContainerComponent: MantineToastContainer,
  BannerComponent: MantineBanner,

  // Dialog Components
  ModalComponent: MantineModal,
  ConfirmComponent: MantineConfirm,
  PromptComponent: MantinePrompt,
  DrawerComponent: MantineDrawer,
  PopconfirmComponent: MantinePopconfirm,

  // Sheet Components
  SheetComponent: MantineSheet,
  ActionSheetComponent: MantineActionSheet,

  // Feedback Components
  AlertComponent: MantineAlert,
  LoadingComponent: MantineLoading,
  ProgressComponent: MantineProgress,
  SkeletonComponent: MantineSkeleton,
  ResultComponent: MantineResult,

  // Status Components
  ConnectionComponent: MantineConnection,

  // Utility Functions
  isDarkMode: () => {
    if (typeof document === 'undefined') {return false;}
    return (
      document.documentElement.getAttribute('data-mantine-color-scheme') === 'dark' ||
      document.documentElement.classList.contains('dark') ||
      window.matchMedia('(prefers-color-scheme: dark)').matches
    );
  },

  injectStyles: () => {
    if (typeof document === 'undefined') {return;}

    const styleId = 'omnifeedback-mantine-styles';
    if (document.getElementById(styleId)) {return;}

    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      /* Indeterminate progress animation */
      @keyframes indeterminate {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(200%); }
      }

      /* Shimmer animation for skeletons */
      @keyframes shimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }

      .animate-indeterminate {
        animation: indeterminate 1.5s ease-in-out infinite;
      }

      .animate-shimmer {
        background: linear-gradient(
          90deg,
          transparent 0%,
          rgba(255, 255, 255, 0.2) 50%,
          transparent 100%
        );
        background-size: 200% 100%;
        animation: shimmer 1.5s ease-in-out infinite;
      }

      /*
       * Mantine CSS variable fallbacks (Mantine v7 defaults). :where() keeps
       * them at zero specificity, so a real Mantine theme always wins; without
       * Mantine, the theme still gets its colors, font and z-index scale.
       */
      :where(:root) {
        --mantine-font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji';
        --mantine-z-index-app: 100;
        --mantine-z-index-modal: 200;
        --mantine-z-index-popover: 300;
        --mantine-z-index-overlay: 400;
        --mantine-color-dark-0: #C9C9C9;
        --mantine-color-dark-1: #b8b8b8;
        --mantine-color-dark-2: #828282;
        --mantine-color-dark-3: #696969;
        --mantine-color-dark-4: #424242;
        --mantine-color-dark-5: #3b3b3b;
        --mantine-color-dark-6: #2e2e2e;
        --mantine-color-dark-7: #242424;
        --mantine-color-dark-8: #1f1f1f;
        --mantine-color-dark-9: #141414;
        --mantine-color-gray-0: #f8f9fa;
        --mantine-color-gray-1: #f1f3f5;
        --mantine-color-gray-2: #e9ecef;
        --mantine-color-gray-3: #dee2e6;
        --mantine-color-gray-4: #ced4da;
        --mantine-color-gray-5: #adb5bd;
        --mantine-color-gray-6: #868e96;
        --mantine-color-gray-7: #495057;
        --mantine-color-gray-8: #343a40;
        --mantine-color-gray-9: #212529;
        --mantine-color-red-0: #fff5f5;
        --mantine-color-red-1: #ffe3e3;
        --mantine-color-red-2: #ffc9c9;
        --mantine-color-red-3: #ffa8a8;
        --mantine-color-red-4: #ff8787;
        --mantine-color-red-5: #ff6b6b;
        --mantine-color-red-6: #fa5252;
        --mantine-color-red-7: #f03e3e;
        --mantine-color-red-8: #e03131;
        --mantine-color-red-9: #c92a2a;
        --mantine-color-green-0: #ebfbee;
        --mantine-color-green-1: #d3f9d8;
        --mantine-color-green-2: #b2f2bb;
        --mantine-color-green-3: #8ce99a;
        --mantine-color-green-4: #69db7c;
        --mantine-color-green-5: #51cf66;
        --mantine-color-green-6: #40c057;
        --mantine-color-green-7: #37b24d;
        --mantine-color-green-8: #2f9e44;
        --mantine-color-green-9: #2b8a3e;
        --mantine-color-yellow-0: #fff9db;
        --mantine-color-yellow-1: #fff3bf;
        --mantine-color-yellow-2: #ffec99;
        --mantine-color-yellow-3: #ffe066;
        --mantine-color-yellow-4: #ffd43b;
        --mantine-color-yellow-5: #fcc419;
        --mantine-color-yellow-6: #fab005;
        --mantine-color-yellow-7: #f59f00;
        --mantine-color-yellow-8: #f08c00;
        --mantine-color-yellow-9: #e67700;
        --mantine-color-blue-0: #e7f5ff;
        --mantine-color-blue-1: #d0ebff;
        --mantine-color-blue-2: #a5d8ff;
        --mantine-color-blue-3: #74c0fc;
        --mantine-color-blue-4: #4dabf7;
        --mantine-color-blue-5: #339af0;
        --mantine-color-blue-6: #228be6;
        --mantine-color-blue-7: #1c7ed6;
        --mantine-color-blue-8: #1971c2;
        --mantine-color-blue-9: #1864ab;
        --mantine-color-violet-0: #f3f0ff;
        --mantine-color-violet-1: #e5dbff;
        --mantine-color-violet-2: #d0bfff;
        --mantine-color-violet-3: #b197fc;
        --mantine-color-violet-4: #9775fa;
        --mantine-color-violet-5: #845ef7;
        --mantine-color-violet-6: #7950f2;
        --mantine-color-violet-7: #7048e8;
        --mantine-color-violet-8: #6741d9;
        --mantine-color-violet-9: #5f3dc4;
        --mantine-color-cyan-0: #e3fafc;
        --mantine-color-cyan-1: #c5f6fa;
        --mantine-color-cyan-2: #99e9f2;
        --mantine-color-cyan-3: #66d9e8;
        --mantine-color-cyan-4: #3bc9db;
        --mantine-color-cyan-5: #22b8cf;
        --mantine-color-cyan-6: #15aabf;
        --mantine-color-cyan-7: #1098ad;
        --mantine-color-cyan-8: #0c8599;
        --mantine-color-cyan-9: #0b7285;
      }
    `;
    document.head.appendChild(style);

  },

  animations: {
    enter: 'animate-slide-in-right',
    exit: 'animate-slide-out-right',
    duration: 200,
  },
};


// Re-export individual components for customization
export { MantineToast } from './MantineToast';
export { MantineToastContainer } from './MantineToastContainer';
export { MantineModal } from './MantineModal';
export { MantineLoading } from './MantineLoading';
export { MantineAlert } from './MantineAlert';
export { MantineProgress } from './MantineProgress';
export { MantineConfirm } from './MantineConfirm';
export { MantineBanner } from './MantineBanner';
export { MantineDrawer } from './MantineDrawer';
export { MantinePopconfirm } from './MantinePopconfirm';
export { MantineSkeleton } from './MantineSkeleton';
export { MantineResult } from './MantineResult';
export { MantinePrompt } from './MantinePrompt';
export { MantineSheet } from './MantineSheet';
export { MantineActionSheet } from './MantineActionSheet';
export { MantineConnection } from './MantineConnection';
