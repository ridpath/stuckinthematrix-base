import React, { useRef, useState, useEffect, useMemo } from 'react';
import { GameState } from '../types';
import { SIDE_QUESTS } from '../sideQuests';
import { synth } from '../utils/audioSynth';
import { QUEST_DOC_REWARDS } from '../src/data/archive/questRewards';
import { isDocUnlocked } from '../src/data/archive/unlocks';
import ArchiveManager from './archive/ArchiveManager';

interface ArchiveWindowProps {
  gameState: GameState;
  onClose: () => void;
  onAdvance: () => void;
  onSelectQuest?: (index: number) => void;
  /** Task 1.3 wires this to the `archive:doc-read` lore event. */
  onDocRead?: (docId: string) => void;
  /** Deep link from a notification: open this document in the Zine Library. */
  openDocId?: string | null;
  /** Deep link from a level History/Debrief panel: open one indexed article. */
  openArticleId?: string | null;
  /** Changes when the same document/article is requested again. */
  openDocToken?: number;
  /** Clears the deep-link request after the manager has selected the document. */
  onDocOpenHandled?: () => void;
  /** Switches to the Hex tool on the archive bank; reachable even when this
   *  dialog sits over the tool panel's own bank toggle. */
  onOpenHexBank?: () => void;
  /** Applies a patch from an archive puzzle app's real controls into
   *  archiveMemory (same memory the Hex Editor/Scanner can patch). */
  onArchiveUpdate?: (patch: Record<string, any>) => void;
  /** Raised above the modal MissionBriefing when opened from its reading link. */
  elevated?: boolean;
}

const ADS = [
  'WIN A FREE 56K MODEM NOW!',
  'CONGRATULATIONS VISITOR #999,999',
  'FREE SHAREWARE FLOPPY INSIDE',
  'DOWNLOAD WINAMP 2.0 SKINZ',
  'TURBO PASCAL 7.0 CHEAT PACK',
  'IRC #UNDERGROUND LIVE NOW',
];

const CLIPPY_QUOTES = [
  "Scan Archive RAM (0x900000+) in Memory Scanner, or switch Hex Editor to BANK: ARCHIVE!",
  'Booleans are 1 (true) or 0 (false) in RAM!',
  'Check System Monitor -> Handles tab for SQ #21 (license.key)!',
  'Watch out—staying in The Archives >60s triggers Agent Interdiction!',
  'XOR encrypted? Try the Programmer Calc in System Monitor.',
  'Read the yellow objective bar above the app to see exact memory targets!',
];

const ARCHIVE_CLUE_HINTS: Record<number, string> = {
  1: 'Intel Clue: Cracking this reveals an old-school BBS number...',
  5: 'Intel Clue: Unlocks an Apple II underground BBS + TSPS access!',
  15: 'Intel Clue: Contains Frame Technician IDs for Phreaking Lab!',
  21: 'Intel Clue: Exposes an X.25 Packet-Switching PAD number!',
  25: 'Intel Clue: Unlocks RCMAC social engineering clearance!',
  39: 'Intel Clue: Grants elite access to The Stronghold BBS!',
};

