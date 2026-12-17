import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { GameState } from '../../types';
import type {
  BbsBoard,
  BbsContext,
  BbsFile,
  BbsFileSection,
  BbsHistoricalStatus,
  BbsSession as BbsSessionState,
} from '../../src/types/telecom';
import { getBehavior } from '../../src/telecom/bbs/registry';
import { MIN_PASSWORD_LENGTH, reduceLogin } from '../../src/telecom/bbs/loginMachine';
import {
  canDownload,
  completeDownload,
  queueFile,
  tickSession,
} from '../../src/telecom/bbs/files';
import { sysopMood } from '../../src/telecom/bbs/sysop';
import {
  LORD,
  TRADE_WARS,
  type LordState,
  type TradeWarsState,
} from '../../src/telecom/bbs/doorGames';
import { unlockedDocs } from '../../src/data/archive/unlocks';
import { ARCHIVE_MANIFEST, type ArchiveDocEntry } from '../../src/data/archive/manifest';
import {
  articleForId,
  articlesForDoc,
  phrackBbsFileSection,
} from '../../src/data/archive/phrackIndex';
import { cleanArchiveText, cleanArchiveTextRange } from '../../utils/archiveText';
import { applyLoreEvent } from '../../src/services/loreReducer';
import { resolveBbsCommand } from '../../src/telecom/bbs/commands';
import { loreEventBus, type LoreEvent } from '../../src/services/loreEventBus';
import { formatStandingDelta } from '../../src/telecom/bbs/standing';

/**
 * The BBS call flow: handshake -> login/handle -> menu -> files/messages/doors
 * -> logoff.
 *
 * This component deliberately owns no connection/audio state: the parent lab
 * dials the number, plays the modem handshake and emits the carrier-lost
 * transition. The session renders the family behaviour (banner, prompts, menu
 * and palette), runs the pure login reducer, the ratio/time helpers and the
 * lore reducer. `cleanArchiveText` is the only path from an archive file to the
 * screen.
 */

export interface BbsSessionProps {
  board: BbsBoard;
  boardNumber: string;
  gameState: GameState;
  onApplyHack: (keyOrUpdates: string | Partial<GameState>, value?: unknown) => void;
  /** Parent transition: close the session, return the line to dial tone. */
  onHangup: () => void;
  /** Stop the modem carrier as soon as the session logs off (CARRIER LOST). */
  onCarrierLost?: () => void;
  /** Show the monitored-line warning inside the session, not only in the lab log. */
  monitoredLine?: boolean;
}

type SessionView =
  | 'menu'
  | 'files'
  | 'messages'
  | 'messageBoard'
  | 'messageRead'
  | 'threadRead'
  | 'users'
  | 'doors'
  | 'doorPlay';

interface ReaderState {
  title: string;
  path: string;
  source: string;
  issue?: number;
  lines: string[];
  /** Set for indexed article ranges: raw text is kept and paged lazily. */
  raw?: string;
  lineStart?: number;
  lineEnd?: number;
  articleId?: string;
  docId?: string;
  collection?: string;
  page: number;
  loading: boolean;
  error?: string;
}

interface DownloadState {
  file: BbsFile;
  progress: number;
}

interface DoorState {
  game: 'tradewars' | 'lord';
  state: TradeWarsState | LordState;
  lines: string[];
  input: string;
}

/** The old monolith's hidden command dialogue, restored in-session. */
type HiddenKind = 'who' | 'chat' | 'elite';

interface HiddenState {
  kind: HiddenKind;
  step: number;
  lines: string[];
}

interface ChallengeState {
  /** Countdown identity; typing must never restart the timer. */
  startedAt: number;
  input: string;
  secondsLeft: number;
  error?: string;
}

const READER_PAGE_SIZE = 40;
const READER_MAX_LINES = 10_000;
const DOWNLOAD_TICK_MS = 100;
const UPLOAD_BYTES = 16 * 1024;
const MAX_UPLOADS = 3;
const LOGIN_DEBOUNCE_MS = 300;
const SYSOP_NAMES = ['lex luthor', 'erik bloodaxe', 'the mentor', 'phiber optik', 'acid phreak'];
const ELITE_BOARD_NAMES = ['The Stronghold', 'Shadowland'];
const BRIDGE_BOARD_NUMBER = '9165550142';

const PROVENANCE_LABEL: Record<BbsHistoricalStatus, string> = {
  documented: 'DOCUMENTED LISTING',
  reconstruction: 'PERIOD RECONSTRUCTION - INVENTED TRAFFIC',
  fictional: 'FICTIONAL BOARD - INVENTED TRAFFIC',
};

function formatTradeWars(state: TradeWarsState): string[] {
  return [
    `Sector ${state.sector} · Credits ${state.credits} · Turns ${state.turns} · Holds ${state.holds}`,
    `Cargo: Fuel Ore ${state.cargo.fuelOre} · Organics ${state.cargo.organics} · Equipment ${state.cargo.equipment}`,
  ];
}

function formatLord(state: LordState): string[] {
  return [
    `Level ${state.level} · HP ${state.hp} · Gold ${state.gold} · Experience ${state.experience}`,
    `Turns ${state.turns} · Bank ${state.bank} · Weapon ${state.weapon} · Armor ${state.armor}`,
  ];
}

function placeholderFor(kind: string): string {
  if (kind === 'password') return 'Password';
  if (kind === 'phone') return 'Phone';
  if (kind === 'last-name') return 'Last Name';
  return 'Name';
}

function collectionForPath(path: string): string {
  const slash = path.lastIndexOf('/');
  if (slash === -1) return 'TEXTFILE';
  return path.slice(0, slash).toUpperCase();
}

function issueForPath(path: string): number | undefined {
  const base = path.slice(path.lastIndexOf('/') + 1);
  const match = /(\d+)/.exec(base);
  return match ? Number(match[1]) : undefined;
}

