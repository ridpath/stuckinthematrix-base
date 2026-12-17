/**
 * The exact X.25 PAD error literals from SPEC section 4.7, plus the
 * line-level ALL CIRCUITS BUSY shape from section 3.3.
 *
 * The strings are user-visible terminal output, so they are pinned here rather
 * than composed at the call site. Tasks 3.3 and 3.4 reuse the network and host
 * literals; Task 3.2 emits INVALID COMMAND, PARAMETER NOT RECOGNIZED,
 * FACILITY NOT AVAILABLE and REMOTE HOST CLEARED.
 */
export const INVALID_COMMAND = '*** INVALID COMMAND';
export const PARAMETER_NOT_RECOGNIZED = '*** PARAMETER NOT RECOGNIZED';
export const FACILITY_NOT_AVAILABLE = '*** FACILITY NOT AVAILABLE';
export const NETWORK_CONGESTION = '*** NETWORK CONGESTION';
export const ALL_CIRCUITS_BUSY = '*** ALL CIRCUITS BUSY';
export const ADDRESS_INCOMPLETE = '*** ADDRESS INCOMPLETE';
export const REMOTE_HOST_REFUSED = '*** REMOTE HOST REFUSED';
export const REMOTE_HOST_CLEARED = '*** REMOTE HOST CLEARED';

/**
 * Legacy lab wording kept for callers/scripts written against the old inline
 * session. It is not part of the SPEC 4.7 table, so it stays outside
 * `PAD_ERRORS`, but the UI emits it alongside ADDRESS INCOMPLETE.
 */
export const LEGACY_NUA_NOT_REACHABLE = '*** NETWORK ERROR: NUA NOT REACHABLE';

/** Keyed view for callers that switch on error names instead of importing each. */
export const PAD_ERRORS = {
  INVALID_COMMAND,
  PARAMETER_NOT_RECOGNIZED,
  FACILITY_NOT_AVAILABLE,
  NETWORK_CONGESTION,
  ALL_CIRCUITS_BUSY,
  ADDRESS_INCOMPLETE,
  REMOTE_HOST_REFUSED,
  REMOTE_HOST_CLEARED,
} as const;

export type PadErrorCode = keyof typeof PAD_ERRORS;
export type PadErrorLiteral = (typeof PAD_ERRORS)[PadErrorCode];
