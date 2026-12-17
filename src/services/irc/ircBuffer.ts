/**
 * Scrollback persistence helpers for the IRC simulator.
 *
 * Transcripts live outside GameState in a versioned localStorage snapshot.
 * The in-memory ring is 2,000 lines; the persisted tail keeps up to 600 lines
 * per buffer (maximum ~1,200 total) so reload is fast and quota-safe.
 */

import { IRC_ROSTER_VERSION } from '../../data/irc/roster';
import {
  IRC_PLAYER_ID,
  IRC_RING_CAP,
  IRC_STORAGE_KEY,
  type IrcLine,
  type IrcState,
} from './ircServer';

export const IRC_PERSISTED_LINES_PER_BUFFER = 600;
export const IRC_PERSISTED_TOTAL_LINES = 1200;

export interface PersistedIrcState extends IrcState {
  savedAt: number;
}

function storageAvailable(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch {
    /* storage blocked */
  }
  return null;
}

export function trimStateForPersistence(state: IrcState, now = Date.now()): PersistedIrcState {
  const buffers: Record<string, IrcLine[]> = {};
  const names = Object.keys(state.buffers).sort((a, b) => {
    if (a === state.activeBuffer) return -1;
    if (b === state.activeBuffer) return 1;
    return a.localeCompare(b);
  });
  let remaining = IRC_PERSISTED_TOTAL_LINES;
  for (const name of names) {
    if (remaining <= 0) break;
    const lines = state.buffers[name] ?? [];
    const take = Math.min(IRC_PERSISTED_LINES_PER_BUFFER, remaining, lines.length);
    if (take > 0) {
      buffers[name] = lines.slice(lines.length - take);
      remaining -= take;
    }
  }
  return {
    ...state,
    buffers,
    triviaPrompt: null,
    // The `/further` overlay is transient UI state and must not reopen on reload.
    furtherOpen: false,
    savedAt: now,
  };
}

export function saveIrcSession(state: IrcState, now = Date.now()): boolean {
  const store = storageAvailable();
  if (!store) return false;
  try {
    store.setItem(IRC_STORAGE_KEY, JSON.stringify(trimStateForPersistence(state, now)));
    return true;
  } catch {
    // Quota or privacy failure: persistence is best-effort.
    return false;
  }
}

export function loadIrcSession(): IrcState | null {
  const store = storageAvailable();
  if (!store) return null;
  try {
    const raw = store.getItem(IRC_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedIrcState> | null;
    if (!parsed || parsed.version !== 1) return null;
    if (parsed.rosterVersion !== IRC_ROSTER_VERSION) return null;
    if (!parsed.people || !parsed.people[IRC_PLAYER_ID]) return null;
    if (!parsed.channels || !parsed.channels['#underground']) return null;
    if (!parsed.buffers || !Array.isArray(parsed.buffers['#underground'])) return null;
    const buffers: Record<string, IrcLine[]> = {};
    for (const [name, lines] of Object.entries(parsed.buffers)) {
      if (!Array.isArray(lines) || lines.length > IRC_RING_CAP) return null;
      // Older snapshots predate `dropId`; strip malformed values instead of
      // rejecting the whole transcript.
      buffers[name] = lines.map((line) => {
        if (!line || typeof line !== 'object') return line;
        const entry = line as IrcLine;
        if (entry.dropId !== undefined && typeof entry.dropId !== 'string') {
          const { dropId: _dropId, ...rest } = entry;
          return rest as IrcLine;
        }
        return entry;
      });
    }
    // Older v1 snapshots also predate `newsSeen`; backfill an empty, deduped
    // string list rather than bumping the persistence version.
    const rawSeen = (parsed as Partial<PersistedIrcState>).newsSeen;
    const newsSeen = Array.isArray(rawSeen)
      ? [...new Set(rawSeen.filter((id): id is string => typeof id === 'string' && id.length > 0))]
      : [];
    // Older v1 snapshots predate the link-policy warning counter; clamp any
    // malformed value to a safe non-negative integer instead of rejecting.
    const rawViolations = (parsed as Partial<PersistedIrcState>).linkViolations;
    const linkViolations =
      typeof rawViolations === 'number' && Number.isFinite(rawViolations) && rawViolations > 0
        ? Math.min(Math.floor(rawViolations), 999)
        : 0;
    return {
      ...(parsed as IrcState),
      version: 1,
      rosterVersion: IRC_ROSTER_VERSION,
      buffers,
      newsSeen,
      linkViolations,
      triviaPrompt: null,
      // Older v1 snapshots predate the persisted cycle marker.
      scriptedCycle: (parsed as Partial<PersistedIrcState>).scriptedCycle ?? null,
      // Transient overlay state: backfill/ignore any old or malformed value.
      furtherOpen: false,
    };
  } catch {
    return null;
  }
}

export function clearIrcSession(): void {
  const store = storageAvailable();
  if (!store) return;
  try {
    store.removeItem(IRC_STORAGE_KEY);
  } catch {
    /* storage blocked */
  }
}

/** Ring-buffer invariant: trim an archive to the configured cap. */
export function trimLines(lines: IrcLine[], cap: number = IRC_RING_CAP): IrcLine[] {
  return lines.length <= cap ? lines : lines.slice(lines.length - cap);
}
