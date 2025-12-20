
import React, { useState, useMemo } from 'react';
import { GameState } from '../types';
import { SYSTEM_BASE_ADDR } from '../constants';

interface HexEditorProps {
  gameState: GameState;
  onApplyHack: (key: string, value: any) => void;
}

const HexEditor: React.FC<HexEditorProps> = ({ gameState, onApplyHack }) => {
  const [offset, setOffset] = useState(0);

  const hexData = useMemo(() => {
    const bytes: string[] = [];
    const base = parseInt(SYSTEM_BASE_ADDR, 16);
    
    for (let i = 0; i < 256; i++) {
      let byteValue = "00";
      // Offset 10: Health
      if (i === 10) byteValue = Math.floor(gameState.health).toString(16).padStart(2, '0');
      // Offset 20: Admin
      if (i === 20) byteValue = gameState.isAdmin ? "01" : "00";
      // Offset 100: Inventory String
      const inv = gameState.inventory[0] || "Empty";
      if (i >= 100 && i < 100 + inv.length) {
        byteValue = inv.charCodeAt(i - 100).toString(16).padStart(2, '0');
      }
      bytes.push(byteValue.toUpperCase());
    }
    return bytes;
  }, [gameState, offset]);

  const rows = [];
  for (let i = 0; i < hexData.length; i += 16) {
    rows.push(hexData.slice(i, i + 16));
  }

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a] border border-zinc-800 rounded-lg overflow-hidden font-mono text-[10px]">
      <div className="p-2 bg-zinc-900 flex justify-between items-center border-b border-zinc-800">
        <span className="font-bold text-zinc-400">HEX_EDITOR_V1</span>
        <span className="text-zinc-600">PAGE_OFF: {offset}</span>
      </div>

      <div className="flex-1 overflow-auto p-4 bg-black/40">
        <table className="w-full">
          <thead>
            <tr className="text-zinc-700">
              <th className="text-left font-normal pr-4">ADDR</th>
              {[...Array(16)].map((_, i) => <th key={i} className="w-6">{i.toString(16).toUpperCase()}</th>)}
              <th className="pl-4 text-left">STRING</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => {
              const rowOffset = (parseInt(SYSTEM_BASE_ADDR, 16) + offset + rowIndex * 16).toString(16).toUpperCase();
              return (
                <tr key={rowIndex} className="hover:bg-blue-500/5 group">
                  <td className="text-zinc-600 pr-4">{rowOffset}</td>
                  {row.map((byte, byteIndex) => (
                    <td 
                      key={byteIndex} 
                      className={`text-center cursor-pointer hover:text-white ${byte !== '00' ? 'text-blue-400' : 'text-zinc-800'}`}
                      onClick={() => {
                        const newVal = prompt("Write Hex:", byte);
                        if (newVal) {
                           if (rowIndex * 16 + byteIndex === 10) onApplyHack('health', parseInt(newVal, 16));
                           if (rowIndex * 16 + byteIndex === 20) onApplyHack('isAdmin', newVal === "01");
                           if (rowIndex * 16 + byteIndex >= 100) {
                              const s = prompt("Overwrite inventory string directly? (y/n)");
                              if (s === 'y') {
                                const newStr = prompt("New Item Name:");
                                onApplyHack('inventory', newStr);
                              }
                           }
                        }
                      }}
                    >
                      {byte}
                    </td>
                  ))}
                  <td className="text-zinc-700 pl-4 border-l border-zinc-900">
                    {row.map(b => {
                      const char = parseInt(b, 16);
                      return char >= 32 && char <= 126 ? String.fromCharCode(char) : '.';
                    }).join('')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HexEditor;
