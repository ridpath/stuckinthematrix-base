/**
 * Central chatter scheduler for the IRC simulator.
 *
 * One tracked timer chain for ambient chatter and one tracked conversation
 * queue (one conversation at a time). Selection is injectable with now/rng so
 * tests can pin behaviour deterministically. Every emitted speaker is checked
 * against current online channel membership at emission time.
 */

import type { GameState } from '../../../types';
import { BOT_CONVERSATIONS as LEGACY_BOT_CONVERSATIONS, PARTY_MESSAGES } from '../../data/ircBots';
import { BOT_CONVERSATIONS as EXPANSION_CONVERSATIONS, chatterLineFor } from '../../data/irc/chatterExpansion';
import { DEEP_GROUP_LINES, pickDeepGroupLine } from '../../data/irc/deepLines';
import { LEGACY_EXPERT_LINES } from '../../data/irc/legacyExpertLines';
import { EXPERT_OVERLAY_LINES } from '../../data/irc/experts/expertIndex';
import { IRC_CHANNEL_BUFFER, IRC_PLAYER_ID, findPersonIdByNick, isExplicitContent, onChannel, type IrcState } from './ircServer';
import { pickGroupLine, type IrcGroupId } from '../../data/irc/groupLines';
import { DEEP_THREADS, type DeepThread } from '../../data/irc/threads/deepThreads';
import { KICK_SCENES, type KickScene } from '../../data/irc/kickScenes';

export interface SchedulerLine {
  fromId: string;
  text: string;
  explicit?: boolean;
  kind?: 'say' | 'action';
}

export type SystemEventKind = 'dt-toggle' | 'jim-nick' | 'jim-quit' | 'jim-rejoin';

export interface KickStep {
  kind: 'kick' | 'join' | 'rant' | 'rejoin';
  personId: string;
  reason?: string;
  rant?: string;
}

export interface SchedulerOptions {
  now: () => number;
  rng: () => number;
  getState: () => IrcState;
  getGameState: () => GameState;
  emitLine: (line: SchedulerLine) => void;
  ambientHint?: (bot: 'Overfien' | 'Vulgar') => string | null;
  isActive: () => boolean;
  onSystemEvent?: (kind: SystemEventKind) => void;
  onKickStep?: (step: KickStep) => void;
  /** Fired when a running kick/rant cycle is dropped before its rejoin. */
  onCycleAborted?: () => void;
  setTimer?: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimer?: (id: ReturnType<typeof setTimeout>) => void;
}

// Existing kick/rant lore lines preserved verbatim; ops/DRUNKS are resolved
// against live membership when a cycle starts.
export const DRUNK_NAMES = ['Script_Kiddie', 'Warez_Dood', 'king_virus', 'Dual_Core'];
export const KICK_REASONS = ['flooding', 'take it to a DM', 'no warez in the main channel', 'language', 'you know exactly why'];
const RANT_LINES = [
  '*hic* this channel is a joke. you all quote phrack and nobody has actually done anything since 1998',
  'fine, kick me. the ops in here are on a power trip and everyone damn well knows it',
  '*hic* unbelievable. i ask one bloody question and get kicked by a guy who has not solved a level since tuesday',
  'you are gatekeeping nothing. this place has been dead for years and you know it',
  'screw this channel and screw the ops. *hic* i will take it somewhere people actually answer questions',
  'who the hell made you lot op anyway. *hic* seriously. who.',
];

interface ConversationBeat {
  bot: string;
  message: string;
  delay: number;
}

interface ThreadShape {
  id: string;
  topic?: string;
  participants?: string[];
  messages: Array<{ bot: string; message: string; delay?: number }>;
  explicit?: boolean;
}

