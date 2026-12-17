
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

  // The game re-renders several times a second. Reading state through a ref keeps
  // the fuzzing interval alive instead of being torn down and rebuilt on every
  // render, which is why it used to sit at zero cases forever.
  const liveRef = useRef(gameState);
  liveRef.current = gameState;

  // Simulate Fuzzing Loop
  useEffect(() => {
    if (!gameState.fuzzer.isRunning) return;

    const interval = setInterval(() => {
        const gameState = liveRef.current;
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
                
                // Buffer geometry for the overflow levels: buffer size, then the
                // offset that reaches the saved return address.
                const GEOM: Record<number, { buffer: number; ret: number }> = {
                    25: { buffer: 16, ret: 24 },
                    31: { buffer: 16, ret: 24 },
                    32: { buffer: 72, ret: 76 },
                    33: { buffer: 128, ret: 132 },
                    36: { buffer: 64, ret: 72 },
                };
                const geom = GEOM[gameState.level] ?? { buffer: 16, ret: 24 };
                const bufferSize = geom.buffer;
                const retOffset = geom.ret;
                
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
                    newLog.unshift(`[EXPLOIT] Offset ${offset} writes to RET. Buffer @ +0, RET @ +${retOffset}`);

                    // Leaks the level actually cares about.
                    if (gameState.level === 33) {
                        newLog.unshift(`[LEAK] Heap base disclosed: 0x${String(gameState.baseAddress).toUpperCase()}`);
                    } else if (gameState.level === 35) {
                        newLog.unshift(`[LEAK] printf() resolved in libc at 0xB7E00000`);
                    }
                    if ([31, 36].includes(gameState.level)) {
                        newLog.unshift(`[LEAK] Stack canary captured: 0xDEADBEEF`);
                    }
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
  }, [gameState.fuzzer.isRunning, activeStrategy, speed, gameState.level]);

  // Visualizer (State Space)
  // Visual-only: HiDPI backing store over a fixed LOGICAL 600x400 coordinate space.
  const VIS_W = 600;
  const VIS_H = 400;
  const [visDpr] = useState(() =>
      typeof window === 'undefined' ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  const crashPulsesRef = useRef<{ x: number; y: number; r: number }[]>([]);

  const drawVisGrid = (ctx: CanvasRenderingContext2D, alpha: number) => {
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= VIS_W; gx += 50) {
          ctx.strokeStyle = `rgba(134,245,160,${gx % 100 === 0 ? alpha * 1.8 : alpha})`;
          ctx.beginPath();
          ctx.moveTo(gx + 0.5, 0);
          ctx.lineTo(gx + 0.5, VIS_H);
          ctx.stroke();
      }
      for (let gy = 0; gy <= VIS_H; gy += 50) {
          ctx.strokeStyle = `rgba(134,245,160,${gy % 100 === 0 ? alpha * 1.8 : alpha})`;
          ctx.beginPath();
          ctx.moveTo(0, gy + 0.5);
          ctx.lineTo(VIS_W, gy + 0.5);
          ctx.stroke();
      }
  };

  useEffect(() => {
      const ctx = canvasRef.current?.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(visDpr, 0, 0, visDpr, 0, 0);
      ctx.fillStyle = '#050807';
      ctx.fillRect(0, 0, VIS_W, VIS_H);
      drawVisGrid(ctx, 0.07);
  }, [visDpr]);

  useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(visDpr, 0, 0, visDpr, 0, 0);

      // Draw background noise (State Space) in logical coordinates
      const w = VIS_W;
      const h = VIS_H;
      const reduceMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
          && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Phosphor persistence: translucent fill instead of a hard clear
      ctx.fillStyle = 'rgba(5,8,7,0.12)';
      ctx.fillRect(0, 0, w, h);
      drawVisGrid(ctx, 0.012);

      // Draw nodes
      if (gameState.fuzzer.isRunning) {
          for(let i=0; i<5; i++) {
              const x = Math.random() * w;
              const y = Math.random() * h;
              const isCrash = Math.random() > 0.95;

              if (isCrash) {
                  ctx.fillStyle = '#D3553D';
                  ctx.fillRect(x - 1, y - 1, 3, 3);
                  if (reduceMotion) {
                      ctx.strokeStyle = 'rgba(211,85,61,0.9)';
                      ctx.beginPath();
                      ctx.arc(x, y, 10, 0, Math.PI * 2);
                      ctx.stroke();
                  } else {
                      crashPulsesRef.current.push({ x, y, r: 4 });
                  }
              } else {
                  ctx.fillStyle = 'rgba(134,245,160,0.28)';
                  ctx.fillRect(x - 1, y - 1, 4, 4);
                  ctx.fillStyle = '#86F5A0';
                  ctx.fillRect(x, y, 2, 2);
              }
          }
      }

      // Expanding crash-ring pulse vectors
      if (crashPulsesRef.current.length) {
          ctx.lineWidth = 1;
          crashPulsesRef.current = crashPulsesRef.current.filter(p => {
              const life = 1 - p.r / 44;
              if (life <= 0) return false;
              ctx.strokeStyle = `rgba(211,85,61,${(0.85 * life).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
              ctx.stroke();
              ctx.strokeStyle = `rgba(242,180,85,${(0.35 * life).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(p.x - p.r - 4, p.y); ctx.lineTo(p.x - p.r + 2, p.y);
              ctx.moveTo(p.x + p.r - 2, p.y); ctx.lineTo(p.x + p.r + 4, p.y);
              ctx.moveTo(p.x, p.y - p.r - 4); ctx.lineTo(p.x, p.y - p.r + 2);
              ctx.moveTo(p.x, p.y + p.r - 2); ctx.lineTo(p.x, p.y + p.r + 4);
              ctx.stroke();
              p.r += 3;
              return true;
          });
          if (crashPulsesRef.current.length > 24) crashPulsesRef.current = crashPulsesRef.current.slice(-24);
      }
  }, [gameState.fuzzer.casesTested]);

  // Extract the most useful crash data from logs and apply to relevant GameState fields
  const applyCrashData = () => {
    const logs = gameState.fuzzer.log;
    const level = gameState.level;

    // Find the most recent exploit-relevant log line
    const exploitLine = logs.find(l => l.includes('[EXPLOIT]') || l.includes('[SUCCESS]'));
    const crashLine = logs.find(l => l.includes('[CRASH'));
    const registerLine = logs.find(l => l.includes('[REGISTERS]'));

    if (!exploitLine && !crashLine) return;

    // Parse offset from exploit line: "Offset X writes to RET"
    const offsetMatch = exploitLine?.match(/Offset (\d+)/) || crashLine?.match(/Offset[:\s]+(\d+)/);
    const eipMatch = registerLine?.match(/EIP=(0x[0-9a-fA-F]+)/);

    // Build a payload based on the discovered offset
    if (offsetMatch) {
      const offset = parseInt(offsetMatch[1]);
      let payload = 'A'.repeat(offset);

      // Append level-relevant EIP/return address
      if (level === 25) payload += '\x41\x41\x41\x41'; // pattern for EIP control demo
      else if (level === 31) payload = payload.padEnd(28, 'A');
      else if (level === 32) payload = payload.padEnd(76, 'A');
      else if (level === 33) payload = payload.padEnd(132, 'A');
      else if (level === 36) payload = payload.padEnd(72, 'A');

      onApplyHack('payload', payload);
    }

    // Apply discovered EIP to the field that actually represents it on this level.
    if (level === 25) {
      // Level 25 stores EIP_VALUE in `esp` and OVERFLOW_OFFSET in sortValue3.
      const eipVal = eipMatch?.[1]?.replace(/^0x/i, '').toUpperCase() || '41414141';
      const discoveredOffset = offsetMatch ? parseInt(offsetMatch[1], 10) : 0;
      onApplyHack({
        esp: eipVal,
        ...(discoveredOffset >= 24 ? { sortValue3: discoveredOffset } : {}),
      });
    } else {
      if (eipMatch && ![31, 32, 33, 36].includes(level)) {
        onApplyHack('eip', eipMatch[1].replace('0x', '').toUpperCase());
      }
      // Canary levels store the leaked guard in different memory fields.
      if (logs.some(l => l.includes('canary') || l.includes('CANARY'))) {
        if (level === 31) onApplyHack('sortValue3', 0xDEADBEEF);
        if (level === 36) {
          onApplyHack({ sortValue1: 0xDEADBEEF, sortValue2: 0xDEADBEEF });
        }
      }
    }

    onApplyHack('fuzzer', {
      ...gameState.fuzzer,
      log: ['[APPLIED] Crash data written to payload/eip fields.', ...gameState.fuzzer.log.slice(0, 20)]
    });
  };

  // Builds the payload the current level needs: filler to the return address,
  // then a controlled pointer that proves EIP control.
  const buildPayload = () => {
    const RET_OFFSET: Record<number, number> = { 25: 24, 31: 28, 32: 76, 33: 132, 36: 72 };
    const len = RET_OFFSET[gameState.level] ?? 24;
    return 'A'.repeat(len) + '\x41\x41\x41\x41';
  };

  const sendPayload = () => {
    const payload = buildPayload();
    onApplyHack('payload', payload);
    onApplyHack('fuzzer', {
      ...gameState.fuzzer,
      log: [
        `[SENT] ${payload.length}-byte payload written to gameState.payload - open ExploitWorkshop or the Scanner to use it.`,
        ...gameState.fuzzer.log.slice(0, 20),
      ],
    });
  };

  const hasCrashData = gameState.fuzzer.crashesFound > 0 &&
    gameState.fuzzer.log.some(l => l.includes('[EXPLOIT]') || l.includes('[SUCCESS]') || l.includes('[CRASH'));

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
    <div className="flex h-full min-h-0 flex-col overflow-y-auto custom-scrollbar bg-[var(--cx-void)] font-mono text-zinc-300 md:flex-row md:overflow-hidden">
        {/* LEFT: CONTROLS */}
        <div className="flex w-full shrink-0 flex-col border-b border-[var(--cx-hairline)] bg-[var(--cx-panel)] md:h-full md:w-64 md:min-h-0 md:overflow-y-auto md:border-b-0 md:border-r custom-scrollbar">
            <div className="p-3 border-b border-[var(--cx-hairline)] bg-[var(--cx-chassis)] shadow-[inset_0_1px_0_var(--cx-bevel-hi)]">
                <h3 className="text-xs font-black uppercase tracking-widest text-red-400">Chaos Engine v1.0</h3>
            </div>

            <div className="p-3 space-y-3">
                <div>
                    <label className="text-xs font-bold uppercase block mb-2">Mutation Strategy</label>
                    <div className="space-y-1">
                        {[
                            {id: 'bitflip', label: 'Bit Flipping', desc: 'Invert random bits'},
                            {id: 'havoc', label: 'Havoc Mode', desc: 'Random buffer insertion'},
                            {id: 'format', label: 'Format Strings', desc: '%x %n injection'}
                        ].map(s => (
                            <button
                                key={s.id}
                                onClick={() => setStrategy(s.id)}
                                className={`w-full text-left p-2 border text-xs transition-all ${activeStrategy === s.id ? 'border-red-500 bg-red-900/20 text-white shadow-[inset_3px_0_0_#D3553D]' : 'border-[var(--cx-hairline)] bg-[var(--cx-well)] hover:border-zinc-500'}`}
                            >
                                <div className="font-bold uppercase">{s.label}</div>
                                <div className="text-xs text-zinc-400">{s.desc}</div>
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="text-xs font-bold uppercase block mb-2 flex justify-between">
                        <span>Mutation Rate</span>
                        <span className="tabular-nums text-zinc-200">{(gameState.fuzzer.mutationRate * 100).toFixed(0)}%</span>
                    </label>
                    <input 
                        type="range" min="0" max="1" step="0.1" 
                        value={gameState.fuzzer.mutationRate}
                        onChange={(e) => setMutationRate(parseFloat(e.target.value))}
                        className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-500"
                    />
                </div>

                <div>
                    <label className="text-xs font-bold uppercase block mb-2">Execution Speed</label>
                    <div className="flex gap-1">
                        {[1, 2, 5, 10].map(x => (
                            <button key={x} onClick={() => setSpeed(x)} className={`flex-1 py-1 text-xs border ${speed === x ? 'bg-zinc-700 text-white border-zinc-500 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]' : 'border-[var(--cx-hairline)] bg-[var(--cx-well)] hover:border-zinc-500'} tabular-nums`}>{x}x</button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-auto p-3 border-t border-[var(--cx-hairline)] shrink-0">
                <button
                    onClick={toggleRun}
                    className={`w-full py-2.5 font-black uppercase text-xs tracking-widest border transition-all ${gameState.fuzzer.isRunning ? 'bg-red-600 text-white border-red-500 animate-pulse' : 'bg-zinc-800 text-zinc-400 border-zinc-600 hover:text-white'}`}
                >
                    {gameState.fuzzer.isRunning ? 'STOP FUZZING' : 'START CHAOS'}
                </button>
            </div>
        </div>

        {/* CENTER: VISUALIZER */}
        <div className="relative flex min-h-[340px] min-w-0 flex-1 flex-col bg-[var(--cx-void)]">
            <div className="absolute top-4 left-4 z-10 space-y-1">
                <div className="text-xs font-bold text-[var(--cx-text-muted)] uppercase tracking-[0.18em]">State Space Coverage</div>
                <div className="text-2xl font-black text-white tabular-nums [text-shadow:0_0_8px_rgba(134,245,160,0.35)]">{gameState.fuzzer.coverage.toFixed(1)}%</div>
            </div>
            
            <div className="relative min-h-0 flex-1 overflow-hidden bg-[#050807] shadow-[inset_0_0_0_1px_var(--cx-hairline),inset_0_0_40px_rgba(0,0,0,0.85)]">
                <canvas ref={canvasRef} width={VIS_W * visDpr} height={VIS_H * visDpr} className="block w-full h-full object-cover opacity-80" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.55)_100%)]" />
                <span aria-hidden="true" className={`pointer-events-none absolute bottom-2.5 right-3 inline-block h-1.5 w-1.5 rounded-full ${gameState.fuzzer.isRunning ? 'bg-[#86F5A0] shadow-[0_0_6px_#86F5A0] bell-led-pulse' : 'bg-zinc-600'}`} />
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[var(--cx-bevel-hi)] opacity-40" />
            </div>

            <div className="h-48 shrink-0 border-t border-[var(--cx-hairline)] bg-[var(--cx-well)] p-2 font-mono text-sm overflow-auto custom-scrollbar">
                {gameState.fuzzer.log.map((l, i) => (
                    <div key={i} className={`mb-1 border-l-2 pl-2 ${l.includes('CRASH') ? 'border-red-500 text-red-400 font-bold' : 'border-transparent text-zinc-400'}`}>
                        {l}
                    </div>
                ))}
            </div>
        </div>

        {/* RIGHT: STATS */}
        <div className="flex w-full shrink-0 flex-row flex-wrap justify-center gap-4 border-t border-[var(--cx-hairline)] bg-[var(--cx-panel)] p-3 md:w-56 md:flex-col md:justify-center md:gap-6 md:border-l md:border-t-0 md:p-4">
            <div className="text-center">
                <div className="text-xs font-bold text-[var(--cx-text-muted)] uppercase mb-1">Total Cases</div>
                <div className="text-xl font-mono tabular-nums text-blue-400">{gameState.fuzzer.casesTested.toLocaleString()}</div>
            </div>
            <div className="text-center">
                <div className="text-xs font-bold text-[var(--cx-text-muted)] uppercase mb-1">Unique Crashes</div>
                <div className={`text-4xl font-black tabular-nums ${gameState.fuzzer.crashesFound > 0 ? 'text-red-500' : 'text-[var(--cx-text-muted)]'}`}>
                    {gameState.fuzzer.crashesFound}
                </div>
            </div>
            <div className="text-center">
                <div className="text-xs font-bold text-[var(--cx-text-muted)] uppercase mb-1">Avg Depth</div>
                <div className="text-xl font-mono tabular-nums text-green-500">{(gameState.fuzzer.coverage * 4.2).toFixed(0)}</div>
            </div>
            {hasCrashData && (
              <div className="text-center pt-2 border-t border-[var(--cx-hairline)]">
                <button
                  onClick={applyCrashData}
                  className="w-full py-2 text-xs font-black uppercase border border-orange-500/60 bg-orange-950/40 text-orange-300 hover:bg-orange-800/60 transition-colors"
                  title="Write discovered crash offset and EIP to payload/eip GameState fields"
                >
                  APPLY CRASH DATA
                </button>
                <div className="text-xs text-[var(--cx-text-muted)] mt-1">Writes payload + eip</div>
              </div>
            )}
            {hasCrashData && (
              <div className="text-center">
                <button
                  onClick={sendPayload}
                  className="w-full py-2 text-xs font-black uppercase border border-cyan-500/60 bg-cyan-950/40 text-cyan-300 hover:bg-cyan-800/60 transition-colors"
                  title="Write the built payload into gameState.payload for the Exploit Workshop and Scanner"
                >
                  COPY / SEND PAYLOAD
                </button>
                <div className="text-xs text-[var(--cx-text-muted)] mt-1">{buildPayload().length} bytes ready</div>
              </div>
            )}
        </div>
    </div>
  );
};

export default Fuzzer;
