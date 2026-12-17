import type { GameState } from '../../types';
import { hydrateGameState } from '../state/defaults';

/**
 * Upgrades a raw persisted save to the current schema version.
 *
 * Saves written before schema v2 have no `lore`, `attention` or the other
 * telecom fields. Hydrating against the defaults fills those in while keeping
 * every explicit top-level value (including legacy `phreakingUnlocks` and
 * faction reputation) and any unknown keys. A null, array or primitive value
 * is an empty/corrupt save, so it loads as a fresh hydrated state instead of
 * crashing the caller.
 */
export function migrateGameState(raw: unknown): GameState {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return hydrateGameState({});
  }

  return hydrateGameState(raw as Partial<GameState>);
}
