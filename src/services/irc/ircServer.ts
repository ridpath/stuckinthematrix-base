/**
 * Pure IRC simulator state and reducer.
 *
 * The component only renders this state and dispatches actions. No timers,
 * Math.random or Date.now live inside the reducer: callers inject `ts` and
 * `now` explicitly.
 */

import type { GameState } from '../../../types';
import {
  IRC_CHANNEL_LIST,
  IRC_CHANNEL_MOTD,
  IRC_DEFAULT_TOPIC,
  IRC_ROSTER_LIST,
  IRC_ROSTER_SIZE,
  IRC_ROSTER_VERSION,
  ircNickKey,
  isReservedIrcNick,
  resolveIrcPerson,
  sanitizePlayerNick,
  type IrcPerson,
} from '../../data/irc/roster';
import { IRC_EXTRA_CAST } from '../../data/ircCast';

export const IRC_RING_CAP = 2000;
export const IRC_CHANNEL_BUFFER = '#underground';
export const IRC_PLAYER_ID = 'player';
export const IRC_STORAGE_KEY = 'matrix-breach:irc-session:v1';

export type IrcLineKind =
  | 'say'
  | 'action'
  | 'notice'
  | 'join'
  | 'part'
  | 'quit'
  | 'kick'
  | 'nick'
  | 'mode'
  | 'topic'
  | 'server'
  | 'numeric'
  | 'dm-out'
  | 'dm-in'
  | 'hint'
  | 'wire';

export interface IrcLine {
  id: string;
  seq: number;
  ts: number;
  buffer: string;
  kind: IrcLineKind;
  from: string | null;
  fromId?: string | null;
  text: string;
  explicit?: boolean;
  numeric?: number;
  isPlayer?: boolean;
  color?: string;
  /** Curated drop id from linkDrops.ts. Only known curated ids are interactive. */
  dropId?: string;
}

export interface IrcPersonState extends IrcPerson {
  online: boolean;
  away: string | null;
  signon: number;
  lastSpoke: number;
}

export interface IrcMemberState {
  op: boolean;
  voice: boolean;
  joinedAt: number;
}

export interface IrcChannelState {
  name: string;
  topic: string;
  topicBy: string;
  topicAt: number;
  modes: string;
  locked: boolean;
  members: Record<string, IrcMemberState>;
  order: string[];
}

export interface WhowasRecord {
  nick: string;
  personId: string;
  user: string;
  host: string;
  realName: string;
  signon: number;
  at: number;
}

/**
 * Persisted phase of a scripted kick/rant or JimJones rename cycle. The
 * scheduler owns timing; this marker lets pause/dispose/reload reconcile the
 * affected member back to a clean state instead of losing them forever.
 */
export type ScriptedCycle =
  | { kind: 'kick'; victimId: string; op: boolean; voice: boolean }
  | { kind: 'jim'; step: 1 | 2 }
  | null;

export interface IrcState {
  version: 1;
  rosterVersion: number;
  connection: 'online' | 'offline';
  filter: boolean;
  people: Record<string, IrcPersonState>;
  nicks: Record<string, string>;
  channels: Record<string, IrcChannelState>;
  buffers: Record<string, IrcLine[]>;
  unread: Record<string, number>;
  activeBuffer: string;
  queryTarget: string | null;
  ignored: Record<string, true>;
  seenBeatIds: string[];
  lastSeq: number;
  lastTs: number;
  playerOriginalHandle: string;
  motd: string;
  triviaPrompt: string | null;
  whowas: Record<string, WhowasRecord>;
  scriptedCycle: ScriptedCycle;
  /** Timestamp of the last accepted /report (cooldown guard; optional for old snapshots). */
  lastReportAt?: number;
  /** Wire-service item ids already printed by /news (optional for old snapshots). */
  newsSeen?: string[];
  /**
   * Number of explicit player link-policy violations seen this session
   * (optional for old snapshots; backfilled to 0 on load). 0 = clean, 1 =
   * warned (next explicit violation is kicked by an online NPC op), 2+ =
   * kicked at least once (every later explicit violation is kicked again).
   */
  linkViolations?: number;
  /**
   * Transient out-of-character `/further` reading-shelf overlay visibility
   * (optional for old snapshots; never persisted open). Local UI state only.
   */
  furtherOpen?: boolean;
}

export interface IrcEnv {
  now?: number;
}

export function deterministicSignon(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 1700000000000 + (h >>> 0) % (365 * 24 * 3600 * 1000);
}

export function initialChannelModes(): string {
  return '+nt';
}

export function channelModeSet(modes: string): { n: boolean; t: boolean; m: boolean } {
  const set = { n: false, t: false, m: false };
  let adding = true;
  for (const ch of modes) {
    if (ch === '+') adding = true;
    else if (ch === '-') adding = false;
    else if (ch === 'n') set.n = adding;
    else if (ch === 't') set.t = adding;
    else if (ch === 'm') set.m = adding;
  }
  return set;
}

