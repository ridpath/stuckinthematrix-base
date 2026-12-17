/**
 * Additive deep group field notes: 8 pools x 36 baseline lines.
 *
 * Legacy IRC_GROUP_LINES stay frozen so existing seeded picks never change.
 * Pickers are separate and pure; selection of legacy vs deep is done by the
 * caller with an independent seeded draw.
 */

import type { IrcGroupId } from './groupLines';
import type { DeepGroupLine } from './deepLinesType';
import { legendsDeepLines } from './lines/deep/legends';
import { researchersDeepLines } from './lines/deep/researchers';
import { securityDeepLines } from './lines/deep/security';
import { phreaksDeepLines } from './lines/deep/phreaks';
import { sceneDeepLines } from './lines/deep/scene';
import { partyDeepLines } from './lines/deep/party';
import { tutorsDeepLines } from './lines/deep/tutors';
import { systemDeepLines } from './lines/deep/system';

export type DeepGroupId = Exclude<IrcGroupId, 'ambient'>;

export const DEEP_GROUP_LINES: Record<DeepGroupId, DeepGroupLine[]> = {
  legends: legendsDeepLines,
  researchers: researchersDeepLines,
  security: securityDeepLines,
  phreaks: phreaksDeepLines,
  scene: sceneDeepLines,
  party: partyDeepLines,
  tutors: tutorsDeepLines,
  system: systemDeepLines,
};

export const DEEP_GROUP_IDS = Object.keys(DEEP_GROUP_LINES) as DeepGroupId[];

/** Pure seeded picker; level is accepted for API symmetry with pickGroupLine. */
export function pickDeepGroupLine(group: DeepGroupId, _level: number, seed: number): string {
  const lines = DEEP_GROUP_LINES[group];
  if (!lines || lines.length === 0) return '';
  const seedValue = Number.isFinite(seed) ? Math.abs(Math.floor(seed)) : 0;
  return lines[seedValue % lines.length].text;
}