/** Deterministic weighted speaker pick from current online channel members. */
export function selectSpeaker(
  state: IrcState,
  rng: () => number,
  lastSpeakerId: string | null,
): string | null {
  const channel = state.channels[IRC_CHANNEL_BUFFER];
  if (!channel) return null;
  const weights: Array<{ id: string; weight: number }> = [];
  for (const [id, member] of Object.entries(channel.members)) {
    if (id === IRC_PLAYER_ID) continue;
    const person = state.people[id];
    if (!person || !person.online) continue;
    if (state.ignored[id]) continue;
    let weight = 1;
    if (person.activity === 'core') weight = 8;
    else if (person.activity === 'regular') weight = 5;
    else if (person.activity === 'system') weight = 3;
    else weight = 1;
    if (id === lastSpeakerId) weight = Math.max(1, Math.floor(weight / 4));
    if (!member.op && !member.voice) weight = Math.max(1, weight); // plain members still speak
    weights.push({ id, weight });
  }
  if (weights.length === 0) return null;
  const total = weights.reduce((sum, w) => sum + w.weight, 0);
  let roll = Math.min(total - 0.000001, Math.max(0, rng() * total));
  for (const entry of weights) {
    roll -= entry.weight;
    if (roll < 0) return entry.id;
  }
  return weights[weights.length - 1].id;
}

export interface AmbientLineResult {
  fromId: string;
  text: string;
  explicit: boolean;
  clean: boolean;
}

function pickFrom<T>(items: readonly T[], rng: () => number): T | null {
  if (items.length === 0) return null;
  const idx = Math.min(items.length - 1, Math.max(0, Math.floor(rng() * items.length)));
  return items[idx];
}

function isOnlineInChannel(state: IrcState, id: string | null | undefined): id is string {
  if (!id) return false;
  const person = state.people[id];
  return Boolean(person && person.online && onChannel(state, id, IRC_CHANNEL_BUFFER));
}

/** Current online channel operators that are not the player. */
function onlineNpcOps(state: IrcState): string[] {
  const channel = state.channels[IRC_CHANNEL_BUFFER];
  if (!channel) return [];
  return Object.entries(channel.members)
    .filter(([id, member]) => member.op && id !== IRC_PLAYER_ID && state.people[id]?.online)
    .map(([id]) => id);
}

function pickWarningOp(state: IrcState, authored: string | undefined, npcOps: string[]): string | null {
  if (npcOps.length === 0) return null;
  if (authored) {
    const authoredId = findPersonIdByNick(state, authored);
    if (authoredId && npcOps.includes(authoredId)) return authoredId;
  }
  return npcOps[0];
}

interface EligibleKickScene {
  scene: KickScene;
  victimId: string;
  warningOpId: string;
}

/**
 * Scenes whose cause can play truthfully against the current channel: every
 * speaker and the victim must be online and in-channel, the victim non-op,
 * an NPC op must be online, and the explicit scene is skipped under filter.
 */
function eligibleKickScenes(state: IrcState): EligibleKickScene[] {
  const channel = state.channels[IRC_CHANNEL_BUFFER];
  if (!channel) return [];
  const npcOps = onlineNpcOps(state);
  if (npcOps.length === 0) return [];
  const out: EligibleKickScene[] = [];
  for (const scene of KICK_SCENES) {
    if (state.filter && (scene.explicit || !scene.filterSafe)) continue;
    const victimId = findPersonIdByNick(state, scene.victim);
    if (!victimId || !isOnlineInChannel(state, victimId)) continue;
    const victimMember = channel.members[victimId];
    if (!victimMember || victimMember.op) continue;
    let speakersOk = true;
    for (const line of scene.prelude) {
      const fromId = findPersonIdByNick(state, line.from);
      if (!fromId || fromId === IRC_PLAYER_ID || !isOnlineInChannel(state, fromId)) {
        speakersOk = false;
        break;
      }
      if (state.filter && isExplicitContent(line.text)) {
        speakersOk = false;
        break;
      }
    }
    if (!speakersOk) continue;
    const warningOpId = pickWarningOp(state, scene.warning?.from, npcOps);
    if (!warningOpId || warningOpId === victimId) continue;
    out.push({ scene, victimId, warningOpId });
  }
  return out;
}

