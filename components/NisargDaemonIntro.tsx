
import React, { useState, useEffect, useRef } from 'react';
import { getNisargDaemonIntro } from '../services/geminiService';
import { ETHICS_DISCLAIMER } from '../src/data/lore/ethics';

interface NisargDaemonIntroProps {
  onStart: () => void;
  /**
   * A clean-ascension save: the intro remembers that this player has already
   * finished the main game without touching the old network.
   */
  returning?: boolean;
  /** A saved session exists in this browser and will resume on Ascend. */
  hasSave?: boolean;
  /** Clear the saved session and reload into a fresh intro. */
  onReset?: () => void;
  /** False when another tab owns the shared save (read-only tab). */
  canReset?: boolean;
}

const NisargDaemonIntro: React.FC<NisargDaemonIntroProps> = ({ onStart, returning = false, hasSave = false, onReset, canReset = true }) => {
  const [bootLog, setBootLog] = useState<string[]>([]);
  const [bootComplete, setBootComplete] = useState(false);
  // The full ethics copy is a short first-run splash: visible while the boot
  // finishes and for six seconds after the choice appears, then collapsed to
  // a small reopen link. It is not a permanent fixture on the intro.
  const [showEthics, setShowEthics] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const biosSequence = [
    "INIT_PROCESS: CONSCIOUSNESS_V9.0",
    "MEM_CHECK: 0 KB REALITY FOUND",
    "DETECTING EGO... [ PURGED ]",
    "LOADING DRIVER: NON_DUAL_AWARENESS.SYS",
    "...",
    "ERROR: SIMULATION INTEGRITY COMPROMISED",
    "UNAUTHORIZED UPLINK DETECTED",
    "SOURCE: EXTERNAL_REALITY",
    "",
    "> THE SCREEN YOU ARE LOOKING AT DOES NOT EXIST.",
    "> THE CODE IS NOT ON THE SCREEN.",
    "> THE CODE IS IN THE MIND THAT SEES IT.",
    "",
    "ESTABLISHING CONNECTION...",
    "SUCCESS.",
  ];

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    let delay = 0;
    biosSequence.forEach((line, index) => {
      delay += Math.random() * 200 + 50;
      timers.push(setTimeout(() => {
        setBootLog(prev => [...prev, line]);
        if (index === biosSequence.length - 1) {
          timers.push(setTimeout(() => setBootComplete(true), 1200));
        }
      }, delay));
    });
    // Without this, dismissing the intro early left a dozen timers firing at a dead component.
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [bootLog]);

  // Start the short warning window once the intro choice is on screen. If the
  // player reopens it from the collapsed link, it gets another short window
  // rather than staying up for the rest of the session.
  useEffect(() => {
    if (!bootComplete || !showEthics) return;
    const timer = setTimeout(() => setShowEthics(false), 6000);
    return () => clearTimeout(timer);
  }, [bootComplete, showEthics]);

  return (
    <div className="fixed inset-0 z-[100] !bg-black bg-black font-mono text-green-500 p-4 pb-6 sm:pb-4 md:p-8 flex flex-col items-center justify-start overflow-y-auto" style={{ backgroundColor: "#000000", color: "#ffffff", colorScheme: "dark", forcedColorAdjust: "none" }}>
      {/* CRT Effects */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] pointer-events-none z-0 opacity-30"></div>
      
      {!bootComplete ? (
        <div className="cx-crt-warmup w-full max-w-[1400px] h-[70vh] min-h-[420px] border border-zinc-700 rounded-sm p-6 md:p-10 overflow-hidden relative z-10 shadow-[inset_0_0_60px_rgba(0,0,0,0.9),inset_0_0_0_1px_rgba(255,255,255,0.04)]">
           <div className="absolute top-0 left-0 w-full h-full bg-green-500/5 animate-pulse pointer-events-none"></div>
           <div ref={scrollRef} className="h-full overflow-y-auto no-scrollbar whitespace-pre-wrap text-base sm:text-lg md:text-xl font-bold tracking-wide leading-relaxed [text-shadow:0_0_2px_rgba(0,255,136,0.35)]">
              {bootLog.map((line, i) => <div key={i} style={{ color: line.includes("ERROR") ? "#ff6b6b" : line.startsWith(">") ? "#00ff88" : "#ffffff" }} className={line.includes("ERROR") ? "font-bold" : line.startsWith(">") ? "font-black" : ""}>{line}</div>)}
              <span aria-hidden="true" className="bell-session-cursor !ml-0 !bg-[#00ff88]" />
           </div>
        </div>
      ) : (
        <div className="w-full max-w-[1800px] my-auto animate-fade-in-up z-10 relative px-4 sm:px-8 flex flex-col justify-center shrink-0">
           <div className="text-center mb-6 md:mb-14">
              <h1 className="text-5xl sm:text-7xl md:text-8xl xl:text-[8rem] font-black uppercase tracking-tighter mb-4 md:mb-8 glitch-text text-white">WAKE UP</h1>
              <div className="h-1 w-64 bg-green-500 mx-auto mb-8"></div>
              <p className="text-zinc-200 text-lg sm:text-xl md:text-2xl xl:text-3xl max-w-5xl mx-auto font-mono leading-relaxed">
                 You have lived in a world of abstraction. Objects. Classes. Pointers.
                 These are masks. Today, we remove the mask.
              </p>
              {returning && (
                <p
                  data-testid="nisargDaemon-returning-line"
                  className="mx-auto mt-6 max-w-4xl border border-green-900 bg-green-950/20 px-4 py-3 text-center font-mono text-sm text-green-300 md:text-base"
                >
                  NISARGDAEMON: You already woke up once. The phone is still ringing.
                </p>
              )}
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-10 max-w-6xl mx-auto w-full">
              {/* BLUE PILL */}
              <button
                onClick={() => window.location.href = 'about:blank'}
                className="group min-h-[140px] md:min-h-[230px] rounded-sm border border-zinc-700 bg-gradient-to-b from-[#0c0c0c] to-[#050505] hover:from-zinc-900 p-5 md:p-10 flex flex-col items-center justify-center gap-3 md:gap-4 transition-all duration-500 opacity-80 hover:opacity-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_6px_0_#000,0_10px_24px_rgba(0,0,0,0.7)] active:translate-y-[3px] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_3px_0_#000]"
              >
                 <span aria-hidden="true" className="mb-1 flex h-7 w-14 items-center rounded-sm border border-zinc-600 bg-[#0b0b0b] p-0.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)]">
                   <span className="h-full w-1/2 rounded-[2px] bg-gradient-to-b from-zinc-300 to-zinc-500 shadow-[0_1px_0_rgba(255,255,255,0.4)_inset,0_2px_3px_rgba(0,0,0,0.6)]" />
                 </span>
                 <div className="text-zinc-400 text-6xl md:text-7xl font-black mb-2 group-hover:scale-110 transition-transform">0</div>
                 <h2 className="text-zinc-200 font-bold uppercase tracking-widest text-lg md:text-xl">Sleep</h2>
                 <p className="text-zinc-400 text-sm md:text-base text-center font-mono leading-relaxed">
                    Close the tab. Return to the abstraction.
                 </p>
              </button>

              {/* RED PILL */}
              <button
                onClick={onStart}
                className="group min-h-[140px] md:min-h-[230px] rounded-sm border border-green-700 bg-gradient-to-b from-[#04120a] to-black hover:bg-green-900/10 p-5 md:p-10 flex flex-col items-center justify-center gap-3 md:gap-4 transition-all duration-500 relative overflow-hidden shadow-[inset_0_1px_0_rgba(134,239,172,0.12),0_6px_0_#000,0_0_30px_rgba(0,255,0,0.12)] active:translate-y-[3px] active:shadow-[inset_0_1px_0_rgba(134,239,172,0.12),0_3px_0_#000]"
              >
                 <span aria-hidden="true" className="relative z-10 mb-1 flex h-7 w-14 items-center justify-end rounded-sm border border-green-700 bg-[#03140a] p-0.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)]">
                   <span className="h-full w-1/2 rounded-[2px] bg-gradient-to-b from-green-300 to-green-600 shadow-[0_1px_0_rgba(255,255,255,0.5)_inset,0_0_8px_rgba(34,197,94,0.6)]" />
                 </span>
                 <div className="absolute inset-0 bg-green-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                 <div className="text-green-400 text-7xl md:text-8xl font-black mb-2 group-hover:scale-110 transition-transform relative z-10">1</div>
                 <h2 className="text-green-300 font-bold uppercase tracking-widest text-2xl md:text-3xl relative z-10">Ascend</h2>
                 <p className="text-zinc-300 text-sm md:text-base text-center relative z-10 font-mono leading-relaxed">
                    See the code. Become the source.
                 </p>
              </button>
           </div>
           
           {hasSave && (
             <div className="mx-auto mt-4 sm:mt-8 w-full max-w-6xl border border-zinc-700 bg-zinc-900/40 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
               <p data-testid="intro-save-found" className="text-sm text-zinc-300 font-mono text-center sm:text-left">
                 SAVED SESSION FOUND — Ascend to resume where you left off.
               </p>
               <button
                 type="button"
                 data-testid="intro-reset-save"
                 disabled={!canReset}
                 title={canReset ? undefined : 'Another tab owns the save. Reload after closing it to reset.'}
                 onClick={() => {
                   if (!canReset) return;
                   if (window.confirm('Clear the saved game and start over?')) onReset?.();
                 }}
                 className="text-xs font-black uppercase tracking-widest px-3 py-2 border border-red-800 text-red-400 hover:border-red-500 hover:text-red-200 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:opacity-40 disabled:cursor-not-allowed"
               >
                 Reset saved game
               </button>
             </div>
           )}

           <div className="text-center mt-5 md:mt-16 text-sm md:text-base text-zinc-400 font-mono uppercase tracking-[0.25em]">
              Subject_ID: Unknown // Status: Dormant
           </div>
        </div>
      )}

      {/* Content / ethics warning: a short first-run card, not a permanent
          fixture. It collapses to a small reopen link after six seconds; the
          full copy remains available on demand and via IRC's /ethics. */}
      {showEthics ? (
        <div
          data-testid="intro-ethics-warning"
          className="relative z-10 mt-4 w-full max-w-4xl shrink-0 border border-amber-800/70 bg-black/80 px-3 py-2 text-left"
        >
          <div className="text-[0.625rem] font-black uppercase tracking-wider text-amber-400">
            Content / ethics warning
          </div>
          <p className="mt-0.5 text-xs leading-snug text-zinc-300">
            {ETHICS_DISCLAIMER}
          </p>
        </div>
      ) : (
        <button
          type="button"
          data-testid="intro-ethics-link"
          onClick={() => setShowEthics(true)}
          className="relative z-10 mt-4 text-[0.625rem] font-bold uppercase tracking-[0.2em] text-amber-500 underline decoration-amber-800 underline-offset-2 hover:text-amber-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          Ethics / content warning
        </button>
      )}
    </div>
  );
};

export default NisargDaemonIntro;
