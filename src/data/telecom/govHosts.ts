import type { X25Host } from '../../types/telecom';
import { X25_DIRECTORY } from './x25Directory';

/**
 * Government and defence hosts from the X.25 directory, in directory order.
 *
 * Derived rather than hard-coded so a government host added to any PAD is
 * automatically subject to the attention model. The first entry (NASA
 * Goddard) is the host whose burned response traps the caller.
 */
export const GOV_HOSTS: X25Host[] = Object.values(X25_DIRECTORY)
  .flatMap((pad) => pad.targets)
  .filter((host) => host.kind === 'government');