/**
 * Compose one ambient chatter line for a selected speaker. New overlay/deep
 * content is always explicit-free; legacy content is classified.
 */
export function composeAmbientLine(
  state: IrcState,
  gameState: GameState,
  personId: string,
  rng: () => number,
  opts: { ambientHint?: (bot: 'Overfien' | 'Vulgar') => string | null } = {},
): AmbientLineResult | null {
  const person = state.people[personId];
  if (!person || !person.online) return null;
  const seed = Math.floor(rng() * 2 ** 31);
  const tryCleanFallback = (): AmbientLineResult | null => {
    const clean = chatterLineFor(seed, true);
    if (clean && !isExplicitContent(clean.text)) {
      return { fromId: personId, text: clean.text, explicit: false, clean: true };
    }
    return null;
  };

  // Expert pools (anchor/supporting overlays and legacy per-handle lines).
  const legacy = LEGACY_EXPERT_LINES[person.nick] ?? LEGACY_EXPERT_LINES[person.id] ?? null;
  const overlay = EXPERT_OVERLAY_LINES[person.nick] ?? EXPERT_OVERLAY_LINES[person.id] ?? null;
  const hasExpertPool = Boolean(legacy || overlay);
  const drawExpert = (): AmbientLineResult | null => {
    if (!hasExpertPool) return null;
    const useOverlay = Boolean(overlay) && (!legacy || rng() < 0.5);
    const pool = useOverlay ? overlay! : legacy!;
    const text = pickFrom(pool, rng);
    if (!text) return null;
    const explicit = useOverlay ? false : isExplicitContent(text);
    if (state.filter && explicit) return null;
    return { fromId: personId, text, explicit, clean: !explicit };
  };

  // Every expert also has a themed group, so the expert pool must be rolled
  // independently BEFORE the group return (50/50) or it is unreachable.
  let expertTried = false;
  if (hasExpertPool && rng() < 0.5) {
    expertTried = true;
    const expert = drawExpert();
    if (expert) return expert;
  }

  // 1. Themed group pools: 50/50 legacy vs deep overlay, independent picks.
  if (person.groups.length > 0) {
    const group = person.groups[Math.floor(rng() * person.groups.length) % person.groups.length];
    const hasDeep = group !== 'ambient' && Boolean(DEEP_GROUP_LINES[group as keyof typeof DEEP_GROUP_LINES]);
    if (hasDeep && rng() < 0.5) {
      const text = pickDeepGroupLine(group as keyof typeof DEEP_GROUP_LINES, gameState.level, seed);
      if (text) return { fromId: personId, text, explicit: false, clean: true };
    }
    // Legacy group line via the frozen picker (groupLines).
    const text = pickGroupLine(group as IrcGroupId, gameState.level, seed);
    if (text) {
      const explicit = isExplicitContent(text);
      if (!(state.filter && explicit)) {
        return { fromId: personId, text, explicit, clean: !explicit };
      }
    }
  }

  // 2. Expert fallback if the first draw skipped it or the group pool failed.
  if (hasExpertPool && !expertTried) {
    const expert = drawExpert();
    if (expert) return expert;
  }

  // 3. Overfien / Vulgar ambient hint ladder (hint contract preserved).
  if ((person.nick === 'Overfien' || person.nick === 'Vulgar') && opts.ambientHint && rng() < 0.2) {
    const hint = opts.ambientHint(person.nick as 'Overfien' | 'Vulgar');
    if (hint && !isExplicitContent(hint)) {
      return { fromId: personId, text: hint, explicit: false, clean: true };
    }
  }

  // 4. Party / persona / generic clean chatter fallback.
  const partyKey = person.nick;
  if (partyKey === 'DarkTangent' || partyKey === 'Dual_Core' || partyKey === 'YTCracker') {
    const lines = Array.isArray(PARTY_MESSAGES.con_announcements) ? PARTY_MESSAGES.con_announcements : [];
    const text = pickFrom(lines, rng);
    if (text) {
      const explicit = isExplicitContent(text);
      if (!(state.filter && explicit)) return { fromId: personId, text, explicit, clean: !explicit };
    }
  }
  const generic = chatterLineFor(seed, state.filter);
  if (generic && !(state.filter && isExplicitContent(generic.text, generic.explicit))) {
    return {
      fromId: personId,
      text: generic.text,
      explicit: isExplicitContent(generic.text, generic.explicit),
      clean: !isExplicitContent(generic.text, generic.explicit),
    };
  }
  return tryCleanFallback();
}

