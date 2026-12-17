import type { GameState } from '../../../types';
import type { BbsFaction } from '../../types/telecom';

/**
 * Faction standing is a single -100..100 axis per side. A qualifying act for
 * one side raises that side by the event delta and costs the other side half
 * that delta (pending, truth/silence, upload, download or journal read);
 * neutral boards and the bridge change nothing.
 *
 * This module is the single source of truth for the clamp and cross-penalty
 * math. `standing.ts` layers one-time award tracking on top, and the lore
 * reducer is the only production caller.
 */
export const REPUTATION_MIN = -100;
export const REPUTATION_MAX = 100;

function clamp(value: number): number {
  return Math.max(REPUTATION_MIN, Math.min(REPUTATION_MAX, value));
}

/** Clamps a saved or supplied standing value to the -100..100 axis. */
export function clampReputation(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return clamp(value);
}

/** The opposite faction loses half the gain (or regains half the loss), as an integer. */
function crossDelta(delta: number): number {
  return Math.trunc(delta / 2);
}

/**
 * Applies one faction delta and returns a new state. The input state is never
 * mutated. `neutral` returns an unchanged copy.
 */
export function applyFactionDelta(
  state: GameState,
  faction: BbsFaction,
  delta: number,
): GameState {
  if (!Number.isFinite(delta)) return { ...state };

  switch (faction) {
    case 'LOD':
      return {
        ...state,
        lodReputation: clamp(state.lodReputation + delta),
        modReputation: clamp(state.modReputation - crossDelta(delta)),
      };

    case 'MOD':
      return {
        ...state,
        lodReputation: clamp(state.lodReputation - crossDelta(delta)),
        modReputation: clamp(state.modReputation + delta),
      };

    default:
      return { ...state };
  }
}