export function formatChannelModes(modes: { n: boolean; t: boolean; m: boolean }): string {
  const on = (modes.n ? 'n' : '') + (modes.t ? 't' : '') + (modes.m ? 'm' : '');
  return on ? `+${on}` : '+';
}

export function rebuildNickIndex(people: Record<string, IrcPersonState>): Record<string, string> {
  const index: Record<string, string> = {};
  for (const person of Object.values(people)) {
    const keys = [person.id, person.nick, ...person.aliases];
    for (const key of keys) {
      const k = ircNickKey(key);
      if (!k) continue;
      const owner = index[k];
      // Roster people always win over the player's aliases; a player alias
      // must never shadow a real person's nick or id.
      if (!owner || owner === person.id || (owner === IRC_PLAYER_ID && person.id !== IRC_PLAYER_ID)) {
        index[k] = person.id;
      }
    }
  }
  return index;
}

export function findPersonIdByNick(state: IrcState, raw: string): string | null {
  const key = ircNickKey(raw);
  if (!key) return null;
  const direct = state.nicks[key];
  if (direct && state.people[direct]) return direct;
  for (const person of Object.values(state.people)) {
    if (ircNickKey(person.id) === key || ircNickKey(person.nick) === key) return person.id;
    if (person.aliases.some((alias) => ircNickKey(alias) === key)) return person.id;
  }
  return null;
}

export function getPerson(state: IrcState, id: string): IrcPersonState | null {
  return state.people[id] ?? null;
}

export function getPersonByNick(state: IrcState, raw: string): IrcPersonState | null {
  const id = findPersonIdByNick(state, raw);
  return id ? state.people[id] ?? null : null;
}

export function displayNick(state: IrcState, id: string): string {
  if (id === IRC_PLAYER_ID) return state.people[IRC_PLAYER_ID]?.nick ?? 'player';
  return state.people[id]?.nick ?? id;
}

export function createPlayerPerson(
  handle: string,
  _now: number,
): { person: IrcPersonState; changed: boolean } {
  const safe = sanitizePlayerNick(handle);
  const display = safe.nick;
  const original = handle && handle.trim() ? handle.trim() : 'player';
  const aliases = new Set<string>();
  // Never alias a reserved/roster handle to the player: the real person must
  // stay reachable by /whois and /msg even when the saved handle collides.
  if (safe.changed && original.toLowerCase() !== display.toLowerCase() && !isReservedIrcNick(original)) {
    aliases.add(original);
  }
  const person: IrcPersonState = {
    id: IRC_PLAYER_ID,
    nick: display,
    aliases: [...aliases],
    rawSpellings: [],
    user: `~${display.toLowerCase()}`,
    host: 'irc.underground.net',
    realName: display,
    groups: [],
    personaId: undefined,
    ircOperator: false,
    activity: 'core',
    online: true,
    away: null,
    signon: deterministicSignon('player:' + original),
    lastSpoke: 0,
  };
  return { person, changed: safe.changed };
}

export function appendLine(
  state: IrcState,
  input: Omit<IrcLine, 'id' | 'seq' | 'ts' | 'buffer'> & { buffer?: string; ts?: number },
  env: IrcEnv = {},
): IrcState {
  const buffer = input.buffer ?? state.activeBuffer;
  const seq = state.lastSeq + 1;
  const ts = input.ts ?? env.now ?? state.lastTs ?? 0;
  const line: IrcLine = {
    ...input,
    buffer,
    id: `l${seq}`,
    seq,
    ts,
  };
  const existing = state.buffers[buffer] ?? [];
  const nextLines =
    existing.length >= IRC_RING_CAP
      ? [...existing.slice(existing.length - IRC_RING_CAP + 1), line]
      : [...existing, line];
  const unread = buffer === state.activeBuffer ? 0 : (state.unread[buffer] ?? 0) + 1;
  return {
    ...state,
    buffers: { ...state.buffers, [buffer]: nextLines },
    unread: { ...state.unread, [buffer]: unread },
    lastSeq: seq,
    lastTs: ts,
  };
}

export function appendServerLine(
  state: IrcState,
  text: string,
  ts: number,
  opts: {
    kind?: IrcLineKind;
    buffer?: string;
    explicit?: boolean;
    numeric?: number;
    from?: string | null;
    dropId?: string;
  } = {},
): IrcState {
  return appendLine(
    state,
    {
      kind: opts.kind ?? 'server',
      from: opts.from ?? 'System',
      text,
      buffer: opts.buffer,
      explicit: opts.explicit,
      numeric: opts.numeric,
      dropId: opts.dropId,
      ts,
    },
    { now: ts },
  );
}