/** Resolve a thread's bots to online channel members; null if unusable. */
export function validateThreadSpeakers(
  state: IrcState,
  thread: ThreadShape,
): Array<{ personId: string; bot: string; message: string; delay: number }> | null {
  if (thread.explicit === true && state.filter) return null;
  const resolved: Array<{ personId: string; bot: string; message: string; delay: number }> = [];
  for (const msg of thread.messages) {
    const id = findPersonIdByNick(state, msg.bot);
    if (!id) return null;
    const person = state.people[id];
    if (!person || !person.online || !onChannel(state, id, IRC_CHANNEL_BUFFER)) return null;
    if (state.filter && isExplicitContent(msg.message)) continue;
    resolved.push({
      personId: id,
      bot: msg.bot,
      message: msg.message,
      delay: Math.max(500, msg.delay ?? 2000),
    });
  }
  return resolved.length >= 2 ? resolved : null;
}

function allThreads(): ThreadShape[] {
  return [
    ...(DEEP_THREADS as unknown as ThreadShape[]),
    ...(EXPANSION_CONVERSATIONS as unknown as ThreadShape[]),
    ...(LEGACY_BOT_CONVERSATIONS as unknown as ThreadShape[]),
  ];
}

export function pickValidThread(
  state: IrcState,
  rng: () => number,
): { id: string; beats: Array<{ personId: string; bot: string; message: string; delay: number }> } | null {
  const pools: ThreadShape[][] = [
    DEEP_THREADS as unknown as ThreadShape[],
    EXPANSION_CONVERSATIONS as unknown as ThreadShape[],
    LEGACY_BOT_CONVERSATIONS as unknown as ThreadShape[],
  ];
  // Prefer new deep threads when available (60%), then existing threads.
  const preferredOrder = rng() < 0.6 ? [0, 1, 2] : [1, 2, 0];
  for (const index of preferredOrder) {
    const pool = pools[index];
    if (!pool || pool.length === 0) continue;
    const start = Math.floor(rng() * pool.length) % pool.length;
    for (let offset = 0; offset < pool.length; offset += 1) {
      const thread = pool[(start + offset) % pool.length];
      const beats = validateThreadSpeakers(state, thread);
      if (beats) return { id: thread.id, beats };
    }
  }
  return null;
}

export class IrcScheduler {
  private opts: SchedulerOptions;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private convoTimer: ReturnType<typeof setTimeout> | null = null;
  private queue: Array<{ personId: string; message: string; delay: number }> = [];
  private conversationActive = false;
  private lastSpeakerId: string | null = null;
  private nextConversationAt = 0;
  private running = false;
  private nextKickAt = 0;
  private kickTimer: ReturnType<typeof setTimeout> | null = null;
  private kickQueue: Array<{ step: KickStep; delay: number }> = [];
  private kickActive = false;
  private jimStep: 0 | 1 | 2 = 0;
  private jimStepAt = 0;

  constructor(opts: SchedulerOptions) {
    this.opts = opts;
  }

  private setTimer(fn: () => void, ms: number): ReturnType<typeof setTimeout> {
    const fnTimer = this.opts.setTimer ?? setTimeout;
    return fnTimer(fn, ms) as ReturnType<typeof setTimeout>;
  }

  private clearTimer(id: ReturnType<typeof setTimeout> | null): void {
    if (id !== null) (this.opts.clearTimer ?? clearTimeout)(id);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.nextConversationAt = this.opts.now() + 45000 + this.opts.rng() * 45000;
    if (this.nextKickAt === 0) this.nextKickAt = this.opts.now() + 5000;
    this.scheduleAmbient();
  }

