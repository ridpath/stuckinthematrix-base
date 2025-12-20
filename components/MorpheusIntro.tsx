
import React, { useState, useEffect, useRef } from 'react';
import { getMorpheusIntro } from '../services/geminiService';

interface MorpheusIntroProps {
  onStart: () => void;
}

const MorpheusIntro: React.FC<MorpheusIntroProps> = ({ onStart }) => {
  const [bootLog, setBootLog] = useState<string[]>([]);
  const [bootComplete, setBootComplete] = useState(false);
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
    let delay = 0;
    biosSequence.forEach((line, index) => {
      delay += Math.random() * 200 + 50;
      setTimeout(() => {
        setBootLog(prev => [...prev, line]);
        if (index === biosSequence.length - 1) {
          setTimeout(() => setBootComplete(true), 1200);
        }
      }, delay);
    });
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [bootLog]);

  return (
    <div className="fixed inset-0 z-[100] bg-black font-mono text-green-500 p-8 flex flex-col items-center justify-center">
      {/* CRT Effects */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] pointer-events-none z-50"></div>
      
      {!bootComplete ? (
        <div className="w-full max-w-3xl h-[400px] border border-zinc-900 p-4 overflow-hidden relative">
           <div className="absolute top-0 left-0 w-full h-full bg-green-500/5 animate-pulse pointer-events-none"></div>
           <div ref={scrollRef} className="h-full overflow-y-auto no-scrollbar whitespace-pre-wrap text-xs md:text-sm font-bold tracking-wider">
              {bootLog.map((line, i) => <div key={i} className={line.includes("ERROR") ? "text-red-500" : "text-green-500"}>{line}</div>)}
              <div className="animate-pulse">_</div>
           </div>
        </div>
      ) : (
        <div className="w-full max-w-4xl animate-fade-in-up">
           <div className="text-center mb-16">
              <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-6 glitch-text text-white">WAKE UP</h1>
              <div className="h-px w-32 bg-green-500 mx-auto mb-6"></div>
              <p className="text-zinc-500 text-sm md:text-base max-w-xl mx-auto font-mono leading-relaxed">
                 You have lived in a world of abstraction. Objects. Classes. Pointers. 
                 These are masks. Today, we remove the mask. 
              </p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
              {/* BLUE PILL */}
              <button 
                onClick={() => window.location.href = 'about:blank'}
                className="group border border-zinc-800 bg-[#050505] hover:bg-zinc-900 p-8 flex flex-col items-center gap-4 transition-all duration-500 opacity-60 hover:opacity-100"
              >
                 <div className="text-zinc-600 text-4xl font-black mb-2 group-hover:scale-110 transition-transform">0</div>
                 <h2 className="text-zinc-400 font-bold uppercase tracking-widest text-sm">Sleep</h2>
                 <p className="text-zinc-700 text-[10px] text-center font-mono">
                    Close the tab. Return to the abstraction.
                 </p>
              </button>

              {/* RED PILL */}
              <button 
                onClick={onStart}
                className="group border border-green-900 bg-black hover:bg-green-900/10 p-8 flex flex-col items-center gap-4 transition-all duration-500 relative overflow-hidden shadow-[0_0_30px_rgba(0,255,0,0.1)]"
              >
                 <div className="absolute inset-0 bg-green-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                 <div className="text-green-500 text-6xl font-black mb-2 group-hover:scale-110 transition-transform relative z-10">1</div>
                 <h2 className="text-green-500 font-bold uppercase tracking-widest text-xl relative z-10">Ascend</h2>
                 <p className="text-zinc-500 text-xs text-center relative z-10 font-mono">
                    See the code. Become the source.
                 </p>
              </button>
           </div>
           
           <div className="text-center mt-16 text-[9px] text-zinc-800 font-mono uppercase tracking-[0.3em]">
              Subject_ID: Unknown // Status: Dormant
           </div>
        </div>
      )}
    </div>
  );
};

export default MorpheusIntro;
