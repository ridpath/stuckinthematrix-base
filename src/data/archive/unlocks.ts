import type { GameState } from '../../../types';
import { ARCHIVE_MANIFEST, type ArchiveDocEntry } from './manifest';

export type ArchiveUnlockKind = 'default' | 'quest' | 'level' | 'bbs' | 'nua' | 'chain';

export interface ArchiveUnlock {
  docId: string;
  kind: ArchiveUnlockKind;
  sourceId: string; // quest id, level id, board number, NUA/host id, or previous doc id
  note: string;
}

function questUnlock(docId: string, quest: number): ArchiveUnlock {
  return {
    docId,
    kind: 'quest',
    sourceId: String(quest),
    note: `Reward for Archive quest #${quest}.`,
  };
}

function bbsUnlock(docId: string, board: string): ArchiveUnlock {
  return {
    docId,
    kind: 'bbs',
    sourceId: board,
    note: 'Available from a dial-up board.',
  };
}

/**
 * The initial unlock map. Every document in the current manifest has at least
 * one entry; documents visible on a dial-up board get an additional non-quest
 * path. Quest numbers match the archive quest ids used by the side-quest
 * rewards.
 */
const SEED_UNLOCKS: ArchiveUnlock[] = [
  { docId: 'phrack-01', kind: 'default', sourceId: 'start', note: 'Available from the start.' },
  bbsUnlock('phrack-01', '8158955733'), // Sycamore Elite carries PHRACK-1.txt

  questUnlock('phrack-02', 1),
  bbsUnlock('phrack-02', '5124488950'), // IOCOM carries phrack_issue_02.txt
  questUnlock('phrack-03', 2),
  questUnlock('phrack-04', 3),
  questUnlock('phrack-05', 4),
  questUnlock('phrack-06', 5),

  bbsUnlock('phrack-07', '2013341507'), // The Stronghold carries PHRACK-7.txt
  bbsUnlock('phrack-07', '9165550142'), // Sacramento Bridge mirrors PHRACK Issue 7

  questUnlock('phrack-08', 6),
  questUnlock('phrack-09', 7),
  questUnlock('phrack-10', 8),

  questUnlock('lod-1', 9),
  bbsUnlock('lod-1', '2019571976'), // The Underground carries lod-1.txt
  bbsUnlock('lod-1', '5124488950'), // IOCOM carries lod-1.txt
  questUnlock('lod-2', 10),
  bbsUnlock('lod-2', '2019571976'), // The Underground carries lod-2.txt
  bbsUnlock('lod-2', '5124488950'), // IOCOM carries lod-2.txt
  questUnlock('lod-3', 11),
  bbsUnlock('lod-3', '5124488950'), // IOCOM carries lod-3.txt
  questUnlock('lod-4', 12),
  bbsUnlock('lod-4', '5124488950'), // IOCOM carries lod-4.txt
  questUnlock('lod-5', 13),

  questUnlock('zooid-0', 14),
  questUnlock('zooid-1', 15),
  questUnlock('zooid-2', 16),
  questUnlock('zooid-3', 17),

  questUnlock('privateline-1', 18),
  questUnlock('privateline-2', 19),

  // Textfiles, in manifest path order: quests 20 through 34.
  questUnlock('astral1', 20),
  questUnlock('astral10', 21),
  questUnlock('bnb0101', 22),
  questUnlock('bnb0102', 23),
  questUnlock('ccv01n01', 24),
  questUnlock('civilian-war', 25),
  questUnlock('narc-01', 26),
  questUnlock('nastyj01', 27),
  questUnlock('pirate-1', 28),
  bbsUnlock('pirate-1', '3125352761'), // Great Escape carries pirate-1.txt
  questUnlock('poupey01', 29),
  questUnlock('poupey02', 30),
  questUnlock('poupey03', 31),
  questUnlock('ppic0001', 32),
  questUnlock('ppic0003', 33),
  questUnlock('ppic0004', 34),
];

/**
 * Builds the `chain` paths for Phrack issues after #10: reading the previous
 * issue unlocks the next. Task 1.5 regenerates the manifest; this helper runs
 * at module load, so every added issue gets a path without editing this file
 * again. Issues are chained to the nearest present earlier issue so a gap in
 * the corpus never leaves a later issue unreachable.
 */
