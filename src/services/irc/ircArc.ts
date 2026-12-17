/**
 * Timeline projection for the local IRC server.
 *
 * Keeps IRC_TIMELINE_BEATS as the authoring source and turns its events into
 * server actions. Seen beats are applied silently on hydrate so modes,
 * membership and topics survive reload; unseen beats are applied with emitted
 * lines by the engine and committed to GameState via applyIrcBeat.
 */

import {
  IRC_TIMELINE_BEATS,
  applyIrcBeat,
  nextIrcBeat,
  type IrcTimelineBeat,
  type IrcTimelineEvent,
} from '../../data/irc/loreTimeline';
import type { GameState } from '../../../types';
import {
  IRC_CHANNEL_BUFFER,
  IRC_PLAYER_ID,
  appendChatLine,
  appendServerLine,
  applyModeLine,
  displayNick,
  findPersonIdByNick,
  joinChannel,
  partChannel,
  setChannelTopic,
  type IrcState,
} from './ircServer';

export interface ArcApplyOptions {
  now: number;
  emit?: boolean;
}

function resolveTargetId(state: IrcState, who?: string): string | null {
  if (!who) return null;
  if (who === 'player' || who === IRC_PLAYER_ID) return IRC_PLAYER_ID;
  const id = findPersonIdByNick(state, who);
  return id;
}

function resolveEventText(state: IrcState, text: string | undefined): string {
  if (!text) return '';
  const playerNick = displayNick(state, IRC_PLAYER_ID) || 'player';
  return text
    .replace(/@player\b/g, `@${playerNick}`)
    .replace(/\bplayer\b/g, playerNick);
}

/**
 * Applies one timeline beat to the IRC state. Mode and topic events check the
 * actor's channel-op permission; authored beat order is permission-valid.
 */
export function applyTimelineBeatToState(
  state: IrcState,
  beat: IrcTimelineBeat,
  opts: ArcApplyOptions,
): IrcState {
  const { now } = opts;
  const emit = opts.emit !== false;
  let next = state;

  for (const event of beat.events) {
    next = applyTimelineEvent(next, event, { now, emit });
  }

  if (!next.seenBeatIds.includes(beat.id)) {
    next = { ...next, seenBeatIds: [...next.seenBeatIds, beat.id] };
  }
  return next;
}

function applyTimelineEvent(
  state: IrcState,
  event: IrcTimelineEvent,
  opts: { now: number; emit: boolean },
): IrcState {
  const { now, emit } = opts;
  switch (event.kind) {
    case 'message': {
      if (!emit) return state;
      const text = resolveEventText(state, event.text);
      if (!event.who) {
        return appendServerLine(state, text, now, {
          kind: 'server',
          explicit: false,
          buffer: IRC_CHANNEL_BUFFER,
        });
      }
      const id = resolveTargetId(state, event.who);
      if (!id) return state;
      return appendChatLine(state, id, text, now, {
        explicit: false,
        buffer: IRC_CHANNEL_BUFFER,
      });
    }
    case 'mode': {
      const targetId = resolveTargetId(state, event.who);
      const byId = resolveTargetId(state, event.by);
      if (!targetId || !event.mode) return state;
      const channel = state.channels[IRC_CHANNEL_BUFFER];
      if (!channel || !channel.members[targetId]) return state;
      // Server permission check: an actor must hold +o at the moment of the
      // change. Events with no actor (server-authored) are allowed.
      if (byId && !channel.members[byId]?.op) {
        return state;
      }
      return applyModeLine(
        state,
        IRC_CHANNEL_BUFFER,
        targetId,
        event.mode,
        event.giving === true,
        byId,
        now,
        { silent: !emit, style: 'timeline' },
      );
    }
    case 'join': {
      const id = resolveTargetId(state, event.who);
      if (!id) return state;
      return joinChannel(state, id, now, IRC_CHANNEL_BUFFER, { silent: !emit });
    }
    case 'part': {
      const id = resolveTargetId(state, event.who);
      if (!id) return state;
      return partChannel(state, id, now, event.text, IRC_CHANNEL_BUFFER, { silent: !emit });
    }
    case 'topic': {
      if (!event.text) return state;
      const byId = resolveTargetId(state, event.by);
      const channel = state.channels[IRC_CHANNEL_BUFFER];
      if (!channel) return state;
      if (channel.modes.includes('t') && byId && !channel.members[byId]?.op) {
        return state;
      }
      return setChannelTopic(state, IRC_CHANNEL_BUFFER, event.text, byId, now, { silent: !emit });
    }
    default:
      return state;
  }
}

/** Silently applies every already-seen beat to a fresh state. */
export function applySeenBeatsSilently(
  state: IrcState,
  seenBeatIds: readonly string[],
  now: number,
): IrcState {
  if (seenBeatIds.length === 0) return state;
  const byId = new Map(IRC_TIMELINE_BEATS.map((beat) => [beat.id, beat]));
  let next = state;
  // Replay in the order the beats actually fired, not array order: out-of-order
  // triggers can make a later beat's permission check fail before an earlier
  // beat has changed ops, and a reload must reconstruct the same state.
  for (const id of new Set(seenBeatIds)) {
    const beat = byId.get(id);
    if (!beat) continue;
    next = applyTimelineBeatToState(next, beat, { now, emit: false });
  }
  const merged = Array.from(new Set([...next.seenBeatIds, ...seenBeatIds]));
  return { ...next, seenBeatIds: merged };
}

export interface TimelineSyncResult {
  state: IrcState;
  firedBeatIds: string[];
  nextGameState: GameState | null;
}

/**
 * Applies every currently eligible unseen beat with lines, returning the
 * projected GameState (to be committed with applyIrcBeat) and beat ids.
 * Pure: callers decide how to persist nextGameState.
 */
export function syncTimeline(
  state: IrcState,
  gameState: GameState,
  now: number,
): TimelineSyncResult {
  let nextState = state;
  let projected = gameState;
  const fired: string[] = [];

  // Use a local seen marker so applyIrcBeat is idempotent even when GameState
  // has just been updated asynchronously.
  let localSeen = new Set([...(gameState.lore?.irc?.seenBeatIds ?? []), ...nextState.seenBeatIds]);
  let guard = 0;
  while (guard < IRC_TIMELINE_BEATS.length + 2) {
    guard += 1;
    const candidateState: GameState = {
      ...projected,
      lore: {
        ...projected.lore,
        irc: {
          ...projected.lore.irc,
          seenBeatIds: [...localSeen],
        },
      },
    };
    const beat = nextIrcBeat(candidateState);
    if (!beat) break;
    const nextProjected = applyIrcBeat(projected, beat);
    if (nextProjected === projected) {
      // Defensive: mark seen locally to avoid a loop if an earlier beat was
      // recorded only in the persisted IRC state.
      localSeen = new Set([...localSeen, beat.id]);
      continue;
    }
    nextState = applyTimelineBeatToState(nextState, beat, { now, emit: true });
    projected = nextProjected;
    localSeen = new Set([...localSeen, beat.id]);
    fired.push(beat.id);
  }

  return {
    state: nextState,
    firedBeatIds: fired,
    nextGameState: projected !== gameState ? projected : null,
  };
}