  pause(): void {
    this.running = false;
    this.clearTimer(this.timer);
    this.clearTimer(this.convoTimer);
    this.clearTimer(this.kickTimer);
    this.timer = null;
    this.convoTimer = null;
    this.kickTimer = null;
    if (this.conversationActive) {
      this.queue = [];
      this.conversationActive = false;
    }
    this.kickQueue = [];
    this.kickActive = false;
    this.jimStep = 0;
    this.jimStepAt = 0;
  }

  resume(): void {
    if (this.running) return;
    this.running = true;
    this.scheduleAmbient();
  }

  dispose(): void {
    this.running = false;
    this.clearTimer(this.timer);
    this.clearTimer(this.convoTimer);
    this.clearTimer(this.kickTimer);
    this.timer = null;
    this.convoTimer = null;
    this.kickTimer = null;
    this.queue = [];
    this.conversationActive = false;
    this.kickQueue = [];
    this.kickActive = false;
    this.jimStep = 0;
    this.jimStepAt = 0;
  }

  private emitScenePrelude(
    state: IrcState,
    scene: KickScene,
    warningOpId: string,
  ): void {
    for (const line of scene.prelude) {
      const fromId = findPersonIdByNick(state, line.from);
      if (!fromId || !isOnlineInChannel(state, fromId)) continue;
      this.opts.emitLine({
        fromId,
        text: line.text,
        explicit: scene.explicit || isExplicitContent(line.text),
        kind: line.kind ?? 'say',
      });
    }
    if (scene.warning) {
      this.opts.emitLine({
        fromId: warningOpId,
        text: scene.warning.text,
        explicit: false,
        kind: 'say',
      });
    }
  }

  private launchKickCycle(victim: string, reason: string, rant: string): void {
    // The engine selects the current NPC operator at execution time so de-op
    // story beats can never leave a stale kicker and the player is never
    // credited with an automatic kick.
    this.opts.onKickStep?.({ kind: 'kick', personId: victim, reason });
    this.kickActive = true;
    this.kickQueue = [
      { step: { kind: 'join', personId: victim }, delay: 3000 },
      { step: { kind: 'rant', personId: victim, rant }, delay: 2200 },
      { step: { kind: 'kick', personId: victim, reason }, delay: 5200 },
      { step: { kind: 'rejoin', personId: victim }, delay: 6000 },
    ];
    this.scheduleKickStep();
  }

  private startKickCycle(): boolean {
    const state = this.opts.getState();
    const candidates = eligibleKickScenes(state);
    if (candidates.length === 0) return false;
    const picked = candidates[Math.floor(this.opts.rng() * candidates.length) % candidates.length];
    const { scene, victimId, warningOpId } = picked;
    const rant =
      scene.rant ??
      RANT_LINES[Math.floor(this.opts.rng() * RANT_LINES.length) % RANT_LINES.length];
    this.emitScenePrelude(state, scene, warningOpId);
    this.launchKickCycle(victimId, scene.reason, rant);
    return true;
  }

