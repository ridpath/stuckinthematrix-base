/**
 * Canonical #underground roster.
 *
 * This is the single source of truth for simulated people, nicks, aliases,
 * channels and metadata. The legacy exports in ircCast/chatterExpansion/
 * groupLines/ircBots stay frozen as content sources; this module merges them
 * into one case-insensitive identity model.
 *
 * Nothing here reads or writes mutable game state.
 */

import { BOT_PERSONALITIES } from '../ircBots';
import { IRC_EXTRA_CAST, IRC_CHANNELS } from '../ircCast';
import { IRC_HANDLE_GROUPS, type IrcGroupId } from './groupLines';
import { BOT_DM_GROUP, personaForHandle, type PersonaId } from '../ircChatter';
import { LOCKED_CHANNELS } from './chatterExpansion';

export type IrcActivity = 'core' | 'regular' | 'lurker' | 'system';

export interface IrcPerson {
  /** Immutable lowercase identity key. */
  id: string;
  /** Initial/current display nick (mutable only in server state). */
  nick: string;
  /** Former/alternate nicks and raw pool spellings; never includes nick itself. */
  aliases: string[];
  /** Every raw spelling that folded into this person (source pools stay frozen). */
  rawSpellings: string[];
  user: string;
  host: string;
  realName: string;
  groups: IrcGroupId[];
  personaId?: PersonaId;
  /** Server IRC-operator status. No source grants it by default. */
  ircOperator: boolean;
  activity: IrcActivity;
}

export interface IrcChannelInfo {
  name: string;
  topic: string;
  users: number;
  locked: boolean;
  members: string[];
  modes: string;
}

export const IRC_ROSTER_VERSION = 1;
export const IRC_MAX_NICK_LENGTH = 20;

/**
 * RFC 1459 casemapping: []\~ fold to {}|^ as well as ASCII case. The allowed
 * handle alphabet is ASCII [A-Za-z0-9_-], so this is equivalent to lowercasing
 * for current inputs and future-proofs lookups.
 */
