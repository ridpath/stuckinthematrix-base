import type { GameState } from '../../../types';
import type { BbsBoard, BoardRequirement } from '../../types/telecom';

export const MOD_STANDING_REQUIRED = 30;

/**
 * Pure dial-in gate evaluation for BBS boards.
 *
 * Requirement ids are typed and table-driven; an unknown requirement fails
 * closed instead of silently allowing entry. Post-game bypasses the
 * non-standing tutorial/manual gates only: faction standing gates stay in
 * force so the LOD/MOD/Bridge identity still matters after level 45.
 */
export function bbsRequirementError(
  board: Pick<BbsBoard, 'requirement'>,
  state: GameState,
): string[] | null {
  const requirement = board.requirement;
  if (!requirement) return null;

  const postGameBypass = state.lore?.postGame?.unlocked === true;

  switch (requirement as BoardRequirement) {
    case 'archiveTutorial39Completed':
      if (postGameBypass || state.archiveTutorial39Completed) return null;
      return [
        '>> ACCESS DENIED: LOD ELITE ACCESS ONLY',
        '>> [REQUIREMENT] Complete Archive Tutorial #39 (FLATTEN.EXE)',
      ];

    case 'MANUAL_OF_PHREAKING':
      if (postGameBypass || state.phreakingUnlocks?.manualOfPhreaking) return null;
      return [
        '>> SYSTEM: LOGIN REQUIRES PHREAKING MANUAL',
        '>> [HINT] Dial PDSLO / House of Files first (516-938-6722) and download the manual',
      ];

    case 'MOD_STANDING_30': {
      const mod = state.modReputation ?? 0;
      if (mod >= MOD_STANDING_REQUIRED) return null;
      return [
        '>> ACCESS DENIED: MOD INNER-CIRCLE STANDING REQUIRED',
        `>> [REQUIREMENT] MOD standing ${MOD_STANDING_REQUIRED} required (current ${mod})`,
        '>> [HINT] Build MOD standing at The Toll Center by downloading unique files, uploading, or answering /who.',
      ];
    }

    default:
      // Fail closed: a data/config error must never open a gated board.
      return [
        '>> ACCESS DENIED: UNCONFIGURED BOARD GATE',
        '>> [REQUIREMENT] This board has an unrecognized requirement; the gate stays closed.',
      ];
  }
}
