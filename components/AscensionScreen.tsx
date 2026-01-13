import React, { useState, useEffect } from 'react';
import { GameState } from '../types';

interface AscensionScreenProps {
  gameState: GameState;
  onRestart: () => void;
}

const AscensionScreen: React.FC<AscensionScreenProps> = ({ gameState, onRestart }) => {
  const [phase, setPhase] = useState(0);
  const [statsVisible, setStatsVisible] = useState(false);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 2000),
      setTimeout(() => setPhase(3), 3500),
      setTimeout(() => setStatsVisible(true), 5000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const techniques = [
    { id: 1, name: 'Buffer Overflow', levels: '1-5' },
    { id: 2, name: 'Integer Bugs', levels: '6-10' },
    { id: 3, name: 'Format Strings', levels: '11-15' },
    { id: 4, name: 'Race Conditions', levels: '16-20' },
    { id: 5, name: 'Heap Feng Shui', levels: '21-25' },
    { id: 6, name: 'ROP Chains', levels: '26-30' },
    { id: 7, name: 'Stack Canaries', levels: '31-32' },
    { id: 8, name: 'Shellcode', levels: '33' },
    { id: 9, name: 'ret2libc', levels: '34' },
    { id: 10, name: 'ASLR Bypass', levels: '35-36' },
    { id: 11, name: 'ROP Chain', levels: '37' },
    { id: 12, name: 'Use-After-Free', levels: '38' },
    { id: 13, name: 'Double Free', levels: '39' },
    { id: 14, name: 'Integer Overflow', levels: '40' },
    { id: 15, name: 'Format String Write', levels: '41' },
    { id: 16, name: 'Stack Pivot', levels: '42' },
    { id: 17, name: 'RELRO Bypass', levels: '43' },
    { id: 18, name: 'Kernel Exploit', levels: '44' },
    { id: 19, name: 'FULL SYNTHESIS', levels: '45' },
  ];

  const timeline = [
    '1988 - Morris Worm',
    '1996 - Aleph One: Stack Smashing',
    '2001 - Code Red & Nimda',
    '2007 - ROP Emerges',
    '2014 - Shellshock',
    '2024 - eBPF Exploits',
  ];

  return (
    <div className="fixed inset-0 z-[200] bg-black flex items-center justify-center overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(251,191,36,0.1),transparent_70%)] animate-pulse"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]"></div>
      
      {/* Matrix Rain Effect */}
      <div className="absolute inset-0 opacity-20">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute top-0 text-green-500 text-xs font-mono animate-matrix-rain"
            style={{
              left: `${i * 5}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`
            }}
          >
            {Array.from({ length: 50 }).map((_, j) => (
              <div key={j}>{String.fromCharCode(0x30A0 + Math.random() * 96)}</div>
            ))}
          </div>
        ))}
      </div>

      <div className="relative z-10 max-w-6xl w-full px-8 text-center">
        {/* Phase 1: OM Symbol */}
        {phase >= 1 && (
          <div className={`mb-8 transition-all duration-1000 ${phase >= 2 ? 'opacity-30 scale-75' : 'opacity-100 scale-100'}`}>
            <div className="text-9xl text-yellow-400 font-bold animate-pulse mb-4">ॐ</div>
          </div>
        )}

        {/* Phase 2: ASCENSION COMPLETE */}
        {phase >= 2 && (
          <div className={`transition-all duration-1000 ${phase >= 3 ? 'opacity-50 scale-90 -translate-y-20' : 'opacity-100 scale-100'}`}>
            <h1 className="text-7xl md:text-9xl font-black uppercase tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 animate-gradient">
              ASCENSION
            </h1>
            <h2 className="text-3xl md:text-5xl font-bold text-green-400 mb-6 animate-pulse">
              COMPLETE
            </h2>
            <div className="text-xl text-zinc-400 font-mono">
              45 / 45 LEVELS MASTERED
            </div>
          </div>
        )}

        {/* Phase 3: Tat Tvam Asi */}
        {phase >= 3 && (
          <div className={`mt-12 transition-all duration-1000 ${statsVisible ? 'opacity-50 scale-90' : 'opacity-100'}`}>
            <div className="border-t border-b border-yellow-600/50 py-8 mb-8">
              <p className="text-3xl italic text-yellow-400 font-light mb-4">
                "Tat Tvam Asi"
              </p>
              <p className="text-xl text-zinc-400">
                Thou Art That
              </p>
              <p className="text-sm text-zinc-500 mt-4 max-w-2xl mx-auto">
                You are not separate from the system. You ARE the system examining itself.
                Every vulnerability is misplaced trust. Security is an eternal dance.
              </p>
            </div>
          </div>
        )}

        {/* Phase 4: Stats & Journey */}
        {statsVisible && (
          <div className="animate-fade-in-up">
            {/* Techniques Mastered */}
            <div className="mb-12 bg-black/60 border border-yellow-900/50 rounded-xl p-8 backdrop-blur">
              <h3 className="text-2xl font-bold text-yellow-400 mb-6 uppercase tracking-wider">
                🏆 Techniques Mastered
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 text-left">
                {techniques.map((tech, idx) => (
                  <div
                    key={tech.id}
                    className="bg-green-900/20 border border-green-700/50 rounded p-3 animate-fade-in-up"
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    <div className="text-xs text-green-400 font-mono font-bold">
                      {tech.name}
                    </div>
                    <div className="text-[10px] text-zinc-500 mt-1">
                      Levels {tech.levels}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Exploitation Timeline */}
            <div className="mb-12 bg-black/60 border border-purple-900/50 rounded-xl p-8 backdrop-blur">
              <h3 className="text-2xl font-bold text-purple-400 mb-6 uppercase tracking-wider">
                📜 The Journey (1988-2024)
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-left">
                {timeline.map((event, idx) => (
                  <div
                    key={idx}
                    className="bg-purple-900/20 border border-purple-700/50 rounded p-3 animate-fade-in-up"
                    style={{ animationDelay: `${0.5 + idx * 0.1}s` }}
                  >
                    <div className="text-sm text-purple-300 font-mono">
                      {event}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Final Stats */}
            <div className="mb-8 bg-black/80 border border-zinc-700 rounded-xl p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                <div>
                  <div className="text-4xl font-bold text-green-400">45</div>
                  <div className="text-xs text-zinc-500 uppercase">Levels</div>
                </div>
                <div>
                  <div className="text-4xl font-bold text-blue-400">19</div>
                  <div className="text-xs text-zinc-500 uppercase">Techniques</div>
                </div>
                <div>
                  <div className="text-4xl font-bold text-purple-400">36</div>
                  <div className="text-xs text-zinc-500 uppercase">Years Covered</div>
                </div>
                <div>
                  <div className="text-4xl font-bold text-yellow-400">∞</div>
                  <div className="text-xs text-zinc-500 uppercase">Possibilities</div>
                </div>
              </div>
            </div>

            {/* Ghost Mode Badge */}
            {gameState.ghostMode && (
              <div className="mb-8 border-2 border-red-500 bg-red-900/30 rounded-xl p-6 animate-pulse">
                <div className="text-3xl mb-2">👻</div>
                <div className="text-xl font-bold text-red-400 uppercase">
                  GHOST MODE ACTIVATED
                </div>
                <div className="text-sm text-zinc-400 mt-2">
                  Level 45 completed with 0 damage taken
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={onRestart}
                className="px-8 py-4 bg-green-600 hover:bg-green-500 text-black font-bold uppercase tracking-wider rounded-lg transition-all duration-300 shadow-[0_0_20px_rgba(34,197,94,0.5)] hover:shadow-[0_0_40px_rgba(34,197,94,0.8)] hover:scale-105"
              >
                Re-enter the Dream
              </button>
              <button
                onClick={() => window.location.href = 'https://github.com'}
                className="px-8 py-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold uppercase tracking-wider rounded-lg transition-all duration-300 border border-zinc-600"
              >
                Share Your Journey
              </button>
            </div>

            {/* Final Quote */}
            <div className="mt-12 text-zinc-600 text-sm italic max-w-2xl mx-auto">
              "From Morris Worm to eBPF exploits, from stack smashing to kernel compromise,
              you have walked the path. The cycle is eternal. The dance continues."
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AscensionScreen;
