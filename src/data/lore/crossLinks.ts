import type { GameState } from '../../../types';
import type { EndingVariant } from '../../types/lore';

/**
 * Task 5.5 — the bidirectional cross-reference graph between archived
 * documents and the old network.
 *
 * Every entry is a claim about provenance, not a hint. `linked` means the
 * target exists in this build and the document is genuinely served or
 * referenced by it; `unavailable` means the document points at a target the
 * build has not shipped yet; `fictional` means the reference is invented and
 * must never be presented as a live line. Task 6.1 may extend this file, but
 * it is the only cross-reference graph: consumers must not seed a second one.
 *
 * The two naming families are deliberate. `getCrossLinks` / `getCrossLinksForHost`
 * are the general accessors used by the lab; `linkedHostsForDoc` /
 * `linkedDocsForHost` are the strict SPEC §4.10 helpers (linked pairs only).
 */

export interface CrossReference {
  id: string;
  docId: string;
  kind: 'bbs' | 'nua' | 'phone' | 'level' | 'handle' | 'organization';
  label: string;
  targetId?: string;
  lineNumber?: number;
  status: 'linked' | 'unavailable' | 'fictional';
  note: string;
}

export const CROSS_LINKS: CrossReference[] = [
  // ---------------------------------------------------------------------
  // Documents the boards actually serve (the BBS file sections carry these
  // contentPath values) or the archive unlock graph sources from them.
  // ---------------------------------------------------------------------
  {
    id: 'xl-phrack-01-sycamore',
    docId: 'phrack-01',
    kind: 'bbs',
    label: 'Sycamore Elite',
    targetId: '8158955733',
    status: 'linked',
    note: "Sycamore Elite's Scene News carries PHRACK-1.txt; the reader serves the board copy.",
  },
  {
    id: 'xl-phrack-02-iocom',
    docId: 'phrack-02',
    kind: 'bbs',
    label: 'IOCOM',
    targetId: '5124488950',
    status: 'linked',
    note: "IOCOM's archive carries PHRACK-2.txt as phrack_issue_02.txt.",
  },
  {
    id: 'xl-phrack-07-stronghold',
    docId: 'phrack-07',
    kind: 'bbs',
    label: 'The Stronghold',
    targetId: '2013341507',
    status: 'linked',
    note: "The Stronghold's LOD Manifestos carries PHRACK-7.txt as phrack_07.txt.",
  },
  {
    id: 'xl-phrack-07-sacramento',
    docId: 'phrack-07',
    kind: 'bbs',
    label: 'Sacramento Bridge',
    targetId: '9165550142',
    status: 'linked',
    note: "Sacramento Bridge mirrors the full PHRACK Issue 7 as phrack_issue_07_mirror.txt; the archive unlock graph also sources #7 from this board.",
  },
  {
    id: 'xl-lod-1-underground',
    docId: 'lod-1',
    kind: 'bbs',
    label: 'The Underground',
    targetId: '2019571976',
    status: 'linked',
    note: "The Underground's LOD Technical Journals carries lod-1.txt.",
  },
  {
    id: 'xl-lod-2-underground',
    docId: 'lod-2',
    kind: 'bbs',
    label: 'The Underground',
    targetId: '2019571976',
    status: 'linked',
    note: "The Underground's LOD Technical Journals carries lod-2.txt.",
  },
  {
    id: 'xl-lod-1-iocom',
    docId: 'lod-1',
    kind: 'bbs',
    label: 'IOCOM',
    targetId: '5124488950',
    status: 'linked',
    note: 'IOCOM carries LOD Journal #1 as lod_tech_journal_1.txt.',
  },
  {
    id: 'xl-lod-2-iocom',
    docId: 'lod-2',
    kind: 'bbs',
    label: 'IOCOM',
    targetId: '5124488950',
    status: 'linked',
    note: 'IOCOM carries LOD Journal #2 as lod_tech_journal_2.txt.',
  },
  {
    id: 'xl-lod-3-iocom',
    docId: 'lod-3',
    kind: 'bbs',
    label: 'IOCOM',
    targetId: '5124488950',
    status: 'linked',
    note: 'IOCOM carries LOD Journal #3 as lod_tech_journal_3.txt.',
  },
  {
    id: 'xl-lod-4-iocom',
    docId: 'lod-4',
    kind: 'bbs',
    label: 'IOCOM',
    targetId: '5124488950',
    status: 'linked',
    note: 'IOCOM carries LOD Journal #4 as lod_tech_journal_4.txt.',
  },
  {
    id: 'xl-pirate-1-great-escape',
    docId: 'pirate-1',
    kind: 'bbs',
    label: 'Great Escape',
    targetId: '3125352761',
    status: 'linked',
    note: "Great Escape's PIRATE Magazine archive carries pirate-1.txt.",
  },

  // ---------------------------------------------------------------------
  // X.25 hosts. None of the game's Goddard/LBNL/Citibank/NSN NUA mappings are
  // documented associations: LOD 1 assigns 30122 to Multics/Dockmaster, 41548
  // to Dialog and 21255 to C/C/M Int'l 2, and Phrack 9/44 connect 41548 to
  // Dialog. Phrack 33 describes NSN as TCP/IP and SPAN as a separate DECnet
  // network, so the game's NSN/SPAN/JPL-EAST-1 composite is fictional too.
  // ---------------------------------------------------------------------
  {
    id: 'xl-lod-1-gsfc',
    docId: 'lod-1',
    kind: 'nua',
    label: 'NASA Goddard (NUA 30122; fictional mapping)',
    targetId: 'gsfc',
    status: 'fictional',
    note: "Fictional association: LOD Journal 1 line 3227 lists NUA 30122 as Multics / Dockmaster, not NASA Goddard. The game reuses the address for its Goddard host as a simulation reconstruction, not a documented association; this reference is never presented as live.",
  },
  {
    id: 'xl-lod-1-lbnl',
    docId: 'lod-1',
    kind: 'nua',
    label: 'Lawrence Berkeley Laboratory (NUA 41548; fictional mapping)',
    targetId: 'lbnl',
    status: 'fictional',
    note: 'Fictional association: LOD Journal 1 line 3533 lists NUA 41548 as Dialog, not Lawrence Berkeley Laboratory. The game reuses the address for its LBNL host as a simulation reconstruction, not a documented association; this reference is never presented as live.',
  },
  {
    id: 'xl-lod-1-citibank',
    docId: 'lod-1',
    kind: 'nua',
    label: 'Citibank International (NUA 21255; fictional mapping)',
    targetId: 'citibank',
    status: 'fictional',
    note: "Fictional association: LOD Journal 1 line 3072 lists NUA 21255 as C/C/M Int'l 2, not Citibank. The game reuses the address for its Citibank host as a simulation reconstruction, not a documented association; this reference is never presented as live.",
  },
  {
    id: 'xl-phrack-09-lbnl',
    docId: 'phrack-09',
    kind: 'nua',
    label: 'Lawrence Berkeley Laboratory (NUA 41548; fictional mapping)',
    targetId: 'lbnl',
    status: 'fictional',
    note: 'Fictional association: Phrack 9 lists Telenet 41548 under DIALOG (the C 41548 entry at line 849), not Lawrence Berkeley Laboratory. The game reuses the address for its LBNL host as a simulation reconstruction, not a documented association; this reference is never presented as live.',
  },
  {
    id: 'xl-phrack-44-lbnl',
    docId: 'phrack-44',
    kind: 'nua',
    label: 'Lawrence Berkeley Laboratory (NUA 41548; fictional mapping)',
    targetId: 'lbnl',
    status: 'fictional',
    note: 'Fictional association: Phrack 44 connects Telenet 41548 to DIALOG INFORMATION SERVICES (the 41548 login sequence beginning at line 13503), not Lawrence Berkeley Laboratory. The game reuses the address for its LBNL host as a simulation reconstruction, not a documented association; this reference is never presented as live.',
  },
  {
    id: 'xl-phrack-23-gsfc',
    docId: 'phrack-23',
    kind: 'nua',
    label: 'NASA Goddard (NUA 30122; fictional mapping)',
    targetId: 'gsfc',
    status: 'fictional',
    note: 'Fictional association: Phrack 23 names the NASA Goddard Institute for Space Studies (lines 1594 and 2180) but gives no NUA; LOD Journal 1 line 3227 assigns NUA 30122 to Multics / Dockmaster. The Goddard/30122 link is a simulation reconstruction, not a documented association; this reference is never presented as live.',
  },
  {
    id: 'xl-phrack-25-nsn',
    docId: 'phrack-25',
    kind: 'nua',
    label: 'NASA Science Network / SPAN composite (NUA nsn; fictional mapping)',
    targetId: 'nsn',
    status: 'fictional',
    note: "Fictional composite: Phrack 25 describes SPAN gateways reached through a Telenet PAD and NASA DAF, while Phrack 33 distinguishes NSN (TCP/IP) from SPAN (DECnet). The game's Tymnet-reachable NSN/SPAN/JPL-EAST-1 host is a simulation composite, not a documented association; this reference is never presented as live.",
  },
  {
    id: 'xl-phrack-16-citibank',
    docId: 'phrack-16',
    kind: 'nua',
    label: 'Citibank International (NUA 21255; fictional mapping)',
    targetId: 'citibank',
    status: 'fictional',
    note: "Fictional association: Phrack 16 profiles Citibank's GTN network and Citibanking hosts but never gives NUA 21255; LOD Journal 1 line 3072 assigns 21255 to C/C/M Int'l 2. The Citibank/21255 link is a simulation reconstruction, not a documented association; this reference is never presented as live.",
  },
  {
    id: 'xl-lod-4-citibank',
    docId: 'lod-4',
    kind: 'nua',
    label: 'Citibank International (NUA 21255; fictional mapping)',
    targetId: 'citibank',
    status: 'fictional',
    note: "Fictional association: LOD Journal 4 scans Citibank hosts (for example 'Citibank NY port CBN2', line 3513) but never gives NUA 21255; LOD Journal 1 line 3072 assigns 21255 to C/C/M Int'l 2. The Citibank/21255 link is a simulation reconstruction, not a documented association; this reference is never presented as live.",
  },

  // ---------------------------------------------------------------------
  // Referenced targets the build has not shipped yet. The reference must be
  // present in the cited document (the unit test scans the vendored bytes);
  // these are the two Toronto numbers printed in Zooid 2.
  // ---------------------------------------------------------------------
  {
    id: 'xl-zooid-2-toronto-line-1',
    docId: 'zooid-2',
    kind: 'phone',
    label: 'Toronto line printed in Zooid 2 (unavailable)',
    targetId: '4164774656',
    status: 'unavailable',
    note: 'Zooid 2 prints a Toronto telephone number; no such host is shipped, so it is unavailable (Task 6.2). The reader redacts the number and it is never dialable.',
  },
  {
    id: 'xl-zooid-2-toronto-line-2',
    docId: 'zooid-2',
    kind: 'phone',
    label: 'Second Toronto line printed in Zooid 2 (unavailable)',
    targetId: '4164779164',
    status: 'unavailable',
    note: 'Zooid 2 prints a second Toronto telephone number; no such host is shipped, so it is unavailable (Task 6.2). The reader redacts the number and it is never dialable.',
  },

  // ---------------------------------------------------------------------
  // Invented references. These are scene colour and must never be shown as
  // live, dialable lines. The target can still be a shipped fictional board
  // so the lab can label the reference honestly.
  // ---------------------------------------------------------------------
  {
    id: 'xl-zooid-0-stronghold-margin',
    docId: 'zooid-0',
    kind: 'bbs',
    label: 'The Stronghold (invented margin note)',
    targetId: '2013341507',
    status: 'fictional',
    note: 'This margin reference is invented scene colour; the Stronghold is a reconstruction and its number is never dialed.',
  },
  {
    id: 'xl-zooid-1-toll-center',
    docId: 'zooid-1',
    kind: 'bbs',
    label: 'The Toll Center (invented margin reference)',
    targetId: '2123944449',
    status: 'fictional',
    note: 'Invented margin reference to the lab\'s reconstructed Toll Center (a historic board name from Phrack 36 with fictional MOD framing); the reference is scene colour and the number is simulated.',
  },
  {
    id: 'xl-zooid-2-fbi-sting',
    docId: 'zooid-2',
    kind: 'bbs',
    label: 'FBI Sting (fictional honeypot)',
    targetId: '2026539911',
    status: 'fictional',
    note: "The FBI honeypot is a fictional board; this reference is invented and must never be presented as a live line.",
  },
  {
    id: 'xl-pirate-1-phantom-bridge',
    docId: 'pirate-1',
    kind: 'phone',
    label: 'Phantom conference bridge (fictional)',
    targetId: '3135550117',
    status: 'fictional',
    note: 'The Detroit conference bridge is an invented number used as scene colour; it is simulated and never dialed.',
  },
];