export function buildPhrackChainUnlocks(
  docs: ArchiveDocEntry[] = ARCHIVE_MANIFEST,
): ArchiveUnlock[] {
  const phrackDocs = docs
    .filter((doc) => doc.collection === 'PHRACK' && typeof doc.issue === 'number')
    .sort((a, b) => (a.issue as number) - (b.issue as number));

  const chains: ArchiveUnlock[] = [];
  let previousId: string | undefined;
  for (const doc of phrackDocs) {
    if ((doc.issue as number) > 10 && previousId) {
      chains.push({
        docId: doc.id,
        kind: 'chain',
        sourceId: previousId,
        note: 'Read the previous issue.',
      });
    }
    previousId = doc.id;
  }
  return chains;
}

export const ARCHIVE_UNLOCKS: ArchiveUnlock[] = [
  ...SEED_UNLOCKS,
  ...buildPhrackChainUnlocks(),
];

function includes(list: string[] | undefined, value: string): boolean {
  return Array.isArray(list) && list.includes(value);
}

function hasAwardedOrUnlockedDoc(state: GameState, docId: string): boolean {
  const lore = state.lore;
  if (!lore) return false;
  return includes(lore.awardedDocIds, docId) || includes(lore.unlockedDocIds, docId);
}

/** Whether one unlock path is satisfied by the current save. */
function isUnlockSatisfied(unlock: ArchiveUnlock, state: GameState): boolean {
  const lore = state.lore;
  switch (unlock.kind) {
    case 'default':
      return true;
    case 'chain':
      // The hint says "Read the previous issue": merely unlocking it (for
      // example via the act-3 story beat) must not skip a step in the shelf.
      return includes(lore?.readDocIds, unlock.sourceId);
    case 'bbs':
      return includes(lore?.discoveredHostIds, unlock.sourceId) || includes(state.discoveredBBS, unlock.sourceId);
    case 'nua':
      return includes(lore?.discoveredHostIds, unlock.sourceId);
    case 'quest':
      return includes(lore?.awardedDocIds, unlock.docId) || includes(lore?.unlockedDocIds, unlock.docId);
    case 'level':
      return state.level >= Number(unlock.sourceId);
    default:
      return false;
  }
}

/**
 * A document is unlocked when the archive-wide flag is set, when the save has
 * already recorded it, or when any of its unlock paths is satisfied. This is a
 * soft gate only: level paths never block level progression.
 */
export function isDocUnlocked(docId: string, state: GameState): boolean {
  if (state.lore?.flags?.archiveAllUnlocked) return true;
  if (hasAwardedOrUnlockedDoc(state, docId)) return true;
  return ARCHIVE_UNLOCKS.some(
    (unlock) => unlock.docId === docId && isUnlockSatisfied(unlock, state),
  );
}

/** Every manifest document currently unlocked, in manifest order. */
export function unlockedDocs(state: GameState): ArchiveDocEntry[] {
  return ARCHIVE_MANIFEST.filter((doc) => isDocUnlocked(doc.id, state));
}

/** A short diegetic route hint for a document, based on its first unlock path. */
export function unlockHint(docId: string, state: GameState): string {
  // `state` is part of the contract so later tasks can vary hints by progress.
  void state;
  const unlock = ARCHIVE_UNLOCKS.find((entry) => entry.docId === docId);
  if (!unlock) return 'This document has no route yet.';

  switch (unlock.kind) {
    case 'default':
      return 'The first issue is already in your library.';
    case 'quest':
      return `Recover it by cracking the binary in Archive quest #${unlock.sourceId}.`;
    case 'bbs':
      return 'A board carries this file. Dial it from the Phreaking Lab.';
    case 'nua':
      return 'A packet-switch host has this file. Reach it through the X.25 PAD.';
    case 'level':
      return `The signal appears in Node ${unlock.sourceId}.`;
    case 'chain':
      return 'Read the previous issue to unlock this one.';
    default:
      return 'This document has no route yet.';
  }
}
