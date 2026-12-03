/**
 * Ant Design adapter exports
 *
 * Tailwind components styled after Ant Design's design language. The
 * adapter does not use the antd package itself.
 */

import type { IFeedbackAdapter } from '../types';

// Component imports
import { AntdToast } from './AntdToast';
import { AntdModal } from './AntdModal';
import { AntdLoading } from './AntdLoading';
import { AntdAlert } from './AntdAlert';
import { AntdProgress } from './AntdProgress';
import { AntdConfirm } from './AntdConfirm';
import { AntdBanner } from './AntdBanner';
import { AntdDrawer } from './AntdDrawer';
import { AntdPopconfirm } from './AntdPopconfirm';
import { AntdSkeleton } from './AntdSkeleton';
import { AntdResult } from './AntdResult';
import { AntdPrompt } from './AntdPrompt';
import { AntdSheet } from './AntdSheet';
import { AntdActionSheet } from './AntdActionSheet';

/**
 * Ant Design adapter version
 */
export const ANTD_ADAPTER_VERSION = '1.0.0';

/**
 * Ant Design adapter implementation
 * Provides Ant Design styled feedback components
 */
export const antdAdapter: IFeedbackAdapter = {
  name: 'antd',
  version: ANTD_ADAPTER_VERSION,

  // Notification Components
  ToastComponent: AntdToast,
  BannerComponent: AntdBanner,

  // Dialog Components
  ModalComponent: AntdModal,
  ConfirmComponent: AntdConfirm,
  PromptComponent: AntdPrompt,
  DrawerComponent: AntdDrawer,
  PopconfirmComponent: AntdPopconfirm,

  // Sheet Components
  SheetComponent: AntdSheet,
  ActionSheetComponent: AntdActionSheet,

  // Feedback Components
  AlertComponent: AntdAlert,
  LoadingComponent: AntdLoading,
  ProgressComponent: AntdProgress,
  SkeletonComponent: AntdSkeleton,
  ResultComponent: AntdResult,

  // Status Components

  // Utility Functions

  injectStyles: () => {
    if (typeof document === 'undefined') {return;}

    const styleId = 'omnifeedback-antd-styles';
    if (document.getElementById(styleId)) {return;}

    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      /* Ant Design adapter custom styles */

      /* Indeterminate progress animation */
      @keyframes antd-progress-indeterminate {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(300%); }
      }

      .of-antd-progress-indeterminate {
        animation: antd-progress-indeterminate 1.5s ease-in-out infinite;
      }

      /* Skeleton wave animation */
      @keyframes antd-skeleton-wave {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }

      .of-antd-skeleton-wave {
        background: linear-gradient(
          90deg,
          rgba(190, 190, 190, 0.2) 25%,
          rgba(129, 129, 129, 0.24) 37%,
          rgba(190, 190, 190, 0.2) 63%
        );
        background-size: 400% 100%;
        animation: antd-skeleton-wave 1.4s ease infinite;
      }

      /* Wave on Ant Design's dark surface (same triggers as Tailwind's dark: variant) */
      @media (prefers-color-scheme: dark) {
        .of-antd-skeleton-wave:not(.light *) {
          background-image: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0.08) 25%,
            rgba(255, 255, 255, 0.16) 37%,
            rgba(255, 255, 255, 0.08) 63%
          );
        }
      }

      .dark .of-antd-skeleton-wave {
        background-image: linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.08) 25%,
          rgba(255, 255, 255, 0.16) 37%,
          rgba(255, 255, 255, 0.08) 63%
        );
      }

      /* Button easing (hover colors come from the Tailwind classes) */
      .of-antd-btn {
        transition: all 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
      }

      /* Input focus ring */
      .of-antd-input:focus {
        box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
      }

      .of-antd-input.error:focus {
        box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.2);
      }
    `;
    document.head.appendChild(style);

  },
};

// Re-export individual components for customization
export { AntdToast } from './AntdToast';
export { AntdToastContainer } from './AntdToastContainer';
export { AntdModal } from './AntdModal';
export { AntdLoading } from './AntdLoading';
export { AntdAlert } from './AntdAlert';
export { AntdProgress } from './AntdProgress';
export { AntdConfirm } from './AntdConfirm';
export { AntdBanner } from './AntdBanner';
export { AntdDrawer } from './AntdDrawer';
export { AntdPopconfirm } from './AntdPopconfirm';
export { AntdSkeleton } from './AntdSkeleton';
export { AntdResult } from './AntdResult';
export { AntdPrompt } from './AntdPrompt';
export { AntdSheet } from './AntdSheet';
export { AntdActionSheet } from './AntdActionSheet';
export { AntdConnection } from './AntdConnection';
