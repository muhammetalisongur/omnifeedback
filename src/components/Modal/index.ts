/**
 * Modal component exports
 * Provides modal/dialog feedback functionality
 */

import { VERSION } from '../../version';

// Modal component
export { Modal } from './Modal';
export type { IModalProps } from './Modal';

// Modal container
export { ModalContainer } from './ModalContainer';
export type { IModalContainerProps } from './ModalContainer';

/**
 * Package version
 * @deprecated Use `VERSION`; this alias will be removed in 1.0.
 */
export const MODAL_VERSION: string = VERSION;
