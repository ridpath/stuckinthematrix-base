import type { GameState } from '../../types';
import { getEndingVariant } from '../data/lore/crossLinks';
import { signalsFor } from '../data/lore/postGameSignals';
import type { EndingVariant, PostGameSignal, PostGameState } from '../types/lore';

/**
 * Task 5.6 — the post-game service (SPEC §3.10 / §4.13).
 *
 * `getEndingVariant` is owned by Task 5.5 in `src/data/lore/crossLinks.ts` and
 * is only re-exported here: the §4.13 precedence has a single implementation.
 * These functions are pure and never mutate their input.
 */

export { getEndingVariant };
export { POST_GAME_SIGNALS, signalsFor } from '../data/lore/postGameSignals';
export type { EndingVariant, PostGameSignal, PostGameState };

/** Achievement key awarded by a main-game-only run. */
export const CLEAN_ASCENSION = 'CLEAN_ASCENSION';

/**
 * A clean ascension never touched the old network: no BBS call, no document
 * read, no completed interdiction and no analog-line/Lab completion.
 */
function isCleanAscension(state: GameState): boolean {
  const flags = state.lore.flags ?? {};
  const readDocIds = state.lore.readDocIds ?? [];
  return (
    !flags.firstBbsCall &&
    readDocIds.length === 0 &&
    !flags.interdictionComplete &&
    !flags.firstPhreakLine
  );
}

/** The hub is complete exactly when every post-game signal is answered. */
function allSignalsResolved(signals: readonly PostGameSignal[]): boolean {
  return signals.length > 0 && signals.every((signal) => signal.resolved);
}

/**
 * Unlocks the post-game at the level-45 completion.
 *
 * Idempotent: an already-unlocked save is returned untouched (including its
 * recorded clean status and any signals the player has resolved), except for
 * repairing a stale `hubCompleted` or filling in the four definitions for a
 * save that predates them. A player who answered every signal before the
 * ending starts with the hub already complete: the ending is `remember`, not
 * an invitation with nothing left to answer.
 */
export function unlockPostGame(state: GameState): GameState {
  const postGame = state.lore.postGame;

  if (postGame.unlocked) {
    const signals = postGame.signals.length > 0 ? postGame.signals : signalsFor(state);
    const hubCompleted = postGame.hubCompleted || allSignalsResolved(signals);
    if (postGame.signals.length > 0 && hubCompleted === postGame.hubCompleted) return state;
    return {
      ...state,
      lore: {
        ...state.lore,
        postGame: { ...postGame, signals, hubCompleted },
      },
    };
  }

  const cleanAscension = isCleanAscension(state);
  const achievements = state.achievements ?? [];
  const nextAchievements =
    cleanAscension && !achievements.includes(CLEAN_ASCENSION)
      ? [...achievements, CLEAN_ASCENSION]
      : achievements;
  const signals = signalsFor(state);

  return {
    ...state,
    achievements: nextAchievements,
    lore: {
      ...state.lore,
      postGame: {
        ...postGame,
        unlocked: true,
        cleanAscension,
        signals,
        hubCompleted: postGame.hubCompleted || allSignalsResolved(signals),
      },
    },
  };
}

/**
 * Opens the old-network hub, optionally from a specific signal.
 *
 * The hub is outside the Agents' jurisdiction: the interdiction is forced off.
 * The level, tools, unlocks and handle are never touched, so there is no
 * replay. With no signal id the hub menu opens and no `hubEntry` is recorded.
 */
export function enterPostGameHub(state: GameState, signalId?: string): GameState {
  const postGame = state.lore.postGame;
  // SPEC §4.13 stores the chosen signal id in `hubEntry`; LoreState.flags is
  // typed to allow that string explicitly (the rest of the record is boolean).
  const flags = signalId
    ? { ...state.lore.flags, hubEntry: signalId }
    : state.lore.flags;

  return {
    ...state,
    agentInterdictionActive: false,
    lore: {
      ...state.lore,
      flags,
      postGame: {
        ...postGame,
        hubEntered: true,
        signals: postGame.signals.length > 0 ? postGame.signals : signalsFor(state),
      },
    },
  };
}

/**
 * Marks one signal answered and completes the hub once every signal is.
 *
 * Resolution is normally driven by the real surfaces (a call, a document read,
 * a NUA connection, the lab escape); their flags are folded in here so a
 * caller can never record a stale contradiction. `hubCompleted` is computed
 * even when no stored signal flips: a save that had already answered all four
 * before the ending must still be upgraded to the completed hub.
 */
export function resolveSignal(state: GameState, signalId: string): GameState {
  const postGame = state.lore.postGame;
  const derived = new Map(signalsFor(state).map((signal) => [signal.id, signal.resolved]));
  const current = postGame.signals.length > 0 ? postGame.signals : signalsFor(state);

  let changed = false;
  const nextSignals = current.map((signal) => {
    const resolved =
      signal.resolved || derived.get(signal.id) === true || signal.id === signalId;
    if (resolved === signal.resolved) return signal;
    changed = true;
    return { ...signal, resolved };
  });

  const hubCompleted = postGame.hubCompleted || allSignalsResolved(nextSignals);
  if (!changed && hubCompleted === postGame.hubCompleted) return state;

  return {
    ...state,
    lore: {
      ...state.lore,
      postGame: { ...postGame, signals: nextSignals, hubCompleted },
    },
  };
}
