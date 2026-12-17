
import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import GameCanvas from './components/GameCanvas';
import MemoryScanner from './components/MemoryScanner';
import HexEditor from './components/HexEditor';
import SystemMonitor from './components/SystemMonitor';
import AITutor from './components/AITutor';
import ScriptTerminal from './components/ScriptTerminal';
import NisargDaemonIntro from './components/NisargDaemonIntro';
import ExploitWorkshop from './components/ExploitWorkshop';
import MissionBriefing from './components/MissionBriefing';
import ContextualSidebar from './components/ContextualSidebar';
import SubliminalText from './components/SubliminalText';
import AgentInterdiction from './components/AgentInterdiction';
import Fuzzer from './components/Fuzzer';
import BSODScreen from './components/BSODScreen';
import AscensionScreen from './components/AscensionScreen';
import { ThemeSelector } from './components/ThemeSelector';
import { GameState } from './types';
import { hydrateGameState } from './src/state/defaults';
import { CURRICULUM } from './levels';
import { SIDE_QUESTS } from './sideQuests';
import { CODEX_ENTRIES } from './constants';
import { synth } from './utils/audioSynth';
import { FeedbackSystem } from './utils/feedbackSystem';
import { DraggableWindow } from './components/common/DraggableWindow';
import { Taskbar } from './components/common/Taskbar';
import { AudioProvider } from './src/audio/AudioProvider';
import { useLineAudio } from './src/hooks/useLineAudio';
import { useWindowManager } from './src/hooks/useWindowManager';
import { usePersistence } from './src/contexts/PersistenceContext';
import DevPanel from './components/dev/DevPanel';
import { applyLoreEvent } from './src/services/loreReducer';
import { applyAttentionDecay, ATTENTION_DECAY_TICK_MS } from './src/telecom/gov/attention';
import { advanceNarrative, NARRATIVE_BEATS, type NarrativeBeat } from './src/services/narrativeEngine';
import { CRYPTO_LABS } from './components/AgentInterdiction/labs';
import { ARCHIVE_MANIFEST } from './src/data/archive/manifest';
import { QUEST_DOC_REWARDS } from './src/data/archive/questRewards';
import { isDocUnlocked } from './src/data/archive/unlocks';
import { getArchiveHint } from './src/data/archive/levelHints';
import { articleForId } from './src/data/archive/phrackIndex';
import { shouldInstallTestHooks } from './src/services/testHooks';
import { missionCardFor } from './src/services/missionCard';
import { loreEventBus, type LoreEvent } from './src/services/loreEventBus';
import {
  enterPostGameHub,
  resolveSignal,
  signalsFor,
  unlockPostGame,
} from './src/services/postGame';
import { BBS_DIRECTORY } from './src/data/telecom/bbsDirectory';
import { X25_DIRECTORY } from './src/data/telecom/x25Directory';
import type { LoreState } from './src/types/lore';
import { OnboardingLayer } from './components/onboarding/OnboardingLayer';
import { FieldManualButton } from './components/onboarding/FieldManual';

// Task 6.4 — the heavy telecom surfaces are split out of the initial payload
// and load on first use. Each target already has a default export, so no
// named-export adapter is required and the public exports stay unchanged.
const PhreakingLab = lazy(() => import('./components/PhreakingLab'));
const ArchiveWindow = lazy(() => import('./components/ArchiveWindow'));
const IRCClient = lazy(() => import('./components/IRCClient'));
const BeatTranscriptPanel = lazy(() => import('./components/BeatTranscriptPanel'));

/**
 * A small, accessible status surface for a lazy boundary. It is fixed (so it
 * cannot shift the 609 px layout while a chunk loads) and never intercepts
 * pointers.
 */
const LazySurfaceFallback: React.FC<{ label: string }> = ({ label }) => (
  <div
    role="status"
    aria-live="polite"
    className="pointer-events-none fixed inset-x-0 top-1/2 z-[45] flex justify-center px-4"
  >
    <div className="max-w-full border border-green-800 bg-black/95 px-3 py-2 font-mono text-[0.625rem] font-bold uppercase tracking-widest text-green-300">
      Loading {label}…
    </div>
  </div>
);

// Alert Component for Immersion
const TraceWarning = ({ level }: { level: number }) => {
  if (level < 20) return null; // No warning for low trace
  const opacity = Math.min(0.8, level / 100);
  
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] flex flex-col justify-between" style={{ opacity }}>
       {/* Top Warning Bar */}
       <div className="h-2 w-full bg-red-600 shadow-[0_0_20px_#dc2626] animate-pulse"></div>
       
       <div className="absolute top-10 right-10 text-red-500 font-black tracking-widest text-4xl opacity-20 rotate-12 uppercase border-4 border-red-500 p-4">
          Trace Detected
       </div>

       {/* Vignette */}
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_60%,rgba(220,38,38,0.3)_100%)]"></div>

       {/* Scanline pulse */}
       <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0px,transparent_3px,rgba(220,38,38,0.07)_3px,rgba(220,38,38,0.07)_4px)] animate-pulse motion-reduce:animate-none"></div>

       {/* Corner targeting reticles */}
       {(['top-4 left-4', 'top-4 right-4 rotate-90', 'bottom-4 right-4 rotate-180', 'bottom-4 left-4 -rotate-90'] as const).map((pos) => (
         <svg key={pos} aria-hidden="true" className={`absolute ${pos} h-10 w-10 text-red-500`} viewBox="0 0 40 40">
           <path d="M2 16 V2 H16" fill="none" stroke="currentColor" strokeWidth="2" />
           <path d="M8 12 V8 H12" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
         </svg>
       ))}

       {/* Bottom Warning Bar */}
       <div className="h-2 w-full bg-red-600 shadow-[0_0_20px_#dc2626] animate-pulse"></div>
    </div>
  );
};

// Toast Notification
interface Toast {
    id: number;
    text: string;
    type: 'success' | 'info' | 'warn' | 'codex';
    /** When set, the toast opens this document in the Zine Library. */
    docId?: string;
    /**
     * Deprecated with the beat transcript panel (production-gaps item 1):
     * narrative beats surface in the scene panel, not as single-line toasts.
     * The field stays so the toast renderer contract is unchanged.
     */
    narrative?: boolean;
}

// Every hook that can rewrite game state. They are gated by
// shouldInstallTestHooks and cleared when a non-dev, non-webdriver session
// re-runs the effect (HMR).
const MUTATING_TEST_HOOKS = [
  'testSetGameState',
  'testSetLevel',
  'testGoToLevel',
  'testOpenDevSurface',
  'testLoreEvent',
  'testSetLore',
  'testUnlockAllDocs',
  'testAdvanceNarrative',
  'testSaveNow',
  // Exercises the real single-key edit path (FeedbackSystem validation),
  // unlike testSetGameState's object patch (production-gaps item 10).
  'testApplyHack',
] as const;

/**
 * Taskbar indicator for the app-wide held line. It lives in App.tsx (inside
 * AudioProvider) so it outlives every tool window, including the Phreaking Lab.
 * The button is a native focusable control; ids truncate rather than overflow
 * the 609 px layout.
 */
