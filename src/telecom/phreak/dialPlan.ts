/**
 * NANP dial-plan helpers for the Phreaking Lab.
 *
 * In the 1980s/90s North American numbering plan a domestic toll call could be
 * dialed as 1 + NPA-NXX-XXXX, while the directory stores canonical 10-digit
 * NPA-NXX-XXXX keys (plus a few 7-digit/11-digit easter-egg keys). Lookups
 * therefore accept either the 10-digit spelling or the leading-1 toll spelling.
 * Seven-digit local dialing is intentionally not modelled because the
 * simulator does not assign the player's payphone a home NPA.
 */

export function dialDigits(raw: string): string {
  // Strip common human formatting only; stray tone keys (A-D, *, #) must stay
  // visible to directory lookup instead of silently collapsing onto a prefix.
  return String(raw ?? '').trim().replace(/^\+/, '').replace(/[\s().-]/g, '');
}

/** Canonical 10-digit NANP spelling when a leading toll-access 1 is present. */
export function canonicalNanpDigits(raw: string): string {
  const digits = dialDigits(raw);
  return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
}

/**
 * Candidate dial strings for directory lookup. Exact input is tried first so
 * legacy keys (such as 1-800 easter eggs) keep priority, followed by the
 * 1+10 / 10-digit equivalent.
 */
export function dialPlanVariants(raw: string): string[] {
  const digits = dialDigits(raw);
  if (!digits) return [];
  const variants = [digits];
  if (digits.length === 11 && digits.startsWith('1')) {
    variants.push(digits.slice(1));
  } else if (digits.length === 10 && !digits.startsWith('1')) {
    variants.push(`1${digits}`);
  }
  return [...new Set(variants)];
}

export interface DialEntryMatch<T> {
  key: string;
  value: T;
}

/**
 * Finds a directory entry by exact canonical key, accepting a leading 1 on
 * 10-digit NANP numbers (and accepting 10 digits for an 11-digit 1+ key).
 */
export function resolveDialEntry<T>(
  directory: Record<string, T>,
  raw: string,
): DialEntryMatch<T> | null {
  for (const candidate of dialPlanVariants(raw)) {
    if (Object.prototype.hasOwnProperty.call(directory, candidate)) {
      return { key: candidate, value: directory[candidate] };
    }
  }
  return null;
}

/**
 * Area code being dialed, ignoring a leading toll-access 1. Used by the
 * high-risk-area-code warning before the full number has been entered.
 */
export function dialedAreaCode(raw: string): string {
  const digits = dialDigits(raw);
  if (!digits) return '';
  if (digits.startsWith('1') && digits.length >= 4) return digits.slice(1, 4);
  return digits.slice(0, 3);
}
