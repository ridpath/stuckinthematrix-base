
import React from 'react';
import { MEMORY_ADDRESS_MAP } from '../constants';
import { GameState } from '../types';

interface MemoryEditorProps {
  gameState: GameState;
  onEdit: (key: string, value: number) => void;
}

const MemoryEditor: React.FC<MemoryEditorProps> = ({ gameState, onEdit }) => {
  return (
    <div className="flex flex-col h-full bg-[#111] border border-zinc-800 rounded-lg shadow-2xl">
      <div className="p-3 border-b border-zinc-800 bg-zinc-900 flex justify-between items-center">
        <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          Live Memory Inspector
        </h3>
        <span className="text-[0.625rem] mono text-zinc-500">v1.4.2-STABLE</span>
      </div>
      
      <div className="flex-1 overflow-auto p-2">
        <table className="w-full text-left text-xs mono">
          <thead>
            <tr className="text-zinc-500 border-b border-zinc-800">
              <th className="py-2 font-normal">Address</th>
              <th className="py-2 font-normal">Label</th>
              <th className="py-2 font-normal">Type</th>
              <th className="py-2 font-normal">Value</th>
            </tr>
          </thead>
          <tbody>
            {MEMORY_ADDRESS_MAP.map((mem) => (
              <tr key={mem.address} className="hover:bg-zinc-800 group border-b border-zinc-800/50">
                <td className="py-2 text-zinc-500">{mem.address}</td>
                <td className="py-2 font-semibold text-zinc-300">{mem.label}</td>
                <td className="py-2 italic text-zinc-600">{mem.type}</td>
                <td className="py-2">
                  <input
                    type="number"
                    value={gameState[mem.key as keyof GameState] as number}
                    onChange={(e) => onEdit(mem.key, parseFloat(e.target.value))}
                    className="bg-transparent text-green-400 focus:outline-none w-20 focus:bg-zinc-700 rounded px-1 transition-colors"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="p-3 border-t border-zinc-800 text-[0.625rem] text-zinc-500 mono bg-zinc-900/50">
        Memory scanning for base address 0x0040000... Success.
      </div>
    </div>
  );
};

export default MemoryEditor;
