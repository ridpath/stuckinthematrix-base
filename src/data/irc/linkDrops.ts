/**
 * Curated in-world file drops for #underground (Phase 2, Layer 1).
 *
 * Archive drops point at real entries in ARCHIVE_MANIFEST; bait drops are
 * dead FTP hosts under the reserved `.invalid` TLD and are never fetched.
 * Board hints are not stored here: they are derived from CROSS_LINKS (linked
 * BBS entries only) so there is no second cross-reference map and no invented
 * board claim. Nothing in this module writes game state.
 */

import { linkedHostsForDoc } from '../lore/crossLinks';

export type IrcLinkDropKind = 'archive' | 'bait';

export interface IrcLinkDrop {
  id: string;
  /** Display label, no brackets. Archive drops use the shelf filename. */
  label: string;
  kind: IrcLinkDropKind;
  /** Archive drops only: must exist in ARCHIVE_MANIFEST. */
  docId?: string;
  /** Bait drops only: dead ftp host under `.invalid`; never fetched. */
  url?: string;
  /** Short aria/tooltip copy. Makes no board claim. */
  note?: string;
}

export const IRC_LINK_DROPS: IrcLinkDrop[] = [
  // ---------------------------------------------------------------------
  // Archive-backed shelf drops (every docId verified against ARCHIVE_MANIFEST).
  // ---------------------------------------------------------------------
  {
    id: 'drop-phrack-01',
    label: 'PHRACK_01.TXT',
    kind: 'archive',
    docId: 'phrack-01',
    note: 'Phrack Issue 1 — archive shelf copy.',
  },
  {
    id: 'drop-phrack-02',
    label: 'PHRACK_02.TXT',
    kind: 'archive',
    docId: 'phrack-02',
    note: 'Phrack Issue 2 — archive shelf copy.',
  },
  {
    id: 'drop-phrack-07',
    label: 'PHRACK_07.TXT',
    kind: 'archive',
    docId: 'phrack-07',
    note: 'Phrack Issue 7 — archive shelf copy.',
  },
  {
    id: 'drop-phrack-49',
    label: 'PHRACK_49.TXT',
    kind: 'archive',
    docId: 'phrack-49',
    note: 'Phrack Issue 49 — read the text, not the legend.',
  },
  {
    id: 'drop-lod-1',
    label: 'LOD_1.TXT',
    kind: 'archive',
    docId: 'lod-1',
    note: 'LOD/H Technical Journal Issue 1 — archive shelf copy.',
  },
  {
    id: 'drop-lod-4',
    label: 'LOD_4.TXT',
    kind: 'archive',
    docId: 'lod-4',
    note: 'LOD/H Technical Journal Issue 4 — archive shelf copy.',
  },
  {
    id: 'drop-pirate-1',
    label: 'PIRATE_1.TXT',
    kind: 'archive',
    docId: 'pirate-1',
    note: 'Pirate Issue 1 — archive shelf copy.',
  },
  {
    id: 'drop-privateline-1',
    label: 'PRIVATELINE_1.TXT',
    kind: 'archive',
    docId: 'privateline-1',
    note: 'Private Line Issue 1 — archive shelf copy.',
  },

  // ---------------------------------------------------------------------
  // Bait: dead `.invalid` FTP hosts. Not part of the normal shelf index;
  // clicking one only produces a local dead-host notice. Never fetched.
  // ---------------------------------------------------------------------
  {
    id: 'bait-lod-archive',
    label: 'ftp://lod-archive.invalid/lod_hq_master_archive.zip',
    kind: 'bait',
    url: 'ftp://lod-archive.invalid/lod_hq_master_archive.zip',
    note: 'Dead host in this simulation; nothing was fetched or dialled.',
  },
  {
    id: 'bait-pirate80-0day',
    label: 'ftp://ftp.pirate80.invalid/pub/0day/PIRATE80.ZIP',
    kind: 'bait',
    url: 'ftp://ftp.pirate80.invalid/pub/0day/PIRATE80.ZIP',
    note: 'Dead host in this simulation; nothing was fetched or dialled.',
  },
];

/** Look up one drop by its stable id. Pure; preserves the shelf order. */
export function getLinkDrop(id: string): IrcLinkDrop | undefined {
  return IRC_LINK_DROPS.find((drop) => drop.id === id);
}

/**
 * The normal `/drops` index: archive drops only, in declaration order.
 * Bait entries stay out of the shelf index.
 */
export function getShelfDrops(): IrcLinkDrop[] {
  return IRC_LINK_DROPS.filter((drop) => drop.kind === 'archive');
}

/**
 * Board hints for a document, derived only from verified `linked` BBS entries
 * in CROSS_LINKS. Documents with no linked board return an empty list.
 */
export function boardHintsForDoc(docId: string): string[] {
  const labels = linkedHostsForDoc(docId)
    .filter((link) => link.kind === 'bbs')
    .map((link) => link.label);
  return [...new Set(labels)];
}

/** Board hints for a drop; empty for bait drops and unlinked shelf copies. */
export function boardHintsForDrop(drop: IrcLinkDrop): string[] {
  if (drop.kind !== 'archive' || !drop.docId) return [];
  return boardHintsForDoc(drop.docId);
}
