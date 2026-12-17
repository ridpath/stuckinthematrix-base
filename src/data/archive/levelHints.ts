import type { GameState } from '../../../types';
import { isDocUnlocked, unlockHint } from './unlocks';

/**
 * A late-level hint that points back at a real document in the Archives.
 * `hint` is a diegetic pointer (it never gives away the winning value) and
 * `bypass` is the normal technique the standard progressive hint already
 * describes. The archive pointer is strictly advisory and never gates a level
 * exit: when the document is locked `getArchiveHint` returns null and the
 * standard hint runs unchanged.
 */
export interface LevelArchiveHint {
  docId: string;
  hint: string;
  bypass: string;
}

/**
 * Late-level archive pointers. Each hint names a document whose corpus text
 * actually covers the topic (checked against the vendored issues): #52
 * "Piercing Firewalls", #11 "Simple Data Encryption", #56 "Bypassing
 * StackGuard and StackShield", #63 "OSX heap exploitation techniques" and #64
 * "Attacking the Core: Kernel Exploitation Notes".
 */
export const LEVEL_ARCHIVE_HINTS: Record<number, LevelArchiveHint> = {
  11: {
    docId: 'phrack-52',
    hint: "Phrack Issue 52's 'Piercing Firewalls', which explains how firewall policy decides which TCP connections cross a boundary",
    bypass: 'Check System Monitor > Net_Sniff, find FIREWALL_STATUS at offset 0x300, and flip it to its blocking state.',
  },
  21: {
    docId: 'phrack-11',
    hint: "Phrack Issue 11's 'Simple Data Encryption', which shows bit inversion (flipping 1s and 0s) as a reversible data transform",
    bypass: 'Solve each KEY_BYTE XOR constant target one byte at a time; XOR undoes itself, so the key bytes are the targets XORed back.',
  },
  31: {
    docId: 'phrack-56',
    hint: "Phrack Issue 56's 'Bypassing StackGuard and StackShield', which lays out the stack canary, saved frame pointer and return address",
    bypass: 'In the Exploit Workshop, preserve the canary and saved EBP exactly and overwrite only the return address at the right offset.',
  },
  39: {
    docId: 'phrack-63',
    hint: "Phrack Issue 63's 'OSX heap exploitation techniques', whose section 5.2 covers double-free() heap reuse",
    bypass: 'In the Exploit Workshop, record the interleaved free order against the same chunk and the same size class.',
  },
  44: {
    docId: 'phrack-64',
    hint: "Phrack Issue 64's 'Attacking the Core: Kernel Exploitation Notes', which examines process credentials and kernel privilege escalation",
    bypass: 'Locate the credential struct with the Scanner, then patch uid, gid, capabilities and ring and describe the change in the payload.',
  },
};

const UNREAD_POINTER = 'The old article in the Archives covers this. Open the Zine Library and look for';
const READ_LINE = 'You already read this — the article explains the technique.';

/**
 * Returns the archive-flavoured hint for a level, or null when there is no
 * entry or the player has not unlocked the document yet. Returning null is
 * deliberate: the caller then falls back to `FeedbackSystem.getProgressiveHint`,
 * so a player who never opens the Archives is never stuck or gated.
 */
export function getArchiveHint(levelId: number, state: GameState): string | null {
  const entry = LEVEL_ARCHIVE_HINTS[levelId];
  if (!entry) return null;

  // A locked record still gets a diegetic pointer with its exact recovery
  // route (decision 1A): the archive hint is visible on first play without
  // changing the unlock graph or granting the document for free.
  if (!isDocUnlocked(entry.docId, state)) {
    return `The Archives hold a related record that is not in your library yet. ${unlockHint(entry.docId, state)} Look for ${entry.hint}.`;
  }

  const alreadyRead = Array.isArray(state.lore?.readDocIds)
    && state.lore.readDocIds.includes(entry.docId);

  if (alreadyRead) {
    return `${entry.hint}. ${READ_LINE}`;
  }

  return `${UNREAD_POINTER} ${entry.hint}.`;
}
