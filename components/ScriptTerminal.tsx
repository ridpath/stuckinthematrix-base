
import React, { useState } from 'react';
import { GameState } from '../types';

interface ScriptTerminalProps {
  gameState: GameState;
  onApplyHack: (key: string, value: any) => void;
}

const ScriptTerminal: React.FC<ScriptTerminalProps> = ({ gameState, onApplyHack }) => {
  const [code, setCode] = useState(gameState.luaScript);
  const [logs, setLogs] = useState<string[]>(["Automation engine initialized...", "Ready for deployment."]);

  const runScript = () => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Executing script...`]);
    onApplyHack('scriptRunning', true);
    setTimeout(() => {
      setLogs(prev => [...prev, `[SUCCESS] Health lock applied at 0x400`, `[SUCCESS] Score multiplier detached.`]);
    }, 1000);
  };

  const stopScript = () => {
    onApplyHack('scriptRunning', false);
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Script terminated.`]);
  };

  return (
    <div className="flex h-full font-mono text-[10px]">
      <div className="flex-1 flex flex-col border-r border-zinc-900">
        <div className="p-2 bg-zinc-900 border-b border-zinc-800 text-blue-400 font-bold uppercase">Script_Editor.lua</div>
        <textarea 
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="flex-1 bg-black p-4 text-green-400 focus:outline-none resize-none leading-relaxed"
          spellCheck={false}
        />
        <div className="p-2 flex gap-2 bg-zinc-900/50">
          <button 
            onClick={runScript}
            className={`px-4 py-1 border border-green-500 font-bold uppercase transition-all ${gameState.scriptRunning ? 'bg-green-900/40 opacity-50' : 'hover:bg-green-500 hover:text-black'}`}>
            Deploy
          </button>
          <button 
            onClick={stopScript}
            className="px-4 py-1 border border-red-500 text-red-500 font-bold uppercase hover:bg-red-500 hover:text-black transition-all">
            Halt
          </button>
        </div>
      </div>
      <div className="w-64 bg-black/40 flex flex-col">
        <div className="p-2 bg-zinc-900 border-b border-zinc-800 text-zinc-500 uppercase">Execution_Log</div>
        <div className="flex-1 p-4 overflow-auto custom-scrollbar space-y-1">
          {logs.map((log, i) => (
            <div key={i} className={`text-[8px] ${log.includes('[SUCCESS]') ? 'text-green-500' : 'text-zinc-600'}`}>
              {log}
            </div>
          ))}
          {gameState.scriptRunning && <div className="text-green-500 animate-pulse text-[8px]">> RUNNING_MAIN_LOOP...</div>}
        </div>
      </div>
    </div>
  );
};

export default ScriptTerminal;
