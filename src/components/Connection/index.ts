/**
 * Connection component exports
 *
 * Connection monitoring is a hook-only feature.
 * The useConnection hook handles online/offline detection,
 * action queuing, and integrates with the banner system
 * for visual feedback. No separate visual component is needed.
 *
 * @see useConnection hook in src/hooks/useConnection.ts
 */

import { VERSION } from '../../version';

/**
 * Package version
 * @deprecated Use `VERSION`; this alias will be removed in 1.0.
 */
export const CONNECTION_VERSION: string = VERSION;
