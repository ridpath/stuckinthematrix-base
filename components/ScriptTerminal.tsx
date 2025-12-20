
import React, { useState, useEffect } from 'react';
import { GameState } from '../types';

interface ScriptTerminalProps {
  gameState: GameState;
  onApplyHack: (key: string, value: any) => void;
}

const ScriptTerminal: React.FC<ScriptTerminalProps> = ({ gameState, onApplyHack }) => {
  const [code, setCode] = useState(gameState.luaScript);
  const [logs, setLogs] = useState<string[]>(["[SYS] Lua JIT Compiler initialized...", "[SYS] Waiting for input..."]);

  // Simple syntax highlighting visualization (rendering only)
  const renderHighlightedCode = (input: string) => {
    return input.split('\n').map((line, i) => (
      <div key={i} className="leading-relaxed whitespace-pre">
        <span className="text-zinc-600 select-none w-8 inline-block text-right mr-4 border-r border-zinc-800 pr-2">{i + 1}</span>
        {line.split(/(\s+)/).map((token, j) => {
          if (['local', 'function', 'end', 'if', 'then', 'else', 'return', 'while', 'do', 'print'].includes(token)) 
            return <span key={j} className="text-purple-400 font-bold">{token}</span>;
          if (token.match(/".*"/)) return <span key={j} className="text-green-400">{token}</span>;
          if (token.match(/\d+/)) return <span key={j} className="text-blue-400">{token}</span>;
          if (token.match(/--.*/)) return <span key={j} className="text-zinc-500 italic">{token}</span>;
          return <span key={j} className="text-zinc-300">{token}</span>;
        })}
      </div>
    ));
  };

  const runScript = () => {
    // EASTER EGG: Command Interception
    const cleanCode = code.trim().toLowerCase();
    
    // BLUE SCREEN PRANK TRIGGER: Infinite Loop or Heap Overflow
    if (cleanCode.includes("while true do") && !cleanCode.includes("break")) {
        // Simple heuristic for infinite loop
        onApplyHack('bsodActive', true);
        return;
    }
    if (cleanCode.includes("malloc") && cleanCode.includes("1000000000")) {
        // Massive allocation
        onApplyHack('bsodActive', true);
        return;
    }

    // --- HACKER GROUPS ---
    if (cleanCode.includes('w00w00')) {
        setLogs(prev => [...prev, `[w00w00] The largest non-existent security group.`]);
        return;
    }
    if (cleanCode.includes('adm')) {
        setLogs(prev => [...prev, `[ADM] Mutation engine loaded. Sniffing active.`]);
        return;
    }
    if (cleanCode.includes('dead protocol society') || cleanCode.includes('dps')) {
        setLogs(prev => [...prev, `[DPS] The protocol is dead. Long live the packet.`]);
        return;
    }
    if (cleanCode.includes('cdc') || cleanCode.includes('cult of the dead cow')) {
        setLogs(prev => [...prev, `[cDc] The herd is watching. Back Orifice installed.`]);
        return;
    }
    if (cleanCode.includes('l0pht')) {
        setLogs(prev => [...prev, `[L0pht] Heavy Industries. Making the theoretical practical.`]);
        return;
    }

    // --- POP CULTURE & CLASSICS ---
    if (cleanCode.startsWith('sudo')) {
        setLogs(prev => [...prev, `[ROOT] Nice try. Backdoor patched.`]);
        return;
    }
    if (cleanCode === 'help') {
        setLogs(prev => [...prev, `[SYS] Help is not coming.`]);
        return;
    }
    if (cleanCode === 'whoami') {
        setLogs(prev => [...prev, `[SYS] You are the glitch.`]);
        return;
    }
    if (cleanCode.includes('rm -rf')) {
        setLogs(prev => [...prev, `[SYS] Do not attempt self-destruction.`]);
        return;
    }
    if (cleanCode.includes('joshua')) {
        setLogs(prev => [...prev, `[WOPR] GREETINGS PROFESSOR FALKEN.`]);
        return;
    }
    if (cleanCode.includes('global thermonuclear war')) {
        setLogs(prev => [...prev, `[WOPR] A STRANGE GAME. THE ONLY WINNING MOVE IS NOT TO PLAY.`]);
        return;
    }
    if (cleanCode.includes('hack the planet')) {
        setLogs(prev => [...prev, `[ZERO_COOL] HACK THE PLANET!!`]);
        return;
    }

    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] > Compiling script...`]);
    onApplyHack('scriptRunning', true);
    
    // Simulate execution steps
    setTimeout(() => {
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] > Attaching to process memory...`]);
    }, 400);

    setTimeout(() => {
      setLogs(prev => [...prev, `[SUCCESS] Hook injected at 0x400`, `[SUCCESS] Loop active. Integrity verified.`]);
    }, 1000);
  };

  const stopScript = () => {
    onApplyHack('scriptRunning', false);
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] > Process detached. Script terminated.`]);
  };

  return (
    <div className="flex h-full font-mono text-[10px] bg-[#0c0c0c]">
      <div className="flex-1 flex flex-col border-r border-zinc-900 relative">
        <div className="p-2 bg-[#111] border-b border-zinc-800 flex justify-between items-center">
            <span className="text-blue-400 font-bold uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                matrix_script_editor.lua
            </span>
            <span className="text-zinc-600">UTF-8</span>
        </div>
        
        <div className="flex-1 relative overflow-hidden group">
            {/* Input Layer */}
            <textarea 
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="absolute inset-0 w-full h-full bg-transparent text-transparent caret-white p-4 font-mono text-[10px] leading-relaxed resize-none focus:outline-none z-10 pl-12"
                spellCheck={false}
            />
            {/* Visualization Layer */}
            <div className="absolute inset-0 w-full h-full p-4 pointer-events-none z-0 overflow-auto">
                {renderHighlightedCode(code)}
            </div>
        </div>

        <div className="p-2 flex gap-2 bg-[#111] border-t border-zinc-800">
          <button 
            onClick={runScript}
            className={`px-6 py-1.5 border border-green-600/50 font-bold uppercase transition-all flex items-center gap-2 ${gameState.scriptRunning ? 'bg-green-900/20 text-green-500 opacity-50' : 'bg-green-600 text-black hover:bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]'}`}>
            <span>▶</span> Deploy
          </button>
          <button 
            onClick={stopScript}
            className="px-6 py-1.5 border border-red-900/50 text-red-500 font-bold uppercase hover:bg-red-900/20 transition-all">
            ■ Halt
          </button>
        </div>
      </div>

      <div className="w-64 bg-[#080808] flex flex-col shadow-inner">
        <div className="p-2 bg-[#111] border-b border-zinc-800 text-zinc-500 uppercase font-bold tracking-wider">Output_Terminal</div>
        <div className="flex-1 p-4 overflow-auto custom-scrollbar space-y-1.5 font-mono">
          {logs.map((log, i) => (
            <div key={i} className={`text-[9px] border-l-2 pl-2 ${log.includes('[SUCCESS]') ? 'text-green-500 border-green-500' : (log.includes('[SYS]') ? 'text-blue-400 border-blue-500' : 'text-zinc-500 border-zinc-700')}`}>
              {log}
            </div>
          ))}
          {gameState.scriptRunning && (
              <div className="flex items-center gap-2 text-green-500 animate-pulse mt-4 pt-2 border-t border-zinc-900">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-[8px] font-black tracking-widest">EXECUTING_MAIN_LOOP</span>
              </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScriptTerminal;
