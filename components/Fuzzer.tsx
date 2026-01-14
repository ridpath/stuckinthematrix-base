
import React, { useState, useEffect, useRef } from 'react';
import { GameState } from '../types';

interface FuzzerProps {
  gameState: GameState;
  onApplyHack: (key: string, value: any) => void;
}

const Fuzzer: React.FC<FuzzerProps> = ({ gameState, onApplyHack }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeStrategy, setActiveStrategy] = useState<'bitflip' | 'havoc' | 'format'>('bitflip');
  const [speed, setSpeed] = useState(1);
  
  // Simulate Fuzzing Loop
  useEffect(() => {
    if (!gameState.fuzzer.isRunning) return;

    const interval = setInterval(() => {
        const mutations = Math.floor(Math.random() * 5 * speed) + 1;
        
        let newCrashes = gameState.fuzzer.crashesFound;
        let newLog = [...gameState.fuzzer.log];
        let newCoverage = gameState.fuzzer.coverage;

        // Level 25 and buffer overflow levels (31-45) fuzzing
        if (gameState.level === 25 || (gameState.level >= 31 && gameState.level <= 45)) {
            // Simulate finding buffer overflow crashes
            if (Math.random() > 0.92) {
                newCoverage = Math.min(100, newCoverage + (Math.random() * 3));
            }
            
            if (Math.random() > (0.96 - (gameState.fuzzer.mutationRate * 0.08))) {
                newCrashes++;
                
                // Determine buffer characteristics based on level
                let bufferSize = 16;
                let retOffset = 24;
                if (gameState.level === 32) { bufferSize = 72; retOffset = 76; }
                else if (gameState.level === 33) { bufferSize = 128; retOffset = 132; }
                else if (gameState.level === 36) { bufferSize = 64; retOffset = 72; }
                
                const offset = bufferSize + Math.floor(Math.random() * 20); // Variable overflow
                const eipValue = ['0x41414141', '0x42424242', '0x43434343', '0x44444144'][Math.floor(Math.random() * 4)];
                
                newLog.unshift(`[CRASH #${newCrashes}] SIGSEGV @ ProcessInput+0x1B`);
                newLog.unshift(`[ANALYSIS] Buffer overflow detected. Offset: ${offset} bytes`);
                newLog.unshift(`[REGISTERS] EIP=${eipValue}, ESP=0xBFFFD000, EBP=${eipValue.replace('41', '42')}`);
                
                // Bad character detection
                const badChars = ['\\x00', '\\x0a', '\\x0d', '\\xff'];
                if (Math.random() > 0.7) {
                    const foundBad = badChars[Math.floor(Math.random() * badChars.length)];
                    newLog.unshift(`[BADCHARS] Detected: ${foundBad} at offset ${offset - 4}. Payload truncated.`);
                }
                
                if (offset >= retOffset) {
                    newLog.unshift(`[SUCCESS] Return address overwritten! EIP control achieved.`);
                    newLog.unshift(`[EXPLOIT] Offset ${offset} writes to RET. Buffer @ +0, EBP @ +${bufferSize}, RET @ +${retOffset}`);
                } else if (offset >= bufferSize + 4) {
                    newLog.unshift(`[PARTIAL] EBP overwritten. Need +${retOffset - offset} more bytes to reach RET.`);
                } else if (offset > bufferSize) {
                    newLog.unshift(`[WARNING] Stack canary/metadata corrupted @ offset ${offset}. Protection triggered.`);
                }
            } else {
                if (Math.random() > 0.7) {
                    const patterns = [
                        'Aa0Aa1Aa2Aa3Aa4Aa5Aa6Aa7...',
                        'AAAABBBBCCCCDDDDEEEE...',
                        '\\x41\\x41\\x41\\x41...',
                        '\\x90\\x90\\x90\\xCC...'
                    ];
                    const pattern = patterns[Math.floor(Math.random() * patterns.length)];
                    const len = 8 + Math.floor(Math.random() * 40);
                    newLog.unshift(`[TEST] Sending ${len}-byte payload: ${pattern}`);
                }
            }
        } else {
            // Generic fuzzing for other levels
            if (Math.random() > 0.95) {
                newCoverage = Math.min(100, newCoverage + (Math.random() * 2));
            }

            if (Math.random() > (0.99 - (gameState.fuzzer.mutationRate * 0.05))) {
                newCrashes++;
                const crashType = activeStrategy === 'format' ? 'SIGSEGV (Format String)' : (activeStrategy === 'havoc' ? 'SIGILL (Illegal Instruction)' : 'SIGSEGV (Read AV)');
                newLog.unshift(`[CRASH] Input #${gameState.fuzzer.casesTested + mutations} -> ${crashType}`);
            } else {
                if (Math.random() > 0.8) {
                    const sampleInput = activeStrategy === 'bitflip' 
                        ? `0x${Math.floor(Math.random()*0xFFFFFFFF).toString(16)}` 
                        : (activeStrategy === 'format' ? '%n%n%n%s' : 'AAAA...A');
                    newLog.unshift(`[TEST] Mutating... ${sampleInput}`);
                }
            }
        }

        // Keep log short
        if (newLog.length > 25) newLog = newLog.slice(0, 25);

        onApplyHack('fuzzer', {
            ...gameState.fuzzer,
            casesTested: gameState.fuzzer.casesTested + mutations,
            crashesFound: newCrashes,
            coverage: newCoverage,
            log: newLog
        });

    }, 100 / speed);

    return () => clearInterval(interval);
  }, [gameState.fuzzer, activeStrategy, speed, onApplyHack, gameState.level]);

  // Visualizer (State Space)
  useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Draw background noise (State Space)
      const w = canvas.width;
      const h = canvas.height;
      
      // Fade effect
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.fillRect(0, 0, w, h);

      // Draw nodes
      if (gameState.fuzzer.isRunning) {
          for(let i=0; i<5; i++) {
              const x = Math.random() * w;
              const y = Math.random() * h;
              const isCrash = Math.random() > 0.95;
              
              ctx.fillStyle = isCrash ? '#ef4444' : '#22c55e';
              ctx.fillRect(x, y, 2, 2);
              
              if (isCrash) {
                  ctx.strokeStyle = '#ef4444';
                  ctx.beginPath();
                  ctx.arc(x, y, 10, 0, Math.PI * 2);
                  ctx.stroke();
              }
          }
      }
  }, [gameState.fuzzer.casesTested]);

  const toggleRun = () => {
      onApplyHack('fuzzer', {
          ...gameState.fuzzer,
          isRunning: !gameState.fuzzer.isRunning
      });
  };

  const setStrategy = (s: any) => {
      setActiveStrategy(s);
      onApplyHack('fuzzer', { ...gameState.fuzzer, strategy: s });
  };

  const setMutationRate = (r: number) => {
      onApplyHack('fuzzer', { ...gameState.fuzzer, mutationRate: r });
  };

  return (
    <div className="flex h-full bg-[#050505] font-mono text-zinc-400">
        {/* LEFT: CONTROLS */}
        <div className="w-64 border-r border-zinc-900 flex flex-col bg-[#0a0a0a]">
            <div className="p-3 border-b border-zinc-800 bg-zinc-900/50">
                <h3 className="text-xs font-black uppercase tracking-widest text-red-500">Chaos Engine v1.0</h3>
            </div>
            
            <div className="p-4 space-y-6">
                <div>
                    <label className="text-[9px] font-bold uppercase block mb-2">Mutation Strategy</label>
                    <div className="space-y-1">
                        {[
                            {id: 'bitflip', label: 'Bit Flipping', desc: 'Invert random bits'},
                            {id: 'havoc', label: 'Havoc Mode', desc: 'Random buffer insertion'},
                            {id: 'format', label: 'Format Strings', desc: '%x %n injection'}
                        ].map(s => (
                            <button
                                key={s.id}
                                onClick={() => setStrategy(s.id)}
                                className={`w-full text-left p-2 border text-[10px] transition-all ${activeStrategy === s.id ? 'border-red-500 bg-red-900/20 text-white' : 'border-zinc-800 hover:border-zinc-600'}`}
                            >
                                <div className="font-bold uppercase">{s.label}</div>
                                <div className="text-[8px] opacity-60">{s.desc}</div>
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="text-[9px] font-bold uppercase block mb-2 flex justify-between">
                        <span>Mutation Rate</span>
                        <span>{(gameState.fuzzer.mutationRate * 100).toFixed(0)}%</span>
                    </label>
                    <input 
                        type="range" min="0" max="1" step="0.1" 
                        value={gameState.fuzzer.mutationRate}
                        onChange={(e) => setMutationRate(parseFloat(e.target.value))}
                        className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-500"
                    />
                </div>

                <div>
                    <label className="text-[9px] font-bold uppercase block mb-2">Execution Speed</label>
                    <div className="flex gap-1">
                        {[1, 2, 5, 10].map(x => (
                            <button key={x} onClick={() => setSpeed(x)} className={`flex-1 py-1 text-[9px] border ${speed === x ? 'bg-zinc-700 text-white border-zinc-500' : 'border-zinc-800 hover:border-zinc-600'}`}>{x}x</button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-auto p-4 border-t border-zinc-800">
                <button 
                    onClick={toggleRun}
                    className={`w-full py-3 font-black uppercase text-xs tracking-widest border transition-all ${gameState.fuzzer.isRunning ? 'bg-red-600 text-white border-red-500 animate-pulse' : 'bg-zinc-800 text-zinc-400 border-zinc-600 hover:text-white'}`}
                >
                    {gameState.fuzzer.isRunning ? 'STOP FUZZING' : 'START CHAOS'}
                </button>
            </div>
        </div>

        {/* CENTER: VISUALIZER */}
        <div className="flex-1 flex flex-col relative">
            <div className="absolute top-4 left-4 z-10 space-y-1">
                <div className="text-[9px] font-bold text-zinc-500 uppercase">State Space Coverage</div>
                <div className="text-2xl font-black text-white">{gameState.fuzzer.coverage.toFixed(1)}%</div>
            </div>
            
            <canvas ref={canvasRef} width={600} height={400} className="w-full h-full object-cover opacity-50" />
            
            <div className="h-48 border-t border-zinc-900 bg-black p-2 font-mono text-[9px] overflow-auto custom-scrollbar">
                {gameState.fuzzer.log.map((l, i) => (
                    <div key={i} className={`mb-1 ${l.includes('CRASH') ? 'text-red-500 font-bold' : 'text-zinc-500'}`}>
                        {l}
                    </div>
                ))}
            </div>
        </div>

        {/* RIGHT: STATS */}
        <div className="w-48 bg-[#080808] border-l border-zinc-900 p-4 flex flex-col justify-center gap-8">
            <div className="text-center">
                <div className="text-[9px] font-bold text-zinc-600 uppercase mb-1">Total Cases</div>
                <div className="text-xl font-mono text-blue-400">{gameState.fuzzer.casesTested.toLocaleString()}</div>
            </div>
            <div className="text-center">
                <div className="text-[9px] font-bold text-zinc-600 uppercase mb-1">Unique Crashes</div>
                <div className={`text-4xl font-black ${gameState.fuzzer.crashesFound > 0 ? 'text-red-500' : 'text-zinc-700'}`}>
                    {gameState.fuzzer.crashesFound}
                </div>
            </div>
            <div className="text-center">
                <div className="text-[9px] font-bold text-zinc-600 uppercase mb-1">Avg Depth</div>
                <div className="text-xl font-mono text-green-600">{(gameState.fuzzer.coverage * 4.2).toFixed(0)}</div>
            </div>
        </div>
    </div>
  );
};

export default Fuzzer;
