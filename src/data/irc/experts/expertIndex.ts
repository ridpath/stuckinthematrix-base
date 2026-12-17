/**
 * Additive expert content overlays.
 *
 * Legacy per-handle arrays (legacyExpertLines.ts / _0x_pc) and the jduck /
 * Schneier fact pools stay frozen. The scheduler picks legacy vs new lines
 * with an independent seeded draw (50/50 default) so old seed mappings never
 * change.
 */

import { ANCHOR_EXPERT_LINES, ANCHOR_EXPERT_NAMES } from './anchors';
import { SUPPORTING_EXPERT_LINES, SUPPORTING_EXPERT_NAMES } from './supporting';

export { ANCHOR_EXPERT_LINES, ANCHOR_EXPERT_NAMES, SUPPORTING_EXPERT_LINES, SUPPORTING_EXPERT_NAMES };

export const EXPERT_OVERLAY_LINES: Record<string, string[]> = {
  ...ANCHOR_EXPERT_LINES,
  ...SUPPORTING_EXPERT_LINES,
};

export const EXPERT_OVERLAY_NAMES = Object.keys(EXPERT_OVERLAY_LINES);

export function pickOverlayExpertLine(handle: string, seed: number): string | null {
  const lines = EXPERT_OVERLAY_LINES[handle];
  if (!lines || lines.length === 0) return null;
  const value = Number.isFinite(seed) ? Math.abs(Math.floor(seed)) : 0;
  return lines[value % lines.length];
}

export function pickLegacyExpertLine(handle: string, seed: number): string | null {
  // Lazy import avoided in data graph: callers can import LEGACY_EXPERT_LINES.
  return null;
}
