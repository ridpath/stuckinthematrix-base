/**
 * Period wire-service items for #underground (Phase 2, Layer 1).
 *
 * Server-authored wire copy, not a roster member and not a new channel.
 * Items are listed in a deterministic order; `/news` advances through the
 * next eligible unseen item, `/news all` can index them, and `/news <id>`
 * reprints one. `dropId` values reference archive entries in linkDrops.ts.
 *
 * Copy stays period-authentic, answer-free and non-explicit. It carries no
 * level answers, offsets or hex literals, no modern links, and no invented
 * 2600 issue (none exists in the archive). Asides are spoken by existing
 * roster handles. Nothing here mutates state or reads game state directly.
 */

export type IrcNewsGate =
  | 'always'
  | 'firstBbsCall'
  | 'firstNua'
  | 'mainGameComplete';

export interface IrcNewsAside {
  /** An existing #underground roster handle. */
  handle: string;
  text: string;
}

export interface IrcNewsItem {
  id: string;
  title?: string;
  speaker?: string;
  gate: IrcNewsGate;
  /** Optional minimum `lore.counters.docsRead` in addition to `gate`. */
  minDocsRead?: number;
  /** 1–3 lines of period wire copy. */
  lines: string[];
  /** Optional archive drop id from linkDrops.ts; never a bait entry. */
  dropId?: string;
  aside?: IrcNewsAside;
}

/** Flat progress view used by the pure gate helpers below. */
export interface IrcNewsProgress {
  firstBbsCall?: boolean;
  firstNua?: boolean;
  mainGameComplete?: boolean;
  docsRead?: number;
}

