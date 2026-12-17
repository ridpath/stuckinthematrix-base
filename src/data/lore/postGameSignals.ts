import type { GameState } from '../../../types';
import type { PostGameSignal } from '../../types/lore';

/**
 * Task 5.6 — the four post-game signals (SPEC §3.10 / §4.13).
 *
 * A signal is an invitation, not a checklist entry. Its `label` and `detail`
 * hint at a system the player may have skipped; they never name the level, the
 * document or the solution. Resolution is derived from the lore flags the real
 * surfaces already set, so this module owns no state of its own.
 */
export interface PostGameSignalDefinition {
  id: string;
  label: string;
  detail: string;
  target: PostGameSignal['target'];
  /**
   * Target-specific evidence that the player answered this invitation.
   * Signals must not resolve on generic surface flags: calling any board is
   * not calling the 516 board, and connecting to any NUA is not reaching
   * 30122 (lore F-06).
   */
  isResolved: (state: GameState) => boolean;
}

function discovered(state: GameState): readonly string[] {
  return state.lore?.discoveredHostIds ?? [];
}

export const POST_GAME_SIGNALS: readonly PostGameSignalDefinition[] = [
  {
    id: 'signal-bbs-516',
    label: 'A board in 516',
    detail: 'No carrier. The number is still in the binary.',
    target: 'bbs',
    isResolved: (state) =>
      state.lore?.flags?.firstBbsCall === true && discovered(state).includes('5169386722'),
  },
  {
    id: 'signal-voice-2600',
    label: 'A voice on 2600 Hz',
    detail: 'It knows your name.',
    target: 'interdiction',
    isResolved: (state) => state.lore?.flags?.firstPhreakLine === true,
  },
  {
    id: 'signal-nua-30122',
    label: 'A packet switch that answers to no one.',
    detail: 'NUA 30122 is still in the routing table.',
    target: 'nua',
    isResolved: (state) =>
      state.lore?.flags?.firstNua === true &&
      (discovered(state).includes('30122') || discovered(state).includes('gsfc')),
  },
  {
    id: 'signal-zine-margin',
    label: 'A zine in the archive.',
    detail: 'The old pages are still waiting to be read.',
    target: 'archive',
    isResolved: (state) => state.lore?.flags?.firstArchiveRead === true,
  },
];

/**
 * The four signals with `resolved` computed from the current lore flags.
 * Pure: the returned objects are fresh and safe to store in a save.
 */
export function signalsFor(state: GameState): PostGameSignal[] {
  return POST_GAME_SIGNALS.map((definition) => ({
    id: definition.id,
    label: definition.label,
    detail: definition.detail,
    target: definition.target,
    resolved: definition.isResolved(state),
  }));
}
