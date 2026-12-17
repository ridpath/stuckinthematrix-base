export type Act = 1 | 2 | 3;

export interface IrcTimelineState {
  beatId: string | null;
  seenBeatIds: string[];
  playerIsOp: boolean;
  playerIsVoiced: boolean;
  /**
   * The channel is explicit by default, matching the period. A player who
   * chooses the filter gets the same channel without the swearing, drug and
   * sexual anecdotes; the archived documents are never rewritten.
   */
  filtered: boolean;
}

export interface LastCall {
  number: string;
  hostId?: string;
  at: number;
}

export interface LoreState {
  schemaVersion: 2;
  handle: string | null; // 2-16 chars, [A-Za-z0-9_]
  act: Act;
  beatId: string | null;
  completedBeatIds: string[]; // DEFAULT_LORE_STATE starts with 'act1-wake'
  /**
   * Boolean lore latches, plus the one string-valued contract from SPEC §4.13:
   * `hubEntry` records the signal id the player answered when entering the
   * post-game hub. Keeping it in the same record preserves the documented save
   * shape without an unchecked cast.
   */
  flags: Record<string, boolean | string>;
  counters: Record<string, number>;
  readDocIds: string[];
  unlockedDocIds: string[];
  awardedDocIds: string[];
  discoveredHostIds: string[];
  lastCall: LastCall | null;
  irc: IrcTimelineState;
  postGame: PostGameState;
}

// Forward-defined here for Task 0.1; Task 5.6 implements the behavior and imports these.
export type EndingVariant =
  | 'clean-ascension'
  | 'escape'
  | 'remember'
  | 'switchboard'
  | 'next-call';

export interface PostGameSignal {
  id: string;
  label: string;
  detail: string;
  target: 'archive' | 'bbs' | 'nua' | 'interdiction';
  resolved: boolean;
}

export interface PostGameState {
  unlocked: boolean;
  cleanAscension: boolean;
  hubEntered: boolean;
  hubCompleted: boolean;
  signals: PostGameSignal[];
}
