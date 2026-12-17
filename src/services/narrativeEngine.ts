import type { GameState } from '../../types';
import type { Act } from '../types/lore';
import { addAttention } from '../telecom/gov/attention';
import { NARRATIVE_BEATS } from '../data/lore/narrativeBible';
import type { LoreEffect, NarrativeLine } from '../data/lore/narrativeBible';

export { NARRATIVE_BEATS };
export type { NarrativeBeat, NarrativeLine, LoreEffect } from '../data/lore/narrativeBible';

export interface AdvanceNarrativeResult {
  state: GameState;
  lines: NarrativeLine[];
  beatId: string | null;
}

/**
 * Applies lore effects immutably.
 *
 * Every branch returns the original state when it changes nothing, so a beat
 * whose effects are already satisfied cannot cause a re-render. Array-shaped
 * effects (`unlock-doc`, `grant-intel`, `irc-beat`) dedupe by id; `attention`
 * clamps through `addAttention`; `set-act` only ever raises the act.
 */
export function applyLoreEffects(state: GameState, effects: readonly LoreEffect[]): GameState {
  let next = state;

  for (const effect of effects) {
    switch (effect.kind) {
      case 'set-act': {
        const act = Math.max(next.lore.act, effect.act) as Act;
        if (act !== next.lore.act) {
          next = { ...next, lore: { ...next.lore, act } };
        }
        break;
      }

      case 'set-flag': {
        if (next.lore.flags[effect.flag] === effect.value) break;
        next = {
          ...next,
          lore: {
            ...next.lore,
            flags: { ...next.lore.flags, [effect.flag]: effect.value },
          },
        };
        break;
      }

      case 'increment': {
        if (!Number.isFinite(effect.by) || effect.by === 0) break;
        next = {
          ...next,
          lore: {
            ...next.lore,
            counters: {
              ...next.lore.counters,
              [effect.counter]: (next.lore.counters[effect.counter] ?? 0) + effect.by,
            },
          },
        };
        break;
      }

      case 'unlock-doc': {
        if (next.lore.unlockedDocIds.includes(effect.docId)) break;
        next = {
          ...next,
          lore: {
            ...next.lore,
            unlockedDocIds: [...next.lore.unlockedDocIds, effect.docId],
          },
        };
        break;
      }

      case 'grant-intel': {
        if (next.intel.includes(effect.intelId)) break;
        next = { ...next, intel: [...next.intel, effect.intelId] };
        break;
      }

      case 'attention': {
        const attention = addAttention(next.attention ?? 0, effect.delta);
        if (attention !== next.attention) {
          next = { ...next, attention };
        }
        break;
      }

      case 'irc-beat': {
        const seen = next.lore.irc.seenBeatIds.includes(effect.beatId);
        if (next.lore.irc.beatId === effect.beatId && seen) break;
        next = {
          ...next,
          lore: {
            ...next.lore,
            irc: {
              ...next.lore.irc,
              beatId: effect.beatId,
              seenBeatIds: seen
                ? next.lore.irc.seenBeatIds
                : [...next.lore.irc.seenBeatIds, effect.beatId],
            },
          },
        };
        break;
      }
    }
  }

  return next;
}

/**
 * Marks a beat complete and makes it the save's current `beatId`. The completed
 * list is append-only and deduped: a repeated call cannot record the id twice.
 */
function completeBeat(state: GameState, beatId: string): GameState {
  const completed = state.lore.completedBeatIds;
  if (state.lore.beatId === beatId && completed.includes(beatId)) return state;
  return {
    ...state,
    lore: {
      ...state.lore,
      beatId,
      completedBeatIds: completed.includes(beatId) ? completed : [...completed, beatId],
    },
  };
}

/**
 * Advances the narrative by at most one beat.
 *
 * Beats are evaluated in `NARRATIVE_BEATS` order. The first uncompleted beat
 * whose `when` is true fires: its effects are applied, it is recorded in
 * `completedBeatIds`, and its lines are returned. If no beat is eligible the
 * input state is returned unchanged. The function is pure; it never mutates the
 * state or the beat data.
 */
export function advanceNarrative(state: GameState): AdvanceNarrativeResult {
  const beat = NARRATIVE_BEATS.find(
    (candidate) =>
      !state.lore.completedBeatIds.includes(candidate.id) && candidate.when(state),
  );

  if (!beat) {
    return { state, lines: [], beatId: null };
  }

  const next = completeBeat(applyLoreEffects(state, beat.effects), beat.id);
  const lines = beat.linesFor ? beat.linesFor(state) : beat.lines;
  return { state: next, lines: [...lines], beatId: beat.id };
}
