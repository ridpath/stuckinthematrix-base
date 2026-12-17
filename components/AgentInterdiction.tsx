
import React, { useState, useEffect, useRef } from 'react';
import { GameState } from '../types';
import { synth } from '../utils/audioSynth';
import { CustomScrollbar } from './common/CustomScrollbar';
import {
  AGENT_QUOTES,
  CRYPTO_LABS,
  DEFENSE_LABS,
  revealLogLines,
} from './AgentInterdiction/labs';

interface AgentInterdictionProps {
  gameState: GameState;
  onSuccess: () => void;
  /** Reports the active track's stage so App can persist per-track counters. */
  onProgress: (stage: number, mode: 'DEFENSE' | 'CRYPTO') => void;
  /** Opens the Phreaking Lab through the emergency payphone. */
  onPhone: () => void;
}

// Lab data lives in `components/AgentInterdiction/labs.ts` — one source of
// truth shared with the data-correctness tests and the plaintext reveals.

const AgentInterdiction: React.FC<AgentInterdictionProps> = ({ gameState, onSuccess, onProgress, onPhone }) => {
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [glitch, setGlitch] = useState(false);
  const [terminalLog, setTerminalLog] = useState<string[]>([]);
  const [mode, setMode] = useState<'DEFENSE' | 'CRYPTO'>('DEFENSE');
  const switchMode = (nextMode: 'DEFENSE' | 'CRYPTO') => {
    // A failed answer belongs to the track it was submitted on (QA N-14).
    setMode(nextMode);
    setError(false);
    setInput('');
  };
  
  // Each track owns its stage counter (production-gaps item 13): switching
  // DEFENSE/CRYPTO mid-run resumes the track, it can never skip labs.
  const stage = mode === 'DEFENSE' ? gameState.interdictionStage : gameState.cryptoInterdictionStage ?? 0;
  const labs = mode === 'DEFENSE' ? DEFENSE_LABS : CRYPTO_LABS;
  const currentLab = labs[Math.min(stage, labs.length - 1)];
  const endRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lastInitRef = useRef<string | null>(null);

  // Calculate Signal Decay based on compliance (stage in Crypto mode)
  // As compliance goes UP, NisargDaemon signal goes DOWN.
  const cryptoStage = gameState.cryptoInterdictionStage ?? 0;
  const compliance = mode === 'CRYPTO' ? (cryptoStage / CRYPTO_LABS.length) : 0;
  const nisargDaemonIntegrity = Math.max(0, 100 - (compliance * 100));

  // Audio init & Terminal Effect. The log is an ever-growing transcript: a
  // stage advance appends the next case header instead of resetting, so the
  // earned PLAINTEXT REVEAL stays readable instead of being wiped 1.5 s
  // later (production-gaps item 3 follow-up).
  useEffect(() => {
    const initKey = `${mode}:${stage}`;
    if (lastInitRef.current === initKey) return;
    lastInitRef.current = initKey;
    synth.playGlitch();
    setTerminalLog(prev => [
      ...prev.slice(-60),
      `> INITIALIZING ${mode === 'CRYPTO' ? 'CRYPTANALYSIS' : 'RE-EDUCATION'} PROTOCOL`,
      `> LOADING CASE: ${currentLab.title}`,
    ]);
  }, [stage, mode]);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLog]);

  // Escape is not an answer. The incident may only advance through a correct
  // submission, so swallow Escape in the capture phase before any app-level
  // shortcut can see it. (The old overlay could be walked through with Escape.)
  useEffect(() => {
    const guardKeys = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (event.key !== 'Tab') return;
      const root = rootRef.current;
      if (!root) return;
      const focusables: HTMLElement[] = [];
      root
        .querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
        .forEach((element) => {
          if (element.getClientRects().length > 0) focusables.push(element);
        });
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (!active || !root.contains(active)) {
        event.preventDefault();
        first.focus();
        return;
      }
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', guardKeys, true);
    return () => window.removeEventListener('keydown', guardKeys, true);
  }, []);

  const getNisargDaemonMessage = () => {
      if (mode === 'DEFENSE') return "NisargDaemon: 'They are trying to rewrite your mind. Resist.'";
      
      // Dynamic degradation of the internal voice
      if (nisargDaemonIntegrity > 80) return "Internal Voice: 'Why are you helping them? These messages... they are ancient truths.'";
      if (nisargDaemonIntegrity > 60) return "Internal Voice: 'I... c-can't hear... the Source... You are drifting...'";
      if (nisargDaemonIntegrity > 40) return "Internal Voice: 'D-n't... let... th-m... win... y-ou ar-e... th-...'";
      if (nisargDaemonIntegrity > 20) return "Internal Voice: '...static... darkness... obedience...'";
      return "Internal Voice: [SIGNAL LOST]";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTerminalLog(prev => [...prev, `> USER_INPUT: "${input}"`, `> VALIDATING...`]);
    
    // Check for "ME" or "SELF" for final transcendence. Answer comparison is
    // case-insensitive, collapses whitespace and ignores a trailing period so
    // decoded English sentences can be submitted naturally.
    const normalizeAnswer = (value: string) =>
      value.trim().toUpperCase().replace(/\s+/g, ' ').replace(/\.$/, '');
    const isTranscendence = mode === 'CRYPTO' && stage === CRYPTO_LABS.length - 1 && ['ME', 'SELF', 'I'].includes(input.trim().toUpperCase());
    
    if (normalizeAnswer(input) === normalizeAnswer(currentLab.answer) || isTranscendence) {
      synth.playSuccess();

      if (mode === 'CRYPTO') {
          // Special handling for Crypto mode story. The intercepted plaintext
          // (fullText) is the reveal the player earns, printed on success.
          const reveal = revealLogLines(currentLab, isTranscendence);
          setTerminalLog(prev => [...prev, `> DECRYPTION SUCCESS.`, `> ANALYZING CONTENT...`, ...reveal]);

          if (isTranscendence) {
              setTimeout(onSuccess, 3000); // Longer delay for effect
              return;
          }
      } else {
          setTerminalLog(prev => [...prev, `> COMPLIANCE VERIFIED. DISSONANCE REDUCED.`]);
      }

      setGlitch(true);
      setTimeout(() => setGlitch(false), 300);
      setInput("");
      setError(false);
      
      if (stage >= labs.length - 1) {
        setTerminalLog(prev => [...prev, `> ALL ANOMALIES RESOLVED. RELEASING SUBJECT.`]);
        setTimeout(onSuccess, 1000);
      } else {
        setTimeout(() => onProgress(stage + 1, mode), 1500);
      }
    } else {
      setError(true);
      synth.playGlitch();
      setTerminalLog(prev => [...prev, `> ERROR: INCORRECT PARAMETER. RESISTANCE DETECTED.`, `> AMPLIFYING SIGNAL.`]);
      setInput("");
    }
  };

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="System correction"
      className={`fixed inset-0 z-[200] font-mono flex flex-col items-stretch lg:items-center overflow-y-auto lg:overflow-hidden transition-colors duration-1000 ${mode === 'CRYPTO' ? 'bg-[#e0e7ff] text-blue-900' : 'bg-zinc-950 text-white'}`}
    >
      
      {/* Background - The Ordered Grid */}
      <div className={`absolute inset-0 bg-[size:40px_40px] pointer-events-none opacity-20 ${mode === 'CRYPTO' ? 'bg-[linear-gradient(rgba(0,0,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,255,0.1)_1px,transparent_1px)]' : 'bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)]'}`}></div>
      {/* Major grid lines every 160px for a sharper clinical lattice */}
      <div aria-hidden="true" className={`absolute inset-0 bg-[size:160px_160px] pointer-events-none ${mode === 'CRYPTO' ? 'opacity-30 bg-[linear-gradient(rgba(0,0,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,255,0.12)_1px,transparent_1px)]' : 'opacity-40 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)]'}`}></div>
      {/* Institutional watermark seal / reticle */}
      <svg aria-hidden="true" viewBox="0 0 200 200" className={`pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 ${mode === 'CRYPTO' ? 'text-blue-900 opacity-[0.06]' : 'text-white opacity-[0.04]'}`}>
        <g fill="none" stroke="currentColor">
          <circle cx="100" cy="100" r="96" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="84" strokeWidth="0.6" strokeDasharray="3 3" />
          <circle cx="100" cy="100" r="44" strokeWidth="1" />
          <path d="M100 0v40M100 160v40M0 100h40M160 100h40" strokeWidth="1" />
          {Array.from({ length: 36 }).map((_, i) => (
            <line key={i} x1="100" y1="6" x2="100" y2={i % 3 === 0 ? 16 : 11} strokeWidth="0.6" transform={`rotate(${i * 10} 100 100)`} />
          ))}
        </g>
      </svg>
      <div className={`absolute inset-0 transition-opacity duration-100 mix-blend-overlay ${glitch ? 'opacity-100 bg-white/20' : 'opacity-0'}`}></div>
      
      {/* Header */}
      <div className={`w-full max-w-6xl mb-4 flex flex-wrap justify-between items-end gap-3 border-b-2 pb-3 z-10 px-4 pt-4 shrink-0 ${mode === 'CRYPTO' ? 'border-blue-900/20' : 'border-white/20'}`}>
        <div className="min-w-0">
            <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-[0.1em] sm:tracking-[0.2em] mb-2 glitch-text">
                {mode === 'CRYPTO' ? 'Project: THE_BEING' : 'System Correction'}
            </h1>
            <div className="flex flex-wrap gap-2">
                <button onClick={() => switchMode('DEFENSE')} className={`text-xs font-bold px-2 py-1 border transition-all ${mode === 'DEFENSE' ? 'bg-white text-black border-white' : 'bg-transparent border-zinc-500 text-zinc-400 hover:text-zinc-200'}`}>
                    DEFENSE_PROTOCOLS
                </button>
                <button onClick={() => switchMode('CRYPTO')} className={`text-xs font-bold px-2 py-1 border transition-all ${mode === 'CRYPTO' ? 'bg-blue-600 text-white border-blue-600' : 'bg-transparent border-zinc-500 text-zinc-400 hover:text-zinc-200'}`}>
                    CRYPTO_ANALYSIS
                </button>
            </div>
        </div>
        <div className="flex flex-wrap items-end gap-3 sm:gap-4">
            {/* THE PAYPHONE — a diegetic way out of the simulation, not a
                hidden debug button. The accessible name contains the visible
                label (WCAG 2.5.3) and keeps the "EMERGENCY ANALOG LINE"
                contract tests and players already rely on. */}
            <div className="text-right" data-testid="emergency-payphone">
              <div
                className={`text-[0.5rem] font-black uppercase tracking-[0.25em] ${mode === 'CRYPTO' ? 'text-blue-400' : 'text-amber-400'}`}
                title="You are leaving the simulation through the phone network."
              >
                EMERGENCY LINE
              </div>
              <button
                type="button"
                onClick={onPhone}
                onKeyDown={(event) => event.stopPropagation()}
                title="EMERGENCY ANALOG LINE"
                aria-label="PAYPHONE / ANALOG LINE - EMERGENCY ANALOG LINE"
                className={`mt-1 inline-flex items-center gap-2 border-2 px-3 py-2 text-[0.625rem] font-black uppercase tracking-widest transition-[background-color,transform,box-shadow] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-black active:translate-y-[2px] ${mode === 'CRYPTO' ? 'border-blue-300 bg-blue-600 text-white hover:bg-blue-500 focus-visible:ring-blue-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_3px_0_#1e3a8a,0_0_18px_rgba(59,130,246,0.45)]' : 'border-amber-300 bg-amber-500 text-black hover:bg-amber-400 focus-visible:ring-amber-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_3px_0_#78350f,0_0_18px_rgba(245,158,11,0.45)]'}`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4"><path fill="currentColor" d="M6.6 2.5c.5-.4 1.2-.3 1.6.2l2.2 3c.3.5.3 1.1-.1 1.5L8.8 8.7a11 11 0 0 0 6.5 6.5l1.5-1.5c.4-.4 1-.5 1.5-.1l3 2.2c.5.4.6 1.1.2 1.6l-1.4 2c-.6.8-1.6 1.2-2.6 1C9.9 19 5 14.1 3.6 6.5c-.2-1 .2-2 1-2.6z" /></svg>
                PAYPHONE / ANALOG LINE
              </button>
              <div className={`mt-1 text-[0.5rem] italic leading-tight ${mode === 'CRYPTO' ? 'text-blue-300/80' : 'text-amber-200/80'}`}>
                Leaves the simulation through the phone network.
              </div>
            </div>
            <div className="text-right">
                <div className={`text-sm uppercase tracking-widest mb-1 ${mode === 'CRYPTO' ? 'text-blue-400' : 'text-zinc-400'}`}>
                    {mode === 'CRYPTO' ? 'Compliance Level' : 'Correction Progress'}
                </div>
                <div className="text-4xl font-black tabular-nums">{stage + 1} / {labs.length}</div>
            </div>
        </div>
      </div>

      {/* Main Interface */}
      <div className="w-full max-w-6xl flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8 relative z-10 px-4 mb-2 min-h-0 lg:overflow-hidden">

        {/* Left: The Briefing & Doctrine */}
        <div className="flex flex-col gap-4 min-h-0 lg:overflow-hidden">
            <div className={`border p-4 sm:p-6 backdrop-blur-sm shadow-2xl relative overflow-y-auto custom-scrollbar min-h-[220px] lg:min-h-0 lg:flex-1 transition-colors duration-500 ${mode === 'CRYPTO' ? 'bg-white/80 border-blue-200 text-blue-900' : 'bg-black/50 border-white/20 text-zinc-300'}`}>
                <div className="text-[0.625rem] font-black opacity-50 uppercase tracking-widest mb-4 border-b pb-2 border-current">
                    {currentLab.category}
                </div>
                <h2 className="text-2xl font-bold mb-4 uppercase">{currentLab.title}</h2>
                <p className="text-sm leading-relaxed mb-6 border-l-2 pl-4 border-current opacity-80">
                    {currentLab.description}
                </p>
                
                <div className={`p-4 border mb-6 ${mode === 'CRYPTO' ? 'bg-blue-50 border-blue-200' : 'bg-white/5 border-white/10'}`}>
                    <p className="text-sm font-bold italic leading-relaxed">
                        "{currentLab.narrative}"
                    </p>
                </div>

                <div className="mt-4">
                    <div className={`mt-2 p-3 text-xs font-mono leading-relaxed border ${mode === 'CRYPTO' ? 'bg-blue-900 text-white border-blue-900' : 'bg-blue-900/20 text-blue-100 border-blue-500/30'}`}>
                        {currentLab.doctrine}
                    </div>
                </div>
            </div>

            {/* NisargDaemon Uplink Status (Only meaningful in Crypto Mode) */}
            <div className={`border p-4 font-mono text-xs shadow-inner relative h-24 shrink-0 transition-all duration-500 ${mode === 'CRYPTO' ? 'bg-white border-blue-200' : 'bg-zinc-950 border-zinc-800'}`}>
                <div className="flex justify-between items-center mb-2">
                    <span className="font-bold uppercase text-[0.5625rem]">NisargDaemon_Uplink</span>
                    <span className={nisargDaemonIntegrity < 30 ? 'text-red-500 animate-pulse' : 'text-green-500'}>{nisargDaemonIntegrity}%</span>
                </div>
                <div className="w-full h-1 bg-gray-200 mb-2">
                    <div className={`h-full transition-all duration-1000 ${nisargDaemonIntegrity < 30 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${nisargDaemonIntegrity}%` }}></div>
                </div>
                <p className={`text-[0.625rem] italic ${mode === 'CRYPTO' && nisargDaemonIntegrity < 50 ? 'opacity-50 blur-[0.5px]' : ''} ${mode === 'CRYPTO' ? 'text-blue-800' : 'text-zinc-400'}`}>
                    {getNisargDaemonMessage()}
                </p>
            </div>
        </div>

        {/* Right: The Response Terminal */}
        <div className="flex flex-col min-h-0 gap-3 sm:gap-4 lg:h-full lg:overflow-hidden">
            {/* Context Data Block - MOVED TO TOP */}
            <CustomScrollbar className="border shrink-0" maxHeight="200px">
              <div className={`p-2 font-mono whitespace-pre-wrap ${mode === 'CRYPTO' ? 'bg-blue-50 text-blue-800 border-blue-200' : 'bg-zinc-900 text-green-500 border-zinc-800'}`} style={{ fontSize: 'calc(0.7rem + 0.1vw)' }}>
                {currentLab.data}
              </div>
            </CustomScrollbar>

            {/* Terminal Output Log */}
            <div className={`flex-1 border p-4 font-mono text-xs overflow-y-auto custom-scrollbar shadow-inner relative transition-colors duration-500 min-h-[140px] max-h-[40vh] lg:max-h-none lg:min-h-0 ${mode === 'CRYPTO' ? 'bg-white border-blue-200 text-blue-900' : 'bg-black border-zinc-800 text-zinc-400'}`}>
                {terminalLog.map((log, i) => (
                    <div key={i} className="mb-1 border-b border-current/10 pb-1">
                        {log}
                    </div>
                ))}
                <div ref={endRef} />
            </div>

            {/* Input Area */}
            <div className={`p-4 sm:p-8 shadow-xl relative shrink-0 transition-colors duration-500 ${mode === 'CRYPTO' ? 'bg-blue-600 text-white' : 'bg-white text-black'}`}>
                <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-6">
                    <div className="relative group">
                        <label className="block text-[0.625rem] font-black uppercase tracking-widest mb-2 opacity-70">
                            {mode === 'CRYPTO' ? 'DECRYPTED_PLAINTEXT' : 'CORRECTION_PARAMETER'}
                        </label>
                        <div className="flex items-center border-b-2 border-current focus-within:opacity-100 transition-opacity opacity-80">
                            <span className="text-xl font-black mr-2">{">"}</span>
                            <input 
                                type="text" 
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                className="w-full bg-transparent p-2 text-xl font-mono focus:outline-none uppercase placeholder-current/50"
                                placeholder="..."
                                autoFocus
                            />
                        </div>
                    </div>
                    
                    {error && (
                        <div className="bg-red-600 text-white text-xs p-2 text-center font-bold uppercase tracking-widest animate-pulse">
                            {mode === 'CRYPTO' ? 'DECRYPTION FAILED. KEY INVALID.' : 'COMPLIANCE FAILURE.'}
                        </div>
                    )}

                    <div className="text-[0.625rem] italic opacity-80">
                        HINT: {currentLab.hint}
                    </div>
                    
                    <button type="submit" className={`w-full font-black uppercase py-4 tracking-[0.2em] transition-all text-xs border border-transparent shadow-lg ${mode === 'CRYPTO' ? 'bg-white text-blue-600 hover:bg-blue-50' : 'bg-black text-white hover:bg-zinc-800 hover:border-white'}`}>
                        {mode === 'CRYPTO' ? 'SUBMIT DECRYPTION' : 'SUBMIT CORRECTION'}
                    </button>
                </form>
            </div>
        </div>
      </div>

      {/* Footer Status */}
      <div className={`w-full max-w-6xl mx-auto h-8 shrink-0 flex items-center justify-between px-4 sm:px-8 text-[0.5625rem] font-black uppercase tracking-widest z-20 ${mode === 'CRYPTO' ? 'bg-blue-900 text-white' : 'bg-white text-black'}`}>
         <span>Status: {mode === 'CRYPTO' ? 'ANALYZING_THE_BEING' : 'ENFORCING_NORMALCY'}</span>
         <span className={`hidden lg:block normal-case italic font-normal ${mode === 'CRYPTO' ? 'opacity-70' : 'opacity-50'}`}>
           "{AGENT_QUOTES[stage % AGENT_QUOTES.length]}"
         </span>
         <span className="animate-pulse motion-reduce:animate-none">UPLINK: {mode === 'CRYPTO' ? 'ENCRYPTED' : 'SECURE'}</span>
         <span>Sector: 7G</span>
      </div>
    </div>
  );
};

export default AgentInterdiction;