export function appendChatLine(
  state: IrcState,
  fromId: string,
  text: string,
  ts: number,
  opts: {
    buffer?: string;
    kind?: 'say' | 'action' | 'notice' | 'dm-out' | 'dm-in' | 'hint';
    explicit?: boolean;
    isPlayer?: boolean;
    color?: string;
  } = {},
): IrcState {
  const person = state.people[fromId];
  const from = person?.nick ?? (fromId === 'System' ? 'System' : fromId);
  const next = appendLine(
    state,
    {
      kind: opts.kind ?? 'say',
      from,
      fromId,
      text,
      buffer: opts.buffer,
      explicit: opts.explicit,
      isPlayer: opts.isPlayer ?? fromId === IRC_PLAYER_ID,
      color: opts.color,
      ts,
    },
    { now: ts },
  );
  if (next.people[fromId] && next.people[fromId].lastSpoke !== ts) {
    next.people = {
      ...next.people,
      [fromId]: { ...next.people[fromId], lastSpoke: ts },
    };
  }
  return next;
}

function makeInitialMemberState(op: boolean, voice: boolean, joinedAt: number): IrcMemberState {
  return { op, voice, joinedAt };
}

export function createBaseIrcState(gameState: GameState, now: number = Date.now()): IrcState {
  const originalHandle = gameState.lore?.handle ?? '';
  const { person: player, changed } = createPlayerPerson(originalHandle, now);
  const people: Record<string, IrcPersonState> = {};
  for (const person of IRC_ROSTER_LIST) {
    people[person.id] = {
      ...person,
      aliases: [...person.aliases],
      rawSpellings: [...person.rawSpellings],
      groups: [...person.groups],
      online: true,
      away: null,
      signon: deterministicSignon(person.id),
      lastSpoke: 0,
    };
  }
  people[IRC_PLAYER_ID] = player;

  const ops = new Set(['Overfien', 'Vulgar'].map((n) => resolveIrcPerson(n)!.id));
  const voiced = new Set([...IRC_EXTRA_CAST, 'jduck', 'elfmaster'].map((n) => resolveIrcPerson(n)!.id));

  const undergroundMembers: Record<string, IrcMemberState> = {};
  const undergroundOrder: string[] = [];
  for (const person of IRC_ROSTER_LIST) {
    undergroundMembers[person.id] = makeInitialMemberState(
      ops.has(person.id),
      !ops.has(person.id) && voiced.has(person.id),
      deterministicSignon('join:' + person.id),
    );
    undergroundOrder.push(person.id);
  }
  undergroundMembers[IRC_PLAYER_ID] = makeInitialMemberState(
    gameState.lore?.irc?.playerIsOp === true,
    gameState.lore?.irc?.playerIsOp !== true && gameState.lore?.irc?.playerIsVoiced === true,
    now,
  );
  undergroundOrder.push(IRC_PLAYER_ID);

  const channels: Record<string, IrcChannelState> = {
    '#underground': {
      name: '#underground',
      topic: IRC_DEFAULT_TOPIC,
      topicBy: 'Overfien',
      topicAt: deterministicSignon('topic:#underground'),
      modes: initialChannelModes(),
      locked: false,
      members: undergroundMembers,
      order: undergroundOrder,
    },
  };
  for (const info of IRC_CHANNEL_LIST) {
    if (info.name === '#underground') continue;
    const members: Record<string, IrcMemberState> = {};
    for (const id of info.members) {
      members[id] = makeInitialMemberState(false, false, deterministicSignon(`join:${info.name}:${id}`));
    }
    channels[info.name] = {
      name: info.name,
      topic: info.topic,
      topicBy: 'Overfien',
      topicAt: deterministicSignon(`topic:${info.name}`),
      modes: info.modes,
      locked: true,
      members,
      order: [...info.members],
    };
  }

  let state: IrcState = {
    version: 1,
    rosterVersion: IRC_ROSTER_VERSION,
    connection: 'online',
    filter: gameState.lore?.irc?.filtered === true,
    people,
    nicks: rebuildNickIndex(people),
    channels,
    buffers: {},
    unread: {},
    activeBuffer: IRC_CHANNEL_BUFFER,
    queryTarget: null,
    ignored: {},
    seenBeatIds: [...(gameState.lore?.irc?.seenBeatIds ?? [])],
    lastSeq: 0,
    lastTs: now,
    playerOriginalHandle: originalHandle || 'player',
    motd: IRC_CHANNEL_MOTD,
    triviaPrompt: null,
    whowas: {},
    scriptedCycle: null,
    newsSeen: [],
    linkViolations: 0,
    furtherOpen: false,
  };

  state = appendServerLine(state, '*** Connected to irc.underground.net', now, {
    buffer: IRC_CHANNEL_BUFFER,
  });
  state = appendServerLine(state, `*** Topic: ${channels['#underground'].topic}`, now, {
    buffer: IRC_CHANNEL_BUFFER,
  });
  state = appendServerLine(
    state,
    `*** Users: ${Object.keys(channels['#underground'].members).length}`,
    now,
    { buffer: IRC_CHANNEL_BUFFER },
  );
  state = appendServerLine(state, `*** MOTD: ${IRC_CHANNEL_MOTD}`, now, {
    buffer: IRC_CHANNEL_BUFFER,
  });
  if (changed) {
    state = appendServerLine(
      state,
      `*** Note: handle "${originalHandle || 'player'}" is reserved in the IRC roster; using "${player.nick}" for this session.`,
      now,
      { buffer: IRC_CHANNEL_BUFFER },
    );
  }
  return state;
}

