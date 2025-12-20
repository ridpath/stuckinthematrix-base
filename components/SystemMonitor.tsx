
import React, { useState } from 'react';
import { GameState } from '../types';

interface SystemMonitorProps {
  gameState: GameState;
  onUpdateTab: (tab: string) => void;
}

const SystemMonitor: React.FC<SystemMonitorProps> = ({ gameState, onUpdateTab }) => {
  const tabs = [
    { id: 'network', label: 'Net_Sniff', lvl: 9 },
    { id: 'solver', label: 'C_Solver', lvl: 21 },
    { id: 'pointers', label: 'Ptr_Map', lvl: 28 },
    { id: 'git', label: 'Git_VCS', lvl: 11 },
    { id: 'api', label: 'API_Tool', lvl: 12 },
    { id: 'regex', label: 'Regex_Ptn', lvl: 14 }
  ];

  const [serialIn, setSerialIn] = useState('');

  return (
    <div className="flex flex-col h-full bg-[#050505] border border-zinc-900 rounded-lg overflow-hidden font-mono text-[10px]">
      {/* Tab Header */}
      <div className="flex bg-zinc-900/50 border-b border-zinc-900 overflow-x-auto custom-scrollbar no-scrollbar">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => onUpdateTab(t.id)}
            className={`px-6 py-3 border-r border-zinc-900 whitespace-nowrap transition-all uppercase font-black tracking-widest ${gameState.monitorTab === t.id ? 'bg-black text-green-500 border-b-2 border-b-green-500' : 'text-zinc-700 hover:bg-zinc-900 hover:text-zinc-400'}`}
          >
            {gameState.level >= t.lvl ? '[✓] ' : '[?] '}
            {t.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 p-6 overflow-auto bg-black/30 custom-scrollbar">
        {/* PATH B: CONSTRAINT SOLVER */}
        {gameState.monitorTab === 'solver' && (
          <div className="space-y-8">
            <h4 className="text-green-900 uppercase font-black tracking-[0.4em] mb-4 border-b border-zinc-900 pb-2">Algorithmic Constraint Solver</h4>
            
            <div className="grid grid-cols-2 gap-8">
              {/* Level 21: Serial */}
              <div className="p-5 border border-zinc-900 bg-zinc-900/20 rounded-lg shadow-inner">
                <div className="text-zinc-700 mb-4 uppercase font-bold text-[8px] tracking-widest flex items-center gap-2">
                   <div className="w-1 h-3 bg-blue-900"></div> Serial Keygen Module
                </div>
                <div className="flex flex-col gap-4">
                  <input 
                    type="text" 
                    placeholder="Enter Serial..." 
                    value={serialIn}
                    onChange={(e) => {
                       setSerialIn(e.target.value.toUpperCase());
                       onUpdateTab('serialInput:' + e.target.value.toUpperCase());
                    }}
                    className="bg-black border border-zinc-800 p-3 w-full text-blue-500 text-center text-xl tracking-[0.8em] font-black focus:border-blue-600 outline-none transition-all" 
                  />
                  <div className="text-[7px] text-zinc-800 text-center uppercase tracking-widest">Validator: CMP [serial+ECX], 'A'</div>
                </div>
              </div>

              {/* Level 22: XOR */}
              <div className="p-5 border border-zinc-900 bg-zinc-900/20 rounded-lg shadow-inner">
                <div className="text-zinc-700 mb-4 uppercase font-bold text-[8px] tracking-widest flex items-center gap-2">
                   <div className="w-1 h-3 bg-green-900"></div> XOR Constraint Resolver
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <input 
                      type="number" 
                      placeholder="0xKey"
                      onChange={(e) => onUpdateTab('xorKey:' + e.target.value)}
                      className="bg-black border border-zinc-800 p-3 w-full text-green-500 text-center text-xl font-black focus:border-green-600 outline-none transition-all" 
                    />
                  </div>
                  <div className="text-zinc-500 text-[12px] font-black">⊕ 0x41 == 0x13</div>
                </div>
              </div>
            </div>

            {/* Level 23: Multi-Stage */}
            <div className="p-6 border border-zinc-900 bg-zinc-900/40 rounded-lg">
              <div className="text-zinc-700 mb-6 uppercase font-bold text-[8px] tracking-widest border-b border-zinc-900 pb-2">Multi-Stage Auth Chain</div>
              <div className="flex justify-between items-center px-10">
                 {['Length(8)', 'Prefix(ABC)', 'Value(1234)'].map((label, idx) => (
                    <div key={label} className="flex flex-col items-center gap-3">
                       <div className={`w-12 h-12 rounded-full border-4 flex items-center justify-center transition-all ${gameState.multiStageStatus[idx] ? 'border-green-600 bg-green-900/20 text-green-500' : 'border-zinc-900 text-zinc-900'}`}>
                          {gameState.multiStageStatus[idx] ? '✓' : idx + 1}
                       </div>
                       <span className={`text-[8px] uppercase font-bold ${gameState.multiStageStatus[idx] ? 'text-green-800' : 'text-zinc-800'}`}>{label}</span>
                       <button onClick={() => onUpdateTab(`stage:${idx}:toggle`)} className="px-2 py-0.5 border border-zinc-800 text-[6px] hover:text-white uppercase transition-all">Solve</button>
                    </div>
                 ))}
                 <div className="h-[2px] w-full bg-zinc-900 absolute -z-10 left-0"></div>
              </div>
            </div>
          </div>
        )}

        {/* PATH D: POINTER MAP */}
        {gameState.monitorTab === 'pointers' && (
          <div className="space-y-6">
            <h4 className="text-blue-900 uppercase font-black tracking-[0.4em] mb-4 border-b border-zinc-900 pb-2">Static-to-Dynamic Resolver</h4>
            <div className="flex flex-col gap-4 relative">
              <div className="absolute left-6 top-10 bottom-10 w-[1px] bg-gradient-to-b from-blue-900 via-zinc-900 to-transparent"></div>
              
              <div className="flex items-center gap-4 p-4 bg-zinc-900/20 border border-zinc-900 rounded-lg group hover:border-blue-900/50 transition-all">
                <div className="w-8 h-8 rounded bg-blue-900/20 flex items-center justify-center text-blue-500 font-black">B</div>
                <div className="flex-1">
                   <div className="text-[7px] text-zinc-700 uppercase mb-1">Module Base Address</div>
                   <div className="text-blue-400 font-black text-[12px]">"matrix.exe" + 0x{gameState.pointerChainBase}</div>
                </div>
              </div>

              {[0x14, 0xA8, 0x00].map((offset, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-zinc-900/20 border border-zinc-900 rounded-lg ml-10 group hover:border-purple-900/50 transition-all">
                  <div className="w-8 h-8 rounded bg-purple-900/20 flex items-center justify-center text-purple-500 font-black">+{i+1}</div>
                  <div className="flex-1">
                     <div className="text-[7px] text-zinc-700 uppercase mb-1">Layer Offset 0x{offset.toString(16)}</div>
                     <div className="text-purple-400 font-black text-[12px]">→ [PTR + 0x{offset.toString(16).toUpperCase()}]</div>
                  </div>
                  {i === 2 && <div className="text-green-500 animate-pulse font-black text-[9px]">[RESOLVED_OK]</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Standard Network Tool */}
        {gameState.monitorTab === 'network' && (
          <div className="space-y-4">
             <h4 className="text-zinc-800 uppercase font-black tracking-widest border-b border-zinc-900 pb-2">Network Packet Stream</h4>
             {gameState.packets.length === 0 ? (
               <div className="h-60 flex items-center justify-center text-zinc-900 text-[8px] uppercase tracking-[0.5em] italic">Scanning_Frequency_0x44...</div>
             ) : (
               <div className="space-y-2">
                 {gameState.packets.map(p => (
                   <div key={p.id} className="p-3 bg-zinc-900/20 border border-zinc-900 flex justify-between items-center group hover:bg-green-900/10 cursor-pointer">
                     <div className="flex gap-4 items-center">
                        <span className={`font-black ${p.type === 'TCP' ? 'text-green-500' : 'text-blue-500'}`}>[{p.type}]</span>
                        <span className="text-zinc-600 font-mono text-[9px]">{p.source} &rarr; {p.destination}</span>
                     </div>
                     <button onClick={() => onUpdateTab('capture:' + p.id)} className="text-[7px] text-zinc-800 group-hover:text-green-400 font-black uppercase">[Capture_Dump]</button>
                   </div>
                 ))}
               </div>
             )}
          </div>
        )}

        {/* Empty states for other tools */}
        {['git', 'api', 'regex'].includes(gameState.monitorTab) && (
          <div className="h-full flex items-center justify-center flex-col gap-4">
             <div className="text-[12px] text-zinc-900 font-black uppercase tracking-[1em]">Restricted_Access</div>
             <div className="text-[8px] text-zinc-800">Module available in Higher Levels (Level {tabs.find(t=>t.id === gameState.monitorTab)?.lvl})</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SystemMonitor;
