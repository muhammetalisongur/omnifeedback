/**
 * Package version
 *
 * Read from package.json at build time (only the `version` field is bundled),
 * so it always matches the published package.
 */

import { version } from '../package.json';

/** The OmniFeedback package version (the `version` field of package.json) */
export const VERSION: string = version;
