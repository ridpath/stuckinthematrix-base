import type { GameState } from '../../../types';
import type { BbsFaction } from '../../types/telecom';
import { applyFactionDelta } from './reputation';

/**
 * First-time standing awards. Every qualifying act has a stable award id so
 * reconnecting, re-reading, or re-downloading the same file cannot farm a
 * side; the award id is persisted in `GameState.factionAwardIds`.
 *
 * All standing math still flows through `applyFactionDelta`: +delta for the
 * acting side and -trunc(delta / 2) for the other side.
 */
export const STANDING_DELTAS = {
  download: 10,
  upload: 10,
  read: 5,
  whoTruth: 5,
  whoSilence: 3,
} as const;

export interface StandingAwardResult {
  state: GameState;
  awarded: boolean;
}

/**
 * Applies one standing award at most once per `awardId`. Neutral factions are
 * a no-op; non-finite deltas are ignored. The input state is never mutated.
 */
export function awardStanding(
  state: GameState,
  faction: BbsFaction | undefined,
  delta: number,
  awardId: string,
): StandingAwardResult {
  if (faction !== 'LOD' && faction !== 'MOD') return { state, awarded: false };
  if (!Number.isFinite(delta) || delta === 0 || !awardId) return { state, awarded: false };
  if ((state.factionAwardIds ?? []).includes(awardId)) return { state, awarded: false };

  const tagged: GameState = {
    ...state,
    factionAwardIds: [...(state.factionAwardIds ?? []), awardId],
  };
  return { state: applyFactionDelta(tagged, faction, delta), awarded: true };
}

/** Human-readable transcript delta for the standing strip / action feedback. */
export function formatStandingDelta(before: GameState, after: GameState): string | null {
  const beforeLod = before.lodReputation ?? 0;
  const beforeMod = before.modReputation ?? 0;
  const afterLod = after.lodReputation ?? 0;
  const afterMod = after.modReputation ?? 0;
  const dLod = afterLod - beforeLod;
  const dMod = afterMod - beforeMod;
  if (dLod === 0 && dMod === 0) return null;
  const signed = (value: number) => `${value >= 0 ? '+' : ''}${value}`;
  return `[STANDING] LOD ${signed(dLod)} -> ${afterLod} | MOD ${signed(dMod)} -> ${afterMod}`;
}

/** Award ids for qualifying BBS actions. Kept here so reducer and tests agree. */
export const standingAwardIds = {
  download: (boardId: string, fileName: string) => `download:${boardId}:${fileName}`,
  upload: (boardId: string) => `upload:${boardId}`,
  read: (docKey: string) => `read:${docKey}`,
  who: (boardId: string) => `who:${boardId}`,
} as const;
