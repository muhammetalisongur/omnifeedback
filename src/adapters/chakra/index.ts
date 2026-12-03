/**
 * Chakra-style theme exports
 *
 * A Tailwind CSS theme that imitates Chakra UI's look (colors, radii,
 * overlays). It does not use or require the Chakra UI library.
 */

import type { IFeedbackAdapter } from '../types';

// Component imports
import { ChakraToast } from './ChakraToast';
import { ChakraModal } from './ChakraModal';
import { ChakraLoading } from './ChakraLoading';
import { ChakraAlert } from './ChakraAlert';
import { ChakraProgress } from './ChakraProgress';
import { ChakraConfirm } from './ChakraConfirm';
import { ChakraBanner } from './ChakraBanner';
import { ChakraDrawer } from './ChakraDrawer';
import { ChakraPopconfirm } from './ChakraPopconfirm';
import { ChakraSkeleton } from './ChakraSkeleton';
import { ChakraResult } from './ChakraResult';
import { ChakraPrompt } from './ChakraPrompt';
import { ChakraSheet } from './ChakraSheet';
import { ChakraActionSheet } from './ChakraActionSheet';

/**
 * Chakra-style adapter implementation
 * Tailwind classes plus a few injected rules for what Tailwind cannot express
 */
export const chakraAdapter: IFeedbackAdapter = {
  name: 'chakra',
  version: '1.0.0',

  // Notification Components
  ToastComponent: ChakraToast,
  BannerComponent: ChakraBanner,

  // Dialog Components
  ModalComponent: ChakraModal,
  ConfirmComponent: ChakraConfirm,
  PromptComponent: ChakraPrompt,
  DrawerComponent: ChakraDrawer,
  PopconfirmComponent: ChakraPopconfirm,

  // Sheet Components
  SheetComponent: ChakraSheet,
  ActionSheetComponent: ChakraActionSheet,

  // Feedback Components
  AlertComponent: ChakraAlert,
  LoadingComponent: ChakraLoading,
  ProgressComponent: ChakraProgress,
  SkeletonComponent: ChakraSkeleton,
  ResultComponent: ChakraResult,

  // Status Components

  // Utility Functions

  injectStyles: () => {
    if (typeof document === 'undefined') {return;}

    const styleId = 'omnifeedback-chakra-styles';
    if (document.getElementById(styleId)) {return;}

    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      /* Indeterminate progress bar (ChakraProgress) */
      @keyframes chakra-progress-indeterminate {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(200%); }
      }

      .chakra-progress-indeterminate {
        animation: chakra-progress-indeterminate 1.5s ease-in-out infinite;
      }

      /* Skeleton wave (ChakraSkeleton) */
      @keyframes chakra-skeleton-wave {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }

      .chakra-skeleton-wave {
        background: linear-gradient(
          90deg,
          transparent 0%,
          rgba(255, 255, 255, 0.3) 50%,
          transparent 100%
        );
        background-size: 200% 100%;
        animation: chakra-skeleton-wave 1.5s ease-in-out infinite;
      }

      /* Modal and sheet overlay z-index (ChakraModal, ChakraSheet, ChakraActionSheet) */
      .chakra-modal-overlay {
        z-index: 1400;
      }

      /* Focus ring on buttons and inputs (Chakra blue.500) */
      .chakra-btn:focus-visible,
      .chakra-input:focus-visible {
        outline: 2px solid #3182ce;
        outline-offset: 2px;
      }
    `;
    document.head.appendChild(style);

  },
};

// Re-export individual components for customization
export { ChakraToast } from './ChakraToast';
export { ChakraToastContainer } from './ChakraToastContainer';
export { ChakraModal } from './ChakraModal';
export { ChakraLoading } from './ChakraLoading';
export { ChakraAlert } from './ChakraAlert';
export { ChakraProgress } from './ChakraProgress';
export { ChakraConfirm } from './ChakraConfirm';
export { ChakraBanner } from './ChakraBanner';
export { ChakraDrawer } from './ChakraDrawer';
export { ChakraPopconfirm } from './ChakraPopconfirm';
export { ChakraSkeleton } from './ChakraSkeleton';
export { ChakraResult } from './ChakraResult';
export { ChakraPrompt } from './ChakraPrompt';
export { ChakraSheet } from './ChakraSheet';
export { ChakraActionSheet } from './ChakraActionSheet';
export { ChakraConnection } from './ChakraConnection';

// Export version for compatibility checks
export const CHAKRA_ADAPTER_VERSION = '1.0.0';
