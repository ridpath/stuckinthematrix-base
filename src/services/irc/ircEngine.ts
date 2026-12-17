/**
 * React-facing IRC simulator engine.
 *
 * Owns the pure IrcState, the scheduler timer chain and the best-effort
 * transcript snapshot. Components subscribe with useSyncExternalStore and
 * dispatch input through this engine; all reducer logic remains in ircServer.
 */

import type { GameState } from '../../../types';
import { clearIrcSession, loadIrcSession, saveIrcSession } from './ircBuffer';
import { executeIrcInput } from './ircCommands';
import { applySeenBeatsSilently, syncTimeline } from './ircArc';
import { IRC_TIMELINE_BEATS, applyIrcBeat, type IrcTimelineBeat } from '../../data/irc/loreTimeline';
import {
  IRC_CHANNEL_BUFFER,
  IRC_PLAYER_ID,
  appendChatLine,
  appendServerLine,
  createBaseIrcState,
  isExplicitContent,
  onChannel,
  reduceIrc,
  setFilter,
  setFurtherOpen,
  setMemberMode,
  updatePersonNick,
  joinChannel,
  kickFromChannel,
  quitServer,
  reconcileInterruptedCycle,
  type ScriptedCycle,
  type IrcAction,
  type IrcState,
} from './ircServer';
import { IrcScheduler, type KickStep, type SchedulerLine, type SystemEventKind } from './ircScheduler';
import { resolveIrcPerson, sanitizePlayerNick } from '../../data/irc/roster';

export interface IrcEngineOptions {
  getGameState: () => GameState;
  onApplyGameState?: (updater: (prev: GameState) => GameState) => void;
  onFilterChange?: (filtered: boolean) => void;
  now?: () => number;
  rng?: () => number;
  ambientHint?: (bot: 'Overfien' | 'Vulgar') => string | null;
  setTimer?: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimer?: (id: ReturnType<typeof setTimeout>) => void;
}

function applyFiredBeats(gameState: GameState, firedIds: string[]): GameState {
  let next = gameState;
  const fired = new Set(firedIds);
  for (const beat of IRC_TIMELINE_BEATS) {
    if (!fired.has(beat.id)) continue;
    next = applyIrcBeat(next, beat);
  }
  return next;
}

function sameSeen(a: readonly string[], b: readonly string[]): boolean {
  const sa = [...new Set(a)].sort().join('|');
  const sb = [...new Set(b)].sort().join('|');
  return sa === sb;
}

function verifyKickPerson(person: { online?: boolean } | undefined): boolean {
  return Boolean(person && person.online !== false);
}

export class IrcEngine {
  private opts: IrcEngineOptions;
  private state: IrcState;
  private gameState: GameState;
  private listeners = new Set<() => void>();
  private scheduler: IrcScheduler;
  private visible = true;
  private disposed = false;
  private nowFn: () => number;
  private rngFn: () => number;

  constructor(opts: IrcEngineOptions) {
    this.opts = opts;
    this.nowFn = opts.now ?? (() => Date.now());
    this.rngFn = opts.rng ?? (() => Math.random());
    this.gameState = opts.getGameState();
    this.state = this.buildInitialState(this.gameState);
    // A persisted session may have been saved mid kick/Jim cycle. Reconcile it
    // before scheduling anything so no member is left absent or offline.
    const reconciled = reconcileInterruptedCycle(this.state, this.nowFn());
    if (reconciled !== this.state) {
      this.state = reconciled;
      saveIrcSession(reconciled, this.nowFn());
    }

    this.scheduler = new IrcScheduler({
      now: this.nowFn,
      rng: this.rngFn,
      getState: () => this.state,
      getGameState: () => this.gameState,
      emitLine: (line) => this.emitSchedulerLine(line),
      ambientHint: opts.ambientHint,
      isActive: () =>
        this.visible &&
        !this.disposed &&
        this.state.connection === 'online' &&
        onChannel(this.state, IRC_PLAYER_ID, IRC_CHANNEL_BUFFER),
      onSystemEvent: (kind) => this.handleSystemEvent(kind),
      onKickStep: (step) => this.handleKickStep(step),
      onCycleAborted: () => this.reconcileCycleState(),
      setTimer: opts.setTimer,
      clearTimer: opts.clearTimer,
    });
  }