  /**
   * External (interactive /report) entry point: runs the existing
   * kick -> join -> rant -> second kick -> rejoin cycle for one of the four
   * kickable bots with the supplied canonical reason. Refuses while another
   * cycle is active, when no NPC operator is on duty, or when the scheduler is
   * not running so a report can never leave a victim stranded off-channel.
   */
  requestKick(victimId: string, reason: string): boolean {
    if (this.kickActive || this.kickQueue.length > 0) return false;
    if (!this.running || !this.opts.isActive()) return false;
    const state = this.opts.getState();
    const channel = state.channels[IRC_CHANNEL_BUFFER];
    if (!channel) return false;
    const resolvedId = state.people[victimId] ? victimId : findPersonIdByNick(state, victimId);
    if (!resolvedId) return false;
    const victim = state.people[resolvedId];
    const member = channel.members[resolvedId];
    if (!victim || !victim.online || !member || member.op) return false;
    if (!DRUNK_NAMES.some((name) => findPersonIdByNick(state, name) === resolvedId)) return false;
    const npcOps = onlineNpcOps(state);
    if (npcOps.length === 0) return false;
    const finalReason = reason.trim() || 'you know exactly why';
    const scene = KICK_SCENES.find((s) => s.reason === finalReason) ?? null;
    const warningOpId = pickWarningOp(state, scene?.warning?.from, npcOps);
    if (scene?.warning && warningOpId) {
      this.opts.emitLine({
        fromId: warningOpId,
        text: scene.warning.text,
        explicit: false,
        kind: 'say',
      });
    }
    const matchingVictim = scene ? findPersonIdByNick(state, scene.victim) === resolvedId : false;
    const rant =
      (matchingVictim ? scene?.rant : undefined) ??
      RANT_LINES[Math.floor(this.opts.rng() * RANT_LINES.length) % RANT_LINES.length];
    this.launchKickCycle(resolvedId, finalReason, rant);
    return true;
  }

  private scheduleKickStep(): void {
    this.clearTimer(this.kickTimer);
    if (!this.running || this.kickQueue.length === 0) {
      this.kickActive = false;
      return;
    }
    const next = this.kickQueue[0];
    this.kickTimer = this.setTimer(() => this.emitKickStep(), next.delay);
  }

  private emitKickStep(): void {
    if (!this.running) return;
    if (!this.opts.isActive()) {
      // Hidden/offline/off-channel: drop the cycle, restore the victim through
      // the engine, and keep the scheduler alive for later chatter.
      this.kickQueue = [];
      this.kickActive = false;
      this.opts.onCycleAborted?.();
      this.scheduleAmbient();
      return;
    }
    const state = this.opts.getState();
    if (state.connection !== 'online') {
      this.kickQueue = [];
      this.kickActive = false;
      this.opts.onCycleAborted?.();
      return;
    }
    const next = this.kickQueue.shift();
    if (!next) {
      this.kickActive = false;
      return;
    }
    this.opts.onKickStep?.(next.step);
    if (this.kickQueue.length > 0) {
      const nextBeat = this.kickQueue[0];
      this.kickTimer = this.setTimer(() => this.emitKickStep(), nextBeat.delay);
    } else {
      this.kickActive = false;
      this.nextKickAt = this.opts.now() + 24000;
    }
  }

  private scheduleAmbient(): void {
    this.clearTimer(this.timer);
    const delay = Math.round(8000 + this.opts.rng() * 12000);
    this.timer = this.setTimer(() => this.tick(), delay);
  }

