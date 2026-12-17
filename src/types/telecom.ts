import type { GameState } from '../../types';

export interface ActiveBuff {
  name: string;
  title: string;
  expiresAt: number;
}

export type BbsFamily = 'rbbs' | 'pcboard' | 'wwiv' | 'wildcat' | 'renegade' | 'unix' | 'eightbit';

export type BbsHistoricalStatus = 'documented' | 'reconstruction' | 'fictional';

export type BbsFaction = 'LOD' | 'MOD' | 'neutral';

/** Typed gate ids for dial-in board requirements. */
export type BoardRequirement =
  | 'archiveTutorial39Completed'
  | 'MANUAL_OF_PHREAKING'
  | 'MOD_STANDING_30';

/** Achievement ids that unlock a restricted board file section. */
export type BoardFileRequirement = 'LOD_SECRET_STASH' | 'MOD_SECRET_STASH';

export interface BbsMessage {
  from: string;
  to: string;
  subject: string;
  date: string;
  body: string[];
}

/**
 * A threaded conversation distinct from the one-shot message-board posts above.
 * Thread dialogue is board texture. For the Task 6.2 referenced boards handles
 * are fictional and real people are never quoted. The 19 hand-built seed boards
 * in bbsDirectory.ts are declared a historical-fiction homage (owner decision,
 * lore F-19): their invented posts/threads may use documented handles as
 * period-style fiction, never as quotations.
 */
export interface BbsThread {
  title: string;
  posts: { from: string; date: string; body: string[] }[];
}

export interface BbsMessageBoard {
  name: string;
  description: string;
  access: 'public' | 'elite' | 'sysop';
  messages: BbsMessage[];
}

export interface BbsFile {
  name: string;
  size: string;
  uploader: string;
  date: string;
  desc: string;
  contentPath?: string;
  /** Present when this file opens one indexed article rather than a whole file. */
  articleId?: string;
  docId?: string;
  issue?: number;
  collection?: string;
  lineStart?: number;
  lineEnd?: number;
}

export interface BbsFileSection {
  name: string;
  description: string;
  files: BbsFile[];
  requirement?: BoardFileRequirement;
}

export interface BbsUser {
  handle: string;
  location: string;
  lastCall: string;
  calls: number;
  status: 'online' | 'offline';
}

export interface BbsBoard {
  name: string;
  software: string;
  family: BbsFamily;
  era: '1980-1983' | '1984-1986' | '1987-1990' | '1989-1991' | '1991-1993';
  baudRate: 300 | 1200 | 2400 | 9600;
  lore: string;
  reward?: string;
  faction?: BbsFaction;
  sysop: string;
  location: string;
  messageBoards: BbsMessageBoard[];
  fileSections: BbsFileSection[];
  users: BbsUser[];
  welcomeScreens: string[];
  /**
   * Optional board-system connect stinger (Task 8.1), played once after the
   * modem handshake. The spoken transcript is read from AUDIO_MANIFEST by this
   * path, so the log can never drift from the recording.
   */
  connectAudio?: string;
  historicalStatus: BbsHistoricalStatus;
  sourceNote: string;
  /** Optional because boards built before Task 2.4 carry no thread data. */
  threads?: BbsThread[];
  requirement?: BoardRequirement;
  isTrap?: boolean;
  trapEffect?: string;
  discoverable?: boolean;
  sysopSchedule: { startHour: number; endHour: number };
  temper: number;
}

export interface BbsContext {
  board: BbsBoard;
  session: BbsSession;
  state: GameState;
}

export interface RatioRule {
  requiredRatio: number; // downloaded KB per uploaded KB; 1 = 1:1, 0.5 = one download per two uploads
  minUploads: number; // 0 = no upload required before the first download (new-user credit/waiver)
  newUserCreditBytes?: number; // initial download credit before any upload; undefined = none
}