const ArchiveWindow: React.FC<ArchiveWindowProps> = ({
  gameState,
  onClose,
  onAdvance,
  onSelectQuest,
  onDocRead,
  openDocId,
  openArticleId,
  openDocToken,
  onDocOpenHandled,
  onOpenHexBank,
  onArchiveUpdate,
  elevated,
}) => {
  const [mode, setMode] = useState<'quests' | 'zines'>('quests');
  const currentQuest = SIDE_QUESTS[gameState.sideQuestIndex] || SIDE_QUESTS[0];
  const TargetComponent = currentQuest.component;
  // #99-#101 are read-only lore files whose objective is trivially true:
  // never cover them with the CRACK SUCCESSFUL overlay, or they can't be read.
  const isLoreFile = currentQuest.id >= 99;
  const isComplete = !isLoreFile && currentQuest.objective(gameState);

  // Open to the right of the PE Explorer sidebar so the two do not overlap.
  const [pos, setPos] = useState({ x: 372, y: 72 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const windowRef = useRef<HTMLDivElement | null>(null);
  const celebratedRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [adIndex, setAdIndex] = useState(0);
  const [clippyMsg, setClippyMsg] = useState(CLIPPY_QUOTES[0]);
  const [showClippy, setShowClippy] = useState(true);

  useEffect(() => {
    if (isComplete && celebratedRef.current !== currentQuest.id) {
      celebratedRef.current = currentQuest.id;
      synth.init();
      synth.playSuccess();
    }
  }, [isComplete, currentQuest.id]);

  // A document toast deep-links straight into the library tab. The token makes
  // a repeated request for the same document re-open it.
  useEffect(() => {
    if (openDocId || openArticleId) setMode('zines');
  }, [openDocId, openArticleId, openDocToken]);

  useEffect(() => {
    const interval = setInterval(() => {
      setAdIndex(Math.floor(Math.random() * ADS.length));
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.65) {
        setClippyMsg(CLIPPY_QUOTES[Math.floor(Math.random() * CLIPPY_QUOTES.length)]);
        setShowClippy(true);
      } else {
        setShowClippy(false);
      }
    }, 9000);
    return () => clearInterval(interval);
  }, []);

  // A Win98 window opened at a fixed right-hand offset runs off a 609 px bench.
  // Clamp it into the viewport on mount, on resize, and when the library mode
  // changes the width.
  useEffect(() => {
    const clampToViewport = () => {
      const element = windowRef.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      setPos((previous) => {
        const headerBottom =
          document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
        const maxX = Math.max(8, window.innerWidth - width - 8);
        const maxY = Math.max(8, window.innerHeight - height - 8);
        const minY = Math.min(Math.max(8, headerBottom + 8), maxY);
        const x = Math.min(Math.max(8, previous.x), maxX);
        const y = Math.min(Math.max(minY, previous.y), maxY);
        return x === previous.x && y === previous.y ? previous : { x, y };
      });
    };
    clampToViewport();
    // Re-clamp after the library/reader layout has painted.
    const frame = requestAnimationFrame(clampToViewport);
    window.addEventListener('resize', clampToViewport);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', clampToViewport);
    };
  }, [mode]);

  // Move keyboard focus into the freshly opened window so Tab enters its tabs
  // instead of walking the game controls behind it. Trap Tab inside the
  // dialog, close on Escape, and restore focus to the opener on unmount
  // (QA M-13 / N-18). ArchiveManager's capture-phase Escape handler closes an
  // open reader first and prevents this bubble-phase handler from running.
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    windowRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const root = windowRef.current;
      if (!root) return;
      const focusable = Array.from(
        root.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
        ),
      )
        .map((element) => element as HTMLElement)
        .filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        root.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!active || !root.contains(active)) {
        event.preventDefault();
        first.focus();
        return;
      }
      if (event.shiftKey && (active === first || active === root)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (opener && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const width = windowRef.current?.getBoundingClientRect().width ?? 440;
        const x = Math.max(
          8,
          Math.min(e.clientX - dragStart.current.x, window.innerWidth - width - 8),
        );
        const y = Math.max(
          0,
          Math.min(e.clientY - dragStart.current.y, window.innerHeight - 40),
        );
        setPos({ x, y });
      }
    };
    const handleMouseUp = () => setIsDragging(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // Quest components read their own fields directly. Seed anything missing from the
  // quest's initial state so a fresh archive entry can never throw on undefined.
  const safeMemory = useMemo(() => {
    const base: Record<string, any> = { ...(gameState.archiveMemory || {}) };
    const seed: Record<string, any> = (currentQuest as any).initialState || {};
    for (const m of currentQuest.memoryLayout || []) {
      if (base[m.key] === undefined) {
        base[m.key] = seed[m.key] ?? (m.type === 'bool' ? false : m.type === 'string' ? '' : 0);
      }
    }
    return base;
  }, [gameState.archiveMemory, currentQuest]);

  const clueNote = ARCHIVE_CLUE_HINTS[currentQuest.id];
  const docReward = QUEST_DOC_REWARDS[currentQuest.id];
  const rewardAlreadyUnlocked = docReward ? isDocUnlocked(docReward.docId, gameState) : false;

  const jumpTo = (idx: number) => {
    if (!onSelectQuest) return;
    const wrapped = (idx + SIDE_QUESTS.length) % SIDE_QUESTS.length;
    onSelectQuest(wrapped);
  };

  return (
    <>
    <div
      ref={windowRef}
      data-testid="archive-window"
      role="dialog"
      aria-modal="true"
      aria-label="Archive window"
      tabIndex={-1}
      className={`fixed z-[1800] text-black ${
        mode === 'zines' ? 'w-[min(96vw,1120px)]' : 'w-[min(96vw,440px)]'
      } shadow-[10px_10px_0px_rgba(0,0,0,0.65)] w98-window bg-[#ECE9D8] font-sans flex flex-col select-none focus:outline-none`}
      style={{ left: pos.x, top: pos.y }}
    >
      {/* Win98 Title Bar */}
      <div
        className="bg-gradient-to-r from-[#000080] to-[#1084d0] text-white px-2 py-1 flex justify-between items-center cursor-move select-none"
        onMouseDown={handleMouseDown}
      >
        <div className="flex items-center gap-2 text-xs font-bold truncate pr-2 min-w-0">
          <span className="inline-flex items-center justify-center w-4 h-4 bg-zinc-200 text-[#000080] font-mono text-[0.5625rem] font-black border border-zinc-700 shrink-0">
            {mode === 'zines' ? 'ZIP' : isLoreFile ? 'TXT' : 'EXE'}
          </span>
          <span className="truncate">{mode === 'zines' ? 'ARCHIVE.EXE' : currentQuest.filename}</span>
          <span className="text-[0.625rem] font-normal text-cyan-200 truncate">
            {mode === 'zines' ? '(Zine Library)' : `(${currentQuest.title})`}
          </span>
        </div>

        {/* Section tabs live in the title bar so the quest-mode window keeps
            exactly the height it had before the library existed. */}
        <div
          className="flex items-center gap-1 shrink-0 mr-2"
          onMouseDown={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            aria-pressed={mode === 'quests'}
            onClick={() => setMode('quests')}
            className={`px-1.5 py-[1px] text-[0.5rem] font-bold border ${
              mode === 'quests'
                ? 'bg-[#ECE9D8] text-[#000080] border-t-zinc-700 border-l-zinc-700 border-r-white border-b-white'
                : 'bg-[#c0bca8] text-black border-t-white border-l-white border-r-zinc-800 border-b-zinc-800 hover:bg-white'
            }`}
          >
            QUESTS
          </button>
          <button
            type="button"
            aria-pressed={mode === 'zines'}
            onClick={() => setMode('zines')}
            className={`px-1.5 py-[1px] text-[0.5rem] font-bold border ${
              mode === 'zines'
                ? 'bg-[#ECE9D8] text-[#000080] border-t-zinc-700 border-l-zinc-700 border-r-white border-b-white'
                : 'bg-[#c0bca8] text-black border-t-white border-l-white border-r-zinc-800 border-b-zinc-800 hover:bg-white'
            }`}
          >
            ZINE LIBRARY
          </button>
        </div>

        <button
          onClick={onClose}
          className="bg-[#ECE9D8] text-black w-4 h-4 flex items-center justify-center text-[0.625rem] font-bold border border-t-white border-l-white border-r-zinc-800 border-b-zinc-800 w98-raised leading-none hover:bg-red-600 hover:text-white shrink-0"
        >
          ×
        </button>
      </div>

      {mode === 'zines' && (
        <ArchiveManager
          state={gameState}
          onDocRead={onDocRead}
          openDocId={openDocId}
          openArticleId={openArticleId}
          openDocToken={openDocToken}
          onDocOpenHandled={onDocOpenHandled}
        />
      )}

      {mode === 'quests' && (
        <>
      {/* Win98 Menu + Quest Switcher Bar */}
      <div className="bg-[#ECE9D8] px-2 py-1 text-[0.625rem] flex justify-between items-center border-b border-zinc-400 text-black gap-2">
        <div className="flex items-center gap-1 min-w-0">
          {onSelectQuest ? (
            <>
              <button
                type="button"
                onClick={() => jumpTo(gameState.sideQuestIndex - 1)}
                className="px-1.5 py-0.5 bg-[#ECE9D8] border border-t-white border-l-white border-r-zinc-700 border-b-zinc-700 w98-raised text-[0.5625rem] font-bold active:border-t-zinc-700"
                title="Previous Binary"
              >
                &lt;
              </button>
              <select
                value={gameState.sideQuestIndex}
                onChange={(e) => jumpTo(parseInt(e.target.value, 10))}
                className="bg-white w98-sunken text-[0.5625rem] px-1 py-0.5 max-w-[170px] font-mono"
              >
                {SIDE_QUESTS.map((q, idx) => (
                  <option key={q.id} value={idx}>
                    {q.id >= 99 ? `[LORE] ${q.filename}` : `#${q.id} ${q.filename}`}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => jumpTo(gameState.sideQuestIndex + 1)}
                className="px-1.5 py-0.5 bg-[#ECE9D8] border border-t-white border-l-white border-r-zinc-700 border-b-zinc-700 w98-raised text-[0.5625rem] font-bold active:border-t-zinc-700"
                title="Next Binary"
              >
                &gt;
              </button>
            </>
          ) : (
            <div className="flex gap-3">
              <span className="cursor-pointer hover:bg-[#000080] hover:text-white px-1">File</span>
              <span className="cursor-pointer hover:bg-[#000080] hover:text-white px-1">Debug</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setClippyMsg(CLIPPY_QUOTES[Math.floor(Math.random() * CLIPPY_QUOTES.length)]);
              setShowClippy(true);
            }}
            className="text-[0.5625rem] underline text-[#000080] font-bold"
          >
            Help
          </button>
          <span className="text-[0.5625rem] font-mono text-zinc-700">
            {gameState.lena151ChallengesCompleted || 0}/40
          </span>
        </div>
      </div>

      {/* Objective & Memory Target Hint Bar */}
      <div className="bg-[#FFFFE1] border-b border-zinc-400 px-2.5 py-1.5 text-[0.625rem] text-black space-y-0.5">
        <div className="font-bold text-[#000080]">{currentQuest.description}</div>
        {!isLoreFile && (
          <div data-testid="archive-puzzle-label" className="text-[0.55rem] font-bold uppercase tracking-wide text-amber-800">
            ARCHIVE PUZZLE (simplified training sim) — solve the on-screen control or patch the RAM flag. Not live malware.
          </div>
        )}
        {currentQuest.memoryLayout.length > 0 && (
          <div className="flex flex-wrap gap-1 text-[0.5625rem] font-mono text-zinc-700">
            <span>RAM:</span>
            {currentQuest.memoryLayout.map((m) => (
              <span key={m.key} className="bg-zinc-200 border border-zinc-400 px-1 rounded">
                {m.label} (0x{m.offset.toString(16).toUpperCase()}, {m.type})
              </span>
            ))}
          </div>
        )}
        {clueNote && <div className="text-[0.5625rem] font-bold text-emerald-700">{clueNote}</div>}
        {onOpenHexBank && currentQuest.memoryLayout.length > 0 && (
          <button
            type="button"
            data-testid="archive-open-hex-bank"
            onClick={() => {
              // Move the dialog out of the Hex panel's way; otherwise the
              // bank opens underneath this window and cannot be edited.
              setPos({ x: 8, y: 72 });
              onOpenHexBank();
            }}
            className="mt-1 px-2 py-0.5 bg-[#000080] text-white text-[0.5625rem] font-bold uppercase border border-t-white border-l-white border-r-zinc-800 border-b-zinc-800 w98-raised hover:bg-[#1084d0]"
          >
            Open HEX editor on archive bank (0x900000+)
          </button>
        )}
      </div>

      {/* Target Win98 App */}
      <div className="h-64 relative bg-white w98-sunken m-1 overflow-x-auto overflow-y-hidden max-w-full">
        <TargetComponent state={safeMemory} onUpdate={(patch) => onArchiveUpdate?.(patch)} />

        {isComplete && (
          <div className="absolute inset-0 bg-green-950/75 flex flex-col items-center justify-center backdrop-blur-sm z-50">
            <div className="bg-black border-2 border-green-400 p-4 shadow-[0_0_25px_#22c55e] text-center max-w-xs">
              <div className="text-green-400 font-mono font-black uppercase text-xs mb-1 tracking-widest">
                CRACK SUCCESSFUL!
              </div>
              {(gameState.lena151ChallengesCompleted || 0) >= 40 && (
                <div
                  data-testid="archive-complete"
                  className="mb-2 border border-amber-400 bg-amber-950/60 px-2 py-1 font-mono text-[0.625rem] font-black uppercase tracking-wider text-amber-200"
                >
                  Archive complete — 40/40 puzzles cracked
                </div>
              )}
              {clueNote && (
                <div className="text-[0.5625rem] font-mono text-cyan-300 mb-3">
                  Intel extracted! Check notifications &amp; Phreak Lab!
                </div>
              )}
              {docReward && (
                <div
                  data-testid="document-recovered"
                  className="mb-3 border border-green-500/70 bg-green-950/70 px-2 py-1.5 text-left font-mono"
                >
                  <div className="text-[0.5625rem] font-black uppercase tracking-widest text-green-300">
                    {rewardAlreadyUnlocked
                      ? `ARCHIVE COPY ALREADY PRESENT: ${docReward.docId}`
                      : `DOCUMENT RECOVERED: ${docReward.docId}`}
                  </div>
                  <div className="mt-0.5 text-[0.5rem] leading-snug text-cyan-200">
                    {docReward.note}
                  </div>
                  <div className="mt-0.5 text-[0.5rem] text-green-400">
                    {rewardAlreadyUnlocked
                      ? 'Bonus route — this file is already in the ZINE LIBRARY.'
                      : 'Now readable in the ZINE LIBRARY.'}
                  </div>
                </div>
              )}
              <button
                onClick={onAdvance}
                className="bg-green-500 text-black px-4 py-1.5 text-[0.625rem] font-mono font-black uppercase hover:bg-white transition-colors"
              >
                Load Next Binary &rarr;
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lore File Footer Bar (so #99-#101 remain readable!) */}
      {isLoreFile && (
        <div className="mx-1 mb-1 px-2 py-1 bg-[#ECE9D8] border border-zinc-400 flex justify-between items-center text-[0.5625rem]">
          <span className="font-mono text-zinc-700">READ-ONLY ARCHIVE FILE</span>
          <button
            onClick={() => jumpTo(gameState.sideQuestIndex + 1)}
            className="px-2 py-0.5 bg-[#000080] text-white font-bold text-[0.5625rem]"
          >
            Next File &rarr;
          </button>
        </div>
      )}
        </>
      )}

      {/* 90s Adware Banner */}
      <div className="h-7 bg-black m-1 mb-0 border border-zinc-600 flex items-center justify-center overflow-hidden">
        <div className="text-[0.5625rem] font-mono font-black tracking-widest text-yellow-400 animate-pulse whitespace-nowrap">
          {ADS[adIndex]}
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-[#ECE9D8] border-t border-zinc-400 px-2 py-0.5 text-[0.5625rem] text-zinc-800 flex justify-between font-mono tabular-nums">
        <span>Archive RAM: 0x900000+</span>
        <span>
          {mode === 'zines'
            ? 'ZINE LIBRARY'
            : isLoreFile
              ? `READ-ONLY LORE FILE · ${currentQuest.filename}`
              : `BINARY ${Math.min(40, gameState.sideQuestIndex + 1)} / 40`}
        </span>
      </div>

      {/* Clippy Assistant — quest hints only; the library has its own panes.
          Its outboard wing overflowed the window by 112 px at 609 px, so it is
          a wide-window decoration only. */}
      {mode === 'quests' && showClippy && (
        <div className="hidden sm:block absolute right-2 bottom-10 w-28 z-50">
          <div className="bg-[#FFFFE1] border border-black rounded p-2 text-[0.5625rem] mb-1 shadow-lg text-black relative leading-snug">
            {clippyMsg}
            <button
              onClick={() => setShowClippy(false)}
              className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-zinc-300 border border-black text-[0.5rem] leading-none font-bold"
            >
              ×
            </button>
          </div>
          <div className="w-8 h-8 mx-auto text-3xl text-center">📎</div>
        </div>
      )}
    </div>
    </>
  );
};

export default ArchiveWindow;