  /** Server-authored rename/quit/rejoin folklore; checks live membership. */
  private handleSystemEvent(kind: SystemEventKind): void {
    const now = this.nowFn();
    switch (kind) {
      case 'dt-toggle': {
        const id = resolveIrcPerson('DarkTangent')?.id;
        if (!id) return;
        const person = this.state.people[id];
        if (!person || !person.online || !onChannel(this.state, id, IRC_CHANNEL_BUFFER)) return;
        const newNick = person.nick.toLowerCase() === 'dt' ? 'DarkTangent' : 'DT';
        this.commit(updatePersonNick(this.state, id, newNick, now));
        return;
      }
      case 'jim-nick': {
        const id = resolveIrcPerson('JimJones')?.id;
        if (!id) return;
        const person = this.state.people[id];
        if (!person || !person.online || !onChannel(this.state, id, IRC_CHANNEL_BUFFER)) return;
        if (person.nick !== 'JimJones') return;
        const renamed = updatePersonNick(this.state, id, 'the_ut', now);
        this.commit({ ...renamed, scriptedCycle: { kind: 'jim', step: 1 } });
        return;
      }
      case 'jim-quit': {
        const id = resolveIrcPerson('JimJones')?.id;
        if (!id) return;
        const person = this.state.people[id];
        if (!person || !person.online) return;
        const quit = quitServer(this.state, id, now, 'Ping timeout: 120s');
        this.commit({ ...quit, scriptedCycle: { kind: 'jim', step: 2 } });
        return;
      }
      case 'jim-rejoin': {
        const id = resolveIrcPerson('JimJones')?.id;
        if (!id) return;
        const person = this.state.people[id];
        if (!person) return;
        let next = this.state;
        if (next.people[id]?.nick !== 'JimJones') {
          next = updatePersonNick(next, id, 'JimJones', now, { silent: true });
        }
        if (!next.people[id]?.online) {
          next = { ...next, people: { ...next.people, [id]: { ...next.people[id], online: true } } };
        }
        next = joinChannel(next, id, now, IRC_CHANNEL_BUFFER, { silent: false });
        this.commit({ ...next, scriptedCycle: null });
        return;
      }
      default:
        return;
    }
  }

  /** Kick/rant cycle steps: derive live ops and always update membership. */
  private handleKickStep(step: KickStep): void {
    const now = this.nowFn();
    const state = this.state;
    const channel = state.channels[IRC_CHANNEL_BUFFER];
    if (!channel) return;
    const victim = state.people[step.personId];
    if (!victim) return;
    if (step.kind === 'join' || step.kind === 'rejoin') {
      if (!verifyKickPerson(victim)) return;
      const existing = state.scriptedCycle;
      const flags = existing?.kind === 'kick' && existing.victimId === step.personId ? existing : null;
      let next = state;
      if (!next.people[step.personId]?.online) {
        next = { ...next, people: { ...next.people, [step.personId]: { ...next.people[step.personId], online: true } } };
      }
      next = joinChannel(next, step.personId, now, IRC_CHANNEL_BUFFER, {
        silent: false,
        op: flags?.op === true,
        voice: flags?.voice === true,
      });
      if (step.kind === 'rejoin') next = { ...next, scriptedCycle: null };
      this.commit(next);
      return;
    }
    if (step.kind === 'rant') {
      if (!step.rant || !channel.members[step.personId]) return;
      // Kick rants are legacy explicit-lane filler: the filter suppresses them
      // entirely while membership transitions still run.
      const explicit = true;
      if (state.filter) return;
      this.commit(
        appendChatLine(state, step.personId, step.rant, now, {
          explicit,
          buffer: IRC_CHANNEL_BUFFER,
        }),
      );
      return;
    }
    if (step.kind === 'kick') {
      const memberBefore = channel.members[step.personId];
      if (!memberBefore) return;
      const ops = Object.entries(channel.members)
        .filter(([id, m]) => m.op && id !== IRC_PLAYER_ID && state.people[id]?.online)
        .map(([id]) => id);
      if (ops.length === 0) return;
      const opId = ops[Math.floor(this.rngFn() * ops.length) % ops.length];
      if (opId === step.personId) return;
      const existing = state.scriptedCycle;
      const flags =
        existing?.kind === 'kick' && existing.victimId === step.personId
          ? { op: existing.op, voice: existing.voice }
          : { op: memberBefore.op, voice: memberBefore.voice };
      const kicked = kickFromChannel(
        state,
        opId,
        step.personId,
        step.reason ?? 'kicked',
        now,
        IRC_CHANNEL_BUFFER,
        { enforce: true },
      );
      if (kicked === state) return;
      const cycle: ScriptedCycle = {
        kind: 'kick',
        victimId: step.personId,
        op: flags.op,
        voice: flags.voice,
      };
      this.commit({ ...kicked, scriptedCycle: cycle });
    }
  }

