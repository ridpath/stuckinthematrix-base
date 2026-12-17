import type { GameState } from '../../../types';
import type { AttentionTier, X25Host } from '../../types/telecom';

/**
 * Network attention: the old network's owners noticing the caller.
 *
 * This is a separate surveillance track from the Agents' local trace. The
 * helpers here are pure: they read and return numbers (or a host response)
 * and never write to the game state.
 */
export type HostResponse = 'normal' | 'suspicious' | 'refuse' | 'trap';

export const ATTENTION_MIN = 0;
export const ATTENTION_MAX = 100;

/** One attention point decays per this interval. */
export const ATTENTION_DECAY_MS = 600_000;

/** How often the app checks the decay clock. Ten minutes / 60 s = 10 ticks. */
export const ATTENTION_DECAY_TICK_MS = 60_000;

/** Tier boundaries: low 0-24, elevated 25-49, hunted 50-74, burned 75-100. */
export const ATTENTION_TIER_THRESHOLDS = {
  elevated: 25,
  hunted: 50,
  burned: 75,
} as const;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Adds `delta` to an attention value and keeps the result inside 0..100. */
export function addAttention(value: number, delta: number): number {
  const base = Number.isFinite(value) ? value : ATTENTION_MIN;
  const change = Number.isFinite(delta) ? delta : 0;
  return clamp(base + change, ATTENTION_MIN, ATTENTION_MAX);
}

/**
 * Decays attention by one point per complete `ATTENTION_DECAY_MS` window.
 * A partial window decays nothing, and the result never drops below zero.
 */
export function decayAttention(value: number, elapsedMs: number): number {
  const current = Number.isFinite(value) ? value : ATTENTION_MIN;
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  const decayed = current - Math.floor(elapsed / ATTENTION_DECAY_MS);
  return clamp(decayed, ATTENTION_MIN, ATTENTION_MAX);
}

/**
 * SPEC §2.8 — the production decay transition. One attention point per
 * complete ten-minute window since `counters.lastProbeAt` (stamped by
 * `gov:probe`), and the probe clock advances by the windows consumed so a
 * window is never charged twice. Pure: returns the same state object when
 * nothing decays, so a no-op tick costs no re-render.
 */
export function applyAttentionDecay(state: GameState, now: number): GameState {
  const lastProbeAt = state.lore?.counters?.lastProbeAt;
  if (typeof lastProbeAt !== 'number' || !Number.isFinite(lastProbeAt)) return state;

  const elapsed = Math.max(0, now - lastProbeAt);
  const windows = Math.floor(elapsed / ATTENTION_DECAY_MS);
  if (windows === 0) return state;

  const attention = state.attention ?? ATTENTION_MIN;
  const nextAttention = decayAttention(attention, elapsed);
  if (nextAttention === attention) return state;

  return {
    ...state,
    attention: nextAttention,
    lore: {
      ...state.lore,
      counters: {
        ...state.lore.counters,
        lastProbeAt: lastProbeAt + windows * ATTENTION_DECAY_MS,
      },
    },
  };
}

/** Maps a raw attention value to its tier, clamped at the top of the scale. */
export function attentionTier(value: number): AttentionTier {
  if (value >= ATTENTION_TIER_THRESHOLDS.burned) return 'burned';
  if (value >= ATTENTION_TIER_THRESHOLDS.hunted) return 'hunted';
  if (value >= ATTENTION_TIER_THRESHOLDS.elevated) return 'elevated';
  return 'low';
}

/** What each kind of host does when it sees a caller at a given tier. */
const RESPONSE_TABLE: Record<X25Host['kind'], Record<AttentionTier, HostResponse>> = {
  government: { low: 'normal', elevated: 'suspicious', hunted: 'refuse', burned: 'trap' },
  corporate: { low: 'normal', elevated: 'suspicious', hunted: 'refuse', burned: 'refuse' },
  university: { low: 'normal', elevated: 'normal', hunted: 'suspicious', burned: 'refuse' },
  research: { low: 'normal', elevated: 'normal', hunted: 'suspicious', burned: 'refuse' },
};

/**
 * Deterministic host behaviour for a tier.
 *
 * `state.lore.flags.networkBurned` is the reducer's persistent latch for the
 * same burned state; a government host traps either way once the network has
 * burned the caller. No new persistent fields are read here.
 */
export function hostResponse(
  host: X25Host,
  tier: AttentionTier,
  state: GameState,
): HostResponse {
  const burned = state.lore?.flags?.networkBurned === true;
  if (host.kind === 'government' && tier === 'burned' && burned) return 'trap';
  return RESPONSE_TABLE[host.kind][tier];
}
