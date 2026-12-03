/**
 * Toast component exports
 * Provides toast/notification feedback functionality
 */

import { VERSION } from '../../version';

// Toast component
export { Toast } from './Toast';
export type { IToastProps } from './Toast';

// Toast container for rendering toasts
export { ToastContainer } from './ToastContainer';
export type { IToastContainerProps } from './ToastContainer';

// Toast icons
export {
  SuccessIcon,
  ErrorIcon,
  WarningIcon,
  InfoIcon,
  CloseIcon,
  LoadingIcon,
} from './icons';

/**
 * Package version
 * @deprecated Use `VERSION`; this alias will be removed in 1.0.
 */
export const TOAST_VERSION: string = VERSION;