  private buildInitialState(gameState: GameState): IrcState {
    const now = this.nowFn();
    // Dev deep-link reset clears the local IRC transcript before first load.
    try {
      if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('reset') === '1') {
        clearIrcSession();
      }
    } catch {
      /* ignore */
    }
    const base = createBaseIrcState(gameState, now);
    const seen = gameState.lore?.irc?.seenBeatIds ?? [];
    const fresh = applySeenBeatsSilently(base, seen, now);
    const persisted = loadIrcSession();
    if (!persisted) return { ...fresh, filter: gameState.lore?.irc?.filtered === true };
    if (!sameSeen(persisted.seenBeatIds ?? [], seen)) {
      return { ...fresh, filter: gameState.lore?.irc?.filtered === true };
    }
    return {
      ...persisted,
      filter: gameState.lore?.irc?.filtered === true,
    };
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): IrcState => this.state;

  private notify(): void {
    for (const listener of this.listeners) listener();
  }

  private commit(next: IrcState): void {
    if (next === this.state) return;
    this.state = next;
    saveIrcSession(next, this.nowFn());
    this.notify();
  }

  dispatch(action: IrcAction): void {
    this.commit(reduceIrc(this.state, action));
  }

  /**
   * Append a local-only system notice to the active buffer (used by curated
   * `.invalid` bait clicks). No network, no command parsing.
   */
  appendSystemNotice(text: string): void {
    const next = appendServerLine(this.state, text, this.nowFn(), {
      kind: 'server',
      explicit: false,
      buffer: this.state.activeBuffer,
    });
    this.commit(next);
  }

  private buildBeatById(id: string): IrcTimelineBeat | null {
    return IRC_TIMELINE_BEATS.find((beat) => beat.id === id) ?? null;
  }

  /**
   * Called on every GameState change (including test hooks): reconcile handle,
   * filter and timeline beats against the server state.
   */
  syncGameState(gameState: GameState): void {
    this.gameState = gameState;
    let next = this.state;
    const now = this.nowFn();

    // Handle chosen/changed through the normal story path.
    const rawHandle = gameState.lore?.handle?.trim() ?? '';
    if (rawHandle !== next.playerOriginalHandle) {
      const previousRaw = next.playerOriginalHandle;
      const previousSafe = sanitizePlayerNick(previousRaw);
      const nextSafe = sanitizePlayerNick(rawHandle);
      const currentNick = next.people[IRC_PLAYER_ID]?.nick ?? 'player';
      // Only follow the story handle when the player has not set a custom /nick.
      // The null-handle default is displayed as the sentinel `player` (not `player_`).
      const currentIsDefaultPlayer = currentNick === 'player' && previousRaw === 'player';
      if (currentIsDefaultPlayer || currentNick.toLowerCase() === previousSafe.nick.toLowerCase()) {
        next = updatePersonNick(next, IRC_PLAYER_ID, nextSafe.nick, now, { silent: true });
      }
      next = { ...next, playerOriginalHandle: rawHandle || 'player' };
    }

    const desiredFilter = gameState.lore?.irc?.filtered === true;
    if (next.filter !== desiredFilter) {
      next = setFilter(next, desiredFilter);
    }

    // External player mode reconciliation (e.g. hydrated save or test hook).
    const channel = next.channels[IRC_CHANNEL_BUFFER];
    if (channel && channel.members[IRC_PLAYER_ID]) {
      const wantOp = gameState.lore?.irc?.playerIsOp === true;
      const wantVoice = gameState.lore?.irc?.playerIsVoiced === true;
      const member = channel.members[IRC_PLAYER_ID];
      if (member.op !== wantOp) next = setMemberMode(next, IRC_CHANNEL_BUFFER, IRC_PLAYER_ID, 'op', wantOp, now);
      if (member.voice !== wantVoice) next = setMemberMode(next, IRC_CHANNEL_BUFFER, IRC_PLAYER_ID, 'voice', wantVoice, now);
    }

    const result = syncTimeline(next, gameState, now);
    if (result.firedBeatIds.length > 0) {
      next = result.state;
      this.commit(next);
      const fired = result.firedBeatIds;
      this.opts.onApplyGameState?.((prev) => {
        // Skip beats already persisted by another pass.
        const seen = new Set(prev.lore?.irc?.seenBeatIds ?? []);
        const missing = fired.filter((id) => !seen.has(id));
        return applyFiredBeats(prev, missing);
      });
    } else if (next !== this.state) {
      this.commit(next);
    }
  }

  private emitSchedulerLine(line: SchedulerLine): void {
    const state = this.state;
    if (state.connection !== 'online') return;
    if (!onChannel(state, IRC_PLAYER_ID, IRC_CHANNEL_BUFFER)) return;
    const person = state.people[line.fromId];
    if (!person || !person.online || !onChannel(state, line.fromId, IRC_CHANNEL_BUFFER)) return;
    if (state.filter && (line.explicit || isExplicitContent(line.text, line.explicit))) return;
    const next = appendChatLine(state, line.fromId, line.text, this.nowFn(), {
      kind: line.kind ?? 'say',
      explicit: line.explicit ?? isExplicitContent(line.text),
      buffer: IRC_CHANNEL_BUFFER,
    });
    this.commit(next);
  }

  /** Restore a member left mid kick/Jim cycle and clear the persisted marker. */
  private reconcileCycleState(): void {
    const next = reconcileInterruptedCycle(this.state, this.nowFn());
    if (next !== this.state) this.commit(next);
  }

  handleInput(rawInput: string): boolean {
    const wasOnline = this.state.connection === 'online';
    const result = executeIrcInput(this.state, rawInput, this.gameState, this.nowFn());
    if (result.state !== this.state) this.commit(result.state);
    if (result.filterChanged) {
      this.opts.onFilterChange?.(result.state.filter);
    }
    if (result.kickRequest) {
      this.scheduler.requestKick(result.kickRequest.victimId, result.kickRequest.reason);
    }
    if (wasOnline && result.state.connection === 'offline') {
      this.scheduler.pause();
      this.reconcileCycleState();
    } else if (!wasOnline && result.state.connection === 'online' && this.visible) {
      this.reconcileCycleState();
      this.scheduler.start();
    }
    return result.handled;
  }

  toggleFilter(): void {
    this.setFilterValue(!this.state.filter);
  }

  /** Open or close the local OOC `/further` reading-shelf overlay. */
  setFurtherReadingOpen(open: boolean): void {
    const next = setFurtherOpen(this.state, open);
    if (next !== this.state) this.commit(next);
  }

  closeFurtherReading(): void {
    this.setFurtherReadingOpen(false);
  }

  setFilterValue(filtered: boolean): void {
    let next = setFilter(this.state, filtered);
    next = appendServerLine(
      next,
      filtered
        ? 'Explicit content filter: ON. Explicit anecdotes are hidden from the channel; the archived documents are unchanged.'
        : 'Explicit content filter: OFF. Period-authentic explicit chatter is visible.',
      this.nowFn(),
    );
    this.commit(next);
    this.opts.onFilterChange?.(filtered);
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    if (visible) {
      if (!this.disposed && this.state.connection === 'online') {
        this.reconcileCycleState();
        this.scheduler.start();
      }
    } else {
      this.scheduler.pause();
      this.reconcileCycleState();
    }
  }

  startScheduler(): void {
    if (this.disposed) return;
    if (this.visible && this.state.connection === 'online') {
      this.reconcileCycleState();
      this.scheduler.start();
    }
  }

  dispose(): void {
    this.disposed = true;
    this.scheduler.dispose();
    this.reconcileCycleState();
    this.listeners.clear();
  }
}
