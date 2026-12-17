import type { AttentionTier, X25Host } from '../../types/telecom';
import {
  ADDRESS_INCOMPLETE,
  ALL_CIRCUITS_BUSY,
  NETWORK_CONGESTION,
  REMOTE_HOST_REFUSED,
} from './errors';

/**
 * X.25 directory resolution and kind-aware host banners.
 *
 * Pure logic: no clock, no I/O and no direct random source. Occupancy is
 * supplied by the caller as `options.rng`, so tests and the PAD session own the
 * only randomness.
 *
 * Resolution follows the network stack:
 * 1. An empty or unmatched address never reaches the network: ADDRESS
 *    INCOMPLETE. A bad address does not consume an occupancy draw.
 * 2. An exact NUA may be refused by the host: REMOTE HOST REFUSED.
 * 3. A dialled host (exact or cluster) may hit congestion: NETWORK CONGESTION
 *    and ALL CIRCUITS BUSY.
 * 4. Otherwise the call connects; a prefix address carries a truncation note.
 */
export interface NuaResolution {
  host?: X25Host;
  lines: string[];
  reason?: 'incomplete' | 'refused' | 'congested';
}

/** Below this occupancy draw the call fails at the network, before the host. */
const CONGESTION_THRESHOLD = 0.05;

function normalizeNua(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Resolves a dialled NUA against the directory.
 *
 * Exact matches win over prefixes. A prefix picks the first host in directory
 * order and reports the cluster it reached. `options.refuse` models a host
 * refusal (distinct from a network failure) and only applies to an exact host.
 */
export function resolveNua(
  input: string,
  hosts: X25Host[],
  options?: { refuse?: boolean; rng?: () => number },
): NuaResolution {
  const wanted = normalizeNua(input);

  if (wanted === '') {
    return { lines: [ADDRESS_INCOMPLETE], reason: 'incomplete' };
  }

  const exact = hosts.find((host) => normalizeNua(host.nua) === wanted);
  const host =
    exact ?? hosts.find((candidate) => normalizeNua(candidate.nua).startsWith(wanted));

  if (!host) {
    return { lines: [ADDRESS_INCOMPLETE], reason: 'incomplete' };
  }

  // An explicit refusal is deterministic and beats an occupancy draw: the
  // network reached the host, and the host said no.
  if (exact && options?.refuse) {
    return { host, lines: [REMOTE_HOST_REFUSED], reason: 'refused' };
  }

  // One draw, only after the address has resolved.
  if (options?.rng && options.rng() < CONGESTION_THRESHOLD) {
    return { lines: [NETWORK_CONGESTION, ALL_CIRCUITS_BUSY], reason: 'congested' };
  }

  if (exact) {
    return { host, lines: [`CONNECT ${host.nua}`] };
  }

  return {
    host,
    lines: [`*** TRUNCATED ADDRESS - CONNECTED TO CLUSTER ${host.nua}`],
  };
}

const KIND_BANNER: Record<X25Host['kind'], { label: string; prompt: string }> = {
  government: { label: 'AUTHORIZED PERSONNEL ONLY', prompt: 'Username:' },
  corporate: { label: 'CORPORATE GATEWAY', prompt: 'LOGON:' },
  university: { label: 'ACADEMIC COMPUTING', prompt: 'login:' },
  research: { label: 'ACADEMIC COMPUTING', prompt: 'login:' },
};

/** Host identity lines, falling back to the entity and system when unspecified. */
function identityLines(host: X25Host): string[] {
  if (host.banner.length > 0) return [...host.banner];
  return [host.entity, host.system].filter((line) => line.trim() !== '');
}

/**
 * Returns the banner a caller sees after reaching `host` at `attentionTier`.
 *
 * Government systems at `hunted`/`burned` deny that they exist instead of
 * showing their welcome banner. Corporate and academic hosts keep their normal
 * identity; their refusal is handled by `resolveNua`'s `refuse` option.
 */
export function hostBanner(host: X25Host, attentionTier: AttentionTier): string[] {
  if (
    host.kind === 'government' &&
    (attentionTier === 'hunted' || attentionTier === 'burned')
  ) {
    return ['*** NO SUCH HOST', '*** ADDRESS DOES NOT EXIST'];
  }

  const { label, prompt } = KIND_BANNER[host.kind];
  return [label, ...identityLines(host), prompt];
}
