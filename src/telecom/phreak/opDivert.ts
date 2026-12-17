/**
 * Op-divert helpers for the Phreaking Lab.
 *
 * The historical op-divert trick asks an operator to dial a relay in the
 * destination area, gives the relay a "calling from" number local to that
 * area, and lets the relay place the destination call as a local call. In the
 * lab the destination is always a real directory target (BBS, X.25 PAD,
 * bridge, HVT or jukebox line). The relay and callback are fictional reserved
 * 555-01XX plumbing; they must never be typed as a destination.
 *
 * Pure functions only: no state, no UI, no network.
 */
import { canonicalNanpDigits } from './dialPlan';

/** Fallback local NPA for the 7-digit legacy entries (e.g. classic song lines). */
export const OP_DIVERT_LOCAL_NPA = '212';
/** Reserved fictional relay line in the destination NPA: NPA-555-0140. */
export const OP_DIVERT_RELAY_SUFFIX = '5550140';
/** Default reserved local callback: NPA-555-0177 (unused by every directory). */
export const OP_DIVERT_CALLBACK_SUFFIX = '5550177';

/**
 * The local NPA for an op-divert destination. Directory keys are normally
 * canonical 10-digit NANP numbers; a handful of legacy keys (song lines, the
 * 1955 ghost line) are 7-digit, so they use the documented local NPA fallback.
 */
export function opDivertNpaForTarget(key: string): string {
  const digits = canonicalNanpDigits(key);
  return digits.length === 10 ? digits.slice(0, 3) : OP_DIVERT_LOCAL_NPA;
}

/** Fictional relay in the destination NPA (10 digits, reserved 555-0140 line). */
export function opDivertRelayNumber(npa: string): string {
  return `${npa}${OP_DIVERT_RELAY_SUFFIX}`;
}

/** Default fictional local callback in the destination NPA (10 digits). */
export function opDivertDefaultCallback(npa: string): string {
  return `${npa}${OP_DIVERT_CALLBACK_SUFFIX}`;
}

/**
 * Validate and normalize the caller-supplied "calling from" number.
 *
 * Accepts either a 7-digit local 555-01XX number or a 10-digit number in the
 * relay's NPA; returns the canonical 10-digit form or null. Only 555-0100 to
 * 555-0199 in the relay's own NPA is local enough for the relay, and the
 * relay's own line can never be the caller's own callback number.
 */
export function normalizeOpDivertCallback(raw: string, npa: string): string | null {
  let digits = canonicalNanpDigits(raw);
  if (digits.length === 7) digits = `${npa}${digits}`;
  if (digits.length !== 10 || digits.slice(0, 3) !== npa) return null;
  // NPA-NXX-XXXX where NXX=555 and the line is in the reserved 0100-0199 block.
  if (!/^55501\d{2}$/.test(digits.slice(3))) return null;
  if (digits === opDivertRelayNumber(npa)) return null;
  return digits;
}

/** True when a raw 7/10-digit entry is the relay's own line in this NPA. */
export function isOpDivertRelayNumber(raw: string, npa: string): boolean {
  let digits = canonicalNanpDigits(raw);
  if (digits.length === 7) digits = `${npa}${digits}`;
  return digits === opDivertRelayNumber(npa);
}

/**
 * Toll-free 800 numbers have no geographic NPA/local relay. In this period
 * simulator 800 is the only toll-free code (see dialPlan), and 800 lines are
 * already free when dialed directly, so op-divert cannot apply to them.
 */
export function isOpDivertTollFreeNumber(raw: string): boolean {
  const digits = canonicalNanpDigits(raw);
  return digits.length === 10 && digits.startsWith('800');
}

/** Presentation helper: 10 digits -> NPA-NXX-XXXX; 7 digits -> NXX-XXXX. */
export function formatOpDivertNumber(raw: string): string {
  const digits = canonicalNanpDigits(raw);
  if (digits.length === 10) return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  if (digits.length === 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return digits || raw;
}