// ---------------------------------------------------------------------------
// Membership / modes / identity mutations
// ---------------------------------------------------------------------------

function cloneChannel(channel: IrcChannelState): IrcChannelState {
  return {
    ...channel,
    members: Object.fromEntries(Object.entries(channel.members).map(([id, m]) => [id, { ...m }])),
    order: [...channel.order],
  };
}

export function joinChannel(
  state: IrcState,
  personId: string,
  ts: number,
  channelName: string = IRC_CHANNEL_BUFFER,
  opts: { silent?: boolean; op?: boolean; voice?: boolean } = {},
): IrcState {
  const channel = state.channels[channelName];
  const person = state.people[personId];
  if (!channel || !person || channel.members[personId]) return state;
  const nextChannel = cloneChannel(channel);
  nextChannel.members[personId] = makeInitialMemberState(opts.op === true, opts.voice === true, ts);
  if (!nextChannel.order.includes(personId)) nextChannel.order.push(personId);
  let next: IrcState = {
    ...state,
    channels: { ...state.channels, [channelName]: nextChannel },
    people: { ...state.people, [personId]: { ...person, online: true } },
  };
  if (!opts.silent) {
    next = appendServerLine(next, `*** ${person.nick} has joined ${channelName}`, ts, {
      kind: 'join',
      buffer: channelName,
    });
  }
  return next;
}

export function partChannel(
  state: IrcState,
  personId: string,
  ts: number,
  reason?: string,
  channelName: string = IRC_CHANNEL_BUFFER,
  opts: { silent?: boolean } = {},
): IrcState {
  const channel = state.channels[channelName];
  const person = state.people[personId];
  if (!channel || !person || !channel.members[personId]) return state;
  const nextChannel = cloneChannel(channel);
  delete nextChannel.members[personId];
  nextChannel.order = nextChannel.order.filter((id) => id !== personId);
  let next: IrcState = {
    ...state,
    channels: { ...state.channels, [channelName]: nextChannel },
  };
  if (!opts.silent) {
    const suffix = reason ? ` (${reason})` : '';
    next = appendServerLine(next, `*** ${person.nick} has left ${channelName}${suffix}`, ts, {
      kind: 'part',
      buffer: channelName,
    });
  }
  return next;
}

export function quitServer(
  state: IrcState,
  personId: string,
  ts: number,
  reason = 'leaving',
  opts: { silent?: boolean } = {},
): IrcState {
  const person = state.people[personId];
  if (!person) return state;
  const nextChannels: Record<string, IrcChannelState> = { ...state.channels };
  let changed = false;
  for (const [name, channel] of Object.entries(nextChannels)) {
    if (!channel.members[personId]) continue;
    const nextChannel = cloneChannel(channel);
    delete nextChannel.members[personId];
    nextChannel.order = nextChannel.order.filter((id) => id !== personId);
    nextChannels[name] = nextChannel;
    changed = true;
  }
  let next: IrcState = {
    ...state,
    channels: changed ? nextChannels : state.channels,
    people: { ...state.people, [personId]: { ...person, online: false, away: null } },
  };
  const whowasKey = ircNickKey(person.nick);
  next = {
    ...next,
    whowas: {
      ...next.whowas,
      [whowasKey]: {
        nick: person.nick,
        personId,
        user: person.user,
        host: person.host,
        realName: person.realName,
        signon: person.signon,
        at: ts,
      },
    },
  };
  if (!opts.silent) {
    next = appendServerLine(next, `*** ${person.nick} has quit IRC (Quit: ${reason})`, ts, {
      kind: 'quit',
      buffer: IRC_CHANNEL_BUFFER,
    });
  }
  return next;
}