const LineIndicator: React.FC = () => {
  const { isHolding, currentId, lineType, hangUp } = useLineAudio();
  if (!isHolding) return null;

  const label = currentId ?? 'unknown line';

  return (
    <>
      {/* Sits above the 32 px footer and the 40 px window taskbar, so a held
          line never covers the taskbar's restore controls at 609 px. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-12 z-[1600] flex justify-center px-2">
        <div className="pointer-events-auto flex max-w-[calc(100vw-1rem)] flex-wrap items-center justify-center gap-x-3 gap-y-1 border-2 border-green-500 bg-black px-3 py-1.5 font-mono text-[0.625rem] uppercase tracking-wider text-green-300 shadow-[0_0_20px_rgba(0,255,65,0.45)]">
          <span className="font-black tracking-[0.3em] text-green-500">LINE</span>
          <span className="max-w-[45vw] truncate normal-case" title={label}>
            {label}
          </span>
          {lineType && <span className="text-green-600">[{lineType}]</span>}
          <button
            type="button"
            onClick={hangUp}
            onKeyDown={(event) => event.stopPropagation()}
            aria-label={`Hang up held line ${label}`}
            className="border border-green-500 px-2 py-0.5 text-green-300 hover:bg-green-900 hover:text-green-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:ring-offset-1 focus-visible:ring-offset-black"
          >
            HANG UP
          </button>
        </div>
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        Line {label} held{lineType ? `, ${lineType}` : ''}
      </div>
    </>
  );
};

/**
 * Applies one lore event, runs the narrative engine exactly once, and unlocks
 * the post-game when the last level completes.
 *
 * This is the only state transition a lore producer can reach. It is pure, so
 * React StrictMode's double-invoked updater computes the same committed state,
 * and it runs against whatever `prev` is when React flushes the queue — never a
 * snapshot — so it composes with other updates queued in the same tick.
 */
function applyLoreTransition(state: GameState, event: LoreEvent): GameState {
  const next = advanceNarrative(applyLoreEvent(state, event)).state;
  // The ending is never blocked by missing lore: completing level 45 always
  // unlocks the post-game, clean run or not.
  return event.type === 'level:complete' && event.levelId === 45
    ? unlockPostGame(next)
    : next;
}

type PhreakUnlockKey =
  | 'rcmacScriptUnlocked'
  | 'frameTechIDs'
  | 'sacramentoBridgeDialed'
  | 'capnCrunchUnlocked'
  | 'zeroDay2112'
  | 'matrixHardlineUsed';

/** Lena151 milestone discoveries, keyed by the completed side quest id. */
const ARCHIVE_DISCOVERY_REWARDS: Record<
  number,
  { num?: string; note: string; unlockKey?: PhreakUnlockKey }
> = {
  1:  { num: '5169386722', note: 'RECON DROP: PDSLO / House of Files BBS (516-938-6722) uncovered in binary strings!' },
  5:  { num: '4154943716', note: 'RECON DROP: 8BBS (415-494-3716) & TSPS Script Tier Unlocked!' },
  10: { num: '9148331171', note: 'RECON DROP: Sherwood Forest BBS (914-833-1171) found in resource table!' },
  15: { unlockKey: 'frameTechIDs', note: 'INTEL UNLOCKED: Frame Technician IDs recovered from VAULT.EXE!' },
  21: { num: '8003360437', note: 'RECON DROP: Telenet customer-service line, simulated PAD stand-in (800-336-0437), extracted from IAT dump!' },
  22: { num: '8008214559', note: 'RECON DROP: SprintNet fictional PAD stand-in (800-821-4559) uncovered in the redirect thunk table!' },
  30: { num: '8003360149', note: 'RECON DROP: Tymnet local-access line, simulated PAD stand-in (800-336-0149), intercepted in the injected payload strings!' },
  25: { num: '3144320756', note: 'RECON DROP: The Metal Shop BBS (314-432-0756) + RCMAC Tier Unlocked!' },
  39: { num: '2013341507', note: 'ELITE DROP: The Stronghold BBS (201-334-1507) unlocked!' },
};

/**
 * Pure side-quest advance: the next quest, its organic discovery and the lore
 * events for the completed quest. The caller runs the narrative pass inside the
 * functional update; this function never commits state or notifies.
 */
function advanceArchiveState(prev: GameState) {
  const solved = SIDE_QUESTS[prev.sideQuestIndex] || SIDE_QUESTS[0];
  const reward = ARCHIVE_DISCOVERY_REWARDS[solved.id];
  const docReward = QUEST_DOC_REWARDS[solved.id];
  // Capture this before the award is applied: a bonus path (quest 39 after
  // quest 17, or a document already unlocked by a board/chain) must not claim
  // the file is newly recovered (liveplay F21).
  const docAlreadyUnlocked = docReward ? isDocUnlocked(docReward.docId, prev) : false;
  const completedIds = prev.completedSideQuestIds ?? [];
  const alreadyCompleted = completedIds.includes(solved.id);

  // Advance only through the 40 puzzle binaries; lore files (#99-101) stay
  // reachable in the selector but are never the target of "Load Next Binary"
  // (QA N-02: quest 40 used to land on read-only lore 41/43).
  const puzzles = SIDE_QUESTS.filter((quest) => quest.id >= 1 && quest.id <= 40);
  const puzzlePos = puzzles.findIndex((quest) => quest.id === solved.id);
  const nextIndex =
    puzzlePos >= 0
      ? SIDE_QUESTS.findIndex((quest) => quest.id === puzzles[(puzzlePos + 1) % puzzles.length].id)
      : (prev.sideQuestIndex + 1) % SIDE_QUESTS.length;
  const completedCount = alreadyCompleted
    ? prev.lena151ChallengesCompleted || 0
    : Math.min(40, (prev.lena151ChallengesCompleted || 0) + 1);
  const nextUnlocks = { ...(prev.phreakingUnlocks || {}) };
  const nextDiscovered = [...(prev.discoveredBBS || [])];

  // Organic Phreaking / BBS discoveries tied to Lena151 milestones.
  if (!alreadyCompleted && reward?.unlockKey) {
    (nextUnlocks as Record<string, boolean>)[reward.unlockKey] = true;
  }
  if (!alreadyCompleted && reward?.num && !nextDiscovered.includes(reward.num)) {
    nextDiscovered.push(reward.num);
  }

  // Lore first, then push the recovered document into the archive.
  let state: GameState = {
    ...prev,
    sideQuestIndex: nextIndex,
    archiveMemory: SIDE_QUESTS[nextIndex].initialState,
    lena151ChallengesCompleted: completedCount,
    phreakingUnlocks: nextUnlocks,
    discoveredBBS: nextDiscovered,
    ...(!alreadyCompleted && solved.id === 39 ? { archiveTutorial39Completed: true } : {}),
  };
  if (!alreadyCompleted) {
    // Every distinct side quest counts once; only reward quests also unlock a doc.
    state = applyLoreEvent(state, {
      type: 'archive:quest-complete',
      questId: solved.id,
      ...(docReward ? { docId: docReward.docId } : {}),
    });
    if (docReward) {
      state = applyLoreEvent(state, {
        type: 'archive:doc-unlocked',
        docId: docReward.docId,
        source: `quest:${solved.id}`,
      });
    }
  }
  return {
    state,
    solved,
    reward,
    docReward,
    docAlreadyUnlocked,
    completedCount,
    alreadyCompleted,
  };
}

const AppContent: React.FC = () => {
  const windowManager = useWindowManager();
  const persistence = usePersistence();
  const [showIntro, setShowIntro] = useState(true);
  const [showBriefing, setShowBriefing] = useState(false);
  const [isBreaching, setIsBreaching] = useState(false);
  const [isAscended, setIsAscended] = useState(false);
  // Dev-panel jumps open the level directly instead of popping the briefing.
  // The briefing effect consumes the matching level once; the timer clears it
  // when the jump targets the level that is already loaded.
  const suppressBriefingForLevelRef = useRef<number | null>(null);
  const suppressBriefingForLevelOnce = (levelId: number) => {
    suppressBriefingForLevelRef.current = levelId;
    window.setTimeout(() => {
      if (suppressBriefingForLevelRef.current === levelId) {
        suppressBriefingForLevelRef.current = null;
      }
    }, 400);
  };
  // Post-game hub: the menu and its two directory surfaces. These are session
  // UI state; the durable choice lives in `lore.postGame.hubEntered`.
  const [postGameHubOpen, setPostGameHubOpen] = useState(false);
  const [postGameHubView, setPostGameHubView] = useState<'menu' | 'bbs' | 'nua'>('menu');
  const [postGameBadgeDismissed, setPostGameBadgeDismissed] = useState(false);
  // Bumped by the Archive window's "open archive bank" button so the Hex
  // panel switches to the archive bank even when the dialog overlaps it.
  const [archiveBankToken, setArchiveBankToken] = useState(0);
  const prevHealthRef = useRef(100);
  const [shake, setShake] = useState(false);
  const [isStateLoaded, setIsStateLoaded] = useState(false);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);
  // The QA panel is opt-in through the URL. Mutating test hooks are gated
  // separately (dev mode or webdriver) in the test-hook effect below.
  const [isDevMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('dev') === '1';
  });

  // Timer for Interdiction Trigger. One interval owns this ref (see the trace
  // effect below): a second incrementing effect used to double-count it and arm
  // the interdiction at ~31 s instead of after 60 s (QA defect D1).
  const traceTimerRef = useRef(0);
  // The payphone beat is session-scoped: the first time the line opens, the
  // player hears what the phone network is.
  const payphoneBeatShownRef = useRef(false);
  // The hub is a modal surface: remember the door that opened it so Escape or
  // CLOSE can return keyboard focus to the same control.
  const postGameHubRef = useRef<HTMLDivElement | null>(null);
  const postGameHubReturnFocusRef = useRef<HTMLElement | null>(null);
  // Closing the intercept card used to let the same gesture reach the tool tab
  // underneath it. Tool-tab clicks arriving inside this guard window are
  // ignored; the card's own accept path sets the intended tool explicitly.
  const briefingClosedAtRef = useRef(0);
  // A manual reset clears IndexedDB and reloads; the debounced save must not
  // write the old state back in the gap between the clear and the reload.
  const resettingRef = useRef(false);
  // Trailing-throttle save timer. Unlike the old reset-debounce, it is not
  // cancelled on every game tick, so active play and archive work persist.
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Cheat Code Buffer
  const keyBuffer = useRef<string[]>([]);
  // Progressive time-based hint notifications: show each rung at most once per
  // level, and never consume the Tutor's hint ladder behind the player's back.
  const progressiveHintRef = useRef<{ level: number; step: number }>({ level: 0, step: -1 });
  // After the player dismisses the ending overlay (Esc / Return to the Console)
  // the completed level-45 state must not immediately re-open it on the next tick.
  const ascensionDismissedRef = useRef(false);
  
  // Notification System
  const [notifications, setNotifications] = useState<Toast[]>([]);
  const notifIdRef = useRef(0);
  // A toast carrying a docId asks the Archive to open that document. The
  // serial lets the same doc be reopened after the player closes the reader.
  const [archiveDocRequest, setArchiveDocRequest] = useState<{ docId?: string; articleId?: string; serial: number } | null>(null);

  const [gameState, setGameState] = useState<GameState>(() => hydrateGameState({
    platforms: CURRICULUM[0].platforms || [],
    hazards: CURRICULUM[0].hazards || [],
    archiveMemory: SIDE_QUESTS[0].initialState,
    baseAddress: (0x400000 + Math.floor(Math.random() * 0xFFFFF)).toString(16).toUpperCase(),
    phreakingUnlocks: {
      rcmacScriptUnlocked: false,
      frameTechIDs: false,
      sacramentoBridgeDialed: false,
      capnCrunchUnlocked: false,
      zeroDay2112: false,
      matrixHardlineUsed: false,
    },
    levelStartTime: Date.now(),
  }));

  // Hazard ids repeat between levels ("h1"); cooldowns are keyed by
  // `${level}:${hazardId}` in GameState so they cannot bleed across levels.

  // A level's initial health is a reset, not damage. Without this, finishing
  // level 1 at 1000 HP and entering level 2 at 100 HP counted 900 damage and
  // made Ghost Mode unreachable (the damage effect below compares the ref).
  // This effect is declared before the damage effect so it runs first.
  useEffect(() => {
    prevHealthRef.current = gameState.health;
  }, [gameState.level]);

  // Latest committed state for hooks that must read it synchronously (a save
  // issued in the same tick as a mutation must not persist a stale closure).
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  const currentLevel = CURRICULUM.find(l => l.id === gameState.level) || CURRICULUM[0];
  // The card is the level contract: the same view model drives the briefing and
  // the tool the pulsing tab and INITIATE HACK select.
  const missionCard = missionCardFor(currentLevel);

  // Post-game mode starts at the level-45 completion and never ends. Once it is
  // live the Agents are outside their jurisdiction: no trace timer, no
  // interdiction. The hub itself is the set of doors, not a new run.
  const postGame = gameState.lore.postGame;
  const postGameActive = postGame.unlocked;
  const postGameBadgeVisible = postGameActive && !postGame.hubEntered && !postGameBadgeDismissed;
  // The two directories are doors in the hub. They are knowledge surfaces, not
  // dialers: LOAD hands the number to the lab, which still owns the call.
  const bbsDirectory = Object.entries(BBS_DIRECTORY).sort((a, b) =>
    a[1].name.localeCompare(b[1].name),
  );
  const nuaDirectory = Object.entries(X25_DIRECTORY).sort((a, b) =>
    a[1].name.localeCompare(b[1].name),
  );
  const hubDoorClass =
    'w-full border border-green-800 bg-green-950/20 px-3 py-2 text-left text-xs font-bold uppercase tracking-wider text-green-200 transition-colors hover:border-green-500 hover:bg-green-900/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300';

  /** Captures the control that opened the hub so focus can return to it. */
  const rememberPostGameHubTrigger = () => {
    postGameHubReturnFocusRef.current =
      typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  };

  const closePostGameHub = () => {
    setPostGameHubOpen(false);
    const returnTo = postGameHubReturnFocusRef.current;
    postGameHubReturnFocusRef.current = null;
    // The overlay unmounts on this commit; restore on the next task.
    window.setTimeout(() => returnTo?.focus?.(), 0);
  };

  // Level geometry (platforms + hazards/blockers) always comes from the level definition,
  // never from a saved game: a save made before a blocker was fixed would otherwise keep
  // the old, passable geometry forever. Runtime-only gameplay fields still come from the save.
  const levelGeometry = (levelId: number) => {
      const lvl = CURRICULUM.find(l => l.id === levelId) || CURRICULUM[0];
      return { platforms: lvl.platforms || [], hazards: lvl.hazards || [] };
  };

  const clarity = Math.min(1, (gameState.level - 1) / 44);
  const scanOpacity = Math.max(0, 0.4 - (clarity * 0.4));

  const addNotification = (
      text: string,
      type: 'success' | 'info' | 'warn' | 'codex' = 'info',
      docId?: string,
      narrative = false,
  ) => {
      const id = notifIdRef.current++;
      setNotifications(prev => [...prev.slice(-4), { id, text, type, docId, narrative }]);
      setTimeout(() => {
          setNotifications(prev => prev.filter(n => n.id !== id));
      }, 5000);
  };

  // Manual reset: a shared machine needs a way to clear the save
  // without devtools. The header button arms on the first click and wipes on
  // the second; the intro offers the same action before the first level.
  const clearDemoSave = async () => {
      if (!persistence.isWriteLeader) return;
      resettingRef.current = true;
      try {
          await persistence.clearAllData();
          // IRC scrollback/session transcript lives outside GameState.
          window.localStorage.removeItem('matrix-breach:irc-session:v1');
      } catch (e) {
          console.error('reset failed', e);
      }
      window.location.reload();
  };

  const handleResetDemo = () => {
      if (!persistence.isWriteLeader) return;
      if (!resetArmed) {
          setResetArmed(true);
          return;
      }
      setResetArmed(false);
      void clearDemoSave();
  };

  useEffect(() => {
      if (!resetArmed) return;
      const timer = setTimeout(() => setResetArmed(false), 4000);
      return () => clearTimeout(timer);
  }, [resetArmed]);

  // Lore producers (BBS, PAD, archive, lab) emit events onto the shared bus;
  // App is the only place that turns one into state. The functional update
  // composes with every other setGameState queued in the same tick, and the
  // engine runs once on the latest committed prev rather than on a snapshot.
  useEffect(() => {
      return loreEventBus.subscribe((event) => {
          setGameState(prev => applyLoreTransition(prev, event));
      });
  }, []);

  // SPEC §2.8 — network attention decays one point per ten real minutes since
  // the last government probe. A 60 s interval is the cheapest honest clock,
  // and the transition is pure and functional: it reads only `prev` plus the
  // probe counter, so StrictMode and same-tick lore patches cannot corrupt it,
  // and a no-op tick returns the same state (no re-render).
  useEffect(() => {
      const interval = window.setInterval(() => {
          setGameState(prev => applyAttentionDecay(prev, Date.now()));
      }, ATTENTION_DECAY_TICK_MS);
      return () => window.clearInterval(interval);
  }, []);

  // The real completion path: the level-45 objective opens Ascension, and that
  // committed flag is the app's "main game complete" signal. Emitting through
  // the shared bus keeps the unlock inside the same pure transition the test
  // hooks exercise. The reducer and unlock are idempotent, so a StrictMode or
  // repeated emission cannot double-award anything.
  useEffect(() => {
      if (!isAscended) return;
      const current = gameStateRef.current;
      if (current.level !== 45 || current.lore.postGame.unlocked) return;
      loreEventBus.emit({ type: 'level:complete', levelId: 45 });
  }, [isAscended]);

  // Resolution is an act, not a click: the archive read, the board call, the
  // NUA connection and the lab escape set their lore flags on the real
  // surfaces. Folding those flags into the signal list here is what upgrades a
  // signal (and, once every one is answered, the ending) without a second
  // completion checklist.
  useEffect(() => {
      if (!postGameActive) return;
      setGameState(prev => {
          if (!prev.lore.postGame.unlocked) return prev;
          let next = prev;
          for (const signal of signalsFor(prev)) {
              if (signal.resolved) next = resolveSignal(next, signal.id);
          }
          return next;
      });
  }, [postGameActive, gameState.lore]);

  // The Agents do not exist here. The hub is the clean runner's reward: the
  // lore without the threat they skipped, so the trace timer is reset and any
  // late interdiction is dismissed rather than played.
  useEffect(() => {
      if (!postGameActive) return;
      traceTimerRef.current = 0;
      if (gameState.agentInterdictionActive || (gameState.compliance ?? 0) > 0) {
          setGameState(prev => ({
              ...prev,
              agentInterdictionActive: false,
              interdictionStage: 0,
              cryptoInterdictionStage: 0,
              compliance: 0,
          }));
      }
  }, [postGameActive, gameState.agentInterdictionActive, gameState.compliance]);

  // The hub is an aria-modal dialog, so it must behave like one with a
  // keyboard: focus moves inside on open, Tab cycles within it, Escape closes
  // it, and CLOSE/Escape restore focus to the door that opened it.
  useEffect(() => {
      if (!postGameHubOpen) return;
      const dialog = postGameHubRef.current;
      if (!dialog) return;

      const focusableItems = (): HTMLElement[] => {
          const nodes = dialog.querySelectorAll<HTMLElement>(
              'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          );
          const items: HTMLElement[] = [];
          for (let index = 0; index < nodes.length; index += 1) {
              const element = nodes[index];
              if (element.getClientRects().length > 0) items.push(element);
          }
          return items;
      };

      const initial = focusableItems()[0];
      (initial ?? dialog).focus();

      const onHubKeyDown = (event: KeyboardEvent) => {
          if (event.key === 'Escape') {
              event.preventDefault();
              closePostGameHub();
              return;
          }
          if (event.key !== 'Tab') return;
          const items = focusableItems();
          if (items.length === 0) {
              event.preventDefault();
              return;
          }
          const first = items[0];
          const last = items[items.length - 1];
          const active = document.activeElement;
          if (event.shiftKey) {
              if (active === first || !dialog.contains(active)) {
                  event.preventDefault();
                  last.focus();
              }
          } else if (active === last || !dialog.contains(active)) {
              event.preventDefault();
              first.focus();
          }
      };

      document.addEventListener('keydown', onHubKeyDown);
      return () => document.removeEventListener('keydown', onHubKeyDown);
  }, [postGameHubOpen, postGameHubView]);

  // A completed beat queues into the scene panel (production-gaps item 1); the
  // queue itself is derived from committed state by an effect. State updaters
  // are off-limits: StrictMode double-invokes them and a queued beat pushed
  // there would double. The effect diffs the completion list, which also makes
  // it idempotent if the effect itself is ever re-run. Beats already complete
  // in the loaded save are baselined silently when the load finishes.
  const [beatQueue, setBeatQueue] = useState<NarrativeBeat[]>([]);
  const beatQueueRef = useRef(0);
  beatQueueRef.current = beatQueue.length;
  const seenBeatIdsRef = useRef<Set<string> | null>(null);
  useEffect(() => {
      if (!isStateLoaded) return;
      const completed = gameState.lore.completedBeatIds;
      const seen = seenBeatIdsRef.current;
      if (seen === null) {
          seenBeatIdsRef.current = new Set(completed);
          return;
      }
      const newlyCompleted = completed.filter((id) => !seen.has(id));
      seenBeatIdsRef.current = new Set(completed);
      if (newlyCompleted.length === 0) return;
      const newBeats = newlyCompleted
          .map((beatId) => NARRATIVE_BEATS.find((beat) => beat.id === beatId))
          .filter((beat): beat is NarrativeBeat => Boolean(beat));
      if (newBeats.length > 0) {
          setBeatQueue((previous) => [...previous, ...newBeats]);
      }
  }, [gameState.lore.completedBeatIds, isStateLoaded]);

  useEffect(() => {
    const loadState = async () => {
      if (!persistence.isInitialized) return;
      // Dev deep-link reset must wipe the save BEFORE the first load so the
      // old state never renders for a frame (QA N-03).
      let wantsReset = false;
      try {
        const params = new URLSearchParams(window.location.search);
        wantsReset =
          shouldInstallTestHooks(isDevMode, navigator.webdriver === true) &&
          params.get('reset') === '1';
      } catch {
        wantsReset = false;
      }
      try {
        if (wantsReset) {
          resettingRef.current = true;
          await persistence.clearAllData();
        }
        const savedState = wantsReset ? null : await persistence.loadGameState();
        if (savedState) {
          setGameState({ ...savedState, ...levelGeometry(savedState.level) });
          setHasSavedGame(true);
          addNotification('GAME STATE RESTORED', 'info');
        }
        setIsStateLoaded(true);
      } catch (e) {
        console.error('Failed to load game state:', e);
        setIsStateLoaded(true);
      } finally {
        resettingRef.current = false;
      }
    };

    loadState();
  }, [persistence.isInitialized, isDevMode]);

  // Read-only diagnostic: the wiring tests wait for the save to load before
  // asserting that already-completed beats stay silent (the scene-panel
  // baseline is taken at that point).
  useEffect(() => {
    if (typeof window !== 'undefined') (window as any).testStateLoaded = isStateLoaded;
  }, [isStateLoaded]);

  // QA deep link (requires ?dev=1 or webdriver, the same gate as the mutating
  // test hooks):
  //   /?dev=1&reset=1&level=5   wipes the save, then enters level 5.
  // It calls handleHack directly rather than window.testSetLevel so it works in
  // ?dev=1 sessions, but query parameters must never let an ordinary player
  // wipe state or skip levels.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!shouldInstallTestHooks(isDevMode, navigator.webdriver === true)) return;
    const params = new URLSearchParams(window.location.search);
    const wantsReset = params.get('reset') === '1';
    const rawLevel = params.get('level');
    const targetLevel = rawLevel ? parseInt(rawLevel, 10) : NaN;

    const run = async () => {
      // The initial load already cleared the save when reset=1 was present.
      if (Number.isFinite(targetLevel) && targetLevel >= 1 && targetLevel <= 45) {
        handleHack({ level: targetLevel });
      }
    };

    const timer = setTimeout(run, 1200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Trailing-throttle save: schedule at most one timer at a time, write the
  // latest committed state when it fires, and never clear/reschedule the timer
  // on every 40 ms tick (liveplay F22: the old debounce starved during active
  // play). Only the single-writer tab writes the shared save record.
  useEffect(() => {
    if (!isStateLoaded || !persistence.isInitialized || !persistence.isWriteLeader) return;
    if (saveTimerRef.current !== null) return;

    saveTimerRef.current = setTimeout(() => {
      saveTimerRef.current = null;
      if (resettingRef.current || !persistence.isWriteLeader) return;
      persistence.saveGameState(gameStateRef.current).catch((e) => {
        console.error('Failed to save game state:', e);
      });
    }, 1000);
  }, [gameState, isStateLoaded, persistence.isInitialized, persistence.isWriteLeader]);

  // Keep the timer from leaking on unmount without cancelling the pending save
  // on every gameState change.
  useEffect(
    () => () => {
      if (saveTimerRef.current !== null) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    },
    [],
  );

  // Flush the latest state when the tab is hidden or left, while this tab owns
  // the save. The pagehide flush runs before the service releases its lease.
  useEffect(() => {
    if (!isStateLoaded || !persistence.isInitialized || !persistence.isWriteLeader) return;

    const flush = () => {
      if (resettingRef.current) return;
      if (saveTimerRef.current !== null) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      persistence.saveGameState(gameStateRef.current).catch((e) => {
        console.error('Failed to save game state on flush:', e);
      });
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };

    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isStateLoaded, persistence.isInitialized, persistence.isWriteLeader]);

useEffect(() => {
    const onGlobalMove = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (showIntro || showBriefing || isBreaching || isAscended || gameState.agentInterdictionActive || gameState.isGameOver || gameState.bsodActive) return;
      // Reading and phone overlays own the keyboard; gameplay must not move,
      // spend ammo, or take hazard damage behind them (QA M-11).
      if (gameState.isArchiveOpen || gameState.phreakingActive || postGameHubOpen) return;
      // The beat transcript panel owns the keyboard while a scene is up.
      if (beatQueueRef.current > 0) return;

      const keyMap: Record<string, string> = {
        w: 'ArrowUp', W: 'ArrowUp',
        s: 'ArrowDown', S: 'ArrowDown',
        a: 'ArrowLeft', A: 'ArrowLeft',
        d: 'ArrowRight', D: 'ArrowRight',
      };
      const mapped = keyMap[e.key] || e.key;
      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(mapped)) return;

      if (!synth.ctx) synth.init();
      const step = 20;
      setGameState(prev => {
        let { playerX, playerY, ammo } = prev;
        let nextX = playerX;
        let nextY = playerY;
        if (mapped === 'ArrowUp') nextY -= step;
        if (mapped === 'ArrowDown') nextY += step;
        if (mapped === 'ArrowLeft') nextX -= step;
        if (mapped === 'ArrowRight') nextX += step;

        const hitWall = prev.hazards.find(h =>
          h.type === 'firewall' &&
          (prev.level === 4 ? !prev.isAdmin : prev.level === 7 ? prev.doorLocked : true) &&
          nextX < h.x + h.width && nextX + 18 > h.x &&
          nextY < h.y + h.height && nextY + 18 > h.y
        );

        let health = prev.health;
        let nextHazardHitAt: Record<string, number> | undefined;
        if (!hitWall) {
          playerX = Math.max(0, Math.min(800, nextX));
          playerY = Math.max(0, Math.min(400, nextY));
          // Hazard damage is also checked on the destination of a movement
          // step, not only on the 40 ms tick: a fast burst could cross a
          // 100 px hazard between ticks and take no damage (liveplay F5).
          const nowMs = Date.now();
          prev.hazards.forEach(h => {
            if (h.type === 'firewall') return;
            const inside = playerX < h.x + h.width && playerX + 18 > h.x &&
                           playerY < h.y + h.height && playerY + 18 > h.y;
            const key = `${prev.level}:${h.id}`;
            const lastHit = (nextHazardHitAt ?? prev.hazardHitAt ?? {})[key] ?? 0;
            // Level 1's VOID should keep draining health while the player
            // stands in it; it is faster than later hazards so the changed
            // value is obvious to scan.
            const cooldownMs = prev.level === 1 ? 300 : 1200;
            if (inside && nowMs - lastHit >= cooldownMs) {
              nextHazardHitAt = { ...(nextHazardHitAt ?? prev.hazardHitAt ?? {}), [key]: nowMs };
              health = Math.max(0, health - h.damage);
            }
          });
        } else {
          synth.playGlitch();
        }
        if (mapped === ' ' && prev.level === 3) ammo = Math.max(0, ammo - 1);
        return {
          ...prev,
          playerX,
          playerY,
          ammo,
          health,
          ...(nextHazardHitAt ? { hazardHitAt: nextHazardHitAt } : {}),
        };
      });
    };
    window.addEventListener('keydown', onGlobalMove);
    return () => window.removeEventListener('keydown', onGlobalMove);
  }, [showIntro, showBriefing, isBreaching, isAscended, gameState.agentInterdictionActive, gameState.isGameOver, gameState.bsodActive, gameState.isArchiveOpen, gameState.phreakingActive, postGameHubOpen]);



  useEffect(() => {
    if (!persistence.isInitialized || !windowManager.isLoaded) return;

    const autoSaveCallback = async () => {
      try {
        await persistence.createAutoSave(gameState, windowManager.windows);
        console.log('[AUTO-SAVE] State saved at', new Date().toLocaleTimeString());
      } catch (e) {
        console.error('[AUTO-SAVE] Failed:', e);
      }
    };

    persistence.registerAutoSaveCallback(autoSaveCallback);
    persistence.startAutoSave(30000);

    return () => {
      persistence.unregisterAutoSaveCallback(autoSaveCallback);
      persistence.stopAutoSave();
    };
  }, [persistence, gameState, windowManager, persistence.isInitialized, windowManager.isLoaded]);

  // --- TEST HOOKS FOR PLAYWRIGHT E2E TESTING ---
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Read-only diagnostics stay available in every session: they cannot alter
    // game state, and tests/helpers/navigation.helper.ts expects window.gameState.
    (window as any).testGameState = gameState;
    Object.defineProperty(window, 'gameState', {
      get: () => gameStateRef.current,
      configurable: true,
    });
    Object.defineProperty(window, 'testObjectiveComplete', {
      get: () => currentLevel.objective((window as any).testGameState ?? gameStateRef.current),
      configurable: true,
    });
    (window as any).testCurrentLevel = currentLevel;
    // Read-only diagnostic for the post-game gate: the archive dwell counter
    // must stay at zero while the hub is outside the Agents' jurisdiction.
    Object.defineProperty(window, 'testTraceTimer', {
      get: () => traceTimerRef.current,
      configurable: true,
    });

    // Mutating hooks are a console cheat if shipped to players, so only a
    // ?dev=1 session or an automated (webdriver) browser gets them.
    if (!shouldInstallTestHooks(isDevMode, navigator.webdriver === true)) {
      for (const key of MUTATING_TEST_HOOKS) delete (window as any)[key];
      return;
    }

    // Keep the ref truthful for same-tick reads (e.g. testSaveNow) while React
    // still applies the update functionally against the committed state.
    const commitTestState = (updater: (prev: GameState) => GameState) => {
      gameStateRef.current = updater(gameStateRef.current);
      setGameState(prev => updater(prev));
    };

    (window as any).testSetGameState = (updates: Partial<GameState>) => {
      handleHack(updates);
    };
    (window as any).testSetLevel = (level: number) => {
      handleHack({ level });
    };
    // Dev-panel jump: load the target level with the same per-level reset as a
    // real transition, dismiss intro/briefing/overlays, and land straight on
    // the canvas for manual QA.
    (window as any).testGoToLevel = (rawLevel: number) => {
      const targetId = Math.max(1, Math.min(CURRICULUM.length, Math.trunc(Number(rawLevel) || 1)));
      const targetLvl = CURRICULUM.find((candidate) => candidate.id === targetId);
      if (!targetLvl) return;
      suppressBriefingForLevelOnce(targetId);
      const newBase = (0x400000 + Math.floor(Math.random() * 0xFFFFF)).toString(16).toLowerCase();
      setGameState((prev) => {
        const next: GameState = {
          ...prev,
          level: targetId,
          sortValue1: 0,
          sortValue2: 0,
          sortValue3: 0,
          doorLocked: true,
          mutexLocked: true,
          isAdmin: false,
          score: 0,
          ...targetLvl.initialState,
          health: targetLvl.initialState?.health ?? 100,
          playerX: 50,
          playerY: 200,
          baseAddress: targetLvl.initialState?.baseAddress ?? newBase,
          platforms: targetLvl.platforms || [],
          hazards: targetLvl.hazards || [],
          attemptHistory: {
            scannedAddresses: [],
            modifiedKeys: [],
            incorrectAttempts: 0,
            hintsUsed: 0,
          },
          levelStartTime: Date.now(),
          levelSolveTime: 0,
          perfectRun: true,
          isGameOver: false,
          bsodActive: false,
          agentInterdictionActive: false,
          phreakingActive: false,
          isArchiveOpen: false,
          compliance: 0,
        };
        return advanceNarrative(next).state;
      });
      setIsBreaching(false);
      setIsAscended(false);
      setPostGameHubOpen(false);
      setBeatQueue([]);
      setShowIntro(false);
      setShowBriefing(false);
    };
    // Dev-panel surface shortcuts: open the lab/archive even from the intro or
    // briefing, closing the other overlay so the target is actually visible.
    (window as any).testOpenDevSurface = (surface: 'lab' | 'archive') => {
      suppressBriefingForLevelOnce(gameStateRef.current.level);
      setGameState((prev) => ({
        ...prev,
        ...(surface === 'lab'
          ? { phreakingActive: true, isArchiveOpen: false }
          : { isArchiveOpen: true, phreakingActive: false }),
        agentInterdictionActive: false,
        isGameOver: false,
        bsodActive: false,
        compliance: 0,
      }));
      setIsBreaching(false);
      setIsAscended(false);
      setPostGameHubOpen(false);
      setBeatQueue([]);
      setShowIntro(false);
      setShowBriefing(false);
    };
    (window as any).testApplyHack = (key: string, value: any) => {
      handleHack(key, value);
    };

    // --- LORE / NARRATIVE HOOKS (Task 0.5) ---
    (window as any).testLoreEvent = (event: LoreEvent) => {
      // Mirror the prediction for same-tick reads, then emit onto the same bus
      // the real UI uses: App's subscriber owns the committed transition, so
      // this hook exercises the production path instead of a snapshot commit.
      gameStateRef.current = applyLoreTransition(gameStateRef.current, event);
      loreEventBus.emit(event);
    };
    (window as any).testSetLore = (partial: Partial<LoreState>) => {
      // A provided flags/counters replaces that record wholesale; irc/postGame deep-merge.
      commitTestState(prev => ({
        ...prev,
        lore: {
          ...prev.lore,
          ...partial,
          irc: { ...prev.lore.irc, ...(partial.irc ?? {}) },
          postGame: { ...prev.lore.postGame, ...(partial.postGame ?? {}) },
        },
      }));
    };
    (window as any).testUnlockAllDocs = () => {
      const allDocIds = ARCHIVE_MANIFEST.map(doc => doc.id);
      commitTestState(prev => ({
        ...prev,
        lore: {
          ...prev.lore,
          unlockedDocIds: [...allDocIds],
          flags: { ...prev.lore.flags, archiveAllUnlocked: true },
        },
      }));
    };
    (window as any).testAdvanceNarrative = () => {
      // One engine pass per call. The scene panel, if this fires a beat, is
      // queued by the completion-diff effect, never from the hook or a state
      // updater.
      const result = advanceNarrative(gameStateRef.current);
      gameStateRef.current = result.state;
      setGameState(prev => advanceNarrative(prev).state);
      return result;
    };
    // Deterministic tests cannot wait out the 1000 ms save debounce.
    (window as any).testSaveNow = async () => {
      await persistence.saveGameState(gameStateRef.current);
    };
  }, [gameState, currentLevel, isDevMode, persistence]);

  // --- CHECK CODEX UNLOCKS ---
  // Wait for the intro to clear: on a fresh save the eight level-1 entries
  // used to toast behind the boot screen and expire unseen. One summary toast
  // keeps the first-run screen quiet while still reporting the Codex credit.
  useEffect(() => {
      if (showIntro) return;
      const newlyUnlocked = CODEX_ENTRIES.filter(
          entry => gameState.level >= entry.requiredLevel && !gameState.unlockedCodex.includes(entry.id)
      );
      if (newlyUnlocked.length === 0) return;
      setGameState(prev => ({
          ...prev,
          unlockedCodex: [
              ...prev.unlockedCodex,
              ...newlyUnlocked.map(entry => entry.id).filter(id => !prev.unlockedCodex.includes(id)),
          ],
      }));
      addNotification(
          newlyUnlocked.length === 1
              ? `NEW KNOWLEDGE ASSIMILATED: ${newlyUnlocked[0].title}`
              : `NEW KNOWLEDGE ASSIMILATED: ${newlyUnlocked.length} Codex entries`,
          'codex'
      );
      synth.playSuccess();
  }, [gameState.level, gameState.unlockedCodex, showIntro]);
  
  // --- CHECK THEME UNLOCKS ---
  useEffect(() => {
      const unlockedThemes = gameState.unlockedThemes || ['matrix', 'midnight'];
      let newThemes = [...unlockedThemes];
      
      // Unlock Phosphor Green at level 11 (Batch 2 complete)
      if (gameState.level >= 11 && !unlockedThemes.includes('phosphor')) {
          newThemes.push('phosphor');
          addNotification('NEW THEME UNLOCKED: Phosphor Green', 'success');
          synth.playSuccess();
      }
      
      // Unlock Kernel Gold at level 37 (Batch 5 start)
      if (gameState.level >= 37 && !unlockedThemes.includes('kernel_gold')) {
          newThemes.push('kernel_gold');
          addNotification('NEW THEME UNLOCKED: Kernel Gold', 'success');
          synth.playSuccess();
      }
      
      if (newThemes.length !== unlockedThemes.length) {
          setGameState(prev => ({ ...prev, unlockedThemes: newThemes }));
      }
  }, [gameState.level]);
  
  // --- APPLY ACTIVE THEME CSS ---
  useEffect(() => {
      const theme = gameState.activeTheme || 'matrix';
      const themeColors: Record<string, { primary: string; bg: string; accent: string; text: string }> = {
          matrix: { primary: '#00ff00', bg: '#0a0a0a', accent: '#00aa00', text: '#00ff00' },
          midnight: { primary: '#60a5fa', bg: '#0c1323', accent: '#3b82f6', text: '#93c5fd' },
          phosphor: { primary: '#33ff33', bg: '#001100', accent: '#22aa22', text: '#33ff33' },
          kernel_gold: { primary: '#fbbf24', bg: '#1a0f00', accent: '#f59e0b', text: '#fcd34d' }
      };
      
      const colors = themeColors[theme];
      if (colors) {
          document.documentElement.style.setProperty('--theme-primary', colors.primary);
          document.documentElement.style.setProperty('--theme-bg', colors.bg);
          document.documentElement.style.setProperty('--theme-accent', colors.accent);
          document.documentElement.style.setProperty('--theme-text', colors.text);
          document.body.style.backgroundColor = colors.bg;
          document.documentElement.setAttribute('data-theme', theme);
      }
  }, [gameState.activeTheme]);

  // --- GLOBAL KEY LISTENER FOR CHEAT CODES ---
  useEffect(() => {
      const handleGlobalKeys = (e: KeyboardEvent) => {
          // Window shortcuts (Alt + Number)
          if (e.altKey && !e.ctrlKey && !e.shiftKey) {
              const windowShortcuts: Record<string, 'memoryScanner' | 'hexEditor' | 'systemMonitor' | 'exploitWorkshop' | 'fuzzer' | 'ircClient' | 'phreakingLab' | 'aiTutor' | 'archive' | 'scriptTerminal'> = {
                  '1': 'memoryScanner',
                  '2': 'hexEditor',
                  '3': 'systemMonitor',
                  '4': 'exploitWorkshop',
                  '5': 'fuzzer',
                  '6': 'ircClient',
                  '7': 'phreakingLab',
                  '8': 'aiTutor',
                  '9': 'archive',
                  '0': 'scriptTerminal',
              };
              const windowId = windowShortcuts[e.key];
              if (windowId) {
                  e.preventDefault();
                  windowManager.toggleWindow(windowId);
                  return;
              }
          }

          // KONAMI CODE: Up Up Down Down Left Right Left Right B A
          keyBuffer.current = [...keyBuffer.current, e.key].slice(-10);
          const seq = keyBuffer.current.join(',').toLowerCase();
          const konami = "arrowup,arrowup,arrowdown,arrowdown,arrowleft,arrowright,arrowleft,arrowright,b,a";
          
          if (seq === konami) {
              setGameState(prev => ({ ...prev, retroMode: !prev.retroMode }));
              synth.setRetroMode(!gameState.retroMode); // Toggle synth
              synth.playSuccess();
              addNotification("1999 MODE ACTIVATED", 'codex');
              keyBuffer.current = [];
          }

          // Basement Code: 31337
          const simpleSeq = keyBuffer.current.join('');
          if (simpleSeq.includes("31337")) {
              setGameState(prev => ({ ...prev, basementOpen: true }));
              keyBuffer.current = [];
              synth.playSuccess();
              addNotification("ACCESS GRANTED: THE BASEMENT", 'success');
          }
      };
      window.addEventListener('keydown', handleGlobalKeys);
      return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, [gameState.retroMode, windowManager]);

  // --- TRACE TIMER LOGIC ---
  // Exactly one interval increments the dwell counter: one second of Archive
  // time is one trace point, and the interdiction arms only after the full
  // >60 s dwell. (A second incrementing effect made this fire at ~31 s — D1.)
  useEffect(() => {
      const timer = setInterval(() => {
          const agentsAsleep = postGameActive || gameState.agentInterdictionCompleted;
          if (gameState.isArchiveOpen && !gameState.agentInterdictionActive && !agentsAsleep) {
              traceTimerRef.current += 1;
              if (traceTimerRef.current > 60) {
                  traceTimerRef.current = 0;
                  setGameState(prev => ({ ...prev, agentInterdictionActive: true, isArchiveOpen: false }));
                  synth.playGlitch(); // Jumpscare audio
              }
          } else {
              // Cool down trace if not in archive
              if (traceTimerRef.current > 0) traceTimerRef.current -= 0.5;
          }
      }, 1000);
      return () => clearInterval(timer);
  }, [gameState.isArchiveOpen, gameState.agentInterdictionActive, gameState.agentInterdictionCompleted, postGameActive]);

  // Contextual Hint System - Progressive hints based on time stuck
  useEffect(() => {
      if (showIntro || showBriefing || isBreaching || isAscended || gameState.agentInterdictionActive || gameState.isGameOver) return;
      
      const hintTimer = setInterval(() => {
          const timeStuck = Date.now() - gameState.levelStartTime;
          const previous = progressiveHintRef.current;
          const nextStep = previous.level === gameState.level ? previous.step + 1 : 0;
          if (nextStep >= 3) return;
          const archiveHint = nextStep === 0 ? getArchiveHint(gameState.level, gameState) : null;
          const hint = archiveHint ?? FeedbackSystem.getProgressiveHint(gameState.level, timeStuck, gameState);
          if (hint) {
              progressiveHintRef.current = { level: gameState.level, step: nextStep };
              addNotification(`HINT: ${hint}`, 'info');
          }
      }, 60000); // Check every minute
      
      return () => clearInterval(hintTimer);
  }, [gameState.level, gameState.levelStartTime, showIntro, showBriefing, isBreaching, isAscended, gameState.agentInterdictionActive, gameState.isGameOver]);


  useEffect(() => {
    // Audio: Update background hum based on clarity (Level)
    synth.updateHum(clarity);

    if (gameState.health < prevHealthRef.current) {
        // Capture the delta BEFORE the ref is moved to the new value. The old
        // code read prevHealthRef.current inside the deferred updater below,
        // after the next line had already overwritten it, so the delta was
        // always 0 and damageTakenTotal never moved (liveplay F1: level 1
        // became unpassable once its gate required real damage).
        const healthLost = prevHealthRef.current - gameState.health;
        setShake(true);
        synth.playGlitch(); // Audio Feedback
        setTimeout(() => setShake(false), 500);
        // Track damage for Ghost Mode and level 1's observed-change gate.
        setGameState(prev => ({
            ...prev,
            damageTakenTotal: (prev.damageTakenTotal ?? 0) + healthLost,
        }));
    }
    prevHealthRef.current = gameState.health;
  }, [gameState.health, clarity]);

  useEffect(() => {
     if (showIntro) return;
     if (suppressBriefingForLevelRef.current === gameState.level) {
       suppressBriefingForLevelRef.current = null;
       setShowBriefing(false);
       return;
     }
     setShowBriefing(true);
  }, [showIntro, gameState.level]);

  // Open IRC window the first time the intro is dismissed (restores original always-visible behavior).
  // sessionStorage flag prevents double-open in React StrictMode and on level transitions.
  useEffect(() => {
    if (!showIntro && windowManager.isLoaded) {
      const alreadyOpened = sessionStorage.getItem('irc_opened');
      if (!alreadyOpened) {
        sessionStorage.setItem('irc_opened', '1');
        const ircWin = windowManager.getWindow('ircClient');
        if (ircWin && !ircWin.isVisible) {
          windowManager.toggleWindow('ircClient');
        }
      }
    }
  }, [showIntro, windowManager.isLoaded]);

  useEffect(() => {
    if (showIntro || showBriefing || isBreaching || isAscended || gameState.agentInterdictionActive || gameState.isGameOver || gameState.bsodActive) return;

    const timer = window.setInterval(() => {
      setGameState(prev => {
        if (prev.isGameOver) return prev;
        
        let update: Partial<GameState> = { gameTick: prev.gameTick + 1 };
        
        // Game Over Check
        if (prev.health <= 0) {
            synth.playGlitch();
            return { ...prev, health: 0, isGameOver: true };
        }

        if (currentLevel.update) {
          const levelUpdate = currentLevel.update(prev);
          update = { ...update, ...levelUpdate };
        }

        const onPlatform = prev.platforms.find(p => 
          prev.playerX > p.x && prev.playerX < p.x + p.width && 
          prev.playerY + 18 > p.y && prev.playerY + 18 < p.y + p.height
        );
        
        // --- LEVEL 8 CONVEYOR LOGIC UPDATE ---
        if (onPlatform?.type === 'conveyor') {
           update.playerX = prev.playerX - prev.score; 
        }

        let nextHazardHitAt: Record<string, number> | undefined;
        prev.hazards.forEach(h => {
          if (prev.playerX < h.x + h.width && prev.playerX + 18 > h.x && prev.playerY < h.y + h.height && prev.playerY + 18 > h.y) {
            // Damage calculation. Later hazards tick once every 1.2s; the
            // Level 1 VOID ticks faster so standing in it visibly drains health.
            if (h.type !== 'firewall') {
                const nowMs = Date.now();
                const key = `${prev.level}:${h.id}`;
                const lastHit = (nextHazardHitAt ?? prev.hazardHitAt ?? {})[key] ?? 0;
                const cooldownMs = prev.level === 1 ? 300 : 1200;
                if (nowMs - lastHit >= cooldownMs) {
                    nextHazardHitAt = { ...(nextHazardHitAt ?? prev.hazardHitAt ?? {}), [key]: nowMs };
                    update.health = Math.max(0, (update.health ?? prev.health) - h.damage);
                }
            }
          }
        });
        if (nextHazardHitAt) update.hazardHitAt = nextHazardHitAt;

        const objectiveMet = currentLevel.objective(prev);
        if (objectiveMet) {
          console.log('[OBJECTIVE] ✓ Met for level', prev.level, '| playerX:', prev.playerX, '| Need X > 700');
        } else if (prev.level === 45 && prev.gameTick % 60 === 0) {
          console.log('[OBJECTIVE DEBUG] Level 45 checks:', {
            libcBase: prev.libcBase,
            sortValue1: prev.sortValue1,
            sortValue2: prev.sortValue2,
            eip: prev.eip,
            payload: prev.payload,
            activeROPChain: prev.activeROPChain?.length || 0,
            isAdmin: prev.isAdmin
          });
        }
        
        if (objectiveMet && prev.playerX > 700) {
           console.log('[LEVEL COMPLETE] Triggering breach sequence for level', prev.level);
           // Completion is recorded only here, when the player actually reaches
           // the exit portal (QA N-06); the Debrief stays locked until then.
           const solvedIds = prev.completedLevelIds ?? [];
           if (!solvedIds.includes(prev.level)) {
             update = { ...update, completedLevelIds: [...solvedIds, prev.level] };
           }
           // GHOST MODE CHECK: Level 45 done with 0 damage
           if (prev.level === 45) {
             if (ascensionDismissedRef.current) {
               return { ...prev, ...update };
             }
             if (prev.damageTakenTotal === 0) {
                 // Activate Ghost Mode instead of Ascension immediately
                 update.ghostMode = true; 
                 addNotification("GHOST IN THE MACHINE DETECTED", 'codex');
             }
             setIsAscended(true);
             return { ...prev, ...update };
           }
           setIsBreaching(true);
           return { ...prev, ...update };
        }
        return { ...prev, ...update };
      });
    }, 40);
    return () => clearInterval(timer);
  }, [gameState.level, currentLevel, showIntro, showBriefing, isBreaching, isAscended, gameState.agentInterdictionActive, gameState.isGameOver, gameState.bsodActive]);

  // Cheat code tracker
  const [cheatBuffer, setCheatBuffer] = useState('');

  useEffect(() => {
    const handleLevelJump = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'L') {
        // QA-only shortcut: never let an ordinary session skip the curriculum.
        if (!shouldInstallTestHooks(isDevMode, navigator.webdriver === true)) return;
        e.preventDefault();
        const levelInput = prompt('Jump to level (1-45):');
        if (levelInput) {
          const targetLevel = parseInt(levelInput, 10);
          if (targetLevel >= 1 && targetLevel <= 45) {
            const targetLvl = CURRICULUM.find(l => l.id === targetLevel);
            if (targetLvl) {
              setShowIntro(false);
              setShowBriefing(false);
              setIsBreaching(false);
              const newBase = (0x400000 + Math.floor(Math.random() * 0xFFFFF)).toString(16).toLowerCase();
              // Jumping past level 31 is a level advance for the narrative too.
              // Compose it functionally so a queued lore update survives the jump.
              setGameState(prev => {
                const next: GameState = {
                  ...prev,
                  level: targetLevel,
                  sortValue1: 0,
                  sortValue2: 0,
                  sortValue3: 0,
                  doorLocked: true,
                  mutexLocked: true,
                  isAdmin: false,
                  score: 0,
                  ...targetLvl.initialState,
                  health: targetLvl.initialState?.health ?? 100,
                  playerX: 50,
                  playerY: 200,
                  baseAddress: targetLvl.initialState?.baseAddress ?? newBase,
                  platforms: targetLvl.platforms || [],
                  hazards: targetLvl.hazards || [],
                  attemptHistory: {
                    scannedAddresses: [],
                    modifiedKeys: [],
                    incorrectAttempts: 0,
                    hintsUsed: 0
                  },
                  levelStartTime: Date.now(),
                  levelSolveTime: 0,
                  perfectRun: true,
                  isGameOver: false,
                  bsodActive: false,
                  agentInterdictionActive: false
                };
                return advanceNarrative(next).state;
              });
              console.log(`[LEVEL JUMP] Jumped to level ${targetLevel}: ${targetLvl.title}`);
            }
          }
        }
      }
    };
    window.addEventListener('keydown', handleLevelJump);
    return () => window.removeEventListener('keydown', handleLevelJump);
  }, [isDevMode]);

  // Ascension cheat code: Type "ascension" anywhere (global listener)
  useEffect(() => {
    const handleGlobalCheat = (e: KeyboardEvent) => {
      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        setCheatBuffer(prev => {
          const newBuffer = (prev + e.key.toLowerCase()).slice(-9);
          console.log('[CHEAT] Buffer:', newBuffer);
          if (newBuffer === 'ascension') {
            console.log('[CHEAT] ✓✓✓ ASCENSION TRIGGERED! ✓✓✓');
            setShowIntro(false);
            setShowBriefing(false);
            setIsBreaching(false);
            ascensionDismissedRef.current = false;
            setIsAscended(true);
            synth.playSuccess();
            return '';
          }
          return newBuffer;
        });
      }
    };
    window.addEventListener('keydown', handleGlobalCheat);
    console.log('[CHEAT] Ascension listener registered');
    return () => window.removeEventListener('keydown', handleGlobalCheat);
  }, []);

  useEffect(() => {
    if (isBreaching) {
       synth.playSuccess(); // Audio Feedback on Level Complete
       const t = setTimeout(() => {
          const nextLvlId = gameStateRef.current.level + 1;
          const nextLvlForLog = CURRICULUM.find(l => l.id === nextLvlId);
          console.log('[LEVEL ADVANCE] Current level:', nextLvlId - 1, '→ Next level:', nextLvlId);
          console.log('[LEVEL ADVANCE] Found next level:', nextLvlForLog?.id, nextLvlForLog?.title);
          if (!nextLvlForLog) {
            console.error('[LEVEL ADVANCE] No level found with id:', nextLvlId);
          }
          const newBase = (0x400000 + Math.floor(Math.random() * 0xFFFFF)).toString(16).toLowerCase();
          // Act III opens at level 31; the narrative pass runs on the state as
          // React committed it, so a queued lore update is never overwritten.
          setGameState(prev => {
            const targetId = prev.level + 1;
            const nextLvl = CURRICULUM.find(l => l.id === targetId);
            if (!nextLvl) {
              return { ...prev, isGameOver: true };
            }
            const next: GameState = {
              ...prev,
              level: targetId,
              // Reset level-specific variables that might persist
              sortValue1: 0,
              sortValue2: 0,
              sortValue3: 0,
              doorLocked: true,
              mutexLocked: true,
              isAdmin: false,
              score: 0, // Reset XOR_KEY and other score-based challenges
              // Apply new level's initial state
              ...nextLvl.initialState,
              health: nextLvl.initialState?.health ?? 100,
              playerX: 50,
              playerY: 200,
              baseAddress: nextLvl.initialState?.baseAddress ?? newBase,
              platforms: nextLvl.platforms || [],
              hazards: nextLvl.hazards || [],
              // Reset learning validation for new level
              attemptHistory: {
                  scannedAddresses: [],
                  modifiedKeys: [],
                  incorrectAttempts: 0,
                  hintsUsed: 0
              },
              levelStartTime: Date.now(),
              levelSolveTime: 0,
              perfectRun: true
            };
            return advanceNarrative(next).state;
          });
          setIsBreaching(false);
          setShowBriefing(true);
       }, 2000);
       return () => clearTimeout(t);
    }
  }, [isBreaching]);

  useEffect(() => {
    if (gameState.agentInterdictionActive && (gameState.cryptoInterdictionStage ?? 0) > 0) {
      // Compliance is the CRYPTO track's progress, never the shared stage the
      // old build used (production-gaps item 13). The count comes from the
      // lab data itself so it can never drift from the track.
      const newCompliance = (gameState.cryptoInterdictionStage ?? 0) / CRYPTO_LABS.length;
      if (Math.abs(gameState.compliance - newCompliance) > 0.01) {
        setGameState(prev => ({ ...prev, compliance: newCompliance }));
      }
    }
  }, [gameState.cryptoInterdictionStage, gameState.agentInterdictionActive]);

  /**
   * Real New Game+ (production-gaps item 15): the dream restarts at Level 1
   * while the run's history survives — lore, handle, discoveries, post-game
   * state, achievements, intel and IRC status. The old build just reloaded
   * the page, so the level-45 save came back and no second run existed.
   *
   * Every transient run-state field is reset: a level-45 save made with the
   * archive open, heat accumulated or a buff running must land clean on
   * level 1, never re-open the archive window or carry its heat.
   */
  const beginNewGamePlus = () => {
      const levelOne = CURRICULUM.find((level) => level.id === 1) || CURRICULUM[0];
      ascensionDismissedRef.current = false;
      setIsAscended(false);
      setIsBreaching(false);
      setShowIntro(false);
      setShowBriefing(true);
      setPostGameHubOpen(false);
      setGameState(prev => {
          const next: GameState = {
              ...prev,
              level: 1,
              ...(levelOne.initialState ?? {}),
              platforms: levelOne.platforms || [],
              hazards: levelOne.hazards || [],
              playerX: 50,
              playerY: 200,
              score: 0,
              isAdmin: false,
              doorLocked: true,
              mutexLocked: true,
              isGameOver: false,
              bsodActive: false,
              ghostMode: false,
              damageTakenTotal: 0,
              // Per-run completion/debrief state must not survive into NG+:
              // stale completedLevelIds exposed the prior run's Debrief answers
              // at Level 1 (QA M-19).
              completedLevelIds: [],
              hazardHitAt: {},
              agentInterdictionActive: false,
              interdictionStage: 0,
              cryptoInterdictionStage: 0,
              compliance: 0,
              phreakingActive: false,
              phreakingStage: 0,
              dialBuffer: '',
              activeROPChain: [],
              gadgetDatabase: [],
              // Level-scoped memory fields: the flat run state, not the lore.
              sortValue1: 0,
              sortValue2: 0,
              sortValue3: 0,
              eip: '0x00401000',
              esp: '0xBFFFDC00',
              payload: '',
              pointerChainBase: '00401000',
              // Every level-scoped memory field is cleared so Level 1 cannot
              // read prior-run Node 45 values (libcBase, canary, ROP, etc.).
              libcBase: undefined,
              canaryValue: undefined,
              xorKey: undefined,
              serialInput: undefined,
              debugDetected: false,
              jumpTableCorrupted: false,
              kernelMode: false,
              relroLevel: undefined,
              multiStageStatus: [],
              isNopEnabled: false,
              enemies: [],
              packets: [],
              heap: [],
              stack: [],
              fuzzer: {
                  isRunning: false,
                  casesTested: 0,
                  crashesFound: 0,
                  coverage: 0,
                  mutationRate: 0.1,
                  strategy: 'bitflip',
                  log: ['[FUZZ] Chaos Engine Initialized...'],
              },
              baseAddress: (0x400000 + Math.floor(Math.random() * 0xFFFFF)).toString(16).toUpperCase(),
              // Transient surfaces and telecom run state.
              isArchiveOpen: false,
              archiveMemory: { ...SIDE_QUESTS[0].initialState },
              archivePEState: undefined,
              activeBuff: null,
              watchdogHeat: 0,
              heatReductionMultiplier: 1,
              x25HeatFrozen: false,
              x25FrozenHeatLevel: 0,
              attemptHistory: {
                  scannedAddresses: [],
                  modifiedKeys: [],
                  incorrectAttempts: 0,
                  hintsUsed: 0
              },
              levelStartTime: Date.now(),
              levelSolveTime: 0,
              perfectRun: true,
          };
          return {
              ...next,
              lore: {
                  ...next.lore,
                  counters: {
                      ...next.lore.counters,
                      newGamePlus: (next.lore.counters.newGamePlus ?? 0) + 1,
                  },
              },
          };
      });
      synth.playSuccess();
      addNotification('NEW GAME+ — THE DREAM RESTARTS. YOUR LORE REMAINS.', 'success');
  };

  const handleHack = (keyOrUpdates: string | Partial<GameState>, value?: any) => {
      if (typeof keyOrUpdates !== 'string') {
          // Object patches are composed against whatever React has committed
          // when the queue flushes. Building the next state from gameStateRef
          // here would drop any functional update queued earlier in the same
          // tick (for example the BBS download's watchdogHeat increment).
          setGameState(prev => {
              let merged = { ...prev, ...keyOrUpdates };
              if ('phreakingUnlocks' in keyOrUpdates) {
                  merged.phreakingUnlocks = {
                      ...(prev.phreakingUnlocks || {}),
                      ...(keyOrUpdates.phreakingUnlocks || {}),
                  };
              }
              // When a level change is included, apply the target level's initialState
              // so gadgetDatabase, activeROPChain, and other per-level fields reset correctly.
              if ('level' in keyOrUpdates && typeof keyOrUpdates.level === 'number') {
                  const targetLvl = CURRICULUM.find(l => l.id === keyOrUpdates.level);
                  if (targetLvl?.initialState) {
                      merged = { ...merged, ...targetLvl.initialState };
                  }
                  // Also reset geometry from level definition
                  merged.platforms = targetLvl?.platforms || [];
                  merged.hazards = targetLvl?.hazards || [];
              }
              const targetLevel = CURRICULUM.find(l => l.id === merged.level) || currentLevel;
              const levelUpdate = targetLevel.update ? targetLevel.update(merged) : {};
              const next = { ...merged, ...levelUpdate };
              // Lore and level transitions can make a beat eligible. The engine
              // is pure, so it is safe inside the StrictMode-doubled updater and
              // is applied to the actual prev, not a snapshot.
              return 'lore' in keyOrUpdates || 'level' in keyOrUpdates
                  ? advanceNarrative(next).state
                  : next;
          });
          return;
      }

      const key = keyOrUpdates;

      setGameState(prev => {
          const oldValue = prev[key as keyof GameState];
          
          const updatedAttempts = {
              ...prev.attemptHistory,
              modifiedKeys: [...prev.attemptHistory.modifiedKeys, key]
          };
          
          const gameplayKeys = ['health', 'playerX', 'playerY', 'ammo', 'score', 'isAdmin', 'isNopEnabled',
                                'inventory', 'doorLocked', 'mutexLocked', 'heap', 'stack', 'esp', 'eip',
                                'baseAddress', 'multiStageStatus', 'scriptRunning', 'payload', 'activeROPChain',
                                'luaScript', 'xorKey', 'canaryValue', 'libcBase', 'kernelMode', 'relroLevel',
                                'integrityCheckTimer', 'debugDetected', 'jumpTableCorrupted', 'serialInput', 'sortValue1', 'sortValue2', 'sortValue3', 'pointerChainBase'];
          
          if (key === 'archiveMemory') {
              synth.playScan(1200);
              let valDisplay = "[ARCHIVE_DATA]";
              addNotification(`ARCHIVE PATCH: ${valDisplay}`, 'success');
              return { ...prev, [key]: value, attemptHistory: updatedAttempts };
          }
          
          if (gameplayKeys.includes(key)) {
              const validationResult = FeedbackSystem.validateModification(key, oldValue, value, prev.level, prev);
              const newState = { ...prev, [key]: value };
              const levelUpdate = currentLevel.update ? currentLevel.update(newState) : {};
              const finalState = { ...newState, ...levelUpdate };
              const levelCompleted = currentLevel.objective(finalState);
              
              if (validationResult.success) {
                  synth.playSuccess();
                  addNotification(validationResult.feedback, 'success');

                  const solveTime = levelCompleted ? Date.now() - prev.levelStartTime : 0;

                  // Completion is recorded at the exit portal (QA N-06), never on
                  // the write alone, and never while the BSOD/game-over owns the
                  // screen (QA N-05).
                  return {
                      ...newState,
                      attemptHistory: updatedAttempts,
                      levelSolveTime: levelCompleted ? solveTime : prev.levelSolveTime,
                      perfectRun: prev.perfectRun && validationResult.correctApproach === true
                  };
              } else {
                  synth.playScan(800);

                  const feedbackType = validationResult.feedback.includes('INVALID') ? 'warn' : 'info';
                  // A correct prerequisite write on a multi-stage level is not a
                  // miss: it advances the level and must speak. Warnings that
                  // already fire keep their tone; everything else is informational.
                  const isWarning = feedbackType === 'warn' || key.startsWith('sortValue');
                  // Every gameplay validation speaks: an accepted but non-winning
                  // edit (e.g. Level 1 HEALTH=500) must not be silent (QA N-04).
                  if (validationResult.feedback) {
                      addNotification(validationResult.feedback, isWarning ? 'warn' : 'info');
                  }
                  
                  const failedAttempts = {
                      ...updatedAttempts,
                      incorrectAttempts: updatedAttempts.incorrectAttempts + (validationResult.correctApproach === true ? 0 : 1)
                  };

                  // A hard rejection (level 1's unobserved health edit) must not
                  // apply the write at all: the feedback alone cannot stop the
                  // objective when the value would satisfy it.
                  if (validationResult.reject === true) {
                      return {
                          ...prev,
                          attemptHistory: failedAttempts,
                          perfectRun: prev.perfectRun && validationResult.correctApproach === true
                      };
                  }

                  return { ...newState, attemptHistory: failedAttempts, perfectRun: prev.perfectRun && validationResult.correctApproach === true };
              }
          }
          
          synth.playScan(1200);
          let valDisplay = value === null || value === undefined ? String(value) : value.toString();
          if (typeof value === 'object') valDisplay = "[DATA_STRUCT]";
          if (valDisplay.length > 20) valDisplay = valDisplay.substring(0, 20) + "...";
          // activeTool / monitorTab and the other UI-only transitions are navigation,
          // not memory writes. Reporting them as "PATCH APPLIED" drowned the real
          // feedback in fake patch lines (including one per phreaking keypress).
          const uiOnlyKeys = [
            'fuzzer',
            'bsodActive',
            'chatHistory',
            'activeTool',
            'monitorTab',
            'ircOpen',
            'pendingTool',
            'isArchiveOpen',
            'phreakingActive',
            'dialBuffer',
            'espEnabled',
            'showHitboxes',
            'activeTheme',
            'unlockedThemes',
            'retroMode',
            'interdictionStage',
            'cryptoInterdictionStage',
            'attemptHistory',
            'completedLevelIds'
          ];
          if (!uiOnlyKeys.includes(key)) {
              addNotification(`PATCH APPLIED: ${key.toUpperCase()} -> ${valDisplay}`, 'info');
          }
          // Unlock flags are additive: merge the incoming patch over whatever
          // flags are already committed so a delayed callback (e.g. bridge
          // completion after op-divert) cannot clobber a freshly set flag.
          const nextValue =
              key === 'phreakingUnlocks'
                  ? { ...(prev.phreakingUnlocks || {}), ...((value && typeof value === 'object') ? value : {}) }
                  : value;
          return { ...prev, [key]: nextValue };
      });
  };

  const handleAdvanceArchive = () => {
    // The click previews the same pure transition used for the commit: the
    // notes are just UI, while the committed state is composed functionally
    // from whatever prev React has when the update flushes. Notifications stay
    // outside the updater so StrictMode cannot duplicate them.
    const preview = advanceArchiveState(gameStateRef.current);
    setGameState(prev => advanceNarrative(advanceArchiveState(prev).state).state);

    if (preview.alreadyCompleted) {
      addNotification(
        `BINARY #${preview.solved.id} ALREADY CRACKED (${preview.completedCount}/40) — NO NEW REWARD`,
        'info'
      );
      return;
    }

    if (preview.reward) {
      addNotification(preview.reward.note, 'codex');
    } else if (preview.completedCount >= 40) {
      addNotification(
        'ARCHIVE COMPLETE — ALL 40 PUZZLES CRACKED (40/40). LORE FILES REMAIN IN THE SELECTOR.',
        'codex'
      );
    } else {
      addNotification(
        `CRACKED #${preview.solved.id} (${preview.completedCount}/40) — LOADING NEXT BINARY`,
        'success'
      );
    }

    if (preview.docReward) {
      addNotification(
        preview.docAlreadyUnlocked
          ? `BONUS ROUTE: ${preview.docReward.docId} is already in your library`
          : `DOCUMENT RECOVERED: ${preview.docReward.docId}`,
        preview.docAlreadyUnlocked ? 'codex' : 'success',
        preview.docReward.docId
      );
    }
  };

  /** Opens the Archive on the Zine Library with one recovered document selected. */
  const openArchiveDoc = (docId: string) => {
    setArchiveDocRequest(prev => ({ docId, serial: (prev?.serial ?? 0) + 1 }));
    setGameState(prev => (prev.isArchiveOpen ? prev : { ...prev, isArchiveOpen: true }));
  };

  /**
   * Opens a level History/Debrief article link at its indexed line range.
   * The linked parent issue is granted at the moment the level offers the
   * reading, so a normal save never lands on the locked-route screen (QA M-18 /
   * lore F-13).
   */
  const openArchiveArticle = (articleId: string) => {
    const article = articleForId(articleId);
    setArchiveDocRequest(prev => ({ articleId, serial: (prev?.serial ?? 0) + 1 }));
    setGameState(prev => {
      let next = prev.isArchiveOpen ? prev : { ...prev, isArchiveOpen: true };
      if (article) {
        next = applyLoreTransition(next, {
          type: 'archive:doc-unlocked',
          docId: article.docId,
          source: `level-reading:${articleId}`,
        });
      }
      return next;
    });
  };

  /**
   * The emergency analog line: a diegetic escape route, never a debug shortcut.
   * The first time it opens, the player gets the "leaving through the phone
   * network" beat. Opening the lab never re-arms the interdiction, so the
   * entrance stays usable after `agentInterdictionCompleted`.
   */
  const openPhreakLab = () => {
    if (!payphoneBeatShownRef.current) {
      payphoneBeatShownRef.current = true;
      addNotification(
        'PAYPHONE: you are leaving the simulation through the phone network.',
        'info',
      );
    }
    setGameState(prev => (prev.phreakingActive ? prev : { ...prev, phreakingActive: true }));
  };

  /**
   * The post-game doors. `enterPostGameHub` is the pure transition; the surface
   * is chosen here so App owns navigation. No path may touch `level`, reset a
   * tool, or re-arm the interdiction.
   */
  const routePostGameHub = (signalId?: string) => {
    rememberPostGameHubTrigger();
    const target = signalId
      ? (signalsFor(gameStateRef.current).find((signal) => signal.id === signalId)?.target ??
        gameStateRef.current.lore.postGame.signals.find((signal) => signal.id === signalId)?.target)
      : undefined;

    setGameState(prev => enterPostGameHub(prev, signalId));
    ascensionDismissedRef.current = true;
    setIsAscended(false);
    setPostGameHubOpen(true);
    setPostGameHubView('menu');

    if (target === 'archive') {
      setPostGameHubOpen(false);
      setGameState(prev => ({ ...prev, isArchiveOpen: true }));
    } else if (target === 'interdiction') {
      setPostGameHubOpen(false);
      setGameState(prev => ({ ...prev, phreakingActive: true }));
    } else if (target === 'bbs') {
      setPostGameHubView('bbs');
    } else if (target === 'nua') {
      setPostGameHubView('nua');
    }
  };

  /** The header badge and the Ascension button open the menu, never a corridor. */
  const openPostGameHubMenu = () => {
    rememberPostGameHubTrigger();
    setGameState(prev => enterPostGameHub(prev));
    ascensionDismissedRef.current = true;
    setIsAscended(false);
    setPostGameHubView('menu');
    setPostGameHubOpen(true);
  };

  const openHubSurface = (surface: 'archive' | 'lab' | 'bbs' | 'nua' | 'map') => {
    if (surface === 'archive') {
      setPostGameHubOpen(false);
      setGameState(prev => ({ ...prev, isArchiveOpen: true }));
    } else if (surface === 'lab') {
      setPostGameHubOpen(false);
      setGameState(prev => ({ ...prev, phreakingActive: true }));
    } else if (surface === 'bbs') {
      setPostGameHubView('bbs');
    } else if (surface === 'nua') {
      setPostGameHubView('nua');
    } else {
      setPostGameHubOpen(false);
      ascensionDismissedRef.current = false;
      setIsAscended(true);
    }
  };

  /**
   * Loads a directory number into the Phreaking Lab's dial buffer. The lab is
   * the surface that actually dials; this is navigation, not a free call.
   */
  const loadPostGameNumber = (number: string) => {
    setPostGameHubOpen(false);
    setGameState(prev => ({ ...prev, dialBuffer: number, phreakingActive: true }));
  };

  const handleScan = (addresses: string[]) => {
      setGameState(prev => ({
          ...prev,
          attemptHistory: {
              ...prev.attemptHistory,
              scannedAddresses: [...new Set([...prev.attemptHistory.scannedAddresses, ...addresses])]
          }
      }));
  };

  const handleRestartLevel = () => {
      setGameState(prev => ({
          ...prev,
          ...currentLevel.initialState,
          ...levelGeometry(currentLevel.id),
          health: (currentLevel.initialState?.health !== undefined && currentLevel.initialState.health > 0) ? currentLevel.initialState.health : 100,
          playerX: 50,
          playerY: 200,
          isGameOver: false,
          bsodActive: false,
          levelStartTime: Date.now()
      }));
      synth.init();
  };

  // Movement is owned by the single window keydown listener above;
  // the old root onKeyDown handler doubled every step (liveplay F5).

  const currentFlag = `FLAG{LVL${gameState.level}_${currentLevel.title.replace(/\s+/g, '_').toUpperCase()}_${gameState.baseAddress}}`;

  // Themes are real CSS custom properties (data-theme on the root wrapper); the
  // root filter is now reserved for the AgentInterdiction compliance effect only.
  const THEME_BG: Record<string, string> = {
      matrix: '#050505',
      midnight: '#081120',
      phosphor: '#021002',
      kernel_gold: '#150d02',
  };
  const activeThemeId = gameState.activeTheme || 'matrix';
  const complianceFilter = gameState.compliance > 0
      ? `grayscale(${gameState.compliance * 100}%) brightness(${100 + gameState.compliance * 20}%) hue-rotate(180deg)`
      : '';
  const agentFilterStyle: React.CSSProperties = {
      '--scan-opacity': scanOpacity,
      backgroundColor: THEME_BG[activeThemeId] ?? THEME_BG.matrix,
      filter: complianceFilter || 'none',
      transition: 'filter 1s ease-in-out, background-color 0.4s ease',
  } as React.CSSProperties;

  return (
    <div 
      data-theme={activeThemeId}
      className={`h-screen w-screen flex flex-col bg-[#050505] text-zinc-300 overflow-hidden font-mono focus:outline-none crt ${shake ? 'shake' : ''} ${gameState.retroMode ? 'retro-mode' : ''}`} 
      tabIndex={0}
      style={agentFilterStyle}
      onClick={() => synth.init()} 
    >
      <TraceWarning level={traceTimerRef.current * 1.6} />
      
      {/* GLOBAL NOTIFICATIONS */}
      <div className="fixed bottom-28 right-4 z-[40] flex flex-col gap-2 pointer-events-none max-w-[calc(100vw-2rem)]">
          {notifications.map(n => {
              const glyph = n.type === 'success' ? '>> ' : (n.type === 'codex' ? 'Ω ' : '> ');
              const tone = n.type === 'success' ? 'border-green-500 text-green-400' : (n.type === 'codex' ? 'border-purple-500 text-purple-400' : 'border-blue-500 text-blue-400');
              // Success lines are long and must wrap, never clip mid-sentence: the
              // audit reported ellipsis-cut confirmations on Levels 18/21/22/23.
              const base = `bg-black/80 border-l-4 px-4 py-2 shadow-lg backdrop-blur text-[0.625rem] font-bold uppercase tracking-widest animate-fade-in-up break-words whitespace-normal ${tone}`;
              const docId = n.docId;
              return docId ? (
                  <button
                      key={n.id}
                      type="button"
                      data-testid="document-toast"
                      data-doc-id={docId}
                      title={`Open ${docId} in the Zine Library`}
                      onClick={() => {
                          openArchiveDoc(docId);
                          setNotifications(prev => prev.filter(toast => toast.id !== n.id));
                      }}
                      className={`${base} pointer-events-auto cursor-pointer text-left hover:bg-black/90`}
                  >
                      {glyph} {n.text}
                      <span className="mt-0.5 block text-[0.5rem] font-normal normal-case tracking-normal text-green-200">
                          Click to read the recovered issue
                      </span>
                  </button>
              ) : (
                  <div
                      key={n.id}
                      data-testid={n.narrative ? 'narrative-toast' : undefined}
                      className={base}
                  >
                      {glyph} {n.text}
                  </div>
              );
          })}
      </div>

      {/* BEAT TRANSCRIPT PANEL — one scene at a time from the completion queue.
          It renders only over the game proper: while any work surface is open
          (intro, briefing, breach, interdiction, the lab, the archive, the
          hub, game over) the scene stays queued and surfaces afterwards, so
          the panel can never block or dismiss real UI work. The queue itself
          is untouched — no beat is ever dropped. */}
      {beatQueue.length > 0 &&
        !isAscended &&
        !showIntro &&
        !showBriefing &&
        !isBreaching &&
        !gameState.agentInterdictionActive &&
        !gameState.phreakingActive &&
        !gameState.isArchiveOpen &&
        !postGameHubOpen &&
        !gameState.isGameOver &&
        !gameState.bsodActive && (
        <Suspense fallback={null}>
          <BeatTranscriptPanel
            beat={beatQueue[0]}
            onContinue={() => setBeatQueue((queue) => queue.slice(1))}
          />
        </Suspense>
      )}

      {/* BSOD PRANK (Infinite Loop / Heap Overflow) */}
      {gameState.bsodActive && <BSODScreen onReboot={handleRestartLevel} />}

      {/* GAME OVER (Death) */}
      {gameState.isGameOver && !gameState.bsodActive && <BSODScreen onReboot={handleRestartLevel} />}

      {showIntro && !isAscended && <NisargDaemonIntro
          returning={postGameActive && postGame.cleanAscension}
          hasSave={hasSavedGame}
          onReset={clearDemoSave}
          canReset={persistence.isWriteLeader}
          onStart={() => {
              synth.init();
              synth.playSuccess();
              setShowIntro(false);
          }}
      />}
      
      {showBriefing && !showIntro && !isBreaching && !isAscended && !gameState.agentInterdictionActive && !gameState.isGameOver && !gameState.bsodActive && (
        <MissionBriefing level={currentLevel} card={missionCard} onOpenArticle={openArchiveArticle} onAccept={() => {
            synth.playScan(600);
            // The accept gesture closes the card; any click still in flight
            // must not reach the tool tab that appears underneath it.
            briefingClosedAtRef.current = Date.now();
            setShowBriefing(false);
            handleHack('activeTool', missionCard.intendedTool);
        }} />
      )}
      
      {/* AGENT INTERDICTION OVERLAY (Priority High) */}
      {gameState.agentInterdictionActive && !gameState.phreakingActive && !postGameActive && (
          <div className="relative z-[200]">
             <AgentInterdiction
                gameState={gameState}
                onProgress={(stage, mode) => {
                    // Per-track counters: the two tracks never share a stage
                    // (production-gaps item 13). The crypto stage also lands
                    // in lore counters as the durable compliance record.
                    handleHack(mode === 'CRYPTO' ? 'cryptoInterdictionStage' : 'interdictionStage', stage);
                    if (mode === 'CRYPTO') {
                        loreEventBus.emit({ type: 'interdiction:stage', stage });
                    }
                }}
                onPhone={openPhreakLab}
                onSuccess={() => {
                    setGameState(prev => ({
                        ...prev,
                        agentInterdictionActive: false,
                        interdictionStage: 0,
                        cryptoInterdictionStage: 0,
                        isArchiveOpen: false,
                        compliance: 0,
                        agentInterdictionCompleted: true
                    }));
                    // Completing the correction protocol is the act-2 story
                    // beat and the durable 'complied' outcome; the follower
                    // runs advanceNarrative functionally.
                    // Outcome first: the complete event advances the act-2 beat
                    // and its lines depend on how the interdiction ended.
                    loreEventBus.emit({ type: 'interdiction:outcome', outcome: 'complied' });
                    loreEventBus.emit({ type: 'interdiction:complete' });
                    synth.playSuccess();
                    addNotification("INTERDICTION NEUTRALIZED - PERMANENT EXEMPTION GRANTED", 'success');
                }}
             />
          </div>
      )}

      {/* PHREAKING LAB OVERLAY */}
      {gameState.phreakingActive && (
        <Suspense fallback={<LazySurfaceFallback label="Phreaking Lab" />}>
          <PhreakingLab
             onClose={() => handleHack('phreakingActive', false)}
             onSuccess={() => {
                 // The escape is a diegetic lore transition: the player leaves
                 // the interdiction through the exchange, so the interdiction
                 // is completed (D2 — it can never re-arm), and the story
                 // records the way out on the shared bus. The durable outcome
                 // is 'escaped' only when an interdiction was actually active:
                 // a later visit to the lab is free play, not an escape. Both
                 // lore events run through App's functional subscriber, never
                 // a state snapshot.
                 const wasInterdiction = gameStateRef.current.agentInterdictionActive;
                 // A clean free-play lab escape is not an interdiction: it
                 // closes the lab and records the analog line, but only an
                 // active interdiction completes Act II / records an outcome.
                 // A player whose interdiction was already completed still gets
                 // the Agents' reaction as continuity, never a new Act II beat.
                 const hadInterdiction =
                     wasInterdiction ||
                     gameStateRef.current.agentInterdictionCompleted === true ||
                     gameStateRef.current.lore?.flags?.interdictionComplete === true;
                 setGameState(prev => ({
                     ...prev,
                     phreakingActive: false,
                     agentInterdictionActive: false,
                     ...(hadInterdiction ? { agentInterdictionCompleted: true } : {}),
                     interdictionStage: 0,
                     cryptoInterdictionStage: 0,
                     isArchiveOpen: false,
                     compliance: 0
                 }));
                 loreEventBus.emit({ type: 'phreak:escape', labStage: 3 });
                 if (wasInterdiction) {
                     // Outcome before complete so the act-2 beat reads it.
                     loreEventBus.emit({ type: 'interdiction:outcome', outcome: 'escaped' });
                     loreEventBus.emit({ type: 'interdiction:complete' });
                 }
                 synth.playSuccess();
                 addNotification("ANALOG BYPASS SUCCESSFUL", 'success');
                 if (hadInterdiction) {
                     addNotification(
                         'AGENT SMITH: "The anomaly went out through the exchange. It is using the phone network as a door. Seal every payphone."',
                         'warn'
                     );
                 }
             }}
             gameState={gameState}
             onApplyHack={handleHack}
          />
        </Suspense>
      )}

      {/* SIDE QUEST WINDOW (THE ARCHIVES) */}
      {gameState.isArchiveOpen && !gameState.agentInterdictionActive && !gameState.phreakingActive && (
        <Suspense fallback={<LazySurfaceFallback label="Archive" />}>
         <ArchiveWindow
            gameState={gameState} 
            onClose={() => handleHack('isArchiveOpen', false)} 
            onAdvance={handleAdvanceArchive}
            onSelectQuest={(idx) => setGameState(prev => ({
              ...prev,
              sideQuestIndex: idx,
              archiveMemory: SIDE_QUESTS[idx].initialState
            }))}
            onDocRead={(docId) => {
              const doc = ARCHIVE_MANIFEST.find(d => d.id === docId);
              const event: LoreEvent = {
                type: 'archive:doc-read',
                docId,
                collection: doc?.collection ?? 'UNKNOWN',
                issue: doc?.issue,
              };
              // Functional: a lore event raised while another patch is queued
              // (a download, a level advance) must compose with it.
              setGameState(prev => applyLoreTransition(prev, event));
            }}
            openDocId={archiveDocRequest?.docId ?? null}
            openArticleId={archiveDocRequest?.articleId ?? null}
            openDocToken={archiveDocRequest?.serial}
            onDocOpenHandled={() => setArchiveDocRequest(null)}
            onArchiveUpdate={(patch) => {
              // Real controls inside the archive puzzle apps write the same
              // archiveMemory bank the Hex Editor and Scanner patch.
              setGameState(prev => ({
                ...prev,
                archiveMemory: { ...prev.archiveMemory, ...patch },
              }));
            }}
            elevated={showBriefing}
            onOpenHexBank={() => {
              // Open the floating Hex Editor above the Archive dialog: it is
              // never covered by the dialog, and the bank token puts it on the
              // archive bank (liveplay run 3's reliable Alt+2 route).
              const hexWin = windowManager.getWindow('hexEditor');
              if (hexWin && hexWin.isVisible && !hexWin.isMinimized) {
                windowManager.focusWindow('hexEditor');
              } else {
                windowManager.toggleWindow('hexEditor');
              }
              handleHack({ activeTool: 'hex' });
              setArchiveBankToken((token) => token + 1);
            }}
         />
        </Suspense>
      )}

      {/* SECRET BASEMENT */}
      {gameState.basementOpen && (
          <div className="fixed inset-0 z-[300] bg-[#1a1a1a] flex flex-col items-center justify-center font-mono text-zinc-400 p-8">
              <div className="max-w-4xl w-full border border-zinc-700 bg-black p-8 shadow-2xl relative overflow-hidden">
                  <button onClick={() => handleHack('basementOpen', false)} className="absolute top-4 right-4 text-zinc-600 hover:text-white">X</button>
                  <pre className="text-[0.625rem] leading-[10px] font-bold text-green-700 mb-8 whitespace-pre">
{`
   __   __     ______     ______   __  __     ______    
  /\\ "-.\\ \\   /\\  ___\\   /\\__  _\\ /\\ \\/\\ \\   /\\  ___\\   
  \\ \\ \\-.  \\  \\ \\  __\\   \\/_/\\ \\/ \\ \\ \\_\\ \\  \\ \\___  \\  
   \\ \\_\\\\"\\_\\  \\ \\_____\\    \\ \\_\\  \\ \\_____\\  \\/\\_____\\ 
    \\/_/ \\/_/   \\/_____/     \\/_/   \\/_____/   \\/_____/ 
`}
                  </pre>
                  <h2 className="text-2xl text-white font-bold mb-4">THE BASEMENT</h2>
                  <p className="mb-4">You found the safehouse. Only the old guard knows this frequency.</p>
                  <div className="grid grid-cols-2 gap-8 text-xs">
                      <div className="border border-zinc-800 p-4">
                          <h3 className="text-green-500 font-bold mb-2">CREDITS</h3>
                          <ul className="space-y-1">
                              <li>CODE: RIDPATH</li>
                              <li>LORE: THE MENTOR</li>
                              <li>AUDIO: MA BELL</li>
                              <li>VISUALS: CULT OF THE DEAD COW</li>
                          </ul>
                      </div>
                      <div className="border border-zinc-800 p-4">
                          <h3 className="text-green-500 font-bold mb-2">SUPPLIES</h3>
                          <button onClick={() => { handleHack('health', 9999); synth.playSuccess(); }} className="block w-full text-left hover:bg-zinc-900 px-2 py-1 text-yellow-500">
                             &gt; Refill Health (Pizza)
                          </button>
                          <button onClick={() => { handleHack('ammo', 9999); synth.playSuccess(); }} className="block w-full text-left hover:bg-zinc-900 px-2 py-1 text-yellow-500">
                             &gt; Refill Ammo (Jolt Cola)
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* THE OLD-NETWORK HUB (post-game) */}
      {postGameHubOpen && (
        <div className="fixed inset-0 z-[320] flex items-center justify-center bg-black/90 p-3 sm:p-6 font-mono">
          <div
            data-testid="post-game-hub"
            role="dialog"
            aria-modal="true"
            aria-label="The old network"
            ref={postGameHubRef}
            tabIndex={-1}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto border-2 border-green-700 bg-[#050505] p-4 sm:p-6 text-zinc-300 shadow-[0_0_60px_rgba(0,255,65,0.2)] focus:outline-none"
          >
            <div className="flex items-start justify-between gap-3 border-b border-green-900 pb-3">
              <div>
                <div className="text-lg font-black uppercase tracking-[0.3em] text-green-400">
                  The old network
                </div>
                <div className="mt-1 text-[0.625rem] uppercase tracking-wider text-zinc-500">
                  Outside the Agents' jurisdiction · Level {gameState.level} ·{' '}
                  {postGame.cleanAscension ? 'Clean ascension' : 'Post-game'}
                </div>
              </div>
              <button
                type="button"
                data-testid="hub-close"
                onClick={closePostGameHub}
                className="shrink-0 border border-zinc-700 px-2 py-0.5 text-xs font-bold text-zinc-400 hover:border-zinc-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
              >
                CLOSE
              </button>
            </div>

            {postGameHubView === 'menu' ? (
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  data-testid="hub-archives"
                  aria-label="ARCHIVES"
                  onClick={() => openHubSurface('archive')}
                  className={hubDoorClass}
                >
                  ARCHIVES
                  <span className="mt-0.5 block text-[0.625rem] font-normal normal-case tracking-normal text-zinc-500">
                    The zines you did or did not read.
                  </span>
                </button>
                <button
                  type="button"
                  data-testid="hub-lab"
                  aria-label="PHREAKING LAB"
                  onClick={() => openHubSurface('lab')}
                  className={hubDoorClass}
                >
                  PHREAKING LAB
                  <span className="mt-0.5 block text-[0.625rem] font-normal normal-case tracking-normal text-zinc-500">
                    The payphone, the boxes and the exchange.
                  </span>
                </button>
                <button
                  type="button"
                  data-testid="hub-bbs"
                  aria-label="BBS DIRECTORY"
                  onClick={() => openHubSurface('bbs')}
                  className={hubDoorClass}
                >
                  BBS DIRECTORY
                  <span className="mt-0.5 block text-[0.625rem] font-normal normal-case tracking-normal text-zinc-500">
                    Every board the old network kept.
                  </span>
                </button>
                <button
                  type="button"
                  data-testid="hub-nua"
                  aria-label="X.25 / NUA DIRECTORY"
                  onClick={() => openHubSurface('nua')}
                  className={hubDoorClass}
                >
                  X.25 / NUA DIRECTORY
                  <span className="mt-0.5 block text-[0.625rem] font-normal normal-case tracking-normal text-zinc-500">
                    Packet switches and the hosts behind them.
                  </span>
                </button>
                <button
                  type="button"
                  data-testid="hub-network-map"
                  aria-label="NETWORK MAP"
                  onClick={() => openHubSurface('map')}
                  className={`${hubDoorClass} sm:col-span-2`}
                >
                  NETWORK MAP
                  <span className="mt-0.5 block text-[0.625rem] font-normal normal-case tracking-normal text-zinc-500">
                    Back to the Ascension map and the ringing phone.
                  </span>
                </button>
              </div>
            ) : postGameHubView === 'bbs' ? (
              <div data-testid="hub-bbs-directory-panel" className="mt-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black uppercase tracking-[0.2em] text-green-300">
                    BBS directory
                  </div>
                  <button
                    type="button"
                    data-testid="hub-back"
                    onClick={() => setPostGameHubView('menu')}
                    className="border border-zinc-700 px-2 py-0.5 text-[0.625rem] font-bold uppercase text-zinc-400 hover:border-zinc-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
                  >
                    BACK
                  </button>
                </div>
                <div className="mt-3 space-y-1.5">
                  {bbsDirectory.map(([number, board]) => (
                    <div
                      key={number}
                      className="flex flex-col gap-1 border border-zinc-800 bg-zinc-950/60 px-2 py-1.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-cyan-300">{number}</span>
                        <span className="ml-2 text-xs text-zinc-300">{board.name}</span>
                        <span className="ml-2 text-[0.625rem] text-zinc-500">
                          {board.location}
                        </span>
                      </div>
                      <button
                        type="button"
                        data-testid={`hub-bbs-load-${number}`}
                        onClick={() => loadPostGameNumber(number)}
                        className="shrink-0 border border-green-800 px-2 py-0.5 text-[0.5625rem] font-black uppercase tracking-wider text-green-300 hover:bg-green-900/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
                      >
                        LOAD
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div data-testid="hub-nua-directory-panel" className="mt-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black uppercase tracking-[0.2em] text-amber-300">
                    X.25 / NUA directory
                  </div>
                  <button
                    type="button"
                    data-testid="hub-back"
                    onClick={() => setPostGameHubView('menu')}
                    className="border border-zinc-700 px-2 py-0.5 text-[0.625rem] font-bold uppercase text-zinc-400 hover:border-zinc-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
                  >
                    BACK
                  </button>
                </div>
                <div className="mt-3 space-y-2">
                  {nuaDirectory.map(([number, pad]) => (
                    <div key={number} className="border border-zinc-800 bg-zinc-950/60 px-2 py-1.5">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-amber-300">{number}</span>
                          <span className="ml-2 text-xs text-zinc-300">{pad.name}</span>
                          <span className="ml-2 text-[0.625rem] uppercase text-zinc-500">
                            {pad.network}
                          </span>
                        </div>
                        <button
                          type="button"
                          data-testid={`hub-nua-load-${number}`}
                          onClick={() => loadPostGameNumber(number)}
                          className="shrink-0 border border-cyan-800 px-2 py-0.5 text-[0.5625rem] font-black uppercase tracking-wider text-cyan-300 hover:bg-cyan-900/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                        >
                          LOAD
                        </button>
                      </div>
                      <div className="mt-1 space-y-0.5">
                        {pad.targets.map((host) => (
                          <div key={host.id} className="text-[0.625rem] text-zinc-500">
                            NUA {host.nua} · {host.entity}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 border-t border-green-900 pt-3 text-[0.625rem] uppercase tracking-wider text-zinc-600">
              Any door, several, or none. Nothing here replays a level or wakes an Agent.
            </div>
          </div>
        </div>
      )}

      {isBreaching && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-black">
           {/* Glitch transition background */}
           <div className="absolute inset-0 bg-gradient-to-b from-cyan-950 via-black to-fuchsia-950 animate-pulse opacity-50"></div>
           
           {/* Animated scanlines */}
           <div className="absolute inset-0 bg-[linear-gradient(0deg,transparent_48%,rgba(0,255,255,0.1)_50%,transparent_52%)] bg-[length:100%_4px] animate-scan pointer-events-none"></div>
           
           {/* Chromatic aberration effect */}
           <div className="relative z-10">
             <div aria-hidden="true" className="text-5xl font-black text-cyan-400/80 italic tracking-[0.2em] mb-8 absolute mix-blend-screen" style={{transform: 'translate(-3px, 0)'}}>BREACH_SUCCESS</div>
             <div aria-hidden="true" className="text-5xl font-black text-fuchsia-500/80 italic tracking-[0.2em] mb-8 absolute mix-blend-screen" style={{transform: 'translate(3px, 0)'}}>BREACH_SUCCESS</div>
             <div className="text-5xl font-black text-white italic glitch-text tracking-[0.2em] mb-8 relative">BREACH_SUCCESS</div>
           </div>
           
           <div className="bg-gradient-to-r from-cyan-900/20 via-green-900/20 to-fuchsia-900/20 border-2 border-cyan-500 px-8 py-4 rounded relative overflow-hidden z-10 shadow-[0_0_50px_rgba(0,255,255,0.5)]">
               <div className="absolute top-0 left-0 w-full h-full bg-cyan-500/10 animate-scan"></div>
               <div className="text-[0.625rem] text-cyan-400 font-bold uppercase mb-2 text-center tracking-widest">Capture The Flag</div>
               <div className="text-xl font-mono text-white tracking-widest">{currentFlag}</div>
           </div>
           
           {/* Matrix code rain effect */}
           <div className="text-[0.625rem] text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-green-500 to-fuchsia-500 uppercase mt-8 font-black tracking-widest animate-pulse">
             Establishing Link to Node {gameState.level + 1}...
           </div>
           
           {/* Vector containment ring burst */}
           <svg aria-hidden="true" className="absolute inset-0 m-auto h-[min(80vh,80vw)] w-[min(80vh,80vw)] pointer-events-none" viewBox="0 0 200 200">
             <g className="origin-center animate-[spin_12s_linear_infinite] motion-reduce:animate-none" style={{ transformOrigin: '100px 100px' }}>
               <circle cx="100" cy="100" r="92" fill="none" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="0.6" strokeDasharray="2 6" />
               {Array.from({ length: 12 }).map((_, i) => (
                 <line key={i} x1="100" y1="4" x2="100" y2="12" stroke="#e879f9" strokeWidth="0.8" transform={`rotate(${i * 30} 100 100)`} />
               ))}
             </g>
             <g className="origin-center animate-[spin_18s_linear_infinite_reverse] motion-reduce:animate-none" style={{ transformOrigin: '100px 100px' }}>
               <circle cx="100" cy="100" r="78" fill="none" stroke="#e879f9" strokeOpacity="0.35" strokeWidth="0.5" strokeDasharray="14 4 2 4" />
             </g>
             <circle cx="100" cy="100" r="64" fill="none" stroke="#facc15" strokeOpacity="0.25" strokeWidth="0.4" />
           </svg>
        </div>
      )}

      {isAscended && (
        <AscensionScreen
          gameState={gameState}
          onRestart={beginNewGamePlus}
          onAnswerCall={routePostGameHub}
          onEnterHub={openPostGameHubMenu}
          onDismiss={() => {
            ascensionDismissedRef.current = true;
            setIsAscended(false);
          }}
        />
      )}

      <header className="min-h-14 border-b border-zinc-800 shadow-[inset_0_-1px_0_rgba(255,255,255,0.04)] bg-[#080808] px-3 py-1 sm:px-4 flex items-center justify-between gap-2 z-10 relative flex-wrap">
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
           <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-green-500 shadow-[0_0_6px_#22c55e]" />
           <div className="text-green-500 font-black tracking-wider uppercase italic glitch-text text-base sm:text-lg whitespace-nowrap">{gameState.title}</div>
           <button 
             onClick={() => handleHack('espEnabled', !gameState.espEnabled)}
             className={`text-xs font-bold px-2 py-1 rounded border transition-all uppercase whitespace-nowrap ${gameState.espEnabled ? 'bg-yellow-900/40 text-yellow-500 border-yellow-600' : 'border-zinc-800 text-zinc-600 hover:border-zinc-600'}`}
           >
             {gameState.espEnabled ? 'ESP: ON' : 'ESP: OFF'}
           </button>
           
           <button
             data-tour="archives"
             onClick={() => handleHack('isArchiveOpen', !gameState.isArchiveOpen)}
             className={`text-xs font-bold px-2 py-1 rounded border transition-all uppercase whitespace-nowrap ${gameState.isArchiveOpen ? 'bg-blue-900/40 text-blue-400 border-blue-600 shadow-[0_0_10px_#3b82f6]' : 'border-zinc-800 text-zinc-600 hover:border-zinc-600'}`}
           >
             {gameState.isArchiveOpen ? 'ARCHIVES: OPEN' : 'ARCHIVES: CLOSED'}
           </button>

           <FieldManualButton />

           {/* The emergency line stays reachable once the interdiction is over.
               The accessible name contains the visible payphone label (WCAG
               2.5.3) while keeping the EMERGENCY ANALOG LINE contract the
               players and tests already rely on. It opens the lab without
               re-arming the interdiction. */}
           {!gameState.agentInterdictionActive &&
             !gameState.phreakingActive &&
             (gameState.agentInterdictionCompleted || gameState.lore.act >= 2) && (
               <button
                 type="button"
                 onClick={openPhreakLab}
                 aria-label="PAYPHONE / ANALOG LINE - EMERGENCY ANALOG LINE"
                 title="PAYPHONE / ANALOG LINE"
                 className="text-xs font-bold px-2 py-1 rounded border border-amber-700 text-amber-400 hover:border-amber-400 hover:text-amber-200 transition-all uppercase whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
               >
                 <span aria-hidden="true">☎ </span>PAYPHONE / ANALOG LINE
               </button>
             )}

           {/* The old-network door stays after the hub is entered; the badge is
               only the first invitation and can be dismissed for the session. */}
           {postGameActive && (
             <button
               type="button"
               data-testid="header-old-network"
               onClick={openPostGameHubMenu}
               title="THE OLD NETWORK"
               className="text-xs font-bold px-2 py-1 rounded border border-green-700 text-green-400 hover:border-green-400 hover:text-green-200 transition-all uppercase whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
             >
               OLD NETWORK
             </button>
           )}

           {postGameBadgeVisible && (
             <div
               data-testid="new-signal-badge"
               className="flex items-center border border-green-500 bg-green-950/40 text-green-300"
             >
               <button
                 type="button"
                 onClick={openPostGameHubMenu}
                 className="px-2 py-1 text-xs font-black uppercase tracking-wider hover:bg-green-900/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
               >
                 1 NEW SIGNAL
               </button>
               <button
                 type="button"
                 data-testid="dismiss-signal-badge"
                 aria-label="Dismiss new signal badge"
                 title="Dismiss"
                 onClick={() => setPostGameBadgeDismissed(true)}
                 className="border-l border-green-700 px-1.5 py-1 text-xs font-bold hover:bg-green-900/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
               >
                 ×
               </button>
             </div>
           )}
        </div>
        <div className="flex items-center gap-1 flex-wrap justify-end">
          <ThemeSelector 
            gameState={gameState} 
            onThemeChange={(theme) => setGameState(prev => ({ ...prev, activeTheme: theme }))} 
          />
          {['scanner', 'hex', 'monitor', 'asm', 'scripting', 'tutor', 'fuzzer'].map(tool => (
            <button
              key={tool}
              type="button"
              aria-pressed={gameState.activeTool === tool}
              data-testid={`tool-${tool}`}
              onClick={(event) => {
                event.stopPropagation();
                // Ignore a click arriving while the intercept card is closing
                // (an earlier click-through defect).
                if (Date.now() - briefingClosedAtRef.current < 500) return;
                handleHack('activeTool', tool);
              }}
              className={`text-xs sm:text-sm uppercase font-black px-1.5 sm:px-3 py-1.5 border transition-all relative overflow-hidden group whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:ring-offset-1 focus-visible:ring-offset-black
                ${gameState.activeTool === tool ? 'bg-green-600 text-black border-green-400 shadow-[0_0_15px_rgba(0,255,0,0.4)]' : 'border-zinc-800 text-zinc-600 hover:text-green-400 hover:border-zinc-700'}
                ${missionCard.intendedTool === tool && gameState.activeTool !== tool ? 'animate-pulse border-green-800 text-green-700' : ''}
              `}>
              {missionCard.intendedTool === tool && <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_5px_#22c55e]"></div>}
              {tool === 'asm' ? 'DEBUG/ASM' : tool === 'fuzzer' ? 'FUZZER' : tool}
            </button>
          ))}
          <button
            type="button"
            data-testid="reset-save"
            onClick={handleResetDemo}
            disabled={!persistence.isWriteLeader}
            title={
              persistence.isWriteLeader
                ? 'Clear the saved game and start over'
                : 'Another tab owns the save. Reload after closing it to reset.'
            }
            className={`text-xs font-bold px-2 py-1 rounded border transition-all uppercase whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:opacity-40 disabled:cursor-not-allowed ${
              resetArmed
                ? 'bg-red-900/60 text-red-200 border-red-400 animate-pulse'
                : 'border-red-900/60 text-red-500/80 hover:border-red-500 hover:text-red-300'
            }`}
          >
            {resetArmed ? 'CONFIRM RESET?' : 'RESET SAVE'}
          </button>
        </div>
      </header>

      {/* Single-writer save notice (liveplay F22): a second tab must not
          silently roll the active tab's progress back. */}
      {isStateLoaded && persistence.isInitialized && !persistence.isWriteLeader && (
        <div
          data-testid="readonly-tab-banner"
          role="status"
          className="relative z-[150] shrink-0 border-b border-amber-700 bg-amber-950/90 px-3 py-1.5 font-mono text-xs text-amber-100 flex flex-wrap items-center justify-center gap-2 sm:gap-4"
        >
          <span>
            ANOTHER MATRIX BREACH TAB OWNS THIS SAVE. THIS TAB IS READ-ONLY — PROGRESS HERE WILL NOT BE SAVED.
          </span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="border border-amber-400 px-2 py-0.5 font-black uppercase tracking-wider text-amber-200 hover:bg-amber-800/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            Reload to take over
          </button>
        </div>
      )}

      {/* Two-column from md (768 px), not lg: at 889 px the single-column
          stack pushed the whole tool panel below the fold (liveplay F14). */}
      <main className="flex-1 flex flex-col md:flex-row p-3 pb-24 md:pb-16 lg:p-4 gap-3 lg:gap-4 overflow-y-auto md:overflow-hidden relative z-0">
        
        <ContextualSidebar gameState={gameState} currentLevel={currentLevel} />

        <section className="flex-1 flex flex-col gap-4 min-w-0">
          <div data-tour="game-view" className="h-[50%] min-h-[320px] md:h-[44%] md:min-h-[240px] shrink-0 border border-zinc-900 rounded-xl overflow-hidden shadow-2xl relative">
             <div data-tour="vitals" className="absolute top-2 left-2 z-20 flex flex-col gap-1">
                 <div className="bg-black/80 backdrop-blur px-2 py-1 rounded border border-zinc-800 text-xs font-mono">
                    <span className="text-red-400 font-bold">HP:</span> <span className="text-white">{gameState.health}</span>
                 </div>
                 <div className="bg-black/80 backdrop-blur px-2 py-1 rounded border border-zinc-800 text-xs font-mono">
                    <span className="text-yellow-400 font-bold">AMMO:</span> <span className="text-white">{gameState.ammo}</span>
                 </div>
                 <div className="bg-black/80 backdrop-blur px-2 py-1 rounded border border-zinc-800 text-xs font-mono">
                    <span className="text-cyan-400 font-bold">X:</span> <span className="text-white">{Math.floor(gameState.playerX)}</span>
                 </div>
             </div>
             <GameCanvas
               gameState={gameState}
               onTick={() => {}}
               onFirePlasma={() => {
                 // Firing spends a round. Writing straight to state keeps the
                 // per-shot path quiet, so firing does not spam patch toasts.
                 const next = Math.max(0, (gameState.ammo ?? 0) - 1);
                 setGameState(prev => ({ ...prev, ammo: next }));
                 if (next === 0) {
                   addNotification('PLASMA CELL DEPLETED - AMMO IS A VALUE IN MEMORY, PATCH IT', 'warn');
                 }
               }}
             />
          </div>
          <div className="flex-1 min-h-0 bg-[#080808] border border-zinc-900 rounded-xl overflow-hidden relative shadow-2xl flex flex-col">
            {gameState.activeTool === 'scanner' && <MemoryScanner gameState={gameState} onApplyHack={handleHack} onScan={handleScan} />}
            {gameState.activeTool === 'hex' && <HexEditor gameState={gameState} onApplyHack={handleHack} openArchiveBankToken={archiveBankToken} />}
            {gameState.activeTool === 'monitor' && <SystemMonitor gameState={gameState} onUpdateTab={(t) => handleHack('monitorTab', t)} onApplyHack={handleHack} />}
            {gameState.activeTool === 'tutor' && <AITutor gameState={gameState} challenges={CURRICULUM} onApplyHack={handleHack} onOpenArticle={openArchiveArticle} />}
            {gameState.activeTool === 'scripting' && <ScriptTerminal gameState={gameState} onApplyHack={handleHack} />}
            {gameState.activeTool === 'asm' && <ExploitWorkshop gameState={gameState} onApplyHack={handleHack} />}
            {gameState.activeTool === 'fuzzer' && <Fuzzer gameState={gameState} onApplyHack={handleHack} />}
          </div>
        </section>
      </main>

      {/* DRAGGABLE WINDOWS */}
      <DraggableWindow id="memoryScanner" minWidth={600} minHeight={400}>
        <MemoryScanner gameState={gameState} onApplyHack={handleHack} onScan={handleScan} />
      </DraggableWindow>

      <DraggableWindow id="hexEditor" minWidth={700} minHeight={500}>
        <HexEditor gameState={gameState} onApplyHack={handleHack} openArchiveBankToken={archiveBankToken} />
      </DraggableWindow>

      <DraggableWindow id="systemMonitor" minWidth={600} minHeight={400}>
        <SystemMonitor gameState={gameState} onUpdateTab={(t) => handleHack('monitorTab', t)} onApplyHack={handleHack} />
      </DraggableWindow>

      <DraggableWindow id="exploitWorkshop" minWidth={700} minHeight={600}>
        <ExploitWorkshop gameState={gameState} onApplyHack={handleHack} />
      </DraggableWindow>

      <DraggableWindow id="fuzzer" minWidth={600} minHeight={500}>
        <Fuzzer gameState={gameState} onApplyHack={handleHack} />
      </DraggableWindow>

      {/* IRC Client manages its own fixed position and size - no DraggableWindow wrapper needed */}
      {!showIntro && (
        <Suspense fallback={<LazySurfaceFallback label="IRC client" />}>
          <IRCClient
            gameState={gameState}
            onApplyGameState={(updater) => setGameState(updater)}
            onOpenDoc={openArchiveDoc}
          />
        </Suspense>
      )}

      <DraggableWindow id="aiTutor" minWidth={600} minHeight={400}>
        <AITutor gameState={gameState} challenges={CURRICULUM} onApplyHack={handleHack} onOpenArticle={openArchiveArticle} />
      </DraggableWindow>

      <DraggableWindow id="scriptTerminal" minWidth={600} minHeight={400}>
        <ScriptTerminal gameState={gameState} onApplyHack={handleHack} />
      </DraggableWindow>

      {/* TASKBAR */}
      <Taskbar />
      <LineIndicator />

      {/* DEV PANEL (only with ?dev=1) */}
      {/* ONBOARDING: tour, first-use tips and Field Manual. Read-only on game state. */}
      <OnboardingLayer
        gameState={gameState}
        hardBlocked={
          showIntro ||
          showBriefing ||
          isBreaching ||
          isAscended ||
          !!gameState.agentInterdictionActive ||
          !!gameState.isGameOver ||
          !!gameState.bsodActive ||
          (beatQueue.length > 0 && !gameState.isArchiveOpen && !gameState.phreakingActive && !postGameHubOpen)
        }
        surfaceOpen={!!gameState.isArchiveOpen || !!gameState.phreakingActive || postGameHubOpen}
      />

      {isDevMode && <DevPanel currentLevel={gameState.level} />}

      {/* FOOTER */}
      <footer className="h-8 bg-[#050505] border-t border-zinc-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] tabular-nums px-4 flex items-center justify-between text-xs font-bold text-zinc-400 uppercase z-10 relative">
         <div className="flex gap-6">
             <span className="hover:text-zinc-200 transition-colors cursor-help">
                <SubliminalText text="MEM_USAGE: 45%" altText="EGO_ATTACHMENT: 99%" />
             </span>
             <span className="hover:text-zinc-200 transition-colors cursor-help">
                <SubliminalText text="CPU_LOAD: 12%" altText="THOUGHT_NOISE: 12%" />
             </span>
             <span className="text-zinc-400">SESSION_ID: {String(gameState.baseAddress || '').replace(/^0x/i, '').toUpperCase()}</span>
         </div>
         <div className="flex items-center gap-2">
             <span aria-hidden="true" className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_5px_#22c55e] animate-pulse motion-reduce:animate-none"></span>
             <span className="text-green-500 tracking-wider">
                <SubliminalText text="SECURE_CONNECTION" altText="REALITY_TUNNEL_ACTIVE" />
             </span>
         </div>
      </footer>
    </div>
  );
};

const App: React.FC = () => (
  <AudioProvider>
    <AppContent />
  </AudioProvider>
);

export default App;

