
import React, { useMemo } from 'react';
import { GameState, Level } from '../types';
import SubliminalText from './SubliminalText';
import { CURRICULUM } from '../levels';
import { SIDE_QUESTS } from '../sideQuests';
import { CODEX_ENTRIES } from '../constants';
import { synth } from '../utils/audioSynth';

interface ContextualSidebarProps {
  gameState: GameState;
  currentLevel: Level;
}

const ContextualSidebar: React.FC<ContextualSidebarProps> = ({ gameState, currentLevel }) => {
  
  // -- ARCHIVE MODE VISUALIZER (SIDE QUESTS) --
  if (gameState.isArchiveOpen) {
      const quest = SIDE_QUESTS[gameState.sideQuestIndex] || SIDE_QUESTS[0];
      
      return (
        <aside className="w-72 flex flex-col bg-[#ECE9D8] border-2 border-white shadow-xl relative overflow-hidden shrink-0 text-black font-sans">
            {/* Retro Header */}
            <div className="bg-gradient-to-r from-blue-900 to-blue-700 p-1 flex items-center justify-between">
                <span className="text-white font-bold text-xs pl-2">PE Explorer - [Analyzed]</span>
                <div className="flex gap-0.5">
                    <div className="w-3 h-3 bg-[#ECE9D8] border border-black"></div>
                    <div className="w-3 h-3 bg-[#ECE9D8] border border-black"></div>
                </div>
            </div>

            <div className="p-3 flex-1 flex flex-col gap-4 overflow-y-auto custom-scrollbar">
                {/* File Info */}
                <div className="border border-zinc-500 bg-white p-2">
                    <div className="text-[10px] font-bold text-zinc-500 mb-1">BINARY INFORMATION</div>
                    <div className="grid grid-cols-2 gap-y-1 text-[10px] font-mono">
                        <span>Name:</span><span className="text-blue-800">{quest.filename}</span>
                        <span>Size:</span><span>14.5 KB</span>
                        <span>Arch:</span><span>x86 (32-bit)</span>
                        <span>Base:</span><span className="text-red-700">0x900000</span>
                    </div>
                </div>

                {/* Learning Module */}
                <div className="border border-zinc-500 bg-white p-2 flex-1">
                    <div className="text-[10px] font-bold text-zinc-500 mb-2 border-b pb-1">LEARNING MODULE</div>
                    <h3 className="font-bold text-xs mb-2 text-blue-900">{quest.title}</h3>
                    <p className="text-[10px] leading-relaxed mb-4 text-zinc-800">{quest.description}</p>
                    
                    <div className="bg-[#FFFFE1] border border-zinc-400 p-2 text-[9px] font-mono text-black">
                        <strong>Technique:</strong><br/>
                        {/* Short technique descriptions... simplified for brevity in this update block, assumed same as previous */}
                        Analysis of {quest.filename}. Techniques involved: String Analysis, Code Patching, Logic Reversal.
                    </div>
                </div>
            </div>
            
            <div className="bg-[#ECE9D8] border-t border-white p-1 text-[9px] text-zinc-500">
                Analysis Complete. 0 Warnings.
            </div>
        </aside>
      );
  }

  // -- VISUALIZATION: STACK FRAME --
  const renderStackVisualizer = () => {
    const bufferSize = 16;
    const currentLen = gameState.payload.length;
    const overflow = Math.max(0, currentLen - bufferSize);
    const fillPercent = Math.min(100, (currentLen / bufferSize) * 100);
    
    if (currentLen === bufferSize + 1) synth.playGlitch();

    return (
      <div className="mt-4 space-y-2 font-mono">
        <div className="text-[9px] text-zinc-500 uppercase font-bold flex justify-between">
            <span>Stack Frame</span>
            <span>ESP: {gameState.esp}</span>
        </div>
        
        <div className={`border h-12 flex items-center justify-center transition-all duration-300 relative overflow-hidden ${overflow > 0 ? 'border-red-500 bg-red-900/20 shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'border-zinc-700 bg-zinc-900/50'}`}>
           <div className="z-10 text-center">
               <div className="text-[8px] text-zinc-500 uppercase">Return Address (EIP)</div>
               <div className={`text-xs font-black ${overflow > 0 ? 'text-red-400' : 'text-zinc-600'}`}>
                   {overflow > 0 ? "OVERWRITTEN" : "0x08048400"}
               </div>
           </div>
           {overflow > 0 && (
               <div className="absolute bottom-0 left-0 w-full bg-red-600/30 transition-all duration-100" style={{ height: `${Math.min(100, overflow * 5)}%` }}></div>
           )}
        </div>

        <div className="relative border border-zinc-700 h-32 bg-zinc-900/30 flex flex-col justify-end">
           <div className="absolute top-0 right-0 p-1 text-[8px] text-zinc-600">High Mem</div>
           <div className="absolute bottom-0 right-0 p-1 text-[8px] text-zinc-600">Low Mem</div>
           
           <div 
             className={`w-full transition-all duration-100 border-t-2 ${currentLen > bufferSize ? 'bg-red-500/20 border-red-500' : 'bg-green-500/20 border-green-500'}`}
             style={{ height: `${fillPercent}%` }}
           ></div>
           
           <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-[10px] text-zinc-400 font-bold tracking-wider mix-blend-difference">
                 BUFFER [{currentLen}/{bufferSize}]
              </div>
           </div>
        </div>
      </div>
    );
  };

  // -- VISUALIZATION: POINTER CHAIN --
  const renderPointerVisualizer = () => {
    const isStatic = currentLevel.id === 3;
    return (
      <div className="mt-4 space-y-4 font-mono">
         <div className="flex flex-col items-center gap-2">
            <div className={`w-full p-2 border ${isStatic ? 'border-green-500 bg-green-900/10' : 'border-purple-500 bg-purple-900/10'} rounded relative`}>
                <div className="text-[8px] uppercase font-bold text-zinc-500 mb-1">
                    {isStatic ? "Static Base (Global)" : "Dynamic Base (Heap)"}
                </div>
                <div className={`text-xs font-black ${isStatic ? 'text-green-400' : 'text-purple-400'}`}>
                    {isStatic ? "0x00400000" : `0x${gameState.baseAddress}`}
                </div>
            </div>
            <div className="bg-zinc-800 text-zinc-300 text-[9px] px-2 py-1 rounded-full z-10 border border-zinc-700">
               + Offset {currentLevel.memoryLayout[1]?.offset || "0x??"}
            </div>
            <div className="w-full p-2 border border-blue-500 bg-blue-900/10 rounded relative">
                <div className="text-[8px] uppercase font-bold text-zinc-500 mb-1">Target Value</div>
                <div className="text-xl font-black text-blue-400">
                    {gameState.ammo || gameState.health}
                </div>
            </div>
         </div>
      </div>
    );
  };

  // -- VISUALIZATION: LOGIC GATE --
  const renderLogicVisualizer = () => {
     const flag = gameState.isAdmin || gameState.doorLocked === false; 
     return (
        <div className="mt-6 flex flex-col items-center justify-center">
            <div className={`w-24 h-24 rounded-full border-4 flex items-center justify-center transition-all duration-500 relative ${flag ? 'border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.4)]' : 'border-red-900 opacity-50'}`}>
                <div className={`text-5xl font-black ${flag ? 'text-green-500' : 'text-red-900'}`}>
                    {flag ? '1' : '0'}
                </div>
            </div>
        </div>
     );
  };

  const activeVisualizer = useMemo(() => {
     const id = currentLevel.id;
     if ([9, 31, 32, 33].includes(id)) return renderStackVisualizer();
     if ([3, 28, 19].includes(id)) return renderPointerVisualizer();
     if ([4, 6, 7, 11, 13, 26, 44].includes(id)) return renderLogicVisualizer();
     return (
        <div className="mt-6">
            <div className="flex justify-between items-end mb-2">
                <span className="text-[9px] uppercase font-bold text-zinc-500">Target Value</span>
                <span className="text-2xl font-black text-white">{gameState.health || gameState.score}</span>
            </div>
            <div className="h-1 w-full bg-zinc-900">
                <div className="h-full bg-green-500 transition-all duration-300" style={{ width: `${Math.min(100, (gameState.health / 1000) * 100)}%` }}></div>
            </div>
        </div>
     );
  }, [currentLevel, gameState]);

  // -- CODEX / GRIMOIRE SECTION --
  const unlockedEntries = useMemo(() => {
      return CODEX_ENTRIES.filter(e => gameState.unlockedCodex.includes(e.id));
  }, [gameState.unlockedCodex]);

  return (
    <aside className="w-72 flex flex-col bg-[#080808] border border-zinc-900 rounded-xl p-4 shadow-xl relative overflow-hidden shrink-0">
        <div className="absolute top-0 right-0 p-2 opacity-20 text-[60px] font-black text-zinc-800 leading-none select-none pointer-events-none">
           {gameState.level.toString().padStart(2, '0')}
        </div>
        
        {/* TAB SWITCHER */}
        <div className="flex mb-4 border-b border-zinc-800">
            <div className="flex-1 pb-2 border-b-2 border-green-600 text-[9px] font-black uppercase text-green-500 text-center">Live Ops</div>
            <div className="flex-1 pb-2 border-b-2 border-transparent text-[9px] font-black uppercase text-zinc-600 text-center relative group">
                Grimoire
                {unlockedEntries.length > 0 && <span className="absolute top-0 right-2 w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse"></span>}
            </div>
        </div>
        
        {/* Dynamic Content */}
        <div className="space-y-6 relative z-10 flex-1 flex flex-col overflow-y-auto custom-scrollbar pr-1">
           {/* Level Info */}
           <div>
              <div className="text-[8px] text-zinc-500 uppercase font-bold mb-2">Current Objective</div>
              <div className="text-xs text-zinc-200 font-bold leading-relaxed border-l-2 border-zinc-700 pl-3">
                 {currentLevel.title}
              </div>
           </div>
           
           <div className="p-3 bg-zinc-900/50 rounded border border-zinc-800/50">
              <div className="text-[8px] text-green-600 uppercase font-bold mb-1">Tactical Insight</div>
              <div className="text-[9px] text-zinc-400 leading-relaxed italic">"{currentLevel.hint}"</div>
           </div>

           {/* LIVE VISUALIZATION */}
           <div className="flex-1 bg-black/40 border border-zinc-800 rounded p-4 relative min-h-[200px]">
               <div className="absolute top-1 left-2 text-[7px] text-zinc-600 uppercase tracking-widest">
                   Live_Monitor.sys
               </div>
               {activeVisualizer}
           </div>

           {/* CODEX PREVIEW (Latest Unlocked) */}
           {unlockedEntries.length > 0 && (
               <div className="mt-4 border-t border-purple-900/30 pt-4">
                   <div className="text-[8px] text-purple-500 uppercase font-bold mb-2 tracking-widest flex justify-between">
                       <span>Latest Assimilation</span>
                       <span>{unlockedEntries.length} Entrants</span>
                   </div>
                   <div className="bg-purple-900/10 border border-purple-900/30 p-3 rounded">
                       <div className="text-[9px] font-bold text-purple-300 mb-1">{unlockedEntries[unlockedEntries.length - 1].title}</div>
                       <div className="text-[8px] text-purple-200/70 leading-relaxed font-mono">
                           {unlockedEntries[unlockedEntries.length - 1].content}
                       </div>
                   </div>
               </div>
           )}
        </div>
    </aside>
  );
};

export default ContextualSidebar;