export function kickFromChannel(
  state: IrcState,
  byId: string,
  personId: string,
  reason: string,
  ts: number,
  channelName: string = IRC_CHANNEL_BUFFER,
  opts: { silent?: boolean; enforce?: boolean } = {},
): IrcState {
  const channel = state.channels[channelName];
  const by = state.people[byId];
  const target = state.people[personId];
  if (!channel || !by || !target || !channel.members[personId]) return state;
  if (opts.enforce !== false && !channel.members[byId]?.op) {
    return appendServerLine(state, "You're not a channel operator", ts);
  }
  const nextChannel = cloneChannel(channel);
  delete nextChannel.members[personId];
  nextChannel.order = nextChannel.order.filter((id) => id !== personId);
  let next: IrcState = { ...state, channels: { ...state.channels, [channelName]: nextChannel } };
  if (!opts.silent) {
    next = appendServerLine(
      next,
      `*** ${target.nick} was kicked by ${by.nick} (${reason})`,
      ts,
      { kind: 'kick', buffer: channelName },
    );
  }
  return next;
}

export function setMemberMode(
  state: IrcState,
  channelName: string,
  targetId: string,
  mode: 'op' | 'voice',
  giving: boolean,
  _ts: number,
): IrcState {
  const channel = state.channels[channelName];
  if (!channel || !channel.members[targetId]) return state;
  const nextChannel = cloneChannel(channel);
  nextChannel.members[targetId] = {
    ...nextChannel.members[targetId],
    [mode]: giving,
  };
  return { ...state, channels: { ...state.channels, [channelName]: nextChannel } };
}

export function applyModeLine(
  state: IrcState,
  channelName: string,
  targetId: string,
  mode: 'op' | 'voice',
  giving: boolean,
  by: string | null,
  ts: number,
  opts: { silent?: boolean; style?: 'timeline' | 'command' } = {},
): IrcState {
  const channel = state.channels[channelName];
  const target = state.people[targetId];
  if (!channel || !target || !channel.members[targetId]) return state;
  const flag = mode === 'op' ? 'o' : 'v';
  let next = setMemberMode(state, channelName, targetId, mode, giving, ts);
  if (opts.silent) return next;
  const byNick = by ? displayNick(next, by) : 'System';
  const text =
    opts.style === 'command'
      ? `-:- mode/${channelName} [${giving ? '+' : '-'}${flag} ${target.nick}] by ${byNick}`
      : `*** ${byNick} sets mode ${giving ? '+' : '-'}${flag} ${target.nick}`;
  next = appendServerLine(next, text, ts, { kind: 'mode', buffer: channelName });
  return next;
}

export function applyChannelMode(
  state: IrcState,
  channelName: string,
  flag: 'm' | 't' | 'n',
  giving: boolean,
  by: string | null,
  ts: number,
  opts: { silent?: boolean; style?: 'timeline' | 'command' } = {},
): IrcState {
  const channel = state.channels[channelName];
  if (!channel) return state;
  const current = channelModeSet(channel.modes);
  const modes = { ...current, [flag]: giving };
  const nextChannel: IrcChannelState = {
    ...cloneChannel(channel),
    modes: formatChannelModes(modes),
  };
  let next: IrcState = { ...state, channels: { ...state.channels, [channelName]: nextChannel } };
  if (!opts.silent) {
    const byNick = by ? displayNick(next, by) : 'System';
    const text =
      opts.style === 'command'
        ? `-:- mode/${channelName} [${giving ? '+' : '-'}${flag}] by ${byNick}`
        : `*** ${byNick} sets mode ${giving ? '+' : '-'}${flag} ${channelName}`;
    next = appendServerLine(next, text, ts, { kind: 'mode', buffer: channelName });
  }
  return next;
}

export function setChannelTopic(
  state: IrcState,
  channelName: string,
  text: string,
  byId: string | null,
  ts: number,
  opts: { silent?: boolean } = {},
): IrcState {
  const channel = state.channels[channelName];
  if (!channel) return state;
  const byNick = byId ? displayNick(state, byId) : 'The channel';
  const nextChannel: IrcChannelState = {
    ...cloneChannel(channel),
    topic: text,
    topicBy: byId ?? 'System',
    topicAt: ts,
  };
  let next: IrcState = { ...state, channels: { ...state.channels, [channelName]: nextChannel } };
  if (!opts.silent) {
    next = appendServerLine(
      next,
      `*** ${byNick} changed the topic of ${channelName} to: ${text}`,
      ts,
      { kind: 'topic', buffer: channelName },
    );
  }
  return next;
}

