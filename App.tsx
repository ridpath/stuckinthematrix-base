
import React, { useState, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import MemoryScanner from './components/MemoryScanner';
import HexEditor from './components/HexEditor';
import SystemMonitor from './components/SystemMonitor';
import AITutor from './components/AITutor';
import ScriptTerminal from './components/ScriptTerminal';
import MorpheusIntro from './components/MorpheusIntro';
import { GameState } from './types';
import { CURRICULUM } from './levels';

const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(true);
  const [isBreaching, setIsBreaching] = useState(false);
  const [gameState, setGameState] = useState<GameState>(() => ({
    level: 1,
    playerX: 50,
    playerY: 200,
    health: 100,
    ammo: 50,
    score: 0,
    isAdmin: false,
    isNopEnabled: false,
    inventory: ['Empty'],
    enemies: [],
    platforms: CURRICULUM[0].platforms || [],
    hazards: CURRICULUM[0].hazards || [],
    packets: [],
    heap: [],
    stack: ['0x400', '0x200'],
    maxStackSize: 10,
    isGameOver: false,
    baseAddress: (0x400000 + Math.floor(Math.random() * 0xFFFFF)).toString(16).toUpperCase(),
    chatHistory: [{ role: 'model', text: 'Wake up... The Matrix has you.', mode: 'Observer' }],
    gameTick: 0,
    activeTool: 'scanner',
    monitorTab: 'network',
    asmFunctions: [],
    doorLocked: true,
    mutexLocked: true,
    title: "Stuck in the Matrix",
    githubUrl: "https://github.com/ridpath/stuckinthematrix-base",
    multiStageStatus: [false, false, false],
    eip: '0x00401000',
    esp: '0xBFFFDC00',
    payload: '',
    activeROPChain: [],
    gadgetDatabase: [],
    pointerChainBase: '00401000',
    luaScript: '-- System Auto-Scan\nprint("Scanning...");',
    scriptRunning: false
  }));

  const currentLevel = CURRICULUM.find(l => l.id === gameState.level) || CURRICULUM[0];

  useEffect(() => {
    if (showIntro || isBreaching) return;
    const timer = window.setInterval(() => {
      setGameState(prev => {
        if (prev.isGameOver) return prev;
        const update: Partial<GameState> = { gameTick: prev.gameTick + 1 };
        
        // Physics for Conveyors (Level 8)
        const onPlatform = prev.platforms.find(p => 
          prev.playerX > p.x && prev.playerX < p.x + p.width && 
          prev.playerY + 18 > p.y && prev.playerY + 18 < p.y + p.height
        );
        if (onPlatform?.type === 'conveyor') {
           update.playerX = prev.playerX - prev.score; // Using score as velocity proxy
        }

        // Hazard collision
        prev.hazards.forEach(h => {
          if (prev.playerX < h.x + h.width && prev.playerX + 18 > h.x && prev.playerY < h.y + h.height && prev.playerY + 18 > h.y) {
            if (prev.gameTick % 20 === 0) update.health = Math.max(0, prev.health - h.damage);
          }
        });

        if (currentLevel.objective(prev) && prev.playerX > 700) {
           setIsBreaching(true);
           return prev;
        }
        return { ...prev, ...update };
      });
    }, 40);
    return () => clearInterval(timer);
  }, [gameState.level, currentLevel, showIntro, isBreaching]);

  useEffect(() => {
    if (isBreaching) {
       const t = setTimeout(() => {
          setGameState(prev => {
            const nextLvlId = prev.level + 1;
            const nextLvl = CURRICULUM.find(l => l.id === nextLvlId);
            if (!nextLvl) return { ...prev, isGameOver: true };
            
            const newBase = (0x400000 + Math.floor(Math.random() * 0xFFFFF)).toString(16).toUpperCase();
            return {
              ...prev,
              ...nextLvl.initialState,
              level: nextLvlId,
              playerX: 50,
              playerY: 200,
              baseAddress: newBase,
              platforms: nextLvl.platforms || [],
              hazards: nextLvl.hazards || []
            };
          });
          setIsBreaching(false);
       }, 1500);
       return () => clearTimeout(t);
    }
  }, [isBreaching]);

  const handleHack = (key: string, value: any) => setGameState(prev => ({ ...prev, [key]: value }));

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showIntro || isBreaching) return;
    const step = 20;
    setGameState(prev => {
      let { playerX, playerY, ammo } = prev;
      if (e.key === 'ArrowUp') playerY -= step;
      if (e.key === 'ArrowDown') playerY += step;
      if (e.key === 'ArrowLeft') playerX -= step;
      if (e.key === 'ArrowRight') playerX += step;
      if (e.key === ' ' && prev.level === 3) ammo = Math.max(0, ammo - 1);

      return { ...prev, playerX, playerY, ammo };
    });
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#050505] text-zinc-300 overflow-hidden font-mono focus:outline-none" onKeyDown={handleKeyDown} tabIndex={0}>
      {showIntro && <MorpheusIntro onStart={() => setShowIntro(false)} />}
      
      {isBreaching && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center animate-pulse">
           <div className="text-4xl font-black text-green-500 italic glitch-text tracking-[0.4em]">BREACH_SUCCESS</div>
           <div className="text-[10px] text-zinc-700 uppercase mt-4">Generating Node Identity 0x{gameState.baseAddress}</div>
        </div>
      )}

      {gameState.isGameOver && (
        <div className="fixed inset-0 z-[110] bg-black flex flex-col items-center justify-center">
           <div className="text-green-500 font-black text-2xl mb-4 uppercase tracking-[0.5em]">System_Mastery_Achieved</div>
           <div className="text-zinc-600 text-[10px] uppercase">You are now a ghost in the machine.</div>
           <button onClick={() => window.location.reload()} className="mt-12 px-8 py-3 border border-green-500 text-green-500 hover:bg-green-500 hover:text-black transition-all">Re-Enter Matrix</button>
        </div>
      )}

      <header className="h-14 border-b border-zinc-900 bg-black px-8 flex items-center justify-between">
        <div className="text-green-500 font-black tracking-widest uppercase italic">{gameState.title}</div>
        <div className="flex gap-1">
          {['scanner', 'hex', 'monitor', 'asm', 'scripting', 'tutor'].map(tool => (
            <button key={tool} onClick={() => handleHack('activeTool', tool)}
              className={`text-[8px] uppercase font-black px-4 py-1.5 border transition-all ${gameState.activeTool === tool ? 'bg-green-600 text-black border-green-400 shadow-[0_0_15px_rgba(0,255,0,0.2)]' : 'border-zinc-800 text-zinc-600 hover:text-green-400'}`}>
              {tool}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 flex p-4 gap-4 overflow-hidden">
        <aside className="w-80 flex flex-col bg-black/40 border border-zinc-900 rounded-xl p-6">
           <div className="flex justify-between items-center mb-4">
              <h2 className="text-[9px] font-black text-green-900 uppercase tracking-widest">Active_Target</h2>
              <span className="text-[7px] text-zinc-800 font-black">NODE_ID: {gameState.level}</span>
           </div>
           <div className="space-y-4">
              <div className="p-3 border border-zinc-900 rounded bg-zinc-900/10">
                 <div className="text-[8px] text-zinc-600 uppercase mb-1">Mission Objective</div>
                 <div className="text-[10px] text-zinc-300 font-bold leading-relaxed">{currentLevel.title}</div>
                 <div className="text-[9px] text-zinc-500 mt-2 italic">{currentLevel.description}</div>
              </div>
              <div className="p-3 border border-zinc-800 rounded bg-black">
                 <div className="text-[8px] text-green-900 uppercase mb-1">Strategic Hint</div>
                 <div className="text-[9px] text-zinc-500 leading-relaxed">{currentLevel.hint}</div>
              </div>
           </div>
           <div className="mt-auto pt-4 border-t border-zinc-900">
              <div className="text-[7px] text-zinc-800 uppercase font-black mb-2">Technical Prerequisite</div>
              <div className="text-[9px] text-zinc-400 font-black bg-zinc-900/40 p-2 border border-zinc-800 rounded">{currentLevel.requiredSkill}</div>
           </div>
        </aside>

        <section className="flex-1 flex flex-col gap-4">
          <div className="h-[320px]">
             <GameCanvas gameState={gameState} onTick={() => {}} />
          </div>
          <div className="flex-1 min-h-0 bg-black/60 border border-zinc-900 rounded-xl overflow-hidden relative shadow-2xl">
            {gameState.activeTool === 'scanner' && <MemoryScanner gameState={gameState} onApplyHack={handleHack} />}
            {gameState.activeTool === 'hex' && <HexEditor gameState={gameState} onApplyHack={handleHack} />}
            {gameState.activeTool === 'monitor' && <SystemMonitor gameState={gameState} onUpdateTab={(t) => handleHack('monitorTab', t)} />}
            {gameState.activeTool === 'tutor' && <AITutor gameState={gameState} challenges={CURRICULUM} onApplyHack={handleHack} />}
            {gameState.activeTool === 'scripting' && <ScriptTerminal gameState={gameState} onApplyHack={handleHack} />}
          </div>
        </section>
      </main>

      <footer className="h-10 bg-black border-t border-zinc-900 px-8 flex items-center justify-between text-[8px] font-bold text-zinc-600 uppercase">
        <div className="flex gap-8">
           <span>ESP: <span className="text-blue-500">{gameState.esp}</span></span>
           <span>HEALTH: <span className="text-green-500">{gameState.health}</span></span>
           <span>STACK_SZ: <span className="text-zinc-300">{gameState.stack.length}</span></span>
        </div>
        <div className="flex gap-4">
           <span>BASE: 0x{gameState.baseAddress}</span>
           <span className="text-zinc-800">|</span>
           <span className="text-green-900 animate-pulse">Neural_Sync_Active</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
