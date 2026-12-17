/**
 * Local BitchX-style command and input dispatcher for the IRC simulator.
 *
 * Every reply is generated locally. No sockets, DCC, /exec or /shell exist.
 * The dispatcher is mostly pure: it receives state, GameState and `now`, and
 * returns the next state plus a filterChanged flag for the engine to persist.
 */

import type { GameState } from '../../../types';
import { ETHICS_DISCLAIMER } from '../../data/lore/ethics';
import { IRC_DISCLAIMER } from '../../data/irc/chatterExpansion';
import { IRC_CHANNEL_RULES_TEXT } from '../../data/irc/channelRules';
import { boardHintsForDrop, getLinkDrop, getShelfDrops } from '../../data/irc/linkDrops';
import {
  getEligibleNewsItems,
  getNewsItem,
  isNewsItemEligible,
  nextUnseenNewsItem,
  type IrcNewsItem,
} from '../../data/irc/newsWire';
import {
  dropMarker,
  formatDropStatus,
  getDropStatus,
  newsProgressForGameState,
} from './ircInteractivity';
import { DRUNK_NAMES } from './ircScheduler';
import {
  classifyChannelText,
  type LinkPolicyReason,
} from './ircLinkPolicy';
import { levelIrcHint } from '../../data/levelPedagogy';
import {
  DEEP_THREADS,
} from '../../data/irc/threads/deepThreads';
import { pickDeepGroupLine, DEEP_GROUP_LINES, type DeepGroupId } from '../../data/irc/deepLines';
import { pickGroupLine, type IrcGroupId } from '../../data/irc/groupLines';
import { BOT_DM_GROUP, PERSONAS, getDMReply, personaForHandle, pickReply } from '../../data/ircChatter';
import { BOT_PERSONALITIES } from '../../data/ircBots';
import { ircBotService } from '../ircBotService';
import {
  IRC_CHANNEL_BUFFER,
  IRC_PLAYER_ID,
  applyChannelMode,
  applyModeLine,
  appendChatLine,
  appendLine,
  appendServerLine,
  channelModeSet,
  channelMemberIds,
  deterministicIdleMs,
  displayNick,
  findPersonIdByNick,
  formatIdle,
  formatWhoFlags,
  getPerson,
  getPersonByNick,
  isExplicitContent,
  joinChannel,
  kickFromChannel,
  onChannel,
  orderedChannelMembers,
  partChannel,
  quitServer,
  renderNamesLines,
  setActiveBuffer,
  setAway,
  setChannelTopic,
  setConnection,
  setFilter,
  setFurtherOpen,
  setIgnored,
  setMotd,
  updatePersonNick,
  clearBuffer,
  type IrcLine,
  type IrcState,
} from './ircServer';
import { type IrcPersonState } from './ircServer';
import {
  IRC_LOCKED_CHANNEL_NAMES,
  isValidIrcNick,
  isReservedIrcNick,
  ircNickKey,
  resolveIrcPerson,
} from '../../data/irc/roster';

export interface IrcCommandResult {
  state: IrcState;
  handled: boolean;
  filterChanged?: boolean;
  /** Set by /report when an NPC op should run the causal kick cycle. */
  kickRequest?: { victimId: string; reason: string };
}

const sys = (state: IrcState, text: string, ts: number, opts: Parameters<typeof appendServerLine>[3] = {}) =>
  appendServerLine(state, text, ts, opts);

function emitLines(state: IrcState, lines: string[], ts: number, kind: IrcLine['kind'] = 'server'): IrcState {
  let next = state;
  for (const text of lines) {
    next = appendServerLine(next, text, ts, { kind });
  }
  return next;
}

function queryBufferName(personId: string): string {
  return `query:${personId}`;
}

function resolveTarget(state: IrcState, raw: string): IrcPersonState | null {
  const id = findPersonIdByNick(state, raw);
  return id ? state.people[id] ?? null : null;
}

function targetIsReachable(_state: IrcState, person: IrcPersonState): boolean {
  // IRC users remain addressable while connected even after they leave a
  // channel; only an offline/quit user is unreachable.
  return person.online;
}

function appendBotReply(
  state: IrcState,
  resp: { bot: string; message: string; isEducational?: boolean; isSystem?: boolean; color?: string },
  ts: number,
  opts: { buffer?: string; filter?: boolean } = {},
): IrcState {
  const buffer = opts.buffer ?? state.activeBuffer;
  const channelReply = buffer === IRC_CHANNEL_BUFFER;
  // Channel replies require the player to still be in the channel. A parted
  // player's /hint, easter eggs, trivia and @mentions must not speak there.
  if (channelReply && !onChannel(state, IRC_PLAYER_ID, IRC_CHANNEL_BUFFER)) return state;

  const systemResponse = resp.isSystem === true || resp.bot === 'System';
  const responderId = systemResponse ? null : findPersonIdByNick(state, resp.bot);
  if (!systemResponse) {
    const responder = responderId ? state.people[responderId] : null;
    // Offline or kicked/parted bots never speak in the channel; unknown bots
    // are not allowed to impersonate response voices either.
    if (!responder || !responder.online) return state;
    if (channelReply && !onChannel(state, responderId!, IRC_CHANNEL_BUFFER)) return state;
  }

  const filtered = opts.filter ?? state.filter;
  if (filtered && isExplicitContent(resp.message)) return state;
  const explicit = isExplicitContent(resp.message);
  if (systemResponse) {
    return appendServerLine(state, resp.message, ts, {
      kind: 'server',
      buffer,
      explicit,
    });
  }
  if (responderId && state.people[responderId]) {
    return appendChatLine(state, responderId, resp.message, ts, {
      buffer,
      kind: resp.isEducational ? 'hint' : 'say',
      explicit,
      color: resp.color,
    });
  }
  return state;
}

function emitServiceMessage(
  state: IrcState,
  response: { bot: string; message: string; isEducational?: boolean; isSystem?: boolean; color?: string } | null,
  ts: number,
  opts: { buffer?: string; filter?: boolean } = {},
): IrcState {
  if (!response) return state;
  return appendBotReply(state, response, ts, opts);
}

function normalizeChannel(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return IRC_CHANNEL_BUFFER;
  return trimmed.startsWith('#') ? trimmed.toLowerCase() : `#${trimmed.toLowerCase()}`;
}

function isChannelArg(raw: string): boolean {
  return raw.trim().startsWith('#');
}

function dmReplyFor(
  state: IrcState,
  person: IrcPersonState,
  text: string,
  gameState: GameState,
  now: number,
): string {
  const asksHint = /\b(hint|clue|nudge|stuck|help)\b/i.test(text);
  const canonical = person.nick;
  if (asksHint && (person.id === resolveIrcPerson('Overfien')?.id || person.id === resolveIrcPerson('Vulgar')?.id)) {
    const bot: 'Overfien' | 'Vulgar' = person.id === resolveIrcPerson('Overfien')?.id ? 'Overfien' : 'Vulgar';
    const step = Math.max(0, Number(gameState.attemptHistory?.hintsUsed) || 0);
    const line = levelIrcHint(gameState.level, bot, step) || '';
    const intro = bot === 'Overfien' ? 'Take this and think:' : 'Fine. One nudge, do not waste it:';
    return `${intro} ${line}`.trim();
  }
  // Existing curated cast DM replies (case/alias insensitive through the canonical nick).
  const dmGroup = BOT_DM_GROUP[canonical];
  if (dmGroup) {
    const reply = getDMReply(canonical, now);
    if (reply) return reply;
  }
  if (person.personaId) {
    const persona = PERSONAS[person.personaId];
    if (persona && persona.dm.length > 0) return pickReply(persona.dm, now);
  }
  const persona = personaForHandle(canonical);
  if (persona && persona.dm.length > 0) return pickReply(persona.dm, now);
  if (BOT_PERSONALITIES[canonical]) {
    const fallback = ircBotService.handleMention(canonical, gameState);
    if (fallback) return fallback.message.replace(/^@\S+\s*/, '');
  }
  // Every remaining online roster person still answers in voice from a group line.
  const groups = person.groups.filter((g): g is IrcGroupId => Boolean(g));
  const seed = now + Array.from(canonical).reduce((n, ch) => n + ch.charCodeAt(0), 0);
  if (groups.length > 0) {
    const group = groups[seed % groups.length];
    const isDeep = group !== 'ambient' && Boolean(DEEP_GROUP_LINES[group as DeepGroupId]);
    const line = isDeep
      ? pickDeepGroupLine(group as DeepGroupId, gameState.level, seed)
      : pickGroupLine(group, gameState.level, seed);
    if (line) return line;
  }
  return 'I am listening. Keep it short and specific.';
}

function appendDmOut(state: IrcState, target: IrcPersonState, text: string, ts: number, buffer = state.activeBuffer): IrcState {
  return appendLine(
    state,
    {
      kind: 'dm-out',
      from: displayNick(state, IRC_PLAYER_ID),
      fromId: IRC_PLAYER_ID,
      text: `[msg(${target.nick})] ${text}`,
      buffer,
      explicit: false,
      isPlayer: true,
      ts,
    },
    { now: ts },
  );
}