export function updatePersonNick(
  state: IrcState,
  personId: string,
  newNick: string,
  ts: number,
  opts: { silent?: boolean } = {},
): IrcState {
  const person = state.people[personId];
  if (!person) return state;
  const oldNick = person.nick;
  if (oldNick === newNick) return state;
  const aliases = new Set(person.aliases);
  if (oldNick.toLowerCase() !== newNick.toLowerCase()) aliases.add(oldNick);
  const nextPeople: Record<string, IrcPersonState> = {
    ...state.people,
    [personId]: {
      ...person,
      nick: newNick,
      realName: person.id === IRC_PLAYER_ID ? newNick : person.realName,
      aliases: [...aliases],
    },
  };
  const whowas: Record<string, WhowasRecord> = {
    ...state.whowas,
    [ircNickKey(oldNick)]: {
      nick: oldNick,
      personId,
      user: person.user,
      host: person.host,
      realName: person.realName,
      signon: person.signon,
      at: ts,
    },
  };
  let next: IrcState = {
    ...state,
    people: nextPeople,
    nicks: rebuildNickIndex(nextPeople),
    whowas,
  };
  if (!opts.silent) {
    next = appendServerLine(next, `*** ${oldNick} is now known as ${newNick}`, ts, {
      kind: 'nick',
      buffer: IRC_CHANNEL_BUFFER,
    });
  }
  return next;
}

/**
 * Restore a member left mid-cycle by a paused/disposed/reloaded scheduler.
 * Cancels the remaining scripted beats: a kicked victim rejoins with its
 * original flags, and JimJones is online on #underground under his own nick
 * again. Returns the same state when no cycle was pending.
 */
export function reconcileInterruptedCycle(state: IrcState, ts: number): IrcState {
  const cycle = state.scriptedCycle;
  if (!cycle) return state;
  let next = state;

  if (cycle.kind === 'kick') {
    const person = next.people[cycle.victimId];
    if (person) {
      if (!person.online) {
        next = { ...next, people: { ...next.people, [cycle.victimId]: { ...person, online: true } } };
      }
      const channel = next.channels[IRC_CHANNEL_BUFFER];
      if (!channel?.members[cycle.victimId]) {
        next = joinChannel(next, cycle.victimId, ts, IRC_CHANNEL_BUFFER, {
          silent: true,
          op: cycle.op,
          voice: cycle.voice,
        });
      } else if (
        channel.members[cycle.victimId].op !== cycle.op
        || channel.members[cycle.victimId].voice !== cycle.voice
      ) {
        const nextChannel = cloneChannel(channel);
        nextChannel.members[cycle.victimId] = {
          ...nextChannel.members[cycle.victimId],
          op: cycle.op,
          voice: cycle.voice,
        };
        next = { ...next, channels: { ...next.channels, [IRC_CHANNEL_BUFFER]: nextChannel } };
      }
    }
  } else {
    const jimId = resolveIrcPerson('JimJones')?.id ?? 'jimjones';
    const person = next.people[jimId];
    if (person) {
      if (person.nick !== 'JimJones') {
        next = updatePersonNick(next, jimId, 'JimJones', ts, { silent: true });
      }
      if (!next.people[jimId]?.online) {
        next = {
          ...next,
          people: { ...next.people, [jimId]: { ...next.people[jimId], online: true } },
        };
      }
      if (!onChannel(next, jimId, IRC_CHANNEL_BUFFER)) {
        next = joinChannel(next, jimId, ts, IRC_CHANNEL_BUFFER, { silent: true });
      }
    }
  }

  return next.scriptedCycle === null ? next : { ...next, scriptedCycle: null };
}

export function setAway(state: IrcState, personId: string, message: string | null): IrcState {
  const person = state.people[personId];
  if (!person) return state;
  return { ...state, people: { ...state.people, [personId]: { ...person, away: message } } };
}

export function setFilter(state: IrcState, filter: boolean): IrcState {
  return state.filter === filter ? state : { ...state, filter };
}

/** Open or close the transient OOC `/further` reading shelf overlay. */
export function setFurtherOpen(state: IrcState, open: boolean): IrcState {
  const current = state.furtherOpen === true;
  return current === open ? state : { ...state, furtherOpen: open };
}

export function setActiveBuffer(state: IrcState, buffer: string, queryTarget: string | null): IrcState {
  const buffers = state.buffers[buffer] ? state.buffers : { ...state.buffers, [buffer]: [] };
  return {
    ...state,
    activeBuffer: buffer,
    queryTarget,
    buffers,
    unread: { ...state.unread, [buffer]: 0 },
  };
}

export function markBufferRead(state: IrcState, buffer: string): IrcState {
  return { ...state, unread: { ...state.unread, [buffer]: 0 } };
}

export function setConnection(state: IrcState, connection: 'online' | 'offline'): IrcState {
  return { ...state, connection };
}

export function setIgnored(state: IrcState, personId: string, ignored: boolean): IrcState {
  const next = { ...state.ignored };
  if (ignored) next[personId] = true;
  else delete next[personId];
  return { ...state, ignored: next };
}

export function clearBuffer(state: IrcState, buffer: string = state.activeBuffer): IrcState {
  return {
    ...state,
    buffers: { ...state.buffers, [buffer]: [] },
    unread: { ...state.unread, [buffer]: 0 },
  };
}

export function setMotd(state: IrcState, motd: string): IrcState {
  return { ...state, motd };
}

