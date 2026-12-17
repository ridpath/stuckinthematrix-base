import type { BbsFamily, LineType, X25Network } from '../types/telecom';

/**
 * Every lore-facing system emits one of these. The union is the single source
 * of truth for lore transitions; `applyLoreEvent` in `loreReducer` is the only
 * consumer that turns an event into new game state.
 */
export type LoreEvent =
  | { type: 'archive:doc-unlocked'; docId: string; source: string }
  | { type: 'archive:doc-read'; docId: string; collection: string; issue?: number }
  | { type: 'archive:quest-complete'; questId: number; docId?: string }
  | { type: 'bbs:first-call'; boardId: string }
  | { type: 'bbs:handle-chosen'; handle: string }
  | { type: 'bbs:login'; boardId: string; handle: string; family: BbsFamily }
  | { type: 'bbs:file-read'; boardId: string; path: string; docId?: string; collection?: string; issue?: number; articleId?: string; faction?: 'LOD' | 'MOD' | 'neutral' }
  | { type: 'bbs:file-downloaded'; boardId: string; fileName: string; faction?: 'LOD' | 'MOD' | 'neutral' }
  | { type: 'bbs:file-uploaded'; boardId: string; fileName: string; faction?: 'LOD' | 'MOD' | 'neutral' }
  | { type: 'bbs:who-answered'; boardId: string; faction?: 'LOD' | 'MOD' | 'neutral'; outcome: 'truth' | 'silence' | 'lie' }
  | { type: 'bbs:bridge-side-read'; side: 'LOD' | 'MOD' }
  | { type: 'bbs:bridge-sign' }
  | { type: 'bbs:sysop-chat'; boardId: string; topic: string }
  | { type: 'x25:pad-connected'; padNumber: string; network: X25Network }
  | { type: 'x25:nua-connected'; padNumber: string; nua: string; hostId: string }
  | { type: 'x25:host-file-read'; hostId: string; fileName: string; docId?: string; collection?: string; issue?: number; articleId?: string }
  | { type: 'gov:probe'; hostId: string; severity: 'soft' | 'hard' }
  | { type: 'gov:disclosure'; hostId: string; intelId: string }
  | { type: 'gov:deal'; deal: 'secret-nua' | 'hide-board' }
  | { type: 'phreak:escape'; labStage: number }
  | { type: 'phreak:line-identified'; lineType: LineType; correct: boolean }
  | { type: 'level:complete'; levelId: number }
  | { type: 'interdiction:stage'; stage: number }
  | { type: 'interdiction:complete' }
  | { type: 'interdiction:outcome'; outcome: 'complied' | 'escaped' }
  | { type: 'irc:ops-change'; who: string; mode: 'op' | 'voice'; giving: boolean; by: string };

/**
 * Tiny synchronous emitter. It owns no game state and never calls the reducer:
 * App subscribes once and applies `applyLoreEvent` to the event it receives.
 */
export class LoreEventBus {
  private readonly listeners = new Set<(event: LoreEvent) => void>();

  emit(event: LoreEvent): void {
    // Snapshot so a listener that unsubscribes (or subscribes) during emit does
    // not change who receives the current event.
    for (const listener of [...this.listeners]) {
      listener(event);
    }
  }

  subscribe(listener: (event: LoreEvent) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

/**
 * The app-wide bus. App subscribes once and every lore-producing surface (BBS,
 * PAD, archive, lab) emits into it. A shared instance lets a child emit without
 * threading a callback through the whole tree and, more importantly, without
 * holding a snapshot of the parent's state: App applies the event functionally
 * to whatever the latest committed state is.
 */
export const loreEventBus = new LoreEventBus();
