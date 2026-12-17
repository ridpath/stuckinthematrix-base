import type { GameState } from '../../types';

/**
 * True when the player has completed this level, either historically (recorded
 * in completedLevelIds when the objective first became true) or right now
 * (the current level's objective is satisfied after a write or tick).
 */
export function isLevelCompleted(
  state: Pick<GameState, 'level' | 'completedLevelIds'>,
  levelId: number,
  objectiveSatisfied = false,
): boolean {
  if ((state.completedLevelIds ?? []).includes(levelId)) return true;
  return state.level === levelId && objectiveSatisfied;
}

/** Immutable helper used by App when a level objective first goes true. */
export function markLevelCompleted(ids: number[] | undefined, levelId: number): number[] {
  const current = Array.isArray(ids) ? ids : [];
  return current.includes(levelId) ? current : [...current, levelId];
}