// ---------------------------------------------------------------------------
// Filter classifier
// ---------------------------------------------------------------------------

// Curated legacy explicit terms: avoids the old false positives on "bar" and
// "damn" while still covering legacy party/drunk pools that lack tags.
const LEGACY_EXPLICIT_PATTERN =
  /\b(drunk|drinks?|drinking|beer|booze|vodka|whiskey|tequila|jager|bourbon|cocaine|coke|weed|pot|marijuana|lsd|mdma|ecstasy|shrooms?|hallucinogens?|amphetamines?|hungover|hangover|wasted|stoned|buzzed|hic|pissed|shit|fuck|fucking|porn|nude|orgasm|titties|breasts?|bastard|bitch)\b/i;

/**
 * Explicit-content classifier: explicit flags always win; untagged legacy
 * lines use the curated classifier. New content carries `explicit: false`.
 */
export function isExplicitContent(text: string, explicitFlag?: boolean): boolean {
  if (explicitFlag === true) return true;
  if (explicitFlag === false) return false;
  return LEGACY_EXPLICIT_PATTERN.test(text);
}

export function lineIsHiddenByFilter(line: IrcLine, filter: boolean): boolean {
  return filter && isExplicitContent(line.text, line.explicit);
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

export type IrcAction =
  | { type: 'APPEND_SERVER'; text: string; ts: number; kind?: IrcLineKind; buffer?: string; explicit?: boolean; numeric?: number; dropId?: string }
  | { type: 'APPEND_CHAT'; fromId: string; text: string; ts: number; buffer?: string; kind?: 'say' | 'action' | 'notice' | 'dm-out' | 'dm-in' | 'hint'; explicit?: boolean; isPlayer?: boolean }
  | { type: 'JOIN'; personId: string; ts: number; channel?: string; silent?: boolean; op?: boolean; voice?: boolean }
  | { type: 'PART'; personId: string; ts: number; reason?: string; channel?: string; silent?: boolean }
  | { type: 'QUIT'; personId: string; ts: number; reason?: string; silent?: boolean }
  | { type: 'KICK'; byId: string; personId: string; reason: string; ts: number; channel?: string; silent?: boolean; enforce?: boolean }
  | { type: 'MODE'; channel?: string; targetId: string; mode: 'op' | 'voice'; giving: boolean; byId: string | null; ts: number; silent?: boolean; style?: 'timeline' | 'command' }
  | { type: 'CHANNEL_MODE'; channel?: string; flag: 'm' | 't' | 'n'; giving: boolean; byId: string | null; ts: number; silent?: boolean; style?: 'timeline' | 'command' }
  | { type: 'TOPIC'; channel?: string; text: string; byId: string | null; ts: number; silent?: boolean }
  | { type: 'NICK'; personId: string; newNick: string; ts: number; silent?: boolean }
  | { type: 'AWAY'; personId: string; message: string | null }
  | { type: 'FILTER'; filter: boolean }
  | { type: 'ACTIVE_BUFFER'; buffer: string; queryTarget: string | null }
  | { type: 'CONNECTION'; connection: 'online' | 'offline' }
  | { type: 'IGNORE'; personId: string; ignored: boolean }
  | { type: 'CLEAR_BUFFER'; buffer?: string }
  | { type: 'MOTD'; motd: string }
  | { type: 'FURTHER_READING'; open: boolean };

export function reduceIrc(state: IrcState, action: IrcAction, _env: IrcEnv = {}): IrcState {
  switch (action.type) {
    case 'APPEND_SERVER':
      return appendServerLine(state, action.text, action.ts, {
        kind: action.kind,
        buffer: action.buffer,
        explicit: action.explicit,
        numeric: action.numeric,
        dropId: action.dropId,
      });
    case 'APPEND_CHAT':
      return appendChatLine(state, action.fromId, action.text, action.ts, {
        buffer: action.buffer,
        kind: action.kind,
        explicit: action.explicit,
        isPlayer: action.isPlayer,
      });
    case 'JOIN':
      return joinChannel(state, action.personId, action.ts, action.channel ?? IRC_CHANNEL_BUFFER, action);
    case 'PART':
      return partChannel(state, action.personId, action.ts, action.reason, action.channel ?? IRC_CHANNEL_BUFFER, action);
    case 'QUIT':
      return quitServer(state, action.personId, action.ts, action.reason, action);
    case 'KICK':
      return kickFromChannel(state, action.byId, action.personId, action.reason, action.ts, action.channel ?? IRC_CHANNEL_BUFFER, action);
    case 'MODE':
      return applyModeLine(state, action.channel ?? IRC_CHANNEL_BUFFER, action.targetId, action.mode, action.giving, action.byId, action.ts, action);
    case 'CHANNEL_MODE':
      return applyChannelMode(state, action.channel ?? IRC_CHANNEL_BUFFER, action.flag, action.giving, action.byId, action.ts, action);
    case 'TOPIC':
      return setChannelTopic(state, action.channel ?? IRC_CHANNEL_BUFFER, action.text, action.byId, action.ts, action);
    case 'NICK':
      return updatePersonNick(state, action.personId, action.newNick, action.ts, action);
    case 'AWAY':
      return setAway(state, action.personId, action.message);
    case 'FILTER':
      return setFilter(state, action.filter);
    case 'ACTIVE_BUFFER':
      return setActiveBuffer(state, action.buffer, action.queryTarget);
    case 'CONNECTION':
      return setConnection(state, action.connection);
    case 'IGNORE':
      return setIgnored(state, action.personId, action.ignored);
    case 'CLEAR_BUFFER':
      return clearBuffer(state, action.buffer);
    case 'MOTD':
      return setMotd(state, action.motd);
    case 'FURTHER_READING':
      return setFurtherOpen(state, action.open);
    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Lookup / display helpers used by commands and UI
// ---------------------------------------------------------------------------

export function onChannel(state: IrcState, personId: string, channelName = IRC_CHANNEL_BUFFER): boolean {
  return Boolean(state.channels[channelName]?.members[personId]);
}

export function channelMemberIds(state: IrcState, channelName = IRC_CHANNEL_BUFFER): string[] {
  return Object.keys(state.channels[channelName]?.members ?? {});
}

/** Deterministic /names ordering: ops, voiced, plain; alphabetical within group; player last. */
export function orderedChannelMembers(state: IrcState, channelName = IRC_CHANNEL_BUFFER): string[] {
  const channel = state.channels[channelName];
  if (!channel) return [];
  const ids = Object.keys(channel.members).filter((id) => state.people[id]);
  const groupRank = (id: string): number => {
    if (id === IRC_PLAYER_ID) return 3;
    const member = channel.members[id];
    if (member.op) return 0;
    if (member.voice) return 1;
    return 2;
  };
  return ids.sort((a, b) => {
    const rank = groupRank(a) - groupRank(b);
    if (rank !== 0) return rank;
    if (a === IRC_PLAYER_ID) return 1;
    if (b === IRC_PLAYER_ID) return -1;
    return ircNickKey(state.people[a].nick).localeCompare(ircNickKey(state.people[b].nick));
  });
}

export function channelMemberLabel(state: IrcState, channelName: string, id: string): { mark: string; nick: string } {
  const channel = state.channels[channelName];
  const member = channel?.members[id];
  const mark = member?.op ? '@' : member?.voice ? '+' : '';
  return { mark, nick: state.people[id]?.nick ?? id };
}

export function renderNamesLines(state: IrcState, channelName: string = IRC_CHANNEL_BUFFER): string[] {
  const channel = state.channels[channelName];
  if (!channel) return [];
  const ordered = orderedChannelMembers(state, channelName);
  const count = ordered.length;
  const maxNick = ordered.reduce((max, id) => Math.max(max, [...(state.people[id]?.nick ?? id)].length), 10);
  const fieldWidth = Math.max(10, maxNick + 1);
  const lines: string[] = [];
  lines.push(`-:- [Users(${channelName}:${count}/${count})]`);
  for (let i = 0; i < ordered.length; i += 5) {
    const chunk = ordered.slice(i, i + 5);
    const cells = chunk.map((id) => {
      const { mark, nick } = channelMemberLabel(state, channelName, id);
      const field = (mark ? mark + nick : nick).padEnd(fieldWidth);
      return `[ ${field}]`;
    });
    lines.push(cells.join(' '));
  }
  lines.push('-:- End of /NAMES list.');
  return lines;
}

export function formatWhoFlags(state: IrcState, channelName: string, id: string): string {
  const channel = state.channels[channelName];
  const person = state.people[id];
  const member = channel?.members[id];
  let flags = person?.away ? 'G' : 'H';
  if (person?.ircOperator) flags += '*';
  // WHO shows a single channel-status prefix, matching /names: @ wins over +.
  if (member?.op) flags += '@';
  else if (member?.voice) flags += '+';
  return flags;
}

export function getChannelTopic(state: IrcState, channelName = IRC_CHANNEL_BUFFER): string {
  return state.channels[channelName]?.topic ?? '';
}

export function getLockedChannelsForState(state: IrcState, personId: string): string[] {
  return Object.entries(state.channels)
    .filter(([, channel]) => channel.locked && channel.members[personId])
    .map(([name]) => name);
}

export function formatIdle(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return `${hours} hours ${mins} mins ${secs} secs`;
}

export function deterministicIdleMs(_state: IrcState, personId: string): number {
  const h = deterministicSignon('idle:' + personId) - 1700000000000;
  return h % (3600 * 1000);
}

export { IRC_ROSTER_SIZE };