/** Every reference attached to a document, including unavailable/fictional ones. */
export function getCrossLinks(docId: string): CrossReference[] {
  return CROSS_LINKS.filter((link) => link.docId === docId);
}

/** Every reference that points at a host id, including unavailable/fictional ones. */
export function getCrossLinksForHost(hostId: string): CrossReference[] {
  return CROSS_LINKS.filter((link) => link.targetId === hostId);
}

/** SPEC §4.10: the strict host view for a document (linked pairs only). */
export function linkedHostsForDoc(docId: string): CrossReference[] {
  return getCrossLinks(docId).filter((link) => link.status === 'linked' && !!link.targetId);
}

/** SPEC §4.10: the strict document view for a host (linked pairs only). */
export function linkedDocsForHost(hostId: string): CrossReference[] {
  return getCrossLinksForHost(hostId).filter((link) => link.status === 'linked');
}

/**
 * SPEC §4.13 ending-variant precedence. Task 5.6 re-exports this from the
 * post-game module; the order must not be rearranged:
 *   next-call -> switchboard -> remember -> clean-ascension -> escape.
 *
 * `hubCompleted` counts as `remember` even without the archive flag: entering
 * the post-game hub and resolving every signal means the old network is known.
 */
export function getEndingVariant(state: GameState): EndingVariant {
  const flags = state.lore?.flags ?? {};
  const postGame = state.lore?.postGame;

  if (flags.archiveComplete && flags.networkComplete) return 'next-call';
  if (flags.networkComplete) return 'switchboard';
  if (flags.archiveComplete || postGame?.hubCompleted) return 'remember';
  if (postGame?.cleanAscension && !postGame.hubCompleted) return 'clean-ascension';
  return 'escape';
}

export type { EndingVariant };