function appendDmIn(state: IrcState, from: IrcPersonState, text: string, ts: number, buffer = state.activeBuffer): IrcState {
  if (state.filter && isExplicitContent(text)) {
    return appendServerLine(state, '*** An explicit anecdote was hidden by your filter.', ts, {
      kind: 'server',
      buffer,
    });
  }
  return appendLine(
    state,
    {
      kind: 'dm-in',
      from: from.nick,
      fromId: from.id,
      text: `[${from.nick}(${from.user}@${from.host})] ${text}`,
      buffer,
      explicit: isExplicitContent(text),
      ts,
    },
    { now: ts },
  );
}

function sendDirectMessage(
  state: IrcState,
  target: IrcPersonState,
  text: string,
  gameState: GameState,
  now: number,
  buffer?: string,
): IrcState {
  const useBuffer = buffer ?? state.activeBuffer;
  let next = appendDmOut(state, target, text, now, useBuffer);
  if (target.away) {
    next = appendServerLine(next, `-:- ${target.nick} is away: ${target.away}`, now, {
      buffer: useBuffer,
      kind: 'numeric',
    });
  }
  const reply = dmReplyFor(next, target, text, gameState, now);
  next = appendDmIn(next, target, reply, now, useBuffer);
  return next;
}

function channelSpeakError(state: IrcState): string | null {
  const channel = state.channels[IRC_CHANNEL_BUFFER];
  if (!channel) return '*** Cannot send to channel: you are not on #underground.';
  if (!channel.members[IRC_PLAYER_ID]) {
    return '*** Cannot send to channel: you are not on #underground.';
  }
  const modes = channelModeSet(channel.modes);
  const member = channel.members[IRC_PLAYER_ID];
  if (modes.m && !member?.op && !member?.voice) {
    return '*** Cannot send to channel: +m is set.';
  }
  return null;
}

// ---------------------------------------------------------------------------
// Player link policy (warez / doxx) on channel-visible surfaces
// ---------------------------------------------------------------------------

/** Deterministic online NPC operator (never the player), preferred order Overfien, Vulgar, roster order. */
function onlineNpcOpId(state: IrcState): string | null {
  const channel = state.channels[IRC_CHANNEL_BUFFER];
  if (!channel) return null;
  const isOp = (id: string): boolean =>
    id !== IRC_PLAYER_ID &&
    channel.members[id]?.op === true &&
    state.people[id]?.online === true;
  for (const nick of ['Overfien', 'Vulgar'] as const) {
    const id = resolveIrcPerson(nick)?.id;
    if (id && isOp(id)) return id;
  }
  return channel.order.find(isOp) ?? Object.keys(channel.members).find(isOp) ?? null;
}

function linkViolationCount(state: IrcState): number {
  const raw = state.linkViolations;
  return typeof raw === 'number' && Number.isFinite(raw) && raw > 0 ? raw : 0;
}

function withLinkViolationCount(state: IrcState, count: number): IrcState {
  return { ...state, linkViolations: Math.max(0, Math.floor(count)) };
}

function channelPolicyWarning(state: IrcState, reason: LinkPolicyReason, ts: number, tail: string): IrcState {
  return appendServerLine(
    state,
    `*** Channel warning: ${reason}.${tail ? ` ${tail}` : ''}`,
    ts,
    { kind: 'server', buffer: IRC_CHANNEL_BUFFER, explicit: false },
  );
}

/**
 * Apply the safe link policy to one channel-visible player text.
 *
 * Semantics (persisted on IrcState.linkViolations, session-wide):
 *  - Clean input / benign URLs / benign prose: `blocked: false`; caller
 *    delivers the original text as inert plain text (never linkified).
 *  - First explicit violation (warez or doxx): the offending text is not
 *    delivered; the player gets a system warning naming the exact rule and
 *    the counter becomes 1.
 *  - Any later explicit violation: if an online NPC channel op exists and no
 *    scripted kick/Jim cycle is active, that NPC op kicks the player with the
 *    canonical reason for the current message, followed by a system notice
 *    that `/join #underground` restores membership. If the player is the sole
 *    op, no NPC op is online, or a scripted cycle is active, the player is
 *    warned only and the counter is left unchanged (no self-kick, no
 *    interrupted cycle, no auto-rejoin, no ban, no kick loop).
 */
export function enforceChannelLinkPolicy(
  state: IrcState,
  text: string,
  ts: number,
): { state: IrcState; blocked: boolean } {
  const verdict = classifyChannelText(text);
  if (verdict.action !== 'violation' || !verdict.category || !verdict.reason) {
    return { state, blocked: false };
  }
  const reason: LinkPolicyReason = verdict.reason;
  const violations = linkViolationCount(state);
  if (violations < 1) {
    const warned = channelPolicyWarning(
      state,
      reason,
      ts,
      'Repeat it and you will be kicked. See /rules.',
    );
    return { state: withLinkViolationCount(warned, 1), blocked: true };
  }
  const opId = onlineNpcOpId(state);
  if (!opId) {
    return {
      state: channelPolicyWarning(
        state,
        reason,
        ts,
        'No operator is on duty to act on it.',
      ),
      blocked: true,
    };
  }
  if (state.scriptedCycle !== null) {
    return {
      state: channelPolicyWarning(
        state,
        reason,
        ts,
        'An operator action is already in progress; the warning stands.',
      ),
      blocked: true,
    };
  }
  const kicked = kickFromChannel(
    state,
    opId,
    IRC_PLAYER_ID,
    reason,
    ts,
    IRC_CHANNEL_BUFFER,
    { enforce: true },
  );
  if (kicked === state) {
    return {
      state: channelPolicyWarning(state, reason, ts, 'No operator is on duty to act on it.'),
      blocked: true,
    };
  }
  let next = appendServerLine(
    kicked,
    `*** You were kicked from #underground by ${displayNick(kicked, opId)} (${reason}). You can rejoin with /join #underground.`,
    ts,
    { kind: 'server', buffer: IRC_CHANNEL_BUFFER, explicit: false },
  );
  next = withLinkViolationCount(next, Math.max(violations + 1, 2));
  return { state: next, blocked: true };
}

function channelSayResult(
  state: IrcState,
  text: string,
  ts: number,
  kind: 'say' | 'action' = 'say',
): { state: IrcState; delivered: boolean } {
  const blocked = channelSpeakError(state);
  if (blocked) {
    return {
      state: appendServerLine(state, blocked, ts, { buffer: IRC_CHANNEL_BUFFER }),
      delivered: false,
    };
  }
  const policy = enforceChannelLinkPolicy(state, text, ts);
  if (policy.blocked) return { state: policy.state, delivered: false };
  return {
    state: appendChatLine(policy.state, IRC_PLAYER_ID, text, ts, {
      kind,
      explicit: false,
      buffer: IRC_CHANNEL_BUFFER,
    }),
    delivered: true,
  };
}

function channelSay(
  state: IrcState,
  text: string,
  ts: number,
  kind: 'say' | 'action' = 'say',
): IrcState {
  return channelSayResult(state, text, ts, kind).state;
}

// ---------------------------------------------------------------------------
// Command implementations
// ---------------------------------------------------------------------------

function cmdNames(state: IrcState, arg: string, ts: number): IrcState {
  const channelName = arg.trim() ? normalizeChannel(arg.trim().split(/\s+/)[0]) : IRC_CHANNEL_BUFFER;
  const channel = state.channels[channelName];
  if (!channel) return sys(state, `-:- ${channelName}: No such channel`, ts);
  if (channel.locked && !channel.members[IRC_PLAYER_ID]) {
    return sys(state, `-:- You're not on ${channelName}`, ts);
  }
  const lines = renderNamesLines(state, channelName);
  let next = state;
  for (const line of lines) {
    next = appendServerLine(next, line, ts, { kind: line.startsWith('-:-') ? 'numeric' : 'numeric', numeric: 353 });
  }
  return next;
}