export function ircNickKey(raw: string): string {
  return String(raw ?? '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase()
    .replace(/\[/g, '{')
    .replace(/\]/g, '}')
    .replace(/\\/g, '|')
    .replace(/~/g, '^');
}

export function isValidIrcNick(raw: string): boolean {
  return /^[A-Za-z0-9_-]{2,16}$/.test(raw);
}

const DISPLAY_OVERRIDES: Record<string, string> = {
  script_kiddie: 'Script_Kiddie',
  jimjones: 'JimJones',
  the_ut: 'JimJones',
};

const ID_OVERRIDES: Record<string, string> = {
  the_ut: 'jimjones',
};

function rawNamesFromSources(): string[] {
  const names = new Set<string>();
  for (const name of Object.keys(BOT_PERSONALITIES)) names.add(name);
  for (const name of IRC_EXTRA_CAST) names.add(name);
  for (const name of Object.keys(IRC_HANDLE_GROUPS)) names.add(name);
  return [...names];
}

const RAW_NAMES = rawNamesFromSources();
const BOT_NAMES = new Set(Object.keys(BOT_PERSONALITIES));
const EXTRA_NAMES = new Set<string>(IRC_EXTRA_CAST);

const EXTRA_ALIASES: Record<string, string[]> = {
  script_kiddie: ['script_kiddie'],
  darktangent: ['DT'],
  jimjones: ['the_ut'],
};

function buildRoster(): Record<string, IrcPerson> {
  const byId = new Map<string, IrcPerson>();

  for (const raw of RAW_NAMES) {
    const lower = raw.toLowerCase();
    const id = ID_OVERRIDES[lower] ?? lower;
    const display = DISPLAY_OVERRIDES[lower] ?? raw;
    let person = byId.get(id);
    if (!person) {
      const groups: IrcGroupId[] = [];
      const rawPersona = BOT_DM_GROUP[raw] ?? BOT_DM_GROUP[display] ?? personaForHandle(raw)?.id ?? personaForHandle(display)?.id;
      const isCore = BOT_NAMES.has(raw) || EXTRA_NAMES.has(raw);
      let activity: IrcActivity = 'regular';
      if (isCore) activity = 'core';
      else if (groups.includes('system')) activity = 'system';
      else if (groups.includes('ambient')) activity = 'lurker';
      person = {
        id,
        nick: display,
        aliases: [],
        rawSpellings: [],
        user: `~${lower}`,
        host: 'irc.underground.net',
        realName: display,
        groups,
        personaId: rawPersona,
        ircOperator: false,
        activity,
      };
      byId.set(id, person);
    }
    if (!person.rawSpellings.includes(raw)) person.rawSpellings.push(raw);
    const mapping = IRC_HANDLE_GROUPS[raw];
    if (mapping) {
      const list = Array.isArray(mapping) ? mapping : [mapping];
      for (const group of list) {
        if (!person.groups.includes(group)) person.groups.push(group);
      }
    }
    if (BOT_NAMES.has(raw)) person.activity = 'core';
    if (EXTRA_NAMES.has(raw)) person.activity = 'core';
    // Prefer the established bot/personality casing when a raw alias collides.
    if (BOT_NAMES.has(raw) && raw !== 'script_kiddie') person.nick = raw;
    if (!person.personaId) {
      const p = BOT_DM_GROUP[raw] ?? BOT_DM_GROUP[display] ?? personaForHandle(raw)?.id;
      if (p) person.personaId = p;
    }
  }

  for (const person of byId.values()) {
    // Activity refinement after all groups are merged.
    if (person.activity !== 'core') {
      if (person.groups.includes('system')) person.activity = 'system';
      else if (person.groups.includes('ambient')) person.activity = 'lurker';
      else person.activity = 'regular';
    }
    const aliases = new Set<string>();
    for (const raw of person.rawSpellings) {
      if (raw.toLowerCase() !== person.nick.toLowerCase() && raw !== person.nick) aliases.add(raw);
    }
    const extras = EXTRA_ALIASES[person.id] ?? [];
    for (const alias of extras) {
      if (alias.toLowerCase() !== person.nick.toLowerCase()) aliases.add(alias);
    }
    // `the_ut` is a former/alternate nick of JimJones, even though both raw
    // spellings exist as independent ambient handles in the frozen pools.
    if (person.id === 'jimjones') aliases.add('the_ut');
    // `DT` is not in the raw 220 roster but is the established rename alias.
    if (person.id === 'darktangent') aliases.add('DT');
    person.aliases = [...aliases];
  }

  return Object.fromEntries([...byId.entries()].sort(([a], [b]) => a.localeCompare(b)));
}

export const IRC_ROSTER: Record<string, IrcPerson> = buildRoster();
export const IRC_ROSTER_LIST: IrcPerson[] = Object.values(IRC_ROSTER);
export const IRC_ROSTER_SIZE = IRC_ROSTER_LIST.length;

const _ALIAS_INDEX: Record<string, string> = (() => {
  const index: Record<string, string> = {};
  for (const person of IRC_ROSTER_LIST) {
    const keys = [person.id, person.nick, ...person.aliases, ...person.rawSpellings];
    for (const key of keys) {
      const k = ircNickKey(key);
      if (index[k] && index[k] !== person.id) {
        // Should not happen after the deliberate folds; keep deterministic.
        continue;
      }
      index[k] = person.id;
    }
  }
  return index;
})();

/** Casefold alias/nick lookup against the canonical roster. */
export function resolveIrcPerson(raw: string): IrcPerson | null {
  const key = ircNickKey(raw);
  if (!key) return null;
  const id = _ALIAS_INDEX[key];
  return id ? IRC_ROSTER[id] ?? null : null;
}

export function getIrcPersonById(id: string): IrcPerson | null {
  return IRC_ROSTER[id.toLowerCase()] ?? null;
}

export function isIrcRosterName(raw: string): boolean {
  return resolveIrcPerson(raw) !== null;
}

const RESERVED_NAMES = new Set(
  // `wire`/`newswire` are server-authored wire-service bylines, not roster
  // members; they must never be claimed by the player or a `/nick`.
  ['player', 'system', 'server', 'irc.underground.net', 'chanserv', 'nickserv', 'operserv', 'wire', 'newswire'].map((n) =>
    ircNickKey(n),
  ),
);

/** Names that cannot be used as a player nick or a `/nick` target. */
export function isReservedIrcNick(raw: string): boolean {
  const key = ircNickKey(raw);
  return !key || RESERVED_NAMES.has(key) || resolveIrcPerson(raw) !== null;
}

/**
 * Deterministically make a player handle safe for the IRC nick namespace.
 * Existing colliding saves are suffixed while staying within the 16-char
 * handle limit; the saved `lore.handle` itself is never rewritten.
 */
export function sanitizePlayerNick(handle: string): { nick: string; changed: boolean; reason?: string } {
  if (!handle || !handle.trim()) return { nick: 'player', changed: false };
  const raw = handle.trim();
  const fallback = isValidIrcNick(raw) ? raw : raw.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 16) || 'guest';
  if (!isReservedIrcNick(fallback)) return { nick: fallback, changed: fallback !== raw, ...(fallback !== raw ? { reason: 'illegal characters removed' } : {}) };
  const stem = fallback.slice(0, 15);
  const candidates: string[] = [stem.endsWith('_') ? stem : `${stem}_`];
  for (let i = 1; i < 100; i += 1) {
    const suffix = `_${i}`;
    candidates.push(`${stem.slice(0, Math.max(1, 16 - suffix.length))}${suffix}`);
  }
  for (const candidate of candidates) {
    if (candidate.length >= 2 && !isReservedIrcNick(candidate)) {
      return { nick: candidate, changed: true, reason: `reserved nick ${raw}` };
    }
  }
  return { nick: `guest_${Math.abs(hashString(raw)) % 10000}`, changed: true, reason: 'reserved nick' };
}