export type LoginPrompt =
  | { kind: 'first-name'; text: string }
  | { kind: 'last-name'; text: string }
  | { kind: 'handle'; text: string }
  | { kind: 'password'; text: string }
  | { kind: 'phone'; text: string }
  | { kind: 'new-user'; text: string }
  | { kind: 'denied'; text: string }
  | { kind: 'granted'; text: string };

/**
 * Login prompts that collect input. `denied`/`granted` are terminal outcomes
 * returned by `loginPrompt`, never steps in a `loginSequence`; narrowing here
 * keeps a sequence kind assignable to `BbsSession['step']`.
 */
export type LoginQuestion = Exclude<LoginPrompt, { kind: 'denied' } | { kind: 'granted' }>;

export type LoginStep = LoginQuestion['kind'];

export interface BbsBehavior {
  family: BbsFamily;
  banner(ctx: BbsContext): string[];
  loginSequence(ctx: BbsContext): LoginPrompt[]; // ordered prompts for a new caller
  loginPrompt(ctx: BbsContext): LoginPrompt; // current step
  menu(ctx: BbsContext): string[];
  prompt(ctx: BbsContext): string;
  timeLimitMinutes(ctx: BbsContext): number;
  downloadAllowance(ctx: BbsContext): number;
  ratioRule(ctx: BbsContext): RatioRule;
  fileSections(ctx: BbsContext): BbsFileSection[];
  messageBoards(ctx: BbsContext): BbsMessageBoard[];
  palette: { fg: string; bg: string; accent: string };
}

export interface BbsSession {
  boardId: string;
  handle: string;
  // 'denied' is not in the SPEC 4.6 stub, but the login-machine rules require a
  // terminal step for the third failed password/phone attempt, so it is part of
  // the runtime union here.
  step:
    | 'first-name'
    | 'last-name'
    | 'handle'
    | 'password'
    | 'phone'
    | 'new-user'
    | 'menu'
    | 'files'
    | 'messages'
    | 'door'
    | 'logged-off'
    | 'denied';
  startedAt: number;
  minutesRemaining: number;
  downloadsRemaining: number;
  uploadedBytes: number;
  downloadedBytes: number;
  /** Successful uploads; absent means 0 (sessions created before the ratio economy). */
  uploadCount?: number;
  queuedFiles: string[];
  attempts: number;
}

export type LineType =
  | 'crossbar' | 'step' | 'ess' | 'digital'
  | 'operator' | 'ani' | 'ringback' | 'trunk-congestion'
  | 'blue-box' | 'red-box' | 'conference' | 'time-weather' | 'prank';

export type AttentionTier = 'low' | 'elevated' | 'hunted' | 'burned';

export type X25Network = 'telenet' | 'tymnet' | 'sprintnet' | 'autodin';

export interface X25File {
  name: string;
  size: string;
  date: string;
  content: string[];
  restricted?: boolean;
  /** Present when this host serves a sliced archive article from /docs. */
  contentPath?: string;
  desc?: string;
  articleId?: string;
  docId?: string;
  issue?: number;
  collection?: string;
  lineStart?: number;
  lineEnd?: number;
}

export interface X25Host {
  /** Stable slug used by lore events and saves, independent of the NUA. */
  id: string;
  nua: string;
  entity: string;
  location: string;
  system: string;
  kind: 'corporate' | 'university' | 'government' | 'research';
  /** The host-identifying lines; the kind-aware label and prompt are added by `hostBanner`. */
  banner: string[];
  files: X25File[];
  welcomeMsg: string[];
  heat: number;
  clearance?: number;
  attentionTier?: AttentionTier;
  achievement?: string;
}

export interface X25Pad {
  number: string;
  network: X25Network;
  name: string;
  handshake: string;
  promptChar: string;
  targets: X25Host[];
  discoverable: boolean;
}

export interface X25WardialerTarget {
  prefix: string;
  entity: string;
  type: 'modem_pool' | 'pad' | 'bbs';
  response: string;
  hitRate: number;
  achievement?: string;
}