function cmdWho(state: IrcState, arg: string, ts: number): IrcState {
  const trimmed = arg.trim();
  const rows: string[] = [];
  let count = 0;
  let headerTarget = trimmed || IRC_CHANNEL_BUFFER;
  if (!trimmed || isChannelArg(trimmed)) {
    const channelName = normalizeChannel(trimmed || IRC_CHANNEL_BUFFER);
    headerTarget = channelName;
    const channel = state.channels[channelName];
    if (!channel) return sys(state, `-:- End of WHO list for ${channelName} (0)`, ts, { kind: 'numeric' });
    if (channel.locked && !channel.members[IRC_PLAYER_ID]) {
      return sys(state, `-:- End of WHO list for ${channelName} (0)`, ts, { kind: 'numeric' });
    }
    for (const id of orderedChannelMembers(state, channelName)) {
      const person = state.people[id];
      if (!person) continue;
      const flags = formatWhoFlags(state, channelName, id);
      rows.push(`${channelName} ${person.nick.padEnd(10)} ${flags.padEnd(3)} ${person.user}@${person.host} (${person.realName})`);
      count += 1;
    }
  } else {
    // Simple nick / mask match across online people for this single-channel sim.
    const needle = trimmed.toLowerCase();
    const pattern = needle.includes('*') ? new RegExp('^' + needle.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$') : null;
    const ids = Object.keys(state.people).filter((id) => {
      const p = state.people[id];
      if (!p.online) return false;
      const key = p.nick.toLowerCase();
      return pattern ? pattern.test(key) : key === needle || p.aliases.some((a) => a.toLowerCase() === needle);
    });
    for (const id of ids) {
      const person = state.people[id];
      const channelName = onChannel(state, id) ? IRC_CHANNEL_BUFFER : '*';
      const flags = onChannel(state, id) ? formatWhoFlags(state, IRC_CHANNEL_BUFFER, id) : (person.away ? 'G' : 'H');
      rows.push(`${channelName} ${person.nick.padEnd(10)} ${flags.padEnd(3)} ${person.user}@${person.host} (${person.realName})`);
      count += 1;
    }
  }
  let next = state;
  for (const row of rows) {
    next = appendServerLine(next, row, ts, { kind: 'numeric', numeric: 352 });
  }
  next = appendServerLine(next, `-:- End of WHO list for ${headerTarget} (${count})`, ts, {
    kind: 'numeric',
    numeric: 315,
  });
  return next;
}

function whoisBlock(state: IrcState, person: IrcPersonState, arg: string, ts: number): IrcState {
  const channels: string[] = [];
  const underground = state.channels[IRC_CHANNEL_BUFFER];
  if (underground?.members[person.id]) {
    const member = underground.members[person.id];
    const mark = member.op ? '@' : member.voice ? '+' : '';
    channels.push(`${mark}${IRC_CHANNEL_BUFFER}`);
  }
  for (const name of IRC_LOCKED_CHANNEL_NAMES) {
    if (state.channels[name]?.members[person.id]) channels.push(name);
  }
  let next = state;
  next = appendServerLine(next, `| ${person.nick} (${person.user}@${person.host})`, ts, { kind: 'numeric', numeric: 311 });
  next = appendServerLine(next, `| ircname  : ${person.realName}`, ts, { kind: 'numeric', numeric: 311 });
  next = appendServerLine(next, `| server   : irc.underground.net (Old Network IRCd)`, ts, { kind: 'numeric', numeric: 312 });
  if (person.away) {
    next = appendServerLine(next, `| away     : ${person.away}`, ts, { kind: 'numeric', numeric: 301 });
  }
  if (channels.length > 0) {
    next = appendServerLine(next, `| channels : ${channels.join(' ')}`, ts, { kind: 'numeric', numeric: 319 });
  }
  const idleMs = deterministicIdleMs(next, person.id);
  const signon = new Date(person.signon).toUTCString();
  next = appendServerLine(next, `: idle     : ${formatIdle(idleMs)} (signon: ${signon})`, ts, {
    kind: 'numeric',
    numeric: 317,
  });
  return next;
}

function cmdWhois(state: IrcState, arg: string, ts: number): IrcState {
  const targetRaw = arg.trim().split(/\s+/)[0];
  if (!targetRaw) return sys(state, 'Usage: /whois <nick>', ts);
  let person: IrcPersonState | null = null;
  if (ircNickKey(targetRaw) === 'player') {
    person = state.people[IRC_PLAYER_ID] ?? null;
  } else {
    person = resolveTarget(state, targetRaw);
    if (!person && state.people[IRC_PLAYER_ID] && ircNickKey(state.people[IRC_PLAYER_ID].nick) === ircNickKey(targetRaw)) {
      person = state.people[IRC_PLAYER_ID];
    }
  }
  if (!person || !person.online) {
    return sys(state, `-:- ${targetRaw}: No such nick/channel`, ts, { kind: 'numeric', numeric: 401 });
  }
  return whoisBlock(state, person, targetRaw, ts);
}

function cmdWhowas(state: IrcState, arg: string, ts: number): IrcState {
  const targetRaw = arg.trim().split(/\s+/)[0];
  if (!targetRaw) return sys(state, 'Usage: /whowas <nick>', ts);
  const record = state.whowas[ircNickKey(targetRaw)];
  let next = state;
  if (record) {
    next = appendServerLine(next, `| ${record.nick} (${record.user}@${record.host})`, ts, { kind: 'numeric', numeric: 314 });
    next = appendServerLine(next, `| ircname  : ${record.realName}`, ts, { kind: 'numeric', numeric: 314 });
    next = appendServerLine(next, `| server   : irc.underground.net (Old Network IRCd)`, ts, { kind: 'numeric', numeric: 312 });
    next = appendServerLine(next, `-:- End of WHOWAS list for ${targetRaw}`, ts, { kind: 'numeric', numeric: 369 });
    return next;
  }
  // No live-alias fallback: WHOWAS only reports recorded former nicks.
  return sys(state, `-:- ${targetRaw}: There was no such nickname`, ts, { kind: 'numeric', numeric: 406 });
}

function cmdList(state: IrcState, arg: string, ts: number): IrcState {
  const filter = arg.trim() ? normalizeChannel(arg.trim().split(/\s+/)[0]) : null;
  if (filter && !state.channels[filter]) {
    return sys(state, `-:- ${filter}: No such channel`, ts, { kind: 'numeric', numeric: 403 });
  }
  let next = state;
  const names = [IRC_CHANNEL_BUFFER, ...IRC_LOCKED_CHANNEL_NAMES];
  for (const name of names) {
    const channel = state.channels[name];
    if (!channel) continue;
    if (filter && name !== filter) continue;
    const users = Object.keys(channel.members).length;
    const lock = channel.locked ? '  [+k]' : '';
    next = appendServerLine(
      next,
      `-:- ${name} ${users} users${lock}  topic: ${channel.topic}`,
      ts,
      { kind: 'numeric', numeric: 322 },
    );
  }
  next = appendServerLine(next, `-:- End of /LIST`, ts, { kind: 'numeric', numeric: 323 });
  return next;
}

function cmdTopic(state: IrcState, arg: string, ts: number): IrcState {
  let target = IRC_CHANNEL_BUFFER;
  let text = arg.trim();
  if (isChannelArg(text)) {
    const parts = text.split(/\s+/);
    target = normalizeChannel(parts[0]);
    text = parts.slice(1).join(' ');
  }
  const channel = state.channels[target];
  if (!channel) return sys(state, `-:- ${target}: No such channel`, ts);
  if (channel.locked && !channel.members[IRC_PLAYER_ID]) {
    return sys(state, `-:- ${target}: No such channel`, ts);
  }
  if (!text) {
    return sys(state, `-:- Topic (${target}): ${channel.topic}`, ts, { kind: 'numeric', numeric: 332 });
  }
  if (!channel.members[IRC_PLAYER_ID]) {
    return sys(state, `*** Cannot change topic: you are not on ${target}.`, ts);
  }
  if (channelModeSet(channel.modes).t && !channel.members[IRC_PLAYER_ID]?.op) {
    return sys(state, "You're not a channel operator", ts, { kind: 'numeric', numeric: 482 });
  }
  const policy = enforceChannelLinkPolicy(state, text, ts);
  if (policy.blocked) return policy.state;
  return setChannelTopic(state, target, text, IRC_PLAYER_ID, ts);
}

function applyModeCommand(
  state: IrcState,
  channelName: string,
  modeArg: string,
  ts: number,
): IrcState {
  const channel = state.channels[channelName];
  if (!channel) return sys(state, `-:- ${channelName}: No such channel`, ts);
  if (!channel.members[IRC_PLAYER_ID]?.op) {
    return sys(state, "You're not a channel operator", ts, { kind: 'numeric', numeric: 482 });
  }
  const parts = modeArg.trim().split(/\s+/);
  const modeToken = parts[0] ?? '';
  const params = parts.slice(1);
  if (!/^[+-][a-zA-Z]+$/.test(modeToken)) {
    return sys(state, `-:- mode/${channelName} [${modeArg}]`, ts, { kind: 'numeric', numeric: 472 });
  }
  let next = state;
  let adding = true;
  let paramIndex = 0;
  for (const flag of modeToken) {
    if (flag === '+') {
      adding = true;
      continue;
    }
    if (flag === '-') {
      adding = false;
      continue;
    }
    if (flag === 'm' || flag === 't' || flag === 'n') {
      next = applyChannelMode(next, channelName, flag, adding, IRC_PLAYER_ID, ts, { style: 'command' });
    } else if (flag === 'o' || flag === 'v') {
      // Each o/v flag consumes its own parameter, in order ("+ov bob carol").
      const param = params[paramIndex++];
      if (!param) {
        next = sys(next, `-:- mode/${channelName}: missing parameter for ${flag}`, ts);
        continue;
      }
      const targetId = findPersonIdByNick(next, param);
      if (!targetId || !next.channels[channelName]?.members[targetId]) {
        next = sys(next, `-:- ${param}: No such nick/channel`, ts, { kind: 'numeric', numeric: 401 });
        continue;
      }
      next = applyModeLine(
        next,
        channelName,
        targetId,
        flag === 'o' ? 'op' : 'voice',
        adding,
        IRC_PLAYER_ID,
        ts,
        { style: 'command' },
      );
    } else {
      next = sys(next, `-:- Unknown mode flag ${flag}`, ts);
    }
  }
  return next;
}

function cmdMode(state: IrcState, arg: string, ts: number): IrcState {
  const tokens = arg.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return sys(state, 'Usage: /mode <#channel|nick> [modes]', ts);
  let target = tokens[0];
  const rest = tokens.slice(1).join(' ');
  if (!target.startsWith('#')) {
    if (state.people[findPersonIdByNick(state, target) ?? '']) {
      return sys(state, 'User modes are not configurable in this simulation.', ts);
    }
    return sys(state, `-:- ${target}: No such nick/channel`, ts);
  }
  target = normalizeChannel(target);
  const channel = state.channels[target];
  if (!channel) return sys(state, `-:- ${target}: No such channel`, ts, { kind: 'numeric', numeric: 403 });
  if (channel.locked && !channel.members[IRC_PLAYER_ID]) {
    return sys(state, `-:- ${target}: No such channel`, ts, { kind: 'numeric', numeric: 403 });
  }
  if (!rest) {
    return sys(state, `-:- mode/${target} [${channel.modes}]`, ts, { kind: 'numeric', numeric: 324 });
  }
  return applyModeCommand(state, target, rest, ts);
}

function cmdNick(state: IrcState, arg: string, ts: number): IrcState {
  const newNick = arg.trim().split(/\s+/)[0] ?? '';
  if (!newNick) return sys(state, 'Usage: /nick <newnick>', ts);
  if (!isValidIrcNick(newNick)) {
    return sys(state, `-:- ${newNick}: Nickname specified is illegal.`, ts, { kind: 'numeric', numeric: 432 });
  }
  const current = state.people[IRC_PLAYER_ID];
  if (newNick.toLowerCase() !== current?.nick.toLowerCase()) {
    if (isReservedIrcNick(newNick)) {
      return sys(state, `-:- ${newNick}: Nickname is already in use`, ts, { kind: 'numeric', numeric: 433 });
    }
    const existing = findPersonIdByNick(state, newNick);
    if (existing && existing !== IRC_PLAYER_ID) {
      return sys(state, `-:- ${newNick}: Nickname is already in use`, ts, { kind: 'numeric', numeric: 433 });
    }
  }
  const oldNick = current?.nick ?? 'player';
  let next = updatePersonNick(state, IRC_PLAYER_ID, newNick, ts, { silent: true });
  next = sys(next, `-:- You(${oldNick}) are now known as ${newNick}`, ts, { kind: 'numeric', numeric: 300 });
  return next;
}

function cmdJoin(state: IrcState, arg: string, ts: number, gameState: GameState): IrcState {
  if (!arg.trim()) return sys(state, 'Usage: /join #channel', ts);
  const raw = arg.trim().split(/\s+/)[0];
  const channel = normalizeChannel(raw);
  const shown = raw.startsWith('#') ? raw : `#${raw}`;
  if (channel === '#sacramento_bridge') {
    if (!gameState.sacBridgeUnlocked) {
      return sys(state, `Cannot join ${raw}: no such channel on this network.`, ts);
    }
    // The single-window client cannot hold a second live channel, so the
    // unlocked 916 line opens as an archived relay transcript in the log.
    let next = state;
    next = appendServerLine(
      next,
      '*** #sacramento_bridge — fictional relay transcript. The 916 tape is a carrier recording, not the parley.',
      ts,
    );
    next = appendServerLine(
      next,
      '*** BridgeRelay: No flags on the bridge. Bring an argument, not a recruiting pitch.',
      ts,
    );
    next = appendServerLine(
      next,
      '*** BridgeRelay: The charter is a reading-room draft. Nothing was signed by either crew.',
      ts,
    );
    next = appendServerLine(
      next,
      '*** The 916 BBS reading room is at 916-555-0142. Read both perspectives before you sign anything.',
      ts,
    );
    return next;
  }
  if (IRC_LOCKED_CHANNEL_NAMES.includes(channel)) {
    return sys(state, `Cannot join ${shown}: +k Wrong channel password`, ts);
  }
  if (channel !== IRC_CHANNEL_BUFFER) {
    return sys(state, `Cannot join ${raw}: no such channel on this network.`, ts);
  }
  if (onChannel(state, IRC_PLAYER_ID)) return sys(state, 'You are already on #underground.', ts);
  if (state.connection === 'offline') return sys(state, '*** Not connected. Use /reconnect.', ts);
  let next = joinChannel(state, IRC_PLAYER_ID, ts, IRC_CHANNEL_BUFFER, {
    op: gameState.lore.irc.playerIsOp === true,
    voice: gameState.lore.irc.playerIsOp !== true && gameState.lore.irc.playerIsVoiced === true,
  });
  return next;
}

function cmdPart(state: IrcState, arg: string, ts: number): IrcState {
  const parts = arg.trim().split(/\s+/).filter(Boolean);
  let channel = IRC_CHANNEL_BUFFER;
  let reason: string | undefined;
  if (parts.length > 0 && isChannelArg(parts[0])) {
    channel = normalizeChannel(parts[0]);
    reason = parts.slice(1).join(' ') || undefined;
  } else if (parts.length > 0) {
    reason = parts.join(' ');
  }
  if (!state.channels[channel]) return sys(state, `-:- ${channel}: No such channel`, ts);
  if (!state.channels[channel].members[IRC_PLAYER_ID]) {
    return sys(state, `You are not on ${channel}.`, ts);
  }
  return partChannel(state, IRC_PLAYER_ID, ts, reason, channel);
}

function cmdQuit(state: IrcState, arg: string, ts: number): IrcState {
  const reason = arg.trim() || 'leaving';
  let next = state;
  if (state.people[IRC_PLAYER_ID]?.online) {
    next = quitServer(next, IRC_PLAYER_ID, ts, reason);
  } else {
    next = sys(next, `*** Closing connection to irc.underground.net (Quit: ${reason})`, ts);
  }
  next = setConnection(next, 'offline');
  return sys(next, '*** Disconnected. Type /reconnect to return.', ts, { kind: 'server' });
}

function cmdReconnect(state: IrcState, ts: number, gameState: GameState): IrcState {
  if (state.connection === 'online' && state.people[IRC_PLAYER_ID]?.online) {
    return sys(state, '*** Already connected.', ts);
  }
  let next = appendServerLine(
    { ...state, connection: 'online' as const, people: { ...state.people, [IRC_PLAYER_ID]: { ...state.people[IRC_PLAYER_ID], online: true } } },
    '*** Reconnecting to irc.underground.net',
    ts,
  );
  if (!onChannel(next, IRC_PLAYER_ID)) {
    next = joinChannel(next, IRC_PLAYER_ID, ts, IRC_CHANNEL_BUFFER, {
      silent: true,
      op: gameState.lore.irc.playerIsOp === true,
      voice: gameState.lore.irc.playerIsOp !== true && gameState.lore.irc.playerIsVoiced === true,
    });
  }
  return appendServerLine(next, '*** Connected to irc.underground.net', ts);
}

function cmdMsg(state: IrcState, arg: string, ts: number, gameState: GameState): IrcState {
  const [first, ...rest] = arg.trim().split(/\s+/);
  const targetRaw = first ?? '';
  const message = arg.trim().slice(targetRaw.length).trim();
  if (!targetRaw || !message) return sys(state, 'Usage: /msg <target> <message>', ts);
  if (targetRaw.startsWith('#')) {
    const channel = normalizeChannel(targetRaw);
    if (channel !== IRC_CHANNEL_BUFFER) {
      return sys(state, `-:- ${targetRaw}: No such nick/channel`, ts, { kind: 'numeric', numeric: 401 });
    }
    // /msg #underground is channel-visible and shares the exact same link
    // policy + speak checks as ordinary channel input (no bypass).
    return channelSay(state, message, ts);
  }
  const person = resolveTarget(state, targetRaw);
  if (!person || !targetIsReachable(state, person)) {
    return sys(state, `-:- ${targetRaw}: No such nick/channel`, ts, { kind: 'numeric', numeric: 401 });
  }
  return sendDirectMessage(state, person, message, gameState, ts);
}

function cmdQuery(state: IrcState, arg: string, ts: number): IrcState {
  const targetRaw = arg.trim().split(/\s+/)[0];
  if (!targetRaw) {
    let next = setActiveBuffer(state, IRC_CHANNEL_BUFFER, null);
    next = sys(next, '-:- Query closed.', ts, { kind: 'numeric' });
    return next;
  }
  const person = resolveTarget(state, targetRaw);
  if (!person || !targetIsReachable(state, person)) {
    return sys(state, `-:- ${targetRaw}: No such nick/channel`, ts, { kind: 'numeric', numeric: 401 });
  }
  const buffer = queryBufferName(person.id);
  const exists = Boolean(state.buffers[buffer]);
  let next = setActiveBuffer(state, buffer, person.id);
  if (!exists) {
    next = sys(next, `-:- Now talking with ${person.nick}. Type /query to return to #underground.`, ts, {
      buffer,
      kind: 'numeric',
    });
  }
  return next;
}

function cmdAway(state: IrcState, arg: string, ts: number): IrcState {
  const message = arg.trim();
  let next = setAway(state, IRC_PLAYER_ID, message || null);
  if (message) {
    next = sys(next, `-:- You are now marked as being away: ${message}`, ts, { kind: 'numeric', numeric: 306 });
  } else {
    next = sys(next, '-:- You are no longer marked as being away', ts, { kind: 'numeric', numeric: 305 });
  }
  return next;
}

function cmdMe(state: IrcState, arg: string, ts: number, gameState: GameState): IrcState {
  const action = arg.trim();
  if (!action) return sys(state, 'Usage: /me <action>', ts);
  if (state.activeBuffer.startsWith('query:')) {
    const targetId = state.queryTarget;
    const target = targetId ? state.people[targetId] : null;
    if (target) {
      let next = appendLine(
        state,
        {
          kind: 'action',
          from: displayNick(state, IRC_PLAYER_ID),
          fromId: IRC_PLAYER_ID,
          text: action,
          buffer: state.activeBuffer,
          isPlayer: true,
          explicit: false,
          ts,
        },
        { now: ts },
      );
      // A query action reaches the other person instead of being a local echo.
      const reply = dmReplyFor(next, target, action, gameState, ts);
      next = appendDmIn(next, target, reply, ts, state.activeBuffer);
      return next;
    }
  }
  return channelSay(state, action, ts, 'action');
}

function cmdIson(state: IrcState, arg: string, ts: number): IrcState {
  const names = arg.trim().split(/\s+/).filter(Boolean);
  if (names.length === 0) return sys(state, 'Usage: /ison <nick> [nick...]', ts);
  const online: string[] = [];
  for (const name of names) {
    const p = resolveTarget(state, name);
    if (p && p.online && onChannel(state, p.id)) online.push(p.nick);
  }
  return sys(state, `-:- ${online.join(' ')}`.trimEnd(), ts, { kind: 'numeric', numeric: 303 });
}

function cmdUserhost(state: IrcState, arg: string, ts: number): IrcState {
  const names = arg.trim().split(/\s+/).filter(Boolean).slice(0, 5);
  if (names.length === 0) return sys(state, 'Usage: /userhost <nick> [nick...]', ts);
  const entries: string[] = [];
  for (const name of names) {
    const p = resolveTarget(state, name);
    if (!p || !p.online) continue;
    entries.push(`${p.nick}=${p.away ? '-' : '+'}${p.user}@${p.host}`);
  }
  return sys(state, `-:- ${entries.join(' ')}`.trimEnd(), ts, { kind: 'numeric', numeric: 302 });
}

const HELP_TEXT: Record<string, string[]> = {
  names: ['NAMES / Usage: /names [channel]', 'Shows the current members of #underground.'],
  who: ['WHO / Usage: /who [channel|nick]', 'Lists current members and their status flags.'],
  whois: ['WHOIS / Usage: /whois <nick>', 'Shows identity, channels, modes and idle time for a nick or alias.'],
  whowas: ['WHOWAS / Usage: /whowas <nick>', 'Shows a former or renamed nick.'],
  list: ['LIST / Usage: /list [channel]', 'Lists channels and topic summaries.'],
  topic: ['TOPIC / Usage: /topic [#channel] [text]', 'Shows or changes a channel topic (operator only).'],
  mode: ['MODE / Usage: /mode <#channel> [+/-modes] [param]', 'Queries or changes channel modes (operator only).'],
  nick: ['NICK / Usage: /nick <newnick>', 'Changes your session nickname without changing your saved handle.'],
  msg: ['MSG / Usage: /msg <target> <message>', 'Sends a channel or direct message.'],
  query: ['QUERY / Usage: /query [nick]', 'Opens a direct-message buffer; /query without a nick returns to the channel.'],
  me: ['ME / Usage: /me <action>', 'Sends a channel action.'],
  away: ['AWAY / Usage: /away [message]', 'Sets or clears your away message.'],
  back: ['BACK / Usage: /back', 'Clears your away message.'],
  join: ['JOIN / Usage: /join #underground', 'Joins the channel.'],
  part: ['PART / Usage: /part [#channel] [reason]', 'Leaves the channel.'],
  quit: ['QUIT / Usage: /quit [reason]', 'Disconnects from the simulator; use /reconnect to return.'],
  hint: ['HINT / Usage: /hint', 'Game command: requests a level hint in the channel voice. Use /help for client commands.'],
  filter: ['FILTER / Usage: /filter [on|off]', 'Game command: hides explicit chatter from the channel and restored log.'],
  ethics: ['ETHICS / Usage: /ethics', 'Game command: prints the full historical-fiction disclaimer.'],
  motd: ['MOTD / Usage: /motd [text]', 'Shows the channel MOTD; an operator may replace it.'],
  trivia: ['TRIVIA / Usage: /trivia', 'Game command: starts a trivia question; answer on the next channel line.'],
  ison: ['ISON / Usage: /ison <nick> [nick...]', 'Checks which listed nicks are online.'],
  userhost: ['USERHOST / Usage: /userhost <nick> [nick...]', 'Shows user and host for up to five nicks.'],
  version: ['VERSION / Usage: /version', 'Shows local client and server version strings.'],
  time: ['TIME / Usage: /time', 'Shows the local simulator clock.'],
  lusers: ['LUSERS / Usage: /lusers', 'Shows local user and server counts.'],
  raw: ['RAW / Usage: /raw ...', 'Raw server lines are not available in this simulation.'],
  links: ['LINKS / Usage: /links', 'Shows BitchX server links for irc.underground.net.'],
  rules: [
    'RULES / Usage: /rules',
    'Shows the #underground house rules plus live channel modes, topic status and current ops.',
  ],
  report: [
    'REPORT / Usage: /report <nick> <reason>',
    'Reports a nick to the channel operators on duty. Reports are private and rate-limited.',
  ],
  drops: [
    'DROPS / Usage: /drops [id|all]',
    'Lists curated archive shelf drops with [read], [in library] or [locked] status; /drops <id> shows one drop.',
  ],
  news: [
    'NEWS / Usage: /news [all|id]',
    'Prints the next unseen item from the local wire service. /news all indexes eligible items; /news <id> reprints one.',
  ],
  further: [
    'FURTHER / Usage: /further',
    'Out-of-character: opens the local real-world reading shelf (external sites, present day). Works offline; posts no URLs to #underground.',
  ],
};

function cmdHelp(state: IrcState, arg: string, ts: number): IrcState {
  const rawTopic = arg.trim().toLowerCase().split(/\s+/)[0];
  const topic = rawTopic === '?' || rawTopic === '*' ? '' : rawTopic;
  if (!topic) {
    let next = sys(state, 'BitchX command help — use /help <topic>:', ts, { kind: 'numeric' });
    next = sys(
      next,
      'Client: /names /who /whois /whowas /list /topic /mode /nick /msg /query /me /away /back /join /part /quit /help',
      ts,
      { kind: 'numeric' },
    );
    return sys(
      next,
      'More: /ison /userhost /version /time /lusers /info /admin /links /stats /ping /motd /ethics /hint /filter /trivia /party /quote /rep /nickname /rules /report /drops /news /further',
      ts,
      { kind: 'numeric' },
    );
  }
  const lines = HELP_TEXT[topic];
  if (!lines) return sys(state, `-:- No help available on ${topic}: Use ? for list of topics`, ts);
  return emitLines(state, lines.map((l) => `-:- ${l}`), ts, 'numeric');
}

function cmdEasterAndGame(
  state: IrcState,
  command: string,
  rest: string,
  ts: number,
  gameState: GameState,
): IrcCommandResult {
  if (command === 'hint') {
    const channelBuffer = state.activeBuffer === IRC_CHANNEL_BUFFER;
    if (channelBuffer) {
      const blocked = channelSpeakError(state);
      if (blocked) {
        return {
          state: appendServerLine(state, blocked, ts, { buffer: IRC_CHANNEL_BUFFER }),
          handled: true,
        };
      }
    }
    const response = ircBotService.handleMention('hint help', gameState);
    return {
      state: emitServiceMessage(state, response, ts, channelBuffer ? { buffer: IRC_CHANNEL_BUFFER } : {}),
      handled: true,
    };
  }
  if (command === 'party' || command === 'warez' || command === 'beef' || command === 'confess' || command === 'ascii' || command === 'leak') {
    const responses = ircBotService.handleEasterEgg(`/${command}`);
    let next = state;
    for (const response of responses) {
      next = appendBotReply(next, response, ts, { filter: state.filter });
    }
    if (command === 'warez' && next !== state && state.activeBuffer === IRC_CHANNEL_BUFFER) {
      // Flavor only: never pulls a real link and never triggers the link policy.
      next = sys(
        next,
        '-:- /warez is an in-joke only: no files or links are served here. See /rules and /report.',
        ts,
        { buffer: IRC_CHANNEL_BUFFER },
      );
    }
    return { state: next, handled: true };
  }
  if (command === 'quote') {
    const first = ircBotService.triggerConversationByType('drunk');
    const follow = ircBotService.getConversationMessages();
    const all = [
      ...(first ? [{ bot: first.bot, message: first.message }] : []),
      ...follow.map((m) => ({ bot: m.bot, message: m.message })),
    ];
    const explicit = all.some((m) => isExplicitContent(m.message));
    if (state.filter && explicit) {
      return { state: sys(state, '*** An explicit anecdote was hidden by your filter.', ts), handled: true };
    }
    let next = state;
    all.forEach((msg, index) => {
      next = appendBotReply(next, msg, ts + index, { filter: false });
    });
    return { state: next, handled: true };
  }
  if (command === 'trivia') {
    if (state.triviaPrompt) {
      return { state: sys(state, `-:- A trivia question is already open: ${state.triviaPrompt}`, ts), handled: true };
    }
    const response = ircBotService.startTrivia();
    if (!response) return { state, handled: true };
    const next = emitServiceMessage(state, response, ts);
    return { state: { ...next, triviaPrompt: response.message }, handled: true };
  }
  if (command === 'dare') return { state: emitServiceMessage(state, ircBotService.sendDare(), ts), handled: true };
  if (command === 'roast') return { state: emitServiceMessage(state, ircBotService.sendTrashTalk(), ts), handled: true };
  if (command === 'shoutout') {
    const response = ircBotService.sendShoutout(gameState.level, gameState.lore.handle);
    return { state: emitServiceMessage(state, response, ts), handled: true };
  }
  if (command === 'reputation' || command === 'rep') {
    const title = ircBotService.getPlayerReputation(gameState.level);
    return {
      state: sys(state, `Your current reputation: ${title} (Level ${gameState.level})`, ts),
      handled: true,
    };
  }
  if (command === 'nickname') {
    return { state: sys(state, `Your new hacker alias: ${ircBotService.generatePlayerNickname()}`, ts), handled: true };
  }
  return { state, handled: false };
}

const REPORT_COOLDOWN_MS = 9000;

/** Fixed keyword -> canonical reason mapping for /report against a kickable bot. */
export function mapReportReason(reason: string): string {
  if (/warez|0day|ftp|link/i.test(reason)) return 'no warez in the main channel';
  if (/flood|spam/i.test(reason)) return 'flooding';
  if (/language|abuse|slur/i.test(reason)) return 'language';
  if (/\bdm\b|off[\s-]?topic/i.test(reason)) return 'take it to a DM';
  return 'you know exactly why';
}

function cmdRules(state: IrcState, ts: number): IrcState {
  const channel = state.channels[IRC_CHANNEL_BUFFER];
  let next = sys(state, IRC_CHANNEL_RULES_TEXT, ts, { kind: 'server' });
  const modes = channel?.modes ?? '+nt';
  const topic = channel?.topic?.trim() ?? '';
  const ops = channel
    ? orderedChannelMembers(state)
        .filter((id) => channel.members[id]?.op)
        .map((id) => `@${displayNick(state, id)}`)
    : [];
  next = sys(next, `-:- live modes: ${modes}`, ts, { kind: 'numeric' });
  next = sys(
    next,
    topic ? `-:- topic status: set — ${topic}` : '-:- topic status: unset',
    ts,
    { kind: 'numeric' },
  );
  next = sys(
    next,
    `-:- current ops: ${ops.length > 0 ? ops.join(' ') : '(none)'}`,
    ts,
    { kind: 'numeric' },
  );
  return next;
}

function cmdReport(state: IrcState, arg: string, ts: number): IrcCommandResult {
  const trimmed = arg.trim();
  const [nickRaw, ...rest] = trimmed.split(/\s+/);
  const reason = trimmed.slice(nickRaw?.length ?? 0).trim();
  if (!nickRaw || !reason) {
    return { state: sys(state, 'Usage: /report <nick> <reason>', ts), handled: true };
  }
  const targetId = findPersonIdByNick(state, nickRaw);
  if (!targetId) {
    return {
      state: sys(state, `-:- ${nickRaw}: No such nick/channel`, ts, { kind: 'numeric', numeric: 401 }),
      handled: true,
    };
  }
  const person = state.people[targetId];
  if (!person || !person.online) {
    return {
      state: sys(state, `-:- ${nickRaw}: No such nick/channel`, ts, { kind: 'numeric', numeric: 401 }),
      handled: true,
    };
  }
  if (targetId === IRC_PLAYER_ID) {
    return { state: sys(state, 'You cannot report yourself.', ts), handled: true };
  }
  const channel = state.channels[IRC_CHANNEL_BUFFER];
  if (channel?.members[targetId]?.op) {
    return {
      state: sys(state, `-:- ${person.nick} is a channel operator. Take it to #!adm.`, ts),
      handled: true,
    };
  }
  if (
    state.lastReportAt !== undefined &&
    ts >= state.lastReportAt &&
    ts - state.lastReportAt < REPORT_COOLDOWN_MS
  ) {
    return {
      state: sys(state, '-:- Easy on the /report key. One at a time.', ts),
      handled: true,
    };
  }
  // Reporter identity is never written into the channel transcript.
  const receipt = `-:- Report received for ${person.nick}: "${reason}". Routed to the ops on duty.`;
  let next = sys(state, receipt, ts);
  next = { ...next, lastReportAt: ts };
  const kickable = DRUNK_NAMES.some((name) => findPersonIdByNick(next, name) === targetId);
  const npcOpOnline = channel
    ? Object.entries(channel.members).some(
        ([id, member]) => member.op && id !== IRC_PLAYER_ID && next.people[id]?.online,
      )
    : false;
  if (kickable && npcOpOnline) {
    return {
      state: next,
      handled: true,
      kickRequest: { victimId: targetId, reason: mapReportReason(reason) },
    };
  }
  const note = kickable
    ? `-:- Report logged for ${person.nick}. No operator is on duty to act on it.`
    : `-:- Warning routed to the ops on duty for ${person.nick}. No automatic action taken.`;
  next = sys(next, note, ts);
  return { state: next, handled: true };
}

function markNewsSeen(state: IrcState, id: string): IrcState {
  const seen = state.newsSeen ?? [];
  if (seen.includes(id)) return state;
  return { ...state, newsSeen: [...seen, id] };
}

/**
 * Emit one wire item: 1–3 `-:- [wire]` lines (kind 'wire'), an optional aside
 * from a real roster handle, and the curated archive drop id on the first
 * line when the item points at a shelf copy. Never includes URLs or anchors
 * beyond the deliberate inert `.invalid` bait text.
 */
function emitNewsItem(state: IrcState, item: IrcNewsItem, ts: number): IrcState {
  let next = state;
  const linked = item.dropId ? getLinkDrop(item.dropId) : undefined;
  const archiveDrop =
    linked && linked.kind === 'archive' && linked.docId ? linked : undefined;
  item.lines.forEach((text, index) => {
    next = appendServerLine(next, `-:- [wire] ${text}`, ts, {
      kind: 'wire',
      explicit: false,
      dropId: index === 0 && archiveDrop ? archiveDrop.id : undefined,
    });
  });
  if (item.aside) {
    const person = resolveIrcPerson(item.aside.handle);
    const livePerson = person ? next.people[person.id] : undefined;
    if (person && livePerson?.online && onChannel(next, person.id)) {
      next = appendChatLine(next, person.id, item.aside.text, ts, {
        kind: 'say',
        explicit: false,
        buffer: next.activeBuffer,
      });
    } else {
      next = appendServerLine(next, `-:- [wire] ${item.aside.handle}: ${item.aside.text}`, ts, {
        kind: 'wire',
        explicit: false,
      });
    }
  }
  return next;
}

function cmdDrops(state: IrcState, arg: string, ts: number, gameState: GameState): IrcState {
  const trimmed = arg.trim();
  const lower = trimmed.toLowerCase();
  const shelf = getShelfDrops();
  if (!trimmed || lower === 'all') {
    let next = sys(
      state,
      `-:- Archive shelf drops (${shelf.length}) — click a filename to open the local Archive, or type /drops <id> for detail.`,
      ts,
    );
    for (const drop of shelf) {
      const status = formatDropStatus(getDropStatus(drop, gameState));
      const hints = boardHintsForDrop(drop);
      const boardText = hints.length > 0 ? ` — boards: ${hints.join(', ')}` : ' — archive shelf copy';
      next = appendServerLine(
        next,
        `-:- ${dropMarker(drop)} ${status}${boardText} — ${drop.id}`,
        ts,
        { kind: 'server', explicit: false, dropId: drop.id },
      );
    }
    return next;
  }
  const drop = getLinkDrop(trimmed) ?? getLinkDrop(lower);
  if (!drop) {
    return sys(state, `-:- No such drop: ${trimmed}. Type /drops for the shelf index.`, ts);
  }
  if (drop.kind === 'bait') {
    let next = sys(state, `-:- ${drop.id} — dead drop, not on the shelf.`, ts);
    next = sys(
      next,
      '-:- dead host in this simulation; nothing was fetched or dialled.',
      ts,
    );
    return appendServerLine(
      next,
      `-:- ${dropMarker(drop)} — click only appends a local notice; no host is contacted.`,
      ts,
      { kind: 'server', explicit: false, dropId: drop.id },
    );
  }
  let next = sys(
    state,
    `-:- ${drop.label} — ${formatDropStatus(getDropStatus(drop, gameState))}${drop.docId ? ` — doc: ${drop.docId}` : ''}`,
    ts,
  );
  const hints = boardHintsForDrop(drop);
  next = sys(
    next,
    hints.length > 0
      ? `-:- boards carrying it: ${hints.join(', ')}`
      : '-:- no linked board carries this copy; archive shelf copy only',
    ts,
  );
  if (drop.note) next = sys(next, `-:- ${drop.note}`, ts);
  return appendServerLine(
    next,
    `-:- ${dropMarker(drop)} — open the local Archive (locked files stay locked).`,
    ts,
    { kind: 'server', explicit: false, dropId: drop.id },
  );
}

function cmdNews(state: IrcState, arg: string, ts: number, gameState: GameState): IrcState {
  const trimmed = arg.trim();
  const lower = trimmed.toLowerCase();
  const progress = newsProgressForGameState(gameState);
  const seenIds = state.newsSeen ?? [];
  if (!trimmed) {
    const item = nextUnseenNewsItem(progress, seenIds);
    if (!item) {
      return sys(
        state,
        '-:- [wire] End of wire — no unseen items available for your progress. Type /news all for the index.',
        ts,
        { kind: 'wire', explicit: false },
      );
    }
    const next = emitNewsItem(state, item, ts);
    return markNewsSeen(next, item.id);
  }
  if (lower === 'all') {
    const eligible = getEligibleNewsItems(progress);
    const seen = new Set(seenIds);
    let next = sys(
      state,
      `-:- [wire] wire index — ${eligible.length} eligible item${eligible.length === 1 ? '' : 's'}:`,
      ts,
      { kind: 'wire', explicit: false },
    );
    for (const item of eligible) {
      next = sys(
        next,
        `-:- [wire] ${seen.has(item.id) ? '[seen]' : '[new]'} ${item.id} — ${item.title ?? item.id}`,
        ts,
        { kind: 'wire', explicit: false },
      );
    }
    return sys(
      next,
      '-:- [wire] Type /news for the next unseen item, or /news <id> to reprint one.',
      ts,
      { kind: 'wire', explicit: false },
    );
  }
  const item = getNewsItem(trimmed) ?? getNewsItem(lower);
  if (!item) {
    return sys(
      state,
      `-:- [wire] No such wire item: ${trimmed}. Type /news all for eligible items.`,
      ts,
      { kind: 'wire', explicit: false },
    );
  }
  if (!isNewsItemEligible(item, progress)) {
    return sys(
      state,
      `-:- [wire] ${item.id} is not on the wire yet for this session.`,
      ts,
      { kind: 'wire', explicit: false },
    );
  }
  const next = emitNewsItem(state, item, ts);
  return markNewsSeen(next, item.id);
}

export function executeIrcCommand(
  state: IrcState,
  input: string,
  gameState: GameState,
  now: number,
): IrcCommandResult {
  const trimmed = input.trim();
  if (!trimmed.startsWith('/')) return { state, handled: false };
  const body = trimmed.slice(1);
  const [nameRaw, ...restParts] = body.split(/\s+/);
  const command = nameRaw.toLowerCase();
  const arg = restParts.join(' ');

  // `/further` is a local static shelf: it stays available while disconnected.
  const offlineAllowed = new Set(['reconnect', 'quit', 'help', 'bhelp', 'further']);
  if (state.connection === 'offline' && !offlineAllowed.has(command)) {
    return { state: sys(state, '*** Not connected. Use /reconnect to return to irc.underground.net.', now), handled: true };
  }

  switch (command) {
    case 'names':
      return { state: cmdNames(state, arg, now), handled: true };
    case 'who':
      return { state: cmdWho(state, arg, now), handled: true };
    case 'whois': {
      if (arg.trim().toLowerCase() === 'player') {
        const p = state.people[IRC_PLAYER_ID];
        if (!p || !p.online || !onChannel(state, IRC_PLAYER_ID)) {
          return { state: sys(state, '-:- player: No such nick/channel', now, { kind: 'numeric', numeric: 401 }), handled: true };
        }
        return { state: whoisBlock(state, p, 'player', now), handled: true };
      }
      return { state: cmdWhois(state, arg, now), handled: true };
    }
    case 'whowas':
    case 'ww':
      return { state: cmdWhowas(state, arg, now), handled: true };
    case 'channels':
    case 'list':
      return { state: cmdList(state, arg, now), handled: true };
    case 'topic':
      return { state: cmdTopic(state, arg, now), handled: true };
    case 'mode':
      return { state: cmdMode(state, arg, now), handled: true };
    case 'nick':
      return { state: cmdNick(state, arg, now), handled: true };
    case 'join':
      return { state: cmdJoin(state, arg, now, gameState), handled: true };
    case 'part':
      return { state: cmdPart(state, arg, now), handled: true };
    case 'quit':
      return { state: cmdQuit(state, arg, now), handled: true };
    case 'reconnect':
      return { state: cmdReconnect(state, now, gameState), handled: true };
    case 'me':
      return { state: cmdMe(state, arg, now, gameState), handled: true };
    case 'msg':
      return { state: cmdMsg(state, arg, now, gameState), handled: true };
    case 'query':
      return { state: cmdQuery(state, arg, now), handled: true };
    case 'away':
      return { state: cmdAway(state, arg, now), handled: true };
    case 'back':
      return { state: cmdAway(state, '', now), handled: true };
    case 'help':
    case 'bhelp':
      return { state: cmdHelp(state, arg, now), handled: true };
    case 'ison':
      return { state: cmdIson(state, arg, now), handled: true };
    case 'userhost':
      return { state: cmdUserhost(state, arg, now), handled: true };
    case 'version': {
      let next = sys(state, '-:- BitchX: Client: BitchX-1.2.1 (internal version 20141114)', now, { kind: 'numeric' });
      next = sys(next, '-:- irc.underground.net: Old Network IRCd (local simulator)', now, { kind: 'numeric' });
      return { state: next, handled: true };
    }
    case 'time':
      return { state: sys(state, `-:- irc.underground.net: ${new Date(now).toUTCString()}`, now, { kind: 'numeric' }), handled: true };
    case 'lusers': {
      const members = Object.keys(state.channels[IRC_CHANNEL_BUFFER]?.members ?? {}).length;
      let next = sys(state, `-:- ${members} users on 1 server`, now, { kind: 'numeric' });
      next = sys(next, `-:- ${members} visible, 0 invisible, 1 server`, now, { kind: 'numeric' });
      return { state: next, handled: true };
    }
    case 'info':
    case 'admin': {
      let next = sys(state, '-:- irc.underground.net — Old Network IRCd (local simulation)', now, { kind: 'numeric' });
      next = sys(next, '-:- Administrative contact: the channel operators of #underground', now, { kind: 'numeric' });
      return { state: next, handled: true };
    }
    case 'links':
      return { state: sys(state, '-:- irc.underground.net  irc.underground.net  0  Old Network IRCd', now, { kind: 'numeric' }), handled: true };
    case 'rules':
      return { state: cmdRules(state, now), handled: true };
    case 'report':
      return cmdReport(state, arg, now);
    case 'drops':
      return { state: cmdDrops(state, arg, now, gameState), handled: true };
    case 'news':
      return { state: cmdNews(state, arg, now, gameState), handled: true };
    case 'further':
      // OOC local shelf: only toggles overlay state; never prints URLs or chatter.
      // Re-running /further while open is idempotent (stays open; close via Esc/button).
      return { state: setFurtherOpen(state, true), handled: true };
    case 'stats': {
      const online = Object.values(state.people).filter((p) => p.online).length;
      return { state: sys(state, `-:- irc.underground.net: 1 server, ${online} users online`, now, { kind: 'numeric' }), handled: true };
    }
    case 'ping':
      return { state: sys(state, `-:- PONG irc.underground.net: ${arg || 'pong'}`, now, { kind: 'numeric' }), handled: true };
    case 'notice': {
      const [target, ...rest] = arg.trim().split(/\s+/);
      const message = arg.trim().slice(target?.length ?? 0).trim();
      if (!target || !message) return { state: sys(state, 'Usage: /notice <target> <message>', now), handled: true };
      if (target.startsWith('#')) {
        const channelName = normalizeChannel(target);
        if (channelName !== IRC_CHANNEL_BUFFER) {
          return { state: sys(state, `-:- ${target}: No such nick/channel`, now, { kind: 'numeric', numeric: 401 }), handled: true };
        }
        const blocked = channelSpeakError(state);
        if (blocked) {
          return { state: sys(state, blocked, now, { buffer: IRC_CHANNEL_BUFFER }), handled: true };
        }
        const policy = enforceChannelLinkPolicy(state, message, now);
        if (policy.blocked) {
          return { state: policy.state, handled: true };
        }
        return {
          state: sys(state, `-:- -> -${channelName}- ${message}`, now, {
            kind: 'notice',
            buffer: IRC_CHANNEL_BUFFER,
          }),
          handled: true,
        };
      }
      const person = resolveTarget(state, target);
      if (!person || !targetIsReachable(state, person)) {
        return { state: sys(state, `-:- ${target}: No such nick/channel`, now, { kind: 'numeric', numeric: 401 }), handled: true };
      }
      return { state: sys(state, `-:- -> -${person.nick}- ${message}`, now, { kind: 'notice' }), handled: true };
    }
    case 'ignore':
    case 'unignore': {
      const nick = arg.trim().split(/\s+/)[0];
      if (!nick) {
        const list = Object.keys(state.ignored).map((id) => displayNick(state, id));
        return { state: sys(state, `-:- Ignored: ${list.length ? list.join(' ') : '(none)'}`, now), handled: true };
      }
      const person = resolveTarget(state, nick);
      if (!person) return { state: sys(state, `-:- ${nick}: No such nick/channel`, now), handled: true };
      const ignored = command === 'ignore';
      return {
        state: sys(
          setIgnored(state, person.id, ignored),
          `-:- ${person.nick} ${ignored ? 'added to' : 'removed from'} your ignore list.`,
          now,
        ),
        handled: true,
      };
    }
    case 'clear':
      return { state: clearBuffer(state, state.activeBuffer), handled: true };
    case 'lastlog':
      return { state: sys(state, '-:- Last seen: use /whowas <nick> for the former-nick log.', now), handled: true };
    case 'notify':
      return { state: sys(state, '-:- Notify list is empty in this simulation.', now), handled: true };
    case 'window':
      return { state: sys(state, `-:- Active buffer: ${state.activeBuffer}`, now), handled: true };
    case 'invite': {
      const [nick, chan] = arg.trim().split(/\s+/);
      if (!nick || !chan) return { state: sys(state, 'Usage: /invite <nick> <#channel>', now), handled: true };
      const person = resolveTarget(state, nick);
      if (!person || !person.online) return { state: sys(state, `-:- ${nick}: No such nick/channel`, now), handled: true };
      return { state: sys(state, `-:- Invited ${person.nick} to ${normalizeChannel(chan)}. (Locked channels remain invite-only.)`, now), handled: true };
    }
    case 'kick': {
      const [nick, ...rest] = arg.trim().split(/\s+/);
      if (!nick) return { state: sys(state, 'Usage: /kick <nick> [reason]', now), handled: true };
      const targetId = findPersonIdByNick(state, nick);
      if (!targetId || !state.channels[IRC_CHANNEL_BUFFER]?.members[targetId]) {
        return { state: sys(state, `-:- ${nick}: No such nick/channel`, now, { kind: 'numeric', numeric: 401 }), handled: true };
      }
      if (targetId === IRC_PLAYER_ID) return { state: sys(state, 'You cannot kick yourself.', now), handled: true };
      if (!state.channels[IRC_CHANNEL_BUFFER]?.members[IRC_PLAYER_ID]?.op) {
        return { state: sys(state, "You're not a channel operator", now, { kind: 'numeric', numeric: 482 }), handled: true };
      }
      const reason = rest.join(' ') || 'Kicked';
      const policy = enforceChannelLinkPolicy(state, reason, now);
      if (policy.blocked) {
        return { state: policy.state, handled: true };
      }
      return {
        state: kickFromChannel(state, IRC_PLAYER_ID, targetId, reason, now, IRC_CHANNEL_BUFFER, { enforce: true }),
        handled: true,
      };
    }
    case 'op':
    case 'deop':
    case 'voice':
    case 'devoice': {
      const nick = arg.trim().split(/\s+/)[0];
      if (!nick) return { state: sys(state, `Usage: /${command} <nick>`, now), handled: true };
      const flag = command === 'op' || command === 'deop' ? 'o' : 'v';
      const sign = command === 'op' || command === 'voice' ? '+' : '-';
      return { state: applyModeCommand(state, IRC_CHANNEL_BUFFER, `${sign}${flag} ${nick}`, now), handled: true };
    }
    case 'ban':
    case 'unban':
      return { state: sys(state, `-:- /${command} is not available in this single-channel simulation.`, now), handled: true };
    case 'filter': {
      const requested = arg.trim().toLowerCase();
      const nextFilter = requested === 'on' ? true : requested === 'off' ? false : !state.filter;
      let next = setFilter(state, nextFilter);
      next = sys(
        next,
        nextFilter
          ? 'Explicit content filter: ON. Explicit anecdotes are hidden from the channel; the archived documents are unchanged.'
          : 'Explicit content filter: OFF. Period-authentic explicit chatter is visible.',
        now,
      );
      return { state: next, handled: true, filterChanged: true };
    }
    case 'ethics':
      return { state: sys(state, `*** CHANNEL ETHICS: ${ETHICS_DISCLAIMER}`, now), handled: true };
    case 'motd': {
      const text = arg.trim();
      if (!text) {
        let next = sys(state, `MOTD for #underground: ${state.motd}`, now);
        next = sys(next, `*** CHANNEL ETHICS: ${ETHICS_DISCLAIMER}`, now);
        return { state: next, handled: true };
      }
      const member = state.channels[IRC_CHANNEL_BUFFER]?.members[IRC_PLAYER_ID];
      if (!member?.op) return { state: sys(state, 'Cannot change the MOTD: you are not an operator on #underground.', now), handled: true };
      const policy = enforceChannelLinkPolicy(state, text, now);
      if (policy.blocked) {
        return { state: policy.state, handled: true };
      }
      const nick = displayNick(state, IRC_PLAYER_ID);
      const next = sys(setMotd(state, text), `*** ${nick} changed the MOTD of #underground to: ${text}`, now);
      return { state: next, handled: true };
    }
    case 'dcc':
    case 'exec':
    case 'shell':
    case 'server':
    case 'raw':
      return { state: sys(state, `*** Command /${command} is not available in this simulation.`, now), handled: true };
    default: {
      const game = cmdEasterAndGame(state, command, arg, now, gameState);
      if (game.handled) return game;
      return {
        state: sys(state, `*** Unknown command: /${command} — /help for commands`, now),
        handled: true,
      };
    }
  }
}

/**
 * Handles all user input: slash commands, @mentions, trivia answers, query
 * buffers, DMs, and ordinary channel lines.
 */
export function executeIrcInput(
  state: IrcState,
  rawInput: string,
  gameState: GameState,
  now: number,
): IrcCommandResult {
  const input = rawInput.trim();
  if (!input) return { state, handled: false };
  if (input.startsWith('/')) return executeIrcCommand(state, input, gameState, now);

  if (state.connection === 'offline') {
    return { state: sys(state, '*** Not connected. Use /reconnect to return.', now), handled: true };
  }

  // Active trivia answer.
  if (state.triviaPrompt) {
    let next = state;
    if (!state.activeBuffer.startsWith('query:')) {
      const sent = channelSayResult(next, input, now);
      if (!sent.delivered) return { state: sent.state, handled: true };
      next = sent.state;
    }
    const response = ircBotService.checkTriviaAnswer(input);
    next = { ...next, triviaPrompt: null };
    if (response) next = emitServiceMessage(next, response, now);
    return { state: next, handled: true };
  }

  // Query buffer: plain input is a direct message to the query target.
  if (state.activeBuffer.startsWith('query:') && state.queryTarget) {
    const target = state.people[state.queryTarget];
    if (!target || !targetIsReachable(state, target)) {
      return {
        state: sys(state, `-:- ${state.queryTarget}: No such nick/channel`, now, { buffer: IRC_CHANNEL_BUFFER }),
        handled: true,
      };
    }
    return {
      state: sendDirectMessage(state, target, input, gameState, now, state.activeBuffer),
      handled: true,
    };
  }

  // @mention path (legacy behavior, now through the server buffer).
  if (input.startsWith('@')) {
    // Parted or +muted players must not trigger channel replies.
    if (channelSpeakError(state)) {
      return { state: channelSay(state, input, now), handled: true };
    }
    const mention = input.slice(1);
    const response = ircBotService.handleMention(mention, gameState);
    if (!response) {
      return { state: channelSay(state, input, now), handled: true };
    }
    const sent = channelSayResult(state, input, now);
    if (!sent.delivered) return { state: sent.state, handled: true };
    let next = sent.state;
    if (!(state.filter && isExplicitContent(response.message))) {
      next = appendBotReply(next, response, now, { buffer: IRC_CHANNEL_BUFFER });
    } else {
      next = sys(next, '*** An explicit anecdote was hidden by your filter.', now, {
        buffer: IRC_CHANNEL_BUFFER,
      });
    }
    return { state: next, handled: true };
  }

  return { state: channelSay(state, input, now), handled: true };
}

export { DEEP_THREADS };
