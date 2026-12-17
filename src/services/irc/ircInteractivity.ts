/**
 * Pure helpers for the in-world link culture (Phase 2, Layer 1).
 *
 * Drop status and wire progress are derived from live GameState on demand;
 * nothing here mutates state, reads storage, fetches, or schedules timers.
 */

import type { GameState } from '../../../types';
import { isDocUnlocked } from '../../data/archive/unlocks';
import type { IrcLinkDrop } from '../../data/irc/linkDrops';
import type { IrcNewsProgress } from '../../data/irc/newsWire';

export type IrcDropStatus = 'read' | 'in-library' | 'locked';

/** Flat wire-service progress derived from live GameState. */
export function newsProgressForGameState(gameState: GameState): IrcNewsProgress {
  const lore = gameState.lore;
  const flags = lore?.flags ?? {};
  const counters = lore?.counters ?? {};
  const docsRead =
    typeof counters.docsRead === 'number' && Number.isFinite(counters.docsRead)
      ? counters.docsRead
      : (lore?.readDocIds?.length ?? 0);
  return {
    firstBbsCall: flags.firstBbsCall === true,
    firstNua: flags.firstNua === true,
    mainGameComplete: flags.mainGameComplete === true,
    docsRead: Math.max(0, docsRead),
  };
}

/**
 * Status of one archive drop for `/drops`:
 * - `[read]` once the local archive records the document as read
 * - `[in library]` when the document is unlocked but unread
 * - `[locked]` otherwise (clicking still opens the existing lock panel)
 */
export function getDropStatus(drop: IrcLinkDrop, gameState: GameState): IrcDropStatus {
  if (drop.kind !== 'archive' || !drop.docId) return 'locked';
  const readDocIds = gameState.lore?.readDocIds ?? [];
  if (readDocIds.includes(drop.docId)) return 'read';
  return isDocUnlocked(drop.docId, gameState) ? 'in-library' : 'locked';
}

/** Human label used in `/drops` output for a drop status. */
export function formatDropStatus(status: IrcDropStatus): string {
  switch (status) {
    case 'read':
      return '[read]';
    case 'in-library':
      return '[in library]';
    case 'locked':
      return '[locked]';
  }
}

/**
 * Inline marker for a curated drop. The renderer replaces only this exact
 * marker on a line carrying the matching `dropId`; everything else stays
 * escaped plain text.
 */
export function dropMarker(drop: IrcLinkDrop): string {
  return drop.kind === 'archive' ? `[file: ${drop.label}]` : `[link: ${drop.label}]`;
}