export const IRC_NEWS_ITEMS: IrcNewsItem[] = [
  {
    id: 'wire-welcome',
    title: 'Wire open: file culture',
    gate: 'always',
    lines: [
      'This is the wire: meeting notices, shelf listings and board scuttlebutt. It is not a hint line.',
      'Files live on boards and in the archive. A filename is a shelf mark, not a download.',
    ],
    aside: { handle: 'Overfien', text: 'New handles read first. Talk after.' },
  },
  {
    id: 'wire-shelf-phrack-07',
    title: 'Shelf: Phrack Issue 7',
    gate: 'always',
    lines: [
      'PHRACK_07.TXT is on the archive shelf.',
      "The Stronghold's LOD Manifestos carries it; Sacramento Bridge mirrors the issue.",
    ],
    dropId: 'drop-phrack-07',
    aside: { handle: 'jduck', text: 'Two boards carry it. Read one copy.' },
  },
  {
    id: 'wire-rules',
    title: 'House rules',
    gate: 'always',
    lines: [
      'House rules are posted. Type /rules before you post.',
      'Ask the question; do not paste the answer. No warez in main.',
    ],
    aside: { handle: 'Vulgar', text: 'Rule one is not a suggestion.' },
  },
  {
    id: 'wire-meeting',
    title: 'Meeting notice: first Friday',
    gate: 'always',
    lines: [
      'Meeting notice: first Friday at the food court. Leave the script at home.',
      'No dial-in and no call-in. If you have to ask which food court, you are early enough to wander.',
    ],
    aside: { handle: 'SIGTERM', text: 'Bring quarters for the payphone by the arcade.' },
  },
  {
    id: 'wire-bait-lod-archive',
    title: 'Dead drop: complete LOD archive',
    gate: 'always',
    lines: [
      'Heard on the wire: the complete LOD archive, every issue in one zip, at ftp://lod-archive.invalid/lod_hq_master_archive.zip.',
      'It is a dead host and a bad joke. Do not go looking for it.',
    ],
    aside: { handle: 'Vulgar', text: 'The host was dead before you heard of it.' },
  },
  {
    id: 'wire-shelf-phrack-01',
    title: 'Shelf: Phrack Issue 1',
    gate: 'firstBbsCall',
    lines: [
      'PHRACK_01.TXT is on the archive shelf.',
      "Sycamore Elite's Scene News carries PHRACK-1.txt; the reader serves that board copy.",
    ],
    dropId: 'drop-phrack-01',
    aside: { handle: 'Shakes', text: 'Sycamore is the copy I read.' },
  },
  {
    id: 'wire-shelf-phrack-02',
    title: 'Shelf: Phrack Issue 2',
    gate: 'firstBbsCall',
    lines: [
      'PHRACK_02.TXT is on the archive shelf.',
      "IOCOM's archive carries the issue as phrack_issue_02.txt.",
    ],
    dropId: 'drop-phrack-02',
    aside: { handle: 'Temujin', text: 'IOCOM files it under its own name.' },
  },
  {
    id: 'wire-shelf-lod-1',
    title: 'Shelf: LOD Journal 1',
    gate: 'firstBbsCall',
    lines: [
      'LOD_1.TXT is on the archive shelf.',
      "The Underground's LOD Technical Journals carries lod-1.txt; IOCOM keeps another copy as lod_tech_journal_1.txt.",
    ],
    dropId: 'drop-lod-1',
    aside: { handle: 'elfmaster', text: 'The Underground keeps the journals. IOCOM keeps a spare.' },
  },
  {
    id: 'wire-shelf-pirate-1',
    title: 'Shelf: Pirate 1',
    gate: 'firstBbsCall',
    lines: [
      'PIRATE_1.TXT is on the archive shelf.',
      "Great Escape's PIRATE Magazine archive carries pirate-1.txt.",
    ],
    dropId: 'drop-pirate-1',
    aside: { handle: 'Burrows', text: 'Great Escape keeps the magazine rack.' },
  },
  {
    id: 'wire-shelf-phrack-49',
    title: 'Shelf: Phrack Issue 49',
    gate: 'firstBbsCall',
    minDocsRead: 1,
    lines: [
      'The stack-smashing issue, PHRACK_49.TXT, is on the archive shelf.',
      'Read the text, not the legend. Half the channel quotes it without opening it.',
    ],
    dropId: 'drop-phrack-49',
    aside: { handle: 'jduck', text: 'The footnotes are the part nobody quotes.' },
  },
  {
    id: 'wire-shelf-privateline-1',
    title: 'Later shelf: Private Line 1',
    gate: 'firstNua',
    lines: [
      'PRIVATELINE_1.TXT has been shelved in the archive.',
      'No board carries it here; it is a shelf copy from the archive.',
    ],
    dropId: 'drop-privateline-1',
    aside: { handle: 'Oclet', text: 'Private Line reads like a letter, not a manual.' },
  },
  {
    id: 'wire-toll-center',
    title: 'Folklore: the Toll Center',
    gate: 'mainGameComplete',
    lines: [
      'Folklore file: the Toll Center, the 2600 crowd, and the meeting notices that outlived the boards.',
      'No 2600 issue is mirrored in this archive. The magazine lives on paper, not on this shelf.',
    ],
    aside: { handle: 'Overfien', text: 'Paper keeps better than tape. Ask the libraries.' },
  },
];

/** Look up one wire item by id for `/news <id>` reprints. */
export function getNewsItem(id: string): IrcNewsItem | undefined {
  return IRC_NEWS_ITEMS.find((item) => item.id === id);
}

/** True when an item's gate and optional minDocsRead are satisfied. */
export function isNewsItemEligible(
  item: IrcNewsItem,
  progress: IrcNewsProgress,
): boolean {
  switch (item.gate) {
    case 'always':
      break;
    case 'firstBbsCall':
      if (!progress.firstBbsCall) return false;
      break;
    case 'firstNua':
      if (!progress.firstNua) return false;
      break;
    case 'mainGameComplete':
      if (!progress.mainGameComplete) return false;
      break;
  }
  if (
    typeof item.minDocsRead === 'number' &&
    (progress.docsRead ?? 0) < item.minDocsRead
  ) {
    return false;
  }
  return true;
}

/** Eligible items in deterministic declaration order. */
export function getEligibleNewsItems(
  progress: IrcNewsProgress,
): IrcNewsItem[] {
  return IRC_NEWS_ITEMS.filter((item) => isNewsItemEligible(item, progress));
}

/**
 * The next eligible unseen item for `/news`, in declaration order, or null
 * when the wire has nothing new for the player's progress.
 */
export function nextUnseenNewsItem(
  progress: IrcNewsProgress,
  seenIds: readonly string[],
): IrcNewsItem | null {
  return (
    IRC_NEWS_ITEMS.find(
      (item) =>
        !seenIds.includes(item.id) && isNewsItemEligible(item, progress),
    ) ?? null
  );
}