  private tick(): void {
    if (!this.running) return;
    if (!this.opts.isActive()) {
      this.scheduleAmbient();
      return;
    }
    const state = this.opts.getState();
    if (state.connection !== 'online') {
      this.scheduleAmbient();
      return;
    }
    // Pinned-rng tests use a value above 0.8 to silence random chatter.
    const gate = this.opts.rng();
    if (gate > 0.8) {
      this.scheduleAmbient();
      return;
    }
    const now = this.opts.now();
    if (this.jimStep > 0) {
      if (now >= this.jimStepAt) {
        if (this.jimStep === 1) {
          this.opts.onSystemEvent?.('jim-quit');
          this.jimStep = 2;
          this.jimStepAt = now + 12000;
        } else if (this.jimStep === 2) {
          this.opts.onSystemEvent?.('jim-rejoin');
          this.jimStep = 0;
          this.jimStepAt = 0;
        }
      }
      this.scheduleAmbient();
      return;
    }
    if (!this.kickActive && now >= this.nextKickAt) {
      this.nextKickAt = now + 24000;
      if (this.opts.rng() < 0.84) {
        if (this.startKickCycle()) {
          this.scheduleAmbient();
          return;
        }
      }
    }
    if (!this.kickActive && this.opts.rng() < 0.02) {
      if (this.opts.rng() < 0.5) {
        this.opts.onSystemEvent?.('dt-toggle');
      } else {
        const stateForJim = this.opts.getState();
        const jimId = findPersonIdByNick(stateForJim, 'JimJones');
        if (jimId && stateForJim.people[jimId]?.online && onChannel(stateForJim, jimId, IRC_CHANNEL_BUFFER)) {
          this.opts.onSystemEvent?.('jim-nick');
          this.jimStep = 1;
          this.jimStepAt = now + 12000;
        }
      }
      this.scheduleAmbient();
      return;
    }
    if (this.kickActive) {
      this.scheduleAmbient();
      return;
    }
    if (!this.conversationActive && now >= this.nextConversationAt) {
      const started = this.startConversation();
      if (started) {
        this.scheduleAmbient();
        return;
      }
      this.nextConversationAt = now + 45000 + Math.round(this.opts.rng() * 45000);
    }
    if (this.conversationActive) {
      this.scheduleAmbient();
      return;
    }
    if (state.triviaPrompt) {
      this.scheduleAmbient();
      return;
    }
    const speaker = selectSpeaker(state, this.opts.rng, this.lastSpeakerId);
    if (speaker) {
      const line = composeAmbientLine(state, this.opts.getGameState(), speaker, this.opts.rng, {
        ambientHint: this.opts.ambientHint,
      });
      if (line) {
        this.lastSpeakerId = line.fromId;
        this.opts.emitLine({ fromId: line.fromId, text: line.text, explicit: line.explicit, kind: 'say' });
      }
    }
    this.scheduleAmbient();
  }

  private startConversation(): boolean {
    const state = this.opts.getState();
    const picked = pickValidThread(state, this.opts.rng);
    if (!picked) return false;
    this.conversationActive = true;
    const [first, ...rest] = picked.beats;
    this.lastSpeakerId = first.personId;
    this.opts.emitLine({
      fromId: first.personId,
      text: first.message,
      explicit: isExplicitContent(first.message),
      kind: 'say',
    });
    this.queue = rest.map((b) => ({ personId: b.personId, message: b.message, delay: b.delay }));
    this.scheduleConversationBeat();
    return true;
  }

  private scheduleConversationBeat(): void {
    this.clearTimer(this.convoTimer);
    if (!this.running || this.queue.length === 0) {
      this.conversationActive = false;
      return;
    }
    const next = this.queue[0];
    this.convoTimer = this.setTimer(() => this.emitConversationBeat(), next.delay);
  }

  private emitConversationBeat(): void {
    if (!this.running) return;
    if (!this.opts.isActive()) {
      // Drop the thread if the player left/hid, but keep the scheduler alive
      // so a later /join or restore continues ambient chatter.
      this.queue = [];
      this.conversationActive = false;
      this.scheduleAmbient();
      return;
    }
    const state = this.opts.getState();
    if (state.connection !== 'online') {
      this.queue = [];
      this.conversationActive = false;
      return;
    }
    const beat = this.queue.shift();
    if (!beat) {
      this.conversationActive = false;
      return;
    }
    const person = state.people[beat.personId];
    const active = person && person.online && onChannel(state, beat.personId, IRC_CHANNEL_BUFFER);
    if (!active) {
      // Speaker left/offline: drop the thread rather than emit ghost lines.
      this.queue = [];
      this.conversationActive = false;
      return;
    }
    const explicit = isExplicitContent(beat.message);
    if (!(state.filter && explicit)) {
      this.lastSpeakerId = beat.personId;
      this.opts.emitLine({
        fromId: beat.personId,
        text: beat.message,
        explicit,
        kind: 'say',
      });
    }
    if (this.queue.length > 0) this.scheduleConversationBeat();
    else {
      this.conversationActive = false;
      const now = this.opts.now();
      this.nextConversationAt = now + 75000 + Math.round(this.opts.rng() * 60000);
    }
  }
}

export { DEEP_THREADS };