function baseName(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

const DOC_BY_PATH = new Map(ARCHIVE_MANIFEST.map((doc) => [doc.path, doc]));

function archiveDocForPath(path: string): ArchiveDocEntry | null {
  const direct = DOC_BY_PATH.get(path);
  if (direct) return direct;
  return ARCHIVE_MANIFEST.find((doc) => doc.path.endsWith(`/${path}`)) ?? null;
}

const BBS_ARCHIVE_PAGE_SIZE = 8;

function isTerminalStep(step: BbsSessionState['step']): boolean {
  return step === 'logged-off' || step === 'denied';
}

function isLoggedInStep(step: BbsSessionState['step']): boolean {
  return step === 'menu' || step === 'files' || step === 'messages' || step === 'door';
}

const BbsSession: React.FC<BbsSessionProps> = ({
  board,
  boardNumber,
  gameState,
  onApplyHack,
  onHangup,
  onCarrierLost,
  monitoredLine,
}) => {
  const behavior = getBehavior(board.family);
  // Sourced sysops who are real people are never given invented direct
  // quotations in-game: the reconstruction is reported as paraphrase.
  const realNameSysop = ['5169386722', '4153326106', '4147894210', '9147254060'].includes(boardNumber);
  const sysopSpeech = (text: string): string =>
    realNameSysop
      ? `>> [SYSOP RECONSTRUCTION] ${board.sysop} is reported to respond in substance: ${text}`
      : `>> ${board.sysop}: "${text}"`;
  const sysopEnteredChat = (): string =>
    realNameSysop
      ? `>> [SYSOP RECONSTRUCTION] ${board.sysop} is reported to have joined the chat.`
      : `>> ${board.sysop} has entered the chat.`;

  // The root palette is a first-class part of a family's identity.
  const palette = behavior.palette;
  const boardFaction = board.faction ?? 'neutral';

  const makeSession = useCallback((): BbsSessionState => {
    const session: BbsSessionState = {
      boardId: boardNumber,
      handle: gameState.lore?.handle ?? '',
      step: 'handle',
      startedAt: Date.now(),
      minutesRemaining: 0,
      downloadsRemaining: 0,
      uploadedBytes: 0,
      downloadedBytes: 0,
      uploadCount: 0,
      queuedFiles: [],
      attempts: 0,
    };
    const ctx: BbsContext = { board, session, state: gameState };
    const first = behavior.loginSequence(ctx)[0];
    session.step =
      first && first.kind !== 'denied' && first.kind !== 'granted' ? first.kind : 'menu';
    session.minutesRemaining = behavior.timeLimitMinutes(ctx);
    session.downloadsRemaining = behavior.downloadAllowance(ctx);
    return session;
  }, [behavior, board, boardNumber, gameState]);

  const [session, setSession] = useState<BbsSessionState>(makeSession);

  const ctx: BbsContext = { board, session, state: gameState };
  const loginSequence = behavior.loginSequence(ctx);
  const fieldPrompts = loginSequence.filter(
    (prompt) => prompt.kind !== 'new-user' && prompt.kind !== 'denied' && prompt.kind !== 'granted',
  );

  const [fields, setFields] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const prompt of loginSequence) {
      if (prompt.kind === 'handle') initial[prompt.kind] = session.handle;
    }
    return initial;
  });
  const [loginError, setLoginError] = useState('');
  const [view, setView] = useState<SessionView>('menu');
  const [transcript, setTranscript] = useState<string[]>(() => [
    `[CARRIER DETECTED] ${board.name} @ ${board.baudRate} baud`,
  ]);
  const [reader, setReader] = useState<ReaderState | null>(null);
  const [download, setDownload] = useState<DownloadState | null>(null);
  const [selectedMessageBoard, setSelectedMessageBoard] = useState(-1);
  const [selectedMessage, setSelectedMessage] = useState(-1);
  const [selectedThread, setSelectedThread] = useState(-1);
  const [door, setDoor] = useState<DoorState | null>(null);
  const [violations, setViolations] = useState(0);
  const [timeExpired, setTimeExpired] = useState(false);
  const [commandInput, setCommandInput] = useState('');
  const [hidden, setHidden] = useState<HiddenState | null>(null);
  const [challenge, setChallenge] = useState<ChallengeState | null>(null);
  const [archiveFilter, setArchiveFilter] = useState('');
  const [archivePage, setArchivePage] = useState(0);

  const autoSubmitRef = useRef(false);
  const autoSubmitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const downloadTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const challengeResolvedRef = useRef(false);
  const readerOpenRef = useRef(false);
  readerOpenRef.current = reader !== null;
  const sessionRef = useRef(session);
  sessionRef.current = session;

  // Keep a live pointer to the newest GameState so lore events compose against
  // the latest save even while the parent is re-rendering around us.
  const stateRef = useRef(gameState);
  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);
  const onApplyHackRef = useRef(onApplyHack);
  onApplyHackRef.current = onApplyHack;

  /**
   * Runs the pure reducer locally so reward/UI decisions see the result, then
   * emits the event itself on the app-wide bus. It never sends a `lore`
   * snapshot: App applies the event functionally to its latest state, so two
   * events in one tick cannot overwrite each other or revert a narrative beat.
   */
  const emitLore = useCallback((event: LoreEvent): GameState => {
    const next = applyLoreEvent(stateRef.current, event);
    stateRef.current = next;
    loreEventBus.emit(event);
    return next;
  }, []);

  const addTranscript = useCallback((line: string) => {
    setTranscript((previous) => [...previous.slice(-40), line]);
  }, []);

  // `bbs:first-call` fires once for the call, not once per render/StrictMode pass.
  const firstCallRef = useRef(false);
  useEffect(() => {
    if (firstCallRef.current) return;
    firstCallRef.current = true;
    emitLore({ type: 'bbs:first-call', boardId: boardNumber });
  }, [boardNumber, emitLore]);

  /** A failed (or timed-out) break-in applies the old +45 heat and drops the call. */
  const failChallenge = useCallback(
    (reason: string) => {
      if (challengeResolvedRef.current) return;
      challengeResolvedRef.current = true;
      setChallenge(null);
      onApplyHackRef.current(
        'watchdogHeat',
        Math.min(100, (stateRef.current.watchdogHeat || 0) + 45),
      );
      addTranscript(`[SYSOP] ${reason} Remote trace initiated. [WATCHDOG HEAT +45%]`);
      if (downloadTimerRef.current) {
        clearInterval(downloadTimerRef.current);
        downloadTimerRef.current = null;
      }
      setDownload(null);
      setSession((previous) => ({ ...previous, step: 'logged-off' }));
      setTimeExpired(false);
    },
    [addTranscript],
  );

  // Time-limited families only: UNIX's 0-minute design means no limit, and
  // tickSession treats zero as expired. The expired notice is state, never a
  // side effect inside the setSession updater (StrictMode double-invokes it).
  const unlimitedTime = behavior.timeLimitMinutes(ctx) <= 0;
  useEffect(() => {
    if (unlimitedTime) return;
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      const current = sessionRef.current;
      if (isTerminalStep(current.step)) return;
      const next = tickSession(current, 1, true);
      sessionRef.current = next;
      setSession(next);
      if (next.step === 'logged-off') {
        // A transfer must never finish after the carrier drops.
        if (downloadTimerRef.current) {
          clearInterval(downloadTimerRef.current);
          downloadTimerRef.current = null;
        }
        setDownload(null);
        setTimeExpired(true);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [unlimitedTime]);

  // Sysop break-in countdown (the old 10% elite-board roll). The interval is
  // keyed by the challenge's start id, not the state object, so typing an
  // answer cannot reset the clock.
  const challengeId = challenge?.startedAt ?? null;
  useEffect(() => {
    if (challengeId === null) return;
    const interval = setInterval(() => {
      setChallenge((previous) => {
        if (!previous || previous.startedAt !== challengeId) return previous;
        if (previous.secondsLeft <= 0) return previous;
        return { ...previous, secondsLeft: previous.secondsLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [challengeId]);

  useEffect(() => {
    if (!challenge || challenge.secondsLeft > 0) return;
    failChallenge('Time is up.');
  }, [challenge, failChallenge]);

  useEffect(
    () => () => {
      if (autoSubmitTimerRef.current) clearTimeout(autoSubmitTimerRef.current);
    },
    [],
  );

  const unlimitedDownloads = behavior.downloadAllowance(ctx) <= 0;

  const levelText = (text: string): string =>
    text.replace(/\{\{LEVEL\}\}/g, String(gameState.level || 1));

  const clearDownloadTimer = () => {
    if (downloadTimerRef.current) {
      clearInterval(downloadTimerRef.current);
      downloadTimerRef.current = null;
    }
  };

  const logoff = () => {
    // A transfer must never finish after the carrier drops, and the modem
    // carrier audio must stop with the connection (QA N-10).
    clearDownloadTimer();
    onCarrierLost?.();
    if (autoSubmitTimerRef.current) {
      clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
    setDownload(null);
    setReader(null);
    setHidden(null);
    setChallenge(null);
    setTimeExpired(false);
    setView('menu');
    setSession((previous) => ({ ...previous, step: 'logged-off' }));
  };

  const handleFieldChange = (kind: string, value: string) => {
    const next = { ...fields, [kind]: value };
    setFields(next);
    setLoginError('');

    if (autoSubmitTimerRef.current) {
      clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
    if (autoSubmitRef.current) return;
    if (!fieldPrompts.some((prompt) => prompt.kind === 'password')) return;

    const required = fieldPrompts.filter(
      (prompt) => prompt.kind !== 'password' && prompt.kind !== 'phone',
    );
    const filled = required.every((prompt) => (next[prompt.kind] ?? '').trim().length > 0);
    if ((next.password ?? '').length >= MIN_PASSWORD_LENGTH && filled) {
      // Debounce so a human-typed password finishes before the menu unlocks.
      autoSubmitTimerRef.current = setTimeout(() => {
        autoSubmitTimerRef.current = null;
        autoSubmitRef.current = true;
        submitLogin(next);
      }, LOGIN_DEBOUNCE_MS);
    }
  };

  const finishLogin = (next: BbsSessionState) => {
    setSession(next);
    if (next.step === 'menu') {
      emitLore({ type: 'bbs:handle-chosen', handle: next.handle });
      emitLore({
        type: 'bbs:login',
        boardId: boardNumber,
        handle: next.handle,
        family: board.family,
      });
      addTranscript(`[LOGIN] ${next.handle || 'CALLER'} connected to ${board.name}`);
      setLoginError('');
      setView('menu');

      // Restore the old 10% elite-board sysop break-in roll.
      if (ELITE_BOARD_NAMES.includes(board.name) && Math.random() < 0.1) {
        challengeResolvedRef.current = false;
        setChallenge({ startedAt: Date.now(), input: '', secondsLeft: 10 });
        addTranscript('[SYSOP BREAK-IN] An ANI challenge interrupts the login.');
      }
    } else {
      autoSubmitRef.current = false;
    }
  };

  const submitLogin = (values: Record<string, string>) => {
    let next = session;
    const startIndex = loginSequence.findIndex((prompt) => prompt.kind === next.step);
    const working = startIndex >= 0 ? loginSequence.slice(startIndex) : [];

    for (const prompt of working) {
      if (next.step === 'menu' || isTerminalStep(next.step)) break;

      let answer: string;
      if (prompt.kind === 'new-user') {
        // A returning caller skips registration. Renegade's new-user step is a
        // handle prompt, so it keeps the handle the caller already chose.
        answer =
          board.family === 'renegade'
            ? next.handle || values.handle || 'caller'
            : 'new';
      } else {
        answer = values[prompt.kind] ?? '';
        if (!answer.trim()) {
          if (prompt.kind === 'phone') answer = '5550100';
          else if (prompt.kind === 'first-name' || prompt.kind === 'last-name' || prompt.kind === 'handle') {
            answer = next.handle || 'caller';
          } else {
            setLoginError('Enter a password to continue.');
            autoSubmitRef.current = false;
            return;
          }
        }
      }

      const before = next.step;
      next = reduceLogin(next, answer, board);
      if (next.step === before) {
        setLoginError(
          prompt.kind === 'password'
            ? `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
            : 'The board rejected that input. Try again.',
        );
        setSession(next);
        autoSubmitRef.current = false;
        return;
      }
    }

    // Registration prompts after the credentials are auto-answered for a
    // returning caller (e.g. 8-bit full-name registration).
    let guard = 0;
    while (!isTerminalStep(next.step) && next.step !== 'menu' && guard < 12) {
      guard += 1;
      const prompt = behavior.loginPrompt({ board, session: next, state: gameState });
      let answer: string;
      if (prompt.kind === 'new-user') {
        answer = board.family === 'renegade' ? next.handle || 'caller' : 'new';
      } else if (prompt.kind === 'password') {
        answer = values.password ?? '';
      } else if (prompt.kind === 'phone') {
        answer = values.phone ?? '5550100';
      } else if (
        prompt.kind === 'first-name' ||
        prompt.kind === 'last-name' ||
        prompt.kind === 'handle'
      ) {
        answer = next.handle || 'caller';
      } else {
        break;
      }
      const before = next.step;
      next = reduceLogin(next, answer, board);
      if (next.step === before) break;
    }

    finishLogin(next);
  };

  const handleLoginSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (autoSubmitTimerRef.current) {
      clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
    autoSubmitRef.current = true;
    submitLogin(fields);
  };

  // A real upload affordance: the ratio rules are untouched, but a caller can
  // earn credit with up to three small period textfiles per call.
  const handleUpload = () => {
    const uploads = session.uploadCount ?? 0;
    if (uploads >= MAX_UPLOADS) {
      addTranscript(
        `[UPLOAD REJECTED] The board already has your ${MAX_UPLOADS} files for this call.`,
      );
      return;
    }
    setSession((previous) => ({
      ...previous,
      uploadedBytes: previous.uploadedBytes + UPLOAD_BYTES,
      uploadCount: (previous.uploadCount ?? 0) + 1,
    }));
    const uploadName = `upload_${uploads + 1}.txt`;
    addTranscript(
      `[UPLOAD ACCEPTED] ${uploadName} (${Math.round(UPLOAD_BYTES / 1024)}K) accepted.`,
    );
    const before = stateRef.current;
    const after = emitLore({
      type: 'bbs:file-uploaded',
      boardId: boardNumber,
      fileName: uploadName,
      faction: boardFaction,
    });
    const standing = formatStandingDelta(before, after);
    if (standing) addTranscript(standing);
  };

  // ---------------------------------------------------------------------
  // File area / archive reader
  // ---------------------------------------------------------------------

  interface OpenReaderOptions {
    docId?: string;
    collection?: string;
    issue?: number;
    articleId?: string;
    lineStart?: number;
    lineEnd?: number;
  }

  const openReader = (
    title: string,
    path: string,
    source: string,
    issue?: number,
    options: OpenReaderOptions = {},
  ) => {
    const doc = options.docId ? null : archiveDocForPath(path);
    const docId = options.docId ?? doc?.id;
    const collection = options.collection ?? doc?.collection ?? source;
    const resolvedIssue = options.issue ?? doc?.issue ?? issue;
    const hasRange =
      typeof options.lineStart === 'number' &&
      typeof options.lineEnd === 'number' &&
      options.lineEnd >= options.lineStart;
    setReader({
      title,
      path,
      source,
      issue: resolvedIssue,
      lines: [],
      raw: undefined,
      lineStart: hasRange ? options.lineStart : undefined,
      lineEnd: hasRange ? options.lineEnd : undefined,
      articleId: options.articleId,
      docId,
      collection,
      page: 0,
      loading: true,
    });
    const beforeRead = stateRef.current;
    const afterRead = emitLore({
      type: 'bbs:file-read',
      boardId: boardNumber,
      path,
      docId,
      collection,
      issue: resolvedIssue,
      articleId: options.articleId,
      faction: boardFaction,
    });
    const readStanding = formatStandingDelta(beforeRead, afterRead);
    if (readStanding) addTranscript(readStanding);

    fetch(`/docs/${path}`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
      })
      .then((raw) => {
        // Every archive reader shares one cleaner: addresses are removed and
        // the fixed-width reader never receives raw zine bytes. Article ranges
        // keep the raw text and clean only the 40-line page on screen.
        const lines = hasRange ? [] : cleanArchiveText(raw, { maxLines: READER_MAX_LINES });
        setReader((previous) =>
          previous &&
          previous.path === path &&
          previous.articleId === options.articleId
            ? { ...previous, raw: hasRange ? raw : undefined, lines, loading: false }
            : previous,
        );
      })
      .catch((error: unknown) => {
        setReader((previous) =>
          previous && previous.path === path && previous.articleId === options.articleId
            ? {
                ...previous,
                loading: false,
                error: error instanceof Error ? error.message : 'unknown error',
              }
            : previous,
        );
      });
  };

  const openBoardFile = (file: BbsFile) => {
    if (file.contentPath) {
      const doc = file.docId ? null : archiveDocForPath(file.contentPath);
      const article = articleForId(file.articleId);
      openReader(
        article ? article.title : levelText(file.name),
        file.contentPath,
        file.collection ?? doc?.collection ?? collectionForPath(file.contentPath),
        file.issue ?? doc?.issue ?? issueForPath(file.contentPath),
        {
          docId: file.docId ?? doc?.id,
          collection: file.collection ?? doc?.collection,
          issue: file.issue ?? doc?.issue,
          articleId: file.articleId,
          lineStart: file.lineStart,
          lineEnd: file.lineEnd,
        },
      );
      return;
    }
    startDownload(file);
  };

  const openZine = (doc: ArchiveDocEntry) => {
    openReader(baseName(doc.path), doc.path, doc.collection, doc.issue, {
      docId: doc.id,
      collection: doc.collection,
      issue: doc.issue,
    });
  };

  // ---------------------------------------------------------------------
  // Downloads
  // ---------------------------------------------------------------------

  useEffect(
    () => () => {
      if (downloadTimerRef.current) clearInterval(downloadTimerRef.current);
    },
    [],
  );

  const grantBoardReward = (after: GameState) => {
    if (!board.reward) return;
    if (board.reward === 'MANUAL_OF_PHREAKING') {
      onApplyHackRef.current({
        phreakingUnlocks: { ...(after.phreakingUnlocks || {}), manualOfPhreaking: true },
      });
      addTranscript('[REWARD] MANUAL_OF_PHREAKING unlocked (+20% blue box effectiveness)');
    } else if (board.reward === 'BLUE_BOX_SCHEMATIC') {
      onApplyHackRef.current({
        phreakingUnlocks: { ...(after.phreakingUnlocks || {}), blueBoxSchematic: true },
      });
      addTranscript('[REWARD] BLUE_BOX_SCHEMATIC unlocked');
    } else if (board.reward === 'LEVEL_44_OFFSET') {
      if (!(after.intel || []).includes('LEVEL_44_KERNEL_OFFSET')) {
        onApplyHackRef.current({ intel: [...(after.intel || []), 'LEVEL_44_KERNEL_OFFSET'] });
      }
      addTranscript('[REWARD] Intel added: Level 44 kernel exploit offset');
    } else if (board.reward === 'LEVEL_39_ENCRYPTION_KEY') {
      if (!(after.intel || []).includes('LEVEL_39_ENCRYPTION')) {
        onApplyHackRef.current({ intel: [...(after.intel || []), 'LEVEL_39_ENCRYPTION'] });
      }
      addTranscript('[REWARD] Intel added: Level 39 encryption bypass key');
    }
    // Every board.reward in BBS_DIRECTORY has a real consumer above; there is
    // no generic "[REWARD] ... unlocked" fallback (lore F-20).
  };

  const finishDownload = (file: BbsFile) => {
    if (!unlimitedDownloads) {
      setSession((previous) => completeDownload(previous, file, board));
    } else {
      setSession((previous) => ({
        ...previous,
        queuedFiles: previous.queuedFiles.filter((name) => name !== file.name),
      }));
    }

    const heat = Math.min(100, (stateRef.current.watchdogHeat || 0) + 5);
    onApplyHackRef.current('watchdogHeat', heat);
    addTranscript(`[TRANSFER COMPLETE] ${file.name} saved to /downloads/`);

    const before = stateRef.current;
    const after = emitLore({
      type: 'bbs:file-downloaded',
      boardId: boardNumber,
      fileName: file.name,
      faction: boardFaction,
    });
    const standing = formatStandingDelta(before, after);
    if (standing) addTranscript(standing);
    grantBoardReward(after);

    const stash =
      boardFaction === 'LOD'
        ? {
            count: after.lodDownloadCount ?? 0,
            achievement: 'LOD_SECRET_STASH',
            label: 'LOD SECRET STASH',
            side: 'LOD',
          }
        : boardFaction === 'MOD'
          ? {
              count: after.modDownloadCount ?? 0,
              achievement: 'MOD_SECRET_STASH',
              label: 'MOD SECRET STASH',
              side: 'MOD',
            }
          : null;
    if (
      stash &&
      stash.count >= 5 &&
      !(after.achievements || []).includes(stash.achievement)
    ) {
      onApplyHackRef.current({
        achievements: [...(after.achievements || []), stash.achievement],
      });
      addTranscript(`[REWARD] ${stash.label} unlocked on all ${stash.side} boards`);
    }

    setDownload(null);
  };

  const startDownload = (file: BbsFile) => {
    // Transfers are serialized: one XMODEM session at a time.
    if (download) return;
    if (!unlimitedDownloads) {
      const check = canDownload(session, file, board);
      if (!check.allowed) {
        setViolations((previous) => previous + 1);
        addTranscript(`[DOWNLOAD DENIED] ${check.reason ?? 'The board refused the transfer.'}`);
        addTranscript('[HINT] Upload a file with [U] to earn ratio credit.');
        return;
      }
      setSession((previous) => queueFile(previous, file));
    }

    if (downloadTimerRef.current) clearInterval(downloadTimerRef.current);
    downloadTimerRef.current = null;
    let progress = 0;
    setDownload({ file, progress: 0 });
    addTranscript(`[XMODEM-1K] ${file.name} (${file.size})`);

    downloadTimerRef.current = setInterval(() => {
      progress += 10;
      setDownload({ file, progress: Math.min(100, progress) });
      if (progress >= 100) {
        clearDownloadTimer();
        finishDownload(file);
      }
    }, DOWNLOAD_TICK_MS);
  };

  // ---------------------------------------------------------------------
  // Keyboard model
  // ---------------------------------------------------------------------

  useEffect(() => {
    if (!reader) return;
    const totalLines =
      typeof reader.lineStart === 'number' && typeof reader.lineEnd === 'number'
        ? reader.lineEnd - reader.lineStart + 1
        : reader.lines.length;
    const pageCount = Math.max(1, Math.ceil(totalLines / READER_PAGE_SIZE));
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'q' || event.key === 'Q') {
        event.preventDefault();
        setReader(null);
      } else if (event.key === ' ' || event.code === 'Space') {
        event.preventDefault();
        setReader((previous) =>
          previous
            ? { ...previous, page: Math.min(pageCount - 1, previous.page + 1) }
            : previous,
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [reader]);

  const loggedIn = isLoggedInStep(session.step);

  const openFiles = () => {
    setHidden(null);
    setView('files');
    setSession((previous) => ({ ...previous, step: 'files' }));
  };

  const openMessages = () => {
    setHidden(null);
    setView('messages');
    setSelectedMessageBoard(-1);
    setSelectedMessage(-1);
    setSelectedThread(-1);
    setSession((previous) => ({ ...previous, step: 'messages' }));
  };

  const openUsers = () => {
    setHidden(null);
    setView('users');
  };

  const openDoors = () => {
    setHidden(null);
    setView('doors');
    setSession((previous) => ({ ...previous, step: 'door' }));
  };

  const openMenu = () => {
    setHidden(null);
    setView('menu');
    setSession((previous) => ({ ...previous, step: 'menu' }));
  };

  /** RBBS's A command: the sysop's auto-message, printed to the transcript. */
  const showAutoMessage = () => {
    const screens = board.welcomeScreens ?? [];
    if (screens.length === 0) {
      addTranscript('[SYSTEM] No auto-message on file.');
      return;
    }
    addTranscript('[AUTO-MESSAGE]');
    screens.slice(0, 14).forEach((line) => addTranscript(line));
  };

  const pageSysop = useCallback(() => {
    const mood = sysopMood(board, new Date().getHours(), session.attempts + violations);
    if (mood === 'asleep') {
      addTranscript(
        `[SYSOP] ${board.sysop} is off duty (${board.sysopSchedule.startHour}:00-${board.sysopSchedule.endHour}:00). The page goes unanswered.`,
      );
      return;
    }
    emitLore({ type: 'bbs:sysop-chat', boardId: boardNumber, topic: 'page' });
    if (realNameSysop) {
      if (mood === 'hostile') {
        addTranscript(`[SYSOP RECONSTRUCTION] ${board.sysop} is reported as hostile; the page is cut short.`);
      } else if (mood === 'annoyed') {
        addTranscript(`[SYSOP RECONSTRUCTION] ${board.sysop} is reported as annoyed; the page goes to the bottom of the list.`);
      } else {
        addTranscript(`[SYSOP RECONSTRUCTION] ${board.sysop} is reported as friendly; the page is answered and the line stays open.`);
      }
      return;
    }
    if (mood === 'hostile') {
      addTranscript(`[SYSOP] ${board.sysop}: "One more stunt and your account is gone."`);
    } else if (mood === 'annoyed') {
      addTranscript(`[SYSOP] ${board.sysop}: "This better be important. I have a list to keep."`);
    } else {
      addTranscript(
        `[SYSOP] ${board.sysop}: "You caught me at a good time. Keep the ratio clean and the line is yours."`,
      );
    }
  }, [addTranscript, board, boardNumber, emitLore, session.attempts, violations]);

  useEffect(() => {
    if (!loggedIn) return;
    const handleKey = (event: KeyboardEvent) => {
      if (readerOpenRef.current) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const keyAction = view === 'menu' ? resolveBbsCommand(event.key, board.family) : null;
      if (event.key === '1') {
        openFiles();
      } else if (event.key === '2') {
        openMessages();
      } else if (event.key === '3') {
        openUsers();
      } else if (event.key === '4') {
        logoff();
      } else if (event.key === '5') {
        openDoors();
      } else if (
        (board.family === 'wwiv' && (event.key === 'c' || event.key === 'C')) ||
        (board.family === 'pcboard' && (event.key === 'o' || event.key === 'O')) ||
        (board.family === 'wildcat' && event.key === 'F7') ||
        (board.family === 'renegade' && event.key === 'ScrollLock')
      ) {
        pageSysop();
        return;
      } else {
        // The advertised family letters (production-gaps item 16). They only
        // fire on the main menu, where the family prompt is shown, so a letter
        // can never hijack another surface's keyboard.
        if (view !== 'menu') return;
        switch (keyAction) {
          case 'files':
            openFiles();
            break;
          case 'messages':
            openMessages();
            break;
          case 'users':
            openUsers();
            break;
          case 'logoff':
            logoff();
            break;
          case 'doors':
            openDoors();
            break;
          case 'menu':
            openMenu();
            break;
          case 'upload':
            openFiles();
            handleUpload();
            break;
          case 'auto-message':
            showAutoMessage();
            break;
          case 'sysop':
            pageSysop();
            break;
          case 'chat':
            emitLore({ type: 'bbs:sysop-chat', boardId: boardNumber, topic: 'chat' });
            openHidden('chat', [
              sysopEnteredChat(),
              sysopSpeech('Most users do not know about this command.'),
              sysopSpeech('What do you need?'),
            ]);
            break;
        }
        return;
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [board.family, loggedIn, pageSysop, view]);

  // ---------------------------------------------------------------------
  // Hidden commands (the old monolith's /who, /chat and /elite trees)
  // ---------------------------------------------------------------------

  /**
   * Hidden-dialogue faction credit. Routed through the shared reducer event
   * so the opposite side takes the cross-penalty, values clamp, and the
   * one-time guard is persisted per faction board rather than per call.
   */
  const awardWhoStanding = (outcome: 'truth' | 'silence' | 'lie'): boolean => {
    if (boardFaction !== 'LOD' && boardFaction !== 'MOD') return false;
    const before = stateRef.current;
    const after = emitLore({
      type: 'bbs:who-answered',
      boardId: boardNumber,
      faction: boardFaction,
      outcome,
    });
    const changed =
      (after.lodReputation ?? 0) !== (before.lodReputation ?? 0) ||
      (after.modReputation ?? 0) !== (before.modReputation ?? 0);
    if (!changed) return false;
    const standing = formatStandingDelta(before, after);
    if (standing) addTranscript(standing);
    return true;
  };

  const openHidden = (kind: HiddenKind, lines: string[]) => {
    setHidden({ kind, step: 0, lines });
    setView('menu');
    setCommandInput('');
  };

  const handleWhoChoice = (choice: number) => {
    const lines = [...(hidden?.lines ?? [])];
    if (choice === 1) {
      lines.push(
        '>> You: "Found it in a wardialer scan."',
        sysopSpeech('A wardialer? Impressive.'),
        sysopSpeech('Not many kids have the patience for that.'),
        sysopSpeech('Maybe you are not just another script kiddie.'),
      );
      if (awardWhoStanding('truth')) lines.push('>> [+5 faction reputation]');
    } else if (choice === 2) {
      lines.push(
        '>> You: "A friend gave it to me."',
        sysopSpeech('A friend? What is their handle?'),
        '>> You: "..."',
        sysopSpeech('That is what I thought. Do not lie to me again.'),
      );
    } else {
      lines.push(
        '>> You: "..."',
        sysopSpeech('The silent type, huh?'),
        sysopSpeech('Smart. Never reveal your sources.'),
      );
      if (awardWhoStanding('silence')) lines.push('>> [+3 faction reputation]');
    }
    setHidden({ kind: 'who', step: 1, lines });
  };

  const handleChatChoice = (choice: number) => {
    const lines = [...(hidden?.lines ?? [])];
    if (choice === 1) {
      lines.push(
        '>> You: "How do I get elite access?"',
        sysopSpeech('Elite access is earned, not given.'),
        sysopSpeech('Prove your loyalty to the scene.'),
      );
      if (boardFaction === 'LOD') {
        lines.push(
          sysopSpeech('LOD values knowledge and documentation.'),
          sysopSpeech('Read our journals. Upload what you can explain.'),
          sysopSpeech('Build standing, then we will talk.'),
          '>> [TIP] Unique downloads, first uploads, journal reads and /who build LOD standing.',
        );
      } else if (boardFaction === 'MOD') {
        lines.push(
          sysopSpeech('MOD values action and results.'),
          sysopSpeech('Show us what you can do.'),
          sysopSpeech('Build standing, then we will talk.'),
          '>> [TIP] Unique downloads, first uploads and /who build MOD standing.',
        );
      } else {
        lines.push(
          sysopSpeech('This bridge keeps no ledger for LOD or MOD.'),
          sysopSpeech('Read both perspectives. Sign the charter if you want a side of your own.'),
          '>> [TIP] /elite checks faction credentials on LOD and MOD boards.',
        );
      }
    } else if (choice === 2) {
      lines.push('>> You: "What is the deal with LOD and MOD?"');
      if (boardFaction === 'LOD') {
        lines.push(
          sysopSpeech('LOD built this scene from nothing.'),
          sysopSpeech('We wrote the technical journals.'),
          sysopSpeech('MOD are just kids standing on our shoulders.'),
        );
      } else if (boardFaction === 'MOD') {
        lines.push(
          sysopSpeech('LOD is stuck in the past.'),
          sysopSpeech('MOD owns the digital future.'),
          sysopSpeech('They taught us well, but it is our time now.'),
        );
      } else {
        lines.push(
          sysopSpeech('LOD and MOD both have skills.'),
          sysopSpeech('But their war is getting out of hand.'),
        );
      }
    } else {
      lines.push(
        '>> You: "Can you give me access to more files?"',
        sysopSpeech('Everything you need is already here.'),
        sysopSpeech('Read the file descriptions carefully.'),
        sysopSpeech('Build your reputation and doors will open.'),
      );
    }
    setHidden({ kind: 'chat', step: 1, lines });
  };

  const exitChat = () => {
    addTranscript(
      realNameSysop
        ? `[SYSOP RECONSTRUCTION] ${board.sysop}'s chat session is reported to have ended.`
        : `[SYSOP] ${board.sysop} has left the chat.`,
    );
    setHidden(null);
  };

  /**
   * `/elite` grants the two unique intel IDs the old monolith owned, behind the
   * same board-faction gate the old tree used:
   * - `NYNEX_TANDEM_ROUTES` only on an LOD board with lodReputation >= 30.
   * - `5ESS_ROOT_EXPLOIT` only on a MOD board with modReputation >= 30.
   * A high reputation on a neutral or opposite-faction board grants nothing.
   */
  const grantEliteIntel = () => {
    const current = stateRef.current;
    const lod = current.lodReputation || 0;
    const mod = current.modReputation || 0;
    const lines = ['>> [SYSTEM] Checking credentials...'];
    if (boardFaction === 'LOD' && lod >= 30) {
      lines.push(
        sysopSpeech('I have been watching your activities.'),
        sysopSpeech('You have proven yourself loyal to LOD.'),
        '>> [INTEL] NYNEX Master Tandem Routes',
        '>> [DOSSIER] Collected in INTEL FILES as a readable dossier item.',
      );
      if (!(current.intel || []).includes('NYNEX_TANDEM_ROUTES')) {
        onApplyHackRef.current({
          intel: [...(current.intel || []), 'NYNEX_TANDEM_ROUTES'],
        });
      }
    } else if (boardFaction === 'MOD' && mod >= 30) {
      lines.push(
        sysopSpeech('You have shown dedication to MOD.'),
        '>> [INTEL] 5ESS Switch Root Exploit',
        '>> [DOSSIER] Collected in INTEL FILES as a readable dossier item.',
      );
      if (!(current.intel || []).includes('5ESS_ROOT_EXPLOIT')) {
        onApplyHackRef.current({
          intel: [...(current.intel || []), '5ESS_ROOT_EXPLOIT'],
        });
      }
    } else if (boardFaction === 'neutral') {
      lines.push(
        '>> [ACCESS DENIED]',
        '>> This bridge takes no faction credentials.',
        '>> [HINT] /elite works on an LOD or MOD board once your standing there reaches 30.',
      );
    } else {
      lines.push(
        '>> [ACCESS DENIED]',
        '>> Your reputation precedes you... or does not.',
        '>> Build faction reputation with this board before accessing elite areas.',
      );
    }
    openHidden('elite', lines);
  };

  const handleCommand = (event: React.FormEvent) => {
    event.preventDefault();
    const command = commandInput.trim();
    setCommandInput('');
    if (!command) return;

    const normalized = command.toUpperCase();
    if (normalized === 'ABOUT' || normalized === '/ABOUT') {
      addTranscript(`[ABOUT] ${board.name} — ${PROVENANCE_LABEL[board.historicalStatus]}`);
      addTranscript(`[SOURCE] ${board.sourceNote}`);
      return;
    }
    if (normalized === '/WHO') {
      const online = board.users.filter((user) => user.status === 'online');
      emitLore({ type: 'bbs:sysop-chat', boardId: boardNumber, topic: 'who' });
      openHidden('who', [
        '>> [SYSTEM] Initiating user scan...',
        '>> ONLINE USERS:',
        ...online.map((user) => `>>   ${user.handle} [${user.location}]`),
        sysopSpeech('Hey, I do not recognize you.'),
        sysopSpeech('Who gave you this number?'),
      ]);
      return;
    }
    if (normalized === '/CHAT') {
      emitLore({ type: 'bbs:sysop-chat', boardId: boardNumber, topic: 'chat' });
      openHidden('chat', [
        sysopEnteredChat(),
        sysopSpeech('Most users do not know about this command.'),
        sysopSpeech('What do you need?'),
      ]);
      return;
    }
    if (normalized === '/ELITE') {
      grantEliteIntel();
      return;
    }
    // The advertised family aliases (production-gaps item 16): RBBS's A/B/F
    // and PCBoard's R/S/D map onto the same actions the numbered menu used.
    // PCBoard's menu also advertises stacking ('R;S'): each token runs in
    // order, so an advertised form never lands in the unknown-command error.
    const tokens = command.split(/[;,\s]+/).filter(Boolean);
    let knownTokens = 0;
    for (const token of tokens) {
      const action = resolveBbsCommand(token, board.family);
      if (!action) {
        addTranscript(`[ERROR] Unknown command: ${token.toUpperCase()}`);
        continue;
      }
      knownTokens += 1;
      switch (action) {
        case 'files':
          openFiles();
          break;
        case 'messages':
          openMessages();
          break;
        case 'users':
          openUsers();
          break;
        case 'logoff':
          logoff();
          break;
        case 'doors':
          openDoors();
          break;
        case 'menu':
          openMenu();
          break;
        case 'upload':
          openFiles();
          handleUpload();
          break;
        case 'auto-message':
          showAutoMessage();
          break;
        case 'sysop':
          pageSysop();
          break;
        case 'who':
          emitLore({ type: 'bbs:sysop-chat', boardId: boardNumber, topic: 'who' });
          openHidden('who', [
            '>> [SYSTEM] Initiating user scan...',
            '>> ONLINE USERS:',
            ...board.users
              .filter((user) => user.status === 'online')
              .map((user) => `>>   ${user.handle} [${user.location}]`),
            sysopSpeech('Hey, I do not recognize you.'),
            sysopSpeech('Who gave you this number?'),
          ]);
          break;
        case 'chat':
          emitLore({ type: 'bbs:sysop-chat', boardId: boardNumber, topic: 'chat' });
          openHidden('chat', [
            sysopEnteredChat(),
            sysopSpeech('Most users do not know about this command.'),
            sysopSpeech('What do you need?'),
          ]);
          break;
        case 'elite':
          grantEliteIntel();
          break;
        default:
          addTranscript(`[ERROR] Unknown command: ${token.toUpperCase()}`);
      }
    }
  };

  const submitChallenge = (event: React.FormEvent) => {
    event.preventDefault();
    const answer = (challenge?.input ?? '').trim().toLowerCase();
    if (!SYSOP_NAMES.includes(answer)) {
      failChallenge('Never heard of them. You are a fed, are you not?');
      return;
    }
    challengeResolvedRef.current = true;
    setChallenge(null);
    emitLore({ type: 'bbs:sysop-chat', boardId: boardNumber, topic: 'break-in' });
    addTranscript(`[SYSOP] "Ah yes, a good friend of mine. Come on in."`);
  };

  // ---------------------------------------------------------------------
  // Formatting helpers
  // ---------------------------------------------------------------------

  const timeLabel = unlimitedTime
    ? 'NO LIMIT'
    : `${Math.max(0, Math.ceil(session.minutesRemaining))} MIN`;
  const downloadLabel = unlimitedDownloads
    ? 'NO LIMIT'
    : `${Math.max(0, session.downloadsRemaining)} FILES`;
  const uploadLabel = `${session.uploadCount ?? 0} UPLOADS`;

  // ---------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------

  // Visual only: line "typing" speed follows the board's modem rate.
  const baud = Number(board.baudRate) || 2400;
  const rootStyle: React.CSSProperties = {
    color: palette.fg,
    backgroundColor: palette.bg,
    ['--bbs-bg' as string]: palette.bg,
    ['--bbs-accent' as string]: palette.accent,
    ['--bell-type-dur' as string]: baud <= 300 ? '0.7s' : baud <= 1200 ? '0.4s' : '0.22s',
  };

  const accentButton: React.CSSProperties = {
    color: palette.accent,
    borderColor: palette.accent,
  };

  const bridgeSigned = gameState.lore?.flags?.bridgeCharterSigned === true;
  const sessionHeader = (
    <div className="bell-bbs-header flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b pb-1">
      <span className="font-bold uppercase tracking-widest"><span className="bell-status-led bell-led-pulse" aria-hidden="true" />{board.name}</span>
      {/* Comm-program modem lamps (decorative; labels via CSS content) */}
      <span className="bell-modem-lamps" aria-hidden="true">
        <span data-lamp="CD" data-on="true" />
        <span data-lamp="RD" data-blink="rd" />
        <span data-lamp="SD" data-blink="sd" />
        <span data-lamp="OH" data-on="true" />
      </span>
      <span className="bell-bbs-statusline w-full text-[0.6875rem] tabular-nums">
        {board.baudRate} BAUD · {board.family.toUpperCase()} · {timeLabel} · DL {downloadLabel}
      </span>
      <div className="flex w-full flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-[0.6875rem] opacity-80">
        <span data-testid="bbs-standing" className="font-mono uppercase tracking-wider">
          STANDING LOD {gameState.lodReputation ?? 0} · MOD {gameState.modReputation ?? 0}
          {bridgeSigned ? ' · BRIDGE' : ''}
        </span>
        <span data-testid="bbs-provenance" className="uppercase tracking-wider">
          {PROVENANCE_LABEL[board.historicalStatus]}
        </span>
      </div>
    </div>
  );

  const transcriptPane = transcript.length > 0 && (
    <div className="max-h-24 overflow-y-auto overflow-x-hidden border-b border-current/20 py-1 text-[0.6875rem] leading-snug opacity-90">
      {transcript.map((line, index) => (
        <div
          key={index}
          className="bell-session-line whitespace-pre-wrap break-words"
          style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
        >
          {line}
        </div>
      ))}
    </div>
  );

  const downloadPane = download && (
    <div className="bell-xmodem border border-current/30 px-2 py-1 text-[0.6875rem]">
      <div className="flex justify-between">
        <span className="truncate">XMODEM-1K: {download.file.name}</span>
        <span>{download.progress}%</span>
      </div>
      <div className="mt-1 h-2 w-full overflow-hidden bg-black/40">
        <div
          className="bell-xmodem-fill h-full transition-all duration-100"
          style={{ width: `${download.progress}%`, backgroundColor: palette.accent }}
        />
      </div>
    </div>
  );

  const menuBar = loggedIn && (
    <div className="bell-bbs-hotkeys flex flex-wrap gap-1 border-t border-current/30 pt-1 text-[0.6875rem]">
      <button
        type="button"
        onClick={openFiles}
        className="rounded border px-1.5 py-0.5 hover:opacity-80"
        style={accentButton}
      >
        [1] FILE AREA
      </button>
      <button
        type="button"
        onClick={openMessages}
        className="rounded border px-1.5 py-0.5 hover:opacity-80"
        style={accentButton}
      >
        [2] MESSAGE BASE
      </button>
      <button
        type="button"
        onClick={openUsers}
        className="rounded border px-1.5 py-0.5 hover:opacity-80"
        style={accentButton}
      >
        [3] USER LIST
      </button>
      <button
        type="button"
        onClick={openDoors}
        className="rounded border px-1.5 py-0.5 hover:opacity-80"
        style={accentButton}
      >
        [5] DOORS
      </button>
      <button
        type="button"
        onClick={openMenu}
        className="rounded border px-1.5 py-0.5 hover:opacity-80"
        style={accentButton}
      >
        [M] MENU
      </button>
      <button
        type="button"
        onClick={pageSysop}
        className="rounded border px-1.5 py-0.5 hover:opacity-80"
        style={accentButton}
      >
        [C] PAGE SYSOP
      </button>
      <button
        type="button"
        onClick={logoff}
        className="rounded border px-1.5 py-0.5 hover:opacity-80"
        style={accentButton}
      >
        [4] LOGOFF
      </button>
    </div>
  );

  if (session.step === 'denied') {
    const denied = behavior.loginPrompt(ctx);
    return (
      <section
        className="bell-bbs-screen flex min-h-0 w-full max-w-full flex-1 flex-col overflow-y-auto overflow-x-hidden p-2 font-mono text-xs"
        style={rootStyle}
        aria-label="BBS session"
      >
        {sessionHeader}
        <div className="py-3 whitespace-pre-wrap break-words">
          {denied.kind === 'denied' ? denied.text : 'CARRIER LOST'}
        </div>
        <div className="font-bold">[CARRIER LOST]</div>
        <button
          type="button"
          onClick={onHangup}
          className="mt-3 w-full rounded border px-2 py-1 text-left hover:opacity-80"
          style={accentButton}
        >
          RETURN TO LAB
        </button>
      </section>
    );
  }

  if (session.step === 'logged-off') {
    return (
      <section
        className="bell-bbs-screen flex min-h-0 w-full max-w-full flex-1 flex-col overflow-y-auto overflow-x-hidden p-2 font-mono text-xs"
        style={rootStyle}
        aria-label="BBS session"
      >
        {sessionHeader}
        <div className="py-2 whitespace-pre-wrap break-words">
          <div>&gt;&gt; LOGGING OFF...</div>
          <div>&gt;&gt; Thank you for calling {board.name}.</div>
          <div className="mt-2 font-bold">[CARRIER LOST]</div>
          {timeExpired && (
            <div className="mt-1 border border-amber-500 px-2 py-1 font-bold text-amber-300">
              [TIME EXPIRED] The board drops the carrier.
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onHangup}
          className="mt-3 w-full rounded border px-2 py-1 text-left hover:opacity-80"
          style={accentButton}
        >
          RETURN TO LAB
        </button>
      </section>
    );
  }

  if (challenge) {
    return (
      <section
        className="bell-bbs-screen flex min-h-0 w-full max-w-full flex-1 flex-col overflow-y-auto overflow-x-hidden p-2 font-mono text-xs"
        style={rootStyle}
        aria-label="BBS session"
      >
        {sessionHeader}
        <div className="py-2 whitespace-pre-wrap break-words">
          <div className="font-bold"><span className="bell-status-led bell-led-pulse" aria-hidden="true" />!!!! SYSOP BREAK-IN !!!!</div>
          <div>SYSOP: &quot;I do not recognize your ANI. Who gave you the login?&quot;</div>
          <div>
            [SE CHALLENGE] Type a historical hacker name ({challenge.secondsLeft} seconds):
          </div>
          <div>(Lex Luthor, Erik Bloodaxe, The Mentor, Phiber Optik, Acid Phreak)</div>
        </div>
        <form onSubmit={submitChallenge} className="flex flex-col gap-1">
          <input
            autoFocus
            value={challenge.input}
            onChange={(event) =>
              setChallenge((previous) =>
                previous ? { ...previous, input: event.target.value } : previous,
              )
            }
            placeholder="Hacker name"
            autoComplete="off"
            spellCheck={false}
            className="w-full max-w-full bell-terminal-prompt rounded border bg-black/40 px-2 py-1 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 focus-visible:ring-offset-black"
            style={{ color: palette.fg, borderColor: palette.accent }}
          />
          {challenge.error && (
            <div className="border border-red-500 px-2 py-1 text-[0.6875rem] text-red-400" role="alert">
              {challenge.error}
            </div>
          )}
          <button
            type="submit"
            className="mt-1 w-full rounded border px-2 py-1 text-left hover:opacity-80"
            style={accentButton}
          >
            ANSWER
          </button>
        </form>
      </section>
    );
  }

  if (!loggedIn) {
    return (
      <section
        className="bell-bbs-screen flex min-h-0 w-full max-w-full flex-1 flex-col overflow-y-auto overflow-x-hidden p-2 font-mono text-xs"
        style={rootStyle}
        aria-label="BBS session"
      >
        {sessionHeader}
        <div className="whitespace-pre-wrap break-words py-1 text-[0.625rem] leading-snug opacity-90">
          {board.welcomeScreens.slice(0, 14).map((line, index) => (
            <div key={index}>{line}</div>
          ))}
          {behavior.banner(ctx).map((line, index) => (
            <div key={`banner-${index}`}>{line}</div>
          ))}
        </div>
        <form onSubmit={handleLoginSubmit} className="mt-1 flex flex-col gap-1">
          {fieldPrompts.map((prompt, index) => (
            <label key={prompt.kind} className="flex flex-col gap-0.5">
              <span className="text-[0.625rem] opacity-80">{prompt.text}</span>
              <input
                type={prompt.kind === 'password' ? 'password' : 'text'}
                placeholder={placeholderFor(prompt.kind)}
                value={fields[prompt.kind] ?? ''}
                onChange={(event) => handleFieldChange(prompt.kind, event.target.value)}
                autoFocus={index === 0}
                autoComplete="off"
                spellCheck={false}
                className="w-full max-w-full bell-terminal-prompt rounded border bg-black/40 px-2 py-1 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 focus-visible:ring-offset-black"
                style={{ color: palette.fg, borderColor: palette.accent }}
              />
            </label>
          ))}
          {loginError && (
            <div className="border border-red-500 px-2 py-1 text-[0.6875rem] text-red-400" role="alert">
              [LOGIN FAILED] {loginError}
            </div>
          )}
          <button
            type="submit"
            className="mt-1 w-full rounded border px-2 py-1 text-left hover:opacity-80"
            style={accentButton}
          >
            SIGN ON
          </button>
        </form>
      </section>
    );
  }

  const archiveSection = phrackBbsFileSection(boardNumber);
  const baseFileSections = behavior.fileSections(ctx).filter(
    (section) =>
      !section.requirement || (gameState.achievements || []).includes(section.requirement),
  );
  const fileSections = archiveSection
    ? [...baseFileSections, archiveSection]
    : baseFileSections;
  const lockedSections = behavior
    .fileSections(ctx)
    .filter(
      (section) =>
        section.requirement && !(gameState.achievements || []).includes(section.requirement),
    );
  const zines = unlockedDocs(gameState);
  const messageBoards = behavior.messageBoards(ctx);

  const renderReader = () => {
    if (!reader) return null;
    const hasRange =
      typeof reader.lineStart === 'number' && typeof reader.lineEnd === 'number';
    const totalLines = hasRange
      ? (reader.lineEnd as number) - (reader.lineStart as number) + 1
      : reader.lines.length;
    const pageCount = Math.max(1, Math.ceil(totalLines / READER_PAGE_SIZE));
    const article = articleForId(reader.articleId);
    const pageLines = hasRange
      ? reader.raw
        ? cleanArchiveTextRange(
            reader.raw,
            (reader.lineStart as number) + reader.page * READER_PAGE_SIZE,
            Math.min(
              reader.lineEnd as number,
              (reader.lineStart as number) + (reader.page + 1) * READER_PAGE_SIZE - 1,
            ),
            { maxCols: 120 },
          )
        : []
      : reader.lines.slice(
          reader.page * READER_PAGE_SIZE,
          reader.page * READER_PAGE_SIZE + READER_PAGE_SIZE,
        );
    return (
      <div
        data-testid="bbs-reader"
        data-article-id={reader.articleId}
        className="flex h-full min-h-0 flex-1 flex-col gap-1"
      >
        <div className="flex flex-wrap justify-between gap-2 border-b border-current/30 pb-1 shrink-0">
          <span className="font-bold">
            SOURCE: {reader.source}
            {typeof reader.issue === 'number' ? ` #${reader.issue}` : ''}
            {article && reader.docId
              ? ` · ARTICLE ${article.number}/${Math.max(
                  1,
                  articlesForDoc(reader.docId).length,
                )}`
              : ''}
          </span>
          <span className="text-[0.625rem] opacity-80">
            {reader.title}
            {article ? ` — ${article.author}` : ''}
          </span>
        </div>
        {reader.loading ? (
          <div className="py-2 text-[0.6875rem] opacity-80">[RETRIEVING FILE...]</div>
        ) : reader.error ? (
          <div className="py-2 text-[0.6875rem] text-red-400">
            [FILE ERROR] {reader.error}. Press Q to return.
          </div>
        ) : (
          <pre className="min-h-0 flex-1 max-w-full overflow-y-auto overflow-x-hidden whitespace-pre-wrap break-words text-[0.6875rem] leading-snug custom-scrollbar">
            {pageLines.join('\n')}
          </pre>
        )}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-current/30 pt-1 text-[0.625rem] opacity-80">
          <span>
            Page {reader.page + 1}/{pageCount} · [SPACE] NEXT · [Q] CLOSE
          </span>
          <button
            type="button"
            onClick={() => setReader(null)}
            className="rounded border px-1.5 py-0.5 hover:opacity-80"
            style={accentButton}
          >
            CLOSE [Q]
          </button>
        </div>
      </div>
    );
  };

  const renderFiles = () => {
    if (reader) return renderReader();
    return (
      <div className="flex flex-col gap-2">
        <div className="font-bold">FILE AREA</div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUpload}
            className="rounded border px-2 py-1 hover:opacity-80"
            style={accentButton}
          >
            [U] UPLOAD
          </button>
          <span className="text-[0.625rem] opacity-70">
            Upload a 16K period textfile for ratio credit ({session.uploadCount ?? 0}/{MAX_UPLOADS})
          </span>
        </div>
        <div className="text-[0.625rem] opacity-70">
          Credit: {session.uploadedBytes} bytes uploaded · {session.downloadedBytes} bytes downloaded
        </div>

        <div>
          <div className="border-b border-current/30 pb-0.5 text-[0.6875rem] font-bold uppercase tracking-wider">
            ZINE ARCHIVE ({zines.length} ON FILE)
          </div>
          {zines.length === 0 ? (
            <div className="py-1 text-[0.6875rem] opacity-70">
              No zines recovered yet. Read the Archive first.
            </div>
          ) : (
            zines.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => openZine(doc)}
                className="flex w-full max-w-full flex-wrap items-baseline gap-x-2 gap-y-0 rounded px-1 py-0.5 text-left hover:bg-black/30"
              >
                <span className="break-all font-bold">{baseName(doc.path)}</span>
                <span className="text-[0.625rem] opacity-70">
                  {Math.max(1, Math.round(doc.byteSize / 1024))}K · {doc.collection}
                  {typeof doc.issue === 'number' ? ` #${doc.issue}` : ''}
                </span>
                <span className="block w-full text-[0.625rem] opacity-60">{doc.title}</span>
              </button>
            ))
          )}
        </div>

        {fileSections.map((section: BbsFileSection, sectionIndex: number) => {
          const isArchive = section.files.some((file) => !!file.articleId);
          if (!isArchive) {
            return (
              <div key={`${section.name}-${sectionIndex}`}>
                <div className="border-b border-current/30 pb-0.5 text-[0.6875rem] font-bold uppercase tracking-wider">
                  [{sectionIndex + 1}] {section.name}
                </div>
                <div className="text-[0.625rem] opacity-60">{section.description}</div>
                {section.files.map((file, fileIndex) => (
                  <button
                    key={`${file.name}-${fileIndex}`}
                    type="button"
                    onClick={() => openBoardFile(file)}
                    className="flex w-full max-w-full flex-wrap items-baseline gap-x-2 gap-y-0 rounded px-1 py-0.5 text-left hover:bg-black/30"
                  >
                    <span className="break-all font-bold">{levelText(file.name)}</span>
                    <span className="text-[0.625rem] opacity-70">
                      {file.size} · {file.contentPath ? 'READ' : 'DOWNLOAD'}
                    </span>
                    <span className="block w-full text-[0.625rem] opacity-60">
                      {levelText(file.desc)} — {file.uploader} ({file.date})
                    </span>
                  </button>
                ))}
              </div>
            );
          }

          const tokens = archiveFilter
            .trim()
            .toLowerCase()
            .split(/\s+/)
            .filter(Boolean);
          const filtered = section.files.filter((file) => {
            if (tokens.length === 0) return true;
            const article = articleForId(file.articleId);
            const haystack = [
              file.name,
              file.desc,
              file.uploader,
              article?.title ?? '',
              article?.author ?? '',
              article?.tags.join(' ') ?? '',
              article ? `#${article.issue} issue ${article.issue}` : '',
            ]
              .join(' ')
              .toLowerCase();
            return tokens.every((token) => haystack.includes(token));
          });
          const pageCount = Math.max(1, Math.ceil(filtered.length / BBS_ARCHIVE_PAGE_SIZE));
          const page = Math.min(archivePage, pageCount - 1);
          const pageFiles = filtered.slice(
            page * BBS_ARCHIVE_PAGE_SIZE,
            page * BBS_ARCHIVE_PAGE_SIZE + BBS_ARCHIVE_PAGE_SIZE,
          );
          return (
            <div key={`${section.name}-${sectionIndex}`} data-testid="bbs-archive-section">
              <div className="border-b border-current/30 pb-0.5 text-[0.6875rem] font-bold uppercase tracking-wider">
                [{sectionIndex + 1}] {section.name} ({filtered.length})
              </div>
              <div className="text-[0.625rem] opacity-60">{section.description}</div>
              <input
                data-testid="bbs-archive-filter"
                aria-label="Filter Phrack articles on this board"
                value={archiveFilter}
                onChange={(event) => {
                  setArchiveFilter(event.target.value);
                  setArchivePage(0);
                }}
                onKeyDown={(event) => event.stopPropagation()}
                placeholder="Filter by title, author or issue..."
                className="my-1 w-full max-w-full rounded border px-1.5 py-0.5 text-[0.625rem] outline-none focus-visible:ring-1 focus-visible:ring-current"
                style={{ background: 'rgba(0,0,0,0.35)', color: 'inherit', borderColor: 'currentColor' }}
              />
              {filtered.length === 0 && (
                <div className="py-1 text-[0.625rem] opacity-70">No matching articles on this board.</div>
              )}
              {pageFiles.map((file) => {
                const article = articleForId(file.articleId);
                return (
                  <button
                    key={file.articleId ?? file.name}
                    type="button"
                    data-testid="bbs-archive-file"
                    data-article-id={file.articleId}
                    onClick={() => openBoardFile(file)}
                    className="flex w-full max-w-full flex-wrap items-baseline gap-x-2 gap-y-0 rounded px-1 py-0.5 text-left hover:bg-black/30"
                  >
                    <span className="break-all font-bold">{levelText(file.name)}</span>
                    <span className="text-[0.625rem] opacity-70">
                      {file.size} · READ
                      {article ? ` · #${article.issue}.${String(article.number).padStart(2, '0')}` : ''}
                    </span>
                    <span className="block w-full text-[0.625rem] opacity-60">
                      {levelText(file.desc)} — {file.uploader} ({file.date})
                    </span>
                  </button>
                );
              })}
              {pageCount > 1 && (
                <div className="flex flex-wrap items-center gap-1 py-0.5 text-[0.625rem]">
                  <button
                    type="button"
                    data-testid="bbs-archive-prev"
                    disabled={page === 0}
                    onClick={() => setArchivePage(Math.max(0, page - 1))}
                    className="rounded border px-1.5 py-0.5 disabled:opacity-40"
                    style={accentButton}
                  >
                    &lt; PREV
                  </button>
                  <span className="opacity-70">
                    Page {page + 1}/{pageCount}
                  </span>
                  <button
                    type="button"
                    data-testid="bbs-archive-next"
                    disabled={page >= pageCount - 1}
                    onClick={() => setArchivePage(Math.min(pageCount - 1, page + 1))}
                    className="rounded border px-1.5 py-0.5 disabled:opacity-40"
                    style={accentButton}
                  >
                    NEXT &gt;
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {lockedSections.map((section, index) => (
          <div key={`locked-${section.name}-${index}`} className="text-[0.625rem] opacity-60">
            [LOCKED] {section.name} — requires{' '}
            {section.requirement === 'LOD_SECRET_STASH'
              ? '5 LOD downloads'
              : section.requirement === 'MOD_SECRET_STASH'
                ? '5 MOD downloads'
                : section.requirement}
          </div>
        ))}
      </div>
    );
  };

  const continueHidden = () => {
    setHidden(null);
    setView('menu');
    setSession((previous) => ({ ...previous, step: 'menu' }));
  };

  const renderHidden = () => {
    if (!hidden) return null;
    const choiceButton = (label: string, onClick: () => void) => (
      <button
        type="button"
        onClick={onClick}
        className="w-full rounded border px-2 py-1 text-left hover:opacity-80"
        style={accentButton}
      >
        {label}
      </button>
    );
    return (
      <div className="flex flex-col gap-2">
        <div className="whitespace-pre-wrap break-words text-[0.6875rem] leading-snug">
          {hidden.lines.map((line, index) => (
            <div key={index}>{line}</div>
          ))}
        </div>
        {hidden.kind === 'who' && hidden.step === 0 && (
          <div className="flex flex-col gap-1">
            {choiceButton('[1] Tell the truth', () => handleWhoChoice(1))}
            {choiceButton('[2] Lie about your source', () => handleWhoChoice(2))}
            {choiceButton('[3] Stay silent', () => handleWhoChoice(3))}
          </div>
        )}
        {hidden.kind === 'chat' && hidden.step === 0 && (
          <div className="flex flex-col gap-1">
            {choiceButton('[1] Ask about elite access', () => handleChatChoice(1))}
            {choiceButton('[2] Ask about the LOD/MOD war', () => handleChatChoice(2))}
            {choiceButton('[3] Request file access', () => handleChatChoice(3))}
            {choiceButton('[Q] Exit chat', exitChat)}
          </div>
        )}
        {(((hidden.kind === 'who' || hidden.kind === 'chat') && hidden.step === 1) ||
          hidden.kind === 'elite') && (
          <div className="flex flex-col gap-1">{choiceButton('[CONTINUE]', continueHidden)}</div>
        )}
      </div>
    );
  };

  const markBridgeMessageRead = (subject: string) => {
    if (boardNumber !== BRIDGE_BOARD_NUMBER) return;
    const side =
      subject === 'LOD Perspective' ? 'LOD' : subject === 'MOD Response' ? 'MOD' : null;
    if (!side) return;
    const flag = side === 'LOD' ? 'bridgeLodRead' : 'bridgeModRead';
    const before = stateRef.current;
    const after = emitLore({ type: 'bbs:bridge-side-read', side });
    if (after.lore?.flags?.[flag] === true && before.lore?.flags?.[flag] !== true) {
      addTranscript(`[BRIDGE] You read the ${side === 'LOD' ? 'LOD perspective' : 'MOD response'}.`);
    }
  };

  const signBridgeCharter = () => {
    const before = stateRef.current;
    const after = emitLore({ type: 'bbs:bridge-sign' });
    const signedNow = after.lore?.flags?.bridgeCharterSigned === true;
    if (signedNow && before.lore?.flags?.bridgeCharterSigned !== true) {
      addTranscript(
        '[BRIDGE] Charter signed — WAR_NEUTRAL recorded. The bridge keeps no ledger; both sides remain open to you.',
      );
    } else if (!signedNow) {
      addTranscript('[BRIDGE] Read both perspectives before signing the charter.');
    }
  };

  const renderMessages = () => {
    if (view === 'threadRead') {
      const thread = (board.threads ?? [])[selectedThread];
      if (!thread) {
        return <div className="text-[0.6875rem] opacity-70">Thread unavailable.</div>;
      }
      return (
        <div className="flex flex-col gap-1">
          <div className="border-b border-current/30 pb-1">
            <div className="font-bold">THREAD: {thread.title}</div>
            <div className="text-[0.625rem] opacity-60">{thread.posts.length} posts</div>
          </div>
          {thread.posts.map((post, index) => (
            <div
              key={`${post.from}-${post.date}-${index}`}
              className="border-l-2 border-current/20 pl-2"
            >
              <div className="text-[0.6875rem]">
                <span className="font-bold">From {post.from}</span>
                <span className="opacity-60"> · {post.date}</span>
              </div>
              <div className="whitespace-pre-wrap break-words text-[0.6875rem] leading-snug">
                {post.body.join('\n')}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              setSelectedThread(-1);
              setView('messages');
            }}
            className="mt-1 rounded border px-1.5 py-0.5 text-left hover:opacity-80"
            style={accentButton}
          >
            [B] BACK TO BOARDS
          </button>
        </div>
      );
    }

    if (selectedMessageBoard < 0) {
      const bridgeLodRead = gameState.lore?.flags?.bridgeLodRead === true;
      const bridgeModRead = gameState.lore?.flags?.bridgeModRead === true;
      return (
        <div className="flex flex-col gap-1">
          <div className="font-bold">MESSAGE BASE</div>
          {boardNumber === BRIDGE_BOARD_NUMBER && (
            <div
              data-testid="bridge-charter-panel"
              className="mb-1 rounded border border-current/30 px-1.5 py-1 text-[0.625rem] leading-snug"
            >
              {bridgeSigned ? (
                <span data-testid="bridge-charter-status">
                  [BRIDGE] Charter signed — WAR_NEUTRAL recorded. Both sides remain open to you.
                </span>
              ) : bridgeLodRead && bridgeModRead ? (
                <div className="flex flex-col gap-1">
                  <span>
                    You have read both perspectives. Sign the charter to register your neutrality.
                  </span>
                  <button
                    type="button"
                    data-testid="bridge-sign-charter"
                    onClick={signBridgeCharter}
                    className="w-full rounded border px-1.5 py-0.5 text-left font-bold hover:opacity-80"
                    style={accentButton}
                  >
                    [SIGN THE BRIDGE CHARTER — STAY UNAFFILIATED]
                  </button>
                </div>
              ) : (
                <span data-testid="bridge-charter-status">
                  Read the LOD Perspective and MOD Response posts in Bridge Talks to sign the bridge
                  charter.
                </span>
              )}
            </div>
          )}
          {messageBoards.map((messageBoard, index) => (
            <button
              key={`${messageBoard.name}-${index}`}
              type="button"
              onClick={() => {
                setSelectedMessageBoard(index);
                setSelectedMessage(-1);
                setView('messageBoard');
              }}
              className="w-full rounded px-1 py-0.5 text-left hover:bg-black/30"
            >
              <span className="font-bold">
                [{index + 1}] {messageBoard.name}
              </span>
              <span className="block text-[0.625rem] opacity-60">
                {messageBoard.description} · {messageBoard.messages.length} messages
              </span>
            </button>
          ))}
          {messageBoards.length === 0 && (
            <div className="text-[0.6875rem] opacity-70">No public message areas.</div>
          )}
          {(board.threads ?? []).length > 0 && (
            <div
              data-testid="bbs-threads"
              className="mt-2 border-t border-current/20 pt-1"
            >
              <div className="font-bold">THREADS</div>
              {(board.threads ?? []).map((thread, index) => {
                const lastPost = thread.posts[thread.posts.length - 1];
                return (
                  <button
                    key={`${thread.title}-${index}`}
                    type="button"
                    onClick={() => {
                      setSelectedThread(index);
                      setView('threadRead');
                    }}
                    className="w-full rounded px-1 py-0.5 text-left hover:bg-black/30"
                  >
                    <span className="font-bold">✉ {thread.title}</span>
                    <span className="block text-[0.625rem] opacity-60">
                      {thread.posts.length} posts · last {lastPost?.date}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    const messageBoard = messageBoards[selectedMessageBoard];
    if (!messageBoard) {
      return <div className="text-[0.6875rem] opacity-70">Message area unavailable.</div>;
    }

    if (selectedMessage < 0) {
      return (
        <div className="flex flex-col gap-1">
          <div className="font-bold">{messageBoard.name}</div>
          <div className="text-[0.625rem] opacity-60">{messageBoard.description}</div>
          {messageBoard.messages.map((message, index) => (
            <button
              key={`${message.subject}-${index}`}
              type="button"
              onClick={() => {
                markBridgeMessageRead(message.subject);
                setSelectedMessage(index);
                setView('messageRead');
              }}
              className="w-full rounded px-1 py-0.5 text-left hover:bg-black/30"
            >
              <span className="font-bold">
                [{index + 1}] {message.subject}
              </span>
              <span className="block text-[0.625rem] opacity-60">
                From {message.from} to {message.to} · {message.date}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setSelectedMessageBoard(-1);
              setView('messages');
            }}
            className="mt-1 rounded border px-1.5 py-0.5 text-left hover:opacity-80"
            style={accentButton}
          >
            [B] BACK TO BOARDS
          </button>
        </div>
      );
    }

    const message = messageBoard.messages[selectedMessage];
    if (!message) {
      return <div className="text-[0.6875rem] opacity-70">Message unavailable.</div>;
    }
    return (
      <div className="flex flex-col gap-1">
        <div className="border-b border-current/30 pb-1 text-[0.6875rem]">
          <div>From: {message.from}</div>
          <div>To: {message.to}</div>
          <div>Date: {message.date}</div>
          <div className="font-bold">Subject: {message.subject}</div>
        </div>
        <div className="whitespace-pre-wrap break-words text-[0.6875rem] leading-snug">
          {message.body.join('\n')}
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedMessage(-1);
            setView('messageBoard');
          }}
          className="mt-1 rounded border px-1.5 py-0.5 text-left hover:opacity-80"
          style={accentButton}
        >
          [B] BACK TO MESSAGES
        </button>
      </div>
    );
  };

  const renderUsers = () => (
    <div className="flex flex-col gap-1">
      <div className="font-bold">USER LIST</div>
      {board.users.map((user, index) => (
        <div key={`${user.handle}-${index}`} className="text-[0.6875rem]">
          <span className="font-bold">[{user.status === 'online' ? 'ONLINE' : '-----'}] {user.handle}</span>
          <span className="block text-[0.625rem] opacity-60">
            {user.location} · calls {user.calls} · last {user.lastCall}
          </span>
        </div>
      ))}
    </div>
  );

  const renderDoors = () => {
    if (door) {
      return (
        <div className="flex min-h-0 flex-col gap-1">
          <div className="flex flex-wrap justify-between gap-2 border-b border-current/30 pb-1">
            <span className="font-bold">{door.game === 'tradewars' ? 'TRADE WARS' : 'LORD'}</span>
            <span className="text-[0.625rem] opacity-70">
              Type END or QUIT to return to the menu.
            </span>
          </div>
          <div className="whitespace-pre-wrap break-words text-[0.6875rem] leading-snug">
            {(door.game === 'tradewars'
              ? formatTradeWars(door.state as TradeWarsState)
              : formatLord(door.state as LordState)
            ).map((line, index) => (
              <div key={index}>{line}</div>
            ))}
          </div>
          <div className="text-[0.625rem] opacity-70">
            {door.game === 'tradewars'
              ? 'Commands: buy <n> · sell <n> · warp <sector> · status · end'
              : 'Commands: forest · attack · run · train · bank deposit <n> · inn · dragon · status · end'}
          </div>
          <div className="max-h-24 overflow-y-auto text-[0.625rem] opacity-80">
            {door.lines.slice(-8).map((line, index) => (
              <div key={index} className="whitespace-pre-wrap break-words">
                {line}
              </div>
            ))}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const command = door.input.trim();
              if (!command) return;
              if (command.toLowerCase() === 'end' || command.toLowerCase() === 'quit') {
                setDoor(null);
                setView('doors');
                setSession((previous) => ({ ...previous, step: 'door' }));
                return;
              }
              if (door.game === 'tradewars') {
                const next = TRADE_WARS.input(door.state as TradeWarsState, command);
                setDoor({
                  ...door,
                  state: next,
                  input: '',
                  lines: [...door.lines.slice(-40), `> ${command}`, ...formatTradeWars(next)],
                });
              } else {
                const next = LORD.input(door.state as LordState, command);
                setDoor({
                  ...door,
                  state: next,
                  input: '',
                  lines: [...door.lines.slice(-40), `> ${command}`, ...formatLord(next)],
                });
              }
            }}
            className="flex flex-wrap gap-1"
          >
            <input
              value={door.input}
              onChange={(event) => setDoor({ ...door, input: event.target.value })}
              placeholder="Command..."
              className="min-w-0 flex-1 bell-terminal-prompt rounded border bg-black/40 px-2 py-1 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 focus-visible:ring-offset-black"
              style={{ color: palette.fg, borderColor: palette.accent }}
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="submit"
              className="rounded border px-2 py-1 hover:opacity-80"
              style={accentButton}
            >
              SEND
            </button>
          </form>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-1">
        <div className="font-bold">DOOR GAMES</div>
        <button
          type="button"
          onClick={() => {
            const state = TRADE_WARS.start();
            setDoor({
              game: 'tradewars',
              state,
              lines: ['TRADE WARS', ...formatTradeWars(state)],
              input: '',
            });
            setView('doorPlay');
            setSession((previous) => ({ ...previous, step: 'door' }));
          }}
          className="w-full rounded px-1 py-0.5 text-left hover:bg-black/30"
        >
          <span className="font-bold">[1] TRADE WARS</span>
          <span className="block text-[0.625rem] opacity-60">
            Buy low, sell high, warp between 60 sectors.
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            const state = LORD.start();
            setDoor({
              game: 'lord',
              state,
              lines: ['LORD', ...formatLord(state)],
              input: '',
            });
            setView('doorPlay');
            setSession((previous) => ({ ...previous, step: 'door' }));
          }}
          className="w-full rounded px-1 py-0.5 text-left hover:bg-black/30"
        >
          <span className="font-bold">[2] LEGEND OF THE RED DRAGON</span>
          <span className="block text-[0.625rem] opacity-60">
            Fight the forest, bank your gold, reach level 12.
          </span>
        </button>
      </div>
    );
  };

  const renderMenu = () => (
    <div className="flex flex-col gap-1">
      <div className="whitespace-pre-wrap break-words text-[0.6875rem] leading-snug">
        {behavior.menu(ctx).map((line, index) => (
          <div key={index}>{line}</div>
        ))}
      </div>
      <div className="text-[0.625rem] opacity-70">
        CALLER: {session.handle || 'NEW'} · {uploadLabel} · ATTEMPTS: {session.attempts}
      </div>
    </div>
  );

  return (
    <section
      className="bell-bbs-screen flex min-h-0 w-full max-w-full flex-1 flex-col overflow-hidden p-2 font-mono text-xs"
      style={rootStyle}
      aria-label="BBS session"
    >
      {monitoredLine && (
        <div
          data-testid="bbs-monitored-warning"
          role="alert"
          className="bell-bbs-alert mb-1 shrink-0 border border-amber-500 px-2 py-1 text-[0.625rem] font-bold text-amber-300"
        >
          [WARNING] MONITORED LINE — WATCHDOG HEAT +15%
        </div>
      )}
      {sessionHeader}
      {transcriptPane}
      {downloadPane}
      <div className={reader && view === 'files'
        ? 'flex min-h-0 flex-1 flex-col overflow-hidden py-1 custom-scrollbar bell-session-scroll bell-session-crt'
        : 'min-h-[120px] flex-1 overflow-y-auto overflow-x-hidden py-1 custom-scrollbar bell-session-scroll bell-session-crt'}
      >
        <div className="bell-session-scanlines" aria-hidden="true" />
        <div className="bell-session-vignette" aria-hidden="true" />
        {hidden ? (
          renderHidden()
        ) : (
          <>
            {view === 'menu' && renderMenu()}
            {view === 'files' && renderFiles()}
            {view === 'messages' && renderMessages()}
            {view === 'messageBoard' && renderMessages()}
            {view === 'messageRead' && renderMessages()}
            {view === 'threadRead' && renderMessages()}
            {view === 'users' && renderUsers()}
            {view === 'doors' && renderDoors()}
            {view === 'doorPlay' && renderDoors()}
          </>
        )}
      </div>
      {loggedIn && (
        <form
          onSubmit={handleCommand}
          className="bell-terminal-prompt-row flex shrink-0 flex-wrap gap-1 border-t border-current/30 pt-1 text-[0.6875rem]"
        >
          <input
            value={commandInput}
            onChange={(event) => setCommandInput(event.target.value)}
            placeholder="Command (1-5, letters, /who, /chat, /elite, about)"
            className="min-w-0 flex-1 bell-terminal-prompt rounded border bg-black/40 px-2 py-0.5 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 focus-visible:ring-offset-black"
            style={{ color: palette.fg, borderColor: palette.accent }}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="submit"
            className="rounded border px-2 py-0.5 hover:opacity-80"
            style={accentButton}
          >
            SEND
          </button>
        </form>
      )}
      {menuBar}
    </section>
  );
};

export default BbsSession;