export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function isPlayerNickCollision(handle: string): boolean {
  return isReservedIrcNick(handle);
}

// ---------------------------------------------------------------------------
// Channel registry
// ---------------------------------------------------------------------------

export const IRC_DEFAULT_TOPIC = 'The simulation is only as stable as your belief in it.';
export const IRC_FINAL_TOPIC = 'The old network remembers.';
export const IRC_CHANNEL_MOTD =
  'Historical hacking/phreaking, drug references and period offensive language. All numbers simulated — never dial. /ethics for the full warning.';

/** #dps decision: 7 members (founders + five extras), matching IRC_CHANNELS users=7 and IRC_IDENTITIES. */
const DPS_MEMBERS = ['Overfien', 'Vulgar', ...IRC_EXTRA_CAST];

function lockedMembersFor(name: string): string[] {
  if (name === '#dps') return DPS_MEMBERS.map((nick) => resolveIrcPerson(nick)?.id).filter(Boolean) as string[];
  const found = LOCKED_CHANNELS.find((channel) => channel.name === name);
  if (!found) return [];
  return found.members.map((nick) => resolveIrcPerson(nick)?.id).filter(Boolean) as string[];
}

const LOCKED_CHANNEL_NAMES = LOCKED_CHANNELS.map((channel) => channel.name);

function buildChannelRegistry(): Record<string, IrcChannelInfo> {
  const registry: Record<string, IrcChannelInfo> = {};
  const allUndergroundIds = IRC_ROSTER_LIST.map((person) => person.id);
  const undergroundTopic = IRC_CHANNELS.find((channel) => channel.name === '#underground')?.topic ?? IRC_DEFAULT_TOPIC;
  registry['#underground'] = {
    name: '#underground',
    topic: undergroundTopic,
    users: allUndergroundIds.length,
    locked: false,
    members: allUndergroundIds,
    modes: '+nt',
  };
  for (const name of LOCKED_CHANNEL_NAMES) {
    const source = LOCKED_CHANNELS.find((channel) => channel.name === name);
    const members = lockedMembersFor(name);
    registry[name] = {
      name,
      topic: source?.topic ?? '',
      users: members.length,
      locked: true,
      members,
      modes: '+nt',
    };
  }
  return registry;
}

export const IRC_CHANNEL_REGISTRY: Record<string, IrcChannelInfo> = buildChannelRegistry();
export const IRC_CHANNEL_LIST: IrcChannelInfo[] = Object.values(IRC_CHANNEL_REGISTRY);
export const IRC_LOCKED_CHANNEL_NAMES = LOCKED_CHANNEL_NAMES;

export function getIrcChannelInfo(name: string): IrcChannelInfo | null {
  const key = name.trim().toLowerCase();
  return IRC_CHANNEL_REGISTRY[key] ?? null;
}

export function getLockedChannelsFor(personIdOrNick: string): string[] {
  const person = resolveIrcPerson(personIdOrNick) ?? (personIdOrNick === 'player' ? null : null);
  if (!person) return [];
  return LOCKED_CHANNEL_NAMES.filter((name) => IRC_CHANNEL_REGISTRY[name].members.includes(person.id));
}

/** Compatibility lookup used by UI components: resolves nick/alias to canonical id. */
export function canonicalIrcId(raw: string): string | null {
  if (ircNickKey(raw) === 'player') return 'player';
  return resolveIrcPerson(raw)?.id ?? null;
}
