
import React, { useState, useMemo, useEffect } from 'react';
import { GameState } from '../types';
import { SYSTEM_BASE_ADDR, MEMORY_LOOT_MAP, CODEX_ENTRIES } from '../constants';
import { CURRICULUM } from '../levels';
import { SIDE_QUESTS } from '../sideQuests';

interface HexEditorProps {
  gameState: GameState;
  onApplyHack: (key: string, value: any) => void;
}

const HexEditor: React.FC<HexEditorProps> = ({ gameState, onApplyHack }) => {
  const [offset, setOffset] = useState(0);
  const [fluxMap, setFluxMap] = useState<number[]>([]); // Array of bytes representing random memory noise
  const [memoryBank, setMemoryBank] = useState<'main' | 'archive'>('main');
  const [selectedByteIndex, setSelectedByteIndex] = useState<number | null>(null);

  // Sync memory bank with archive state
  useEffect(() => {
    if (!gameState.isArchiveOpen) setMemoryBank('main');
  }, [gameState.isArchiveOpen]);

  // Initialize random memory flux
  useEffect(() => {
    // Fill with random bytes initially
    const noise = Array(256).fill(0).map(() => Math.floor(Math.random() * 255));
    setFluxMap(noise);

    // Cycle random bytes to simulate active memory "chatter"
    const interval = setInterval(() => {
        setFluxMap(prev => prev.map(b => Math.random() > 0.95 ? Math.floor(Math.random() * 255) : b));
    }, 100);
    return () => clearInterval(interval);
  }, []);
  
  const currentLevel = useMemo(() => CURRICULUM.find(l => l.id === gameState.level) || CURRICULUM[0], [gameState.level]);
  const currentSideQuest = SIDE_QUESTS[gameState.sideQuestIndex] || SIDE_QUESTS[0];

  // Identify offsets that should be highlighted for the current context
  const targetOffsets = useMemo(() => {
     const offsets: number[] = [];
     
     if (memoryBank === 'main') {
        currentLevel.memoryLayout.forEach(m => {
            if (m.offset >= 0 && m.offset < 256) {
               offsets.push(m.offset);
               if (m.type === 'string') {
                  // Highlight the entire string length based on current value
                  const strValue = m.key === 'inventory' ? gameState.inventory[0] : '';
                  for(let k=1; k < Math.max(strValue.length, 7); k++) {
                     offsets.push(m.offset + k);
                  }
               } else if (m.type === 'pointer' || m.type === 'int') {
                  for(let k=1; k<4; k++) offsets.push(m.offset + k);
               }
            }
        });
     } else {
        currentSideQuest.memoryLayout.forEach(m => {
            const relativeOffset = m.offset & 0xFF; 
            offsets.push(relativeOffset);
             if (m.type === 'string' || m.type === 'pointer' || m.type === 'int') {
                  for(let k=1; k<4; k++) offsets.push(relativeOffset + k);
             }
        });
     }
     return offsets;
  }, [currentLevel, memoryBank, currentSideQuest]);
  
  // Loot offsets (memory loot addresses)
  const lootOffsets = useMemo(() => {
      if (memoryBank !== 'main') return [];
      return Object.keys(MEMORY_LOOT_MAP).map(k => parseInt(k));
  }, [memoryBank]);

  const hexData = useMemo(() => {
    const bytes: string[] = [];
    
    for (let i = 0; i < 256; i++) {
      let byteValue = fluxMap[i] !== undefined ? fluxMap[i].toString(16).padStart(2, '0') : "00";
      
      if (memoryBank === 'main') {
          // Inject ACTUAL Game State values
          if (i === 0x08) byteValue = gameState.isNopEnabled ? "01" : "00"; 
          if (i === 0x10) byteValue = Math.floor(gameState.health).toString(16).padStart(2, '0');
          if (i === 0x30) byteValue = gameState.isAdmin ? "01" : "00";
          if (i === 0x50) byteValue = Math.floor((gameState.compliance || 0) * 255).toString(16).padStart(2, '0');
          // Inject Fake Pointers for immersion
          if (i === 0x00) byteValue = "40"; // Part of base ptr?
          if (i === 0x01) byteValue = "00";
          
          const inv = gameState.inventory[0] || "Empty";
          if (i >= 100 && i < 100 + inv.length) {
            byteValue = inv.charCodeAt(i - 100).toString(16).padStart(2, '0');
          }
          
          // MEMORY LOOT - Plant flavor text hints at specific addresses
          if (MEMORY_LOOT_MAP[i]) {
              const lootId = MEMORY_LOOT_MAP[i];
              const lootEntry = CODEX_ENTRIES.find(e => e.id === lootId);
              if (lootEntry && !gameState.unlockedCodex.includes(lootId)) {
                  // Plant a recognizable byte pattern (0xFE = "hidden knowledge marker")
                  byteValue = "FE";
              } else if (lootEntry && gameState.unlockedCodex.includes(lootId)) {
                  // Already found - show as unlocked (0xAA)
                  byteValue = "AA";
              }
          }
      } else {
          // Inject ARCHIVE Memory values
          currentSideQuest.memoryLayout.forEach(m => {
              const relativeOffset = m.offset & 0xFF;
              if (i === relativeOffset) {
                  const val = gameState.archiveMemory[m.key];
                  if (typeof val === 'number') byteValue = Math.floor(val).toString(16).padStart(2, '0');
                  if (typeof val === 'boolean') byteValue = val ? "01" : "00";
                  if (typeof val === 'string') byteValue = val.charCodeAt(0).toString(16).padStart(2,'0');
              }
              if (m.type === 'string' && i > relativeOffset) {
                  const val = gameState.archiveMemory[m.key] as string;
                  const charIdx = i - relativeOffset;
                  if (charIdx < val.length) {
                      byteValue = val.charCodeAt(charIdx).toString(16).padStart(2,'0');
                  }
              }
          });
      }
      
      bytes.push(byteValue.toUpperCase());
    }
    return bytes;
  }, [gameState, offset, fluxMap, memoryBank, currentSideQuest]);

  // --- DATA INSPECTOR LOGIC ---
  const getInspectorData = () => {
      if (selectedByteIndex === null) return null;
      
      // Reconstruct value from bytes (assuming Little Endian for realism)
      const b0 = parseInt(hexData[selectedByteIndex], 16);
      const b1 = parseInt(hexData[selectedByteIndex + 1] || "00", 16);
      const b2 = parseInt(hexData[selectedByteIndex + 2] || "00", 16);
      const b3 = parseInt(hexData[selectedByteIndex + 3] || "00", 16);

      const int8 = b0;
      const int16 = b0 | (b1 << 8);
      const int32 = b0 | (b1 << 8) | (b2 << 16) | (b3 << 24);
      
      // Very basic float approx
      const buffer = new ArrayBuffer(4);
      const view = new DataView(buffer);
      view.setUint8(0, b0); view.setUint8(1, b1); view.setUint8(2, b2); view.setUint8(3, b3);
      const floatVal = view.getFloat32(0, true); // Little endian

      // Pointer detection simulation
      let pointerInfo = null;
      // If the value looks like a heap address (e.g. 0x05...) or the Base Address
      if (int32.toString(16).toUpperCase() === gameState.baseAddress || (int32 > 0x00400000 && int32 < 0x00600000)) {
          pointerInfo = "-> Heap (PlayerEntity)";
      }

      // ASCII character interpretation
      const asciiChar = (b0 >= 32 && b0 <= 126) ? String.fromCharCode(b0) : '';
      const isPrintable = b0 >= 32 && b0 <= 126;

      return { int8, int16, int32, floatVal, pointerInfo, hex: hexData[selectedByteIndex], asciiChar, isPrintable };
  };

  const inspector = getInspectorData();
  const rows = [];
  for (let i = 0; i < hexData.length; i += 16) {
    rows.push(hexData.slice(i, i + 16));
  }
  
  const baseDisplay = memoryBank === 'main' ? SYSTEM_BASE_ADDR : "0x900000";

  return (
    <div className="flex h-full bg-gradient-to-b from-[#0a0a0a] to-[#150510] border border-magenta-900/30 rounded-lg overflow-hidden font-mono text-[10px] shadow-[0_0_50px_rgba(255,0,255,0.15)]">
      {/* LEFT: HEX DUMP */}
      <div className="flex-1 flex flex-col min-w-0">
          <div className="p-2 bg-gradient-to-r from-zinc-900/80 via-magenta-900/30 to-zinc-900/80 flex justify-between items-center border-b border-magenta-800/50 backdrop-blur-sm">
            <div className="flex items-center gap-2">
                <span className="font-bold text-zinc-400">HEX_EDITOR_V1</span>
                {gameState.isArchiveOpen && (
                    <button 
                      onClick={() => setMemoryBank(prev => prev === 'main' ? 'archive' : 'main')}
                      className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${memoryBank === 'archive' ? 'bg-blue-900 text-white border-blue-500 animate-pulse' : 'bg-zinc-800 text-zinc-500 border-zinc-700'}`}
                    >
                        {memoryBank === 'main' ? 'SWITCH TO: ARCHIVE' : 'BANK: ARCHIVE ACTIVE'}
                    </button>
                )}
            </div>
            <div className="flex gap-4">
               {targetOffsets.length > 0 && <span className="text-green-500 font-bold animate-pulse text-[8px] uppercase">Active Targets Detected</span>}
               <span className="text-zinc-600">PAGE_BASE: {baseDisplay}</span>
            </div>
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
                  const rowBase = parseInt(baseDisplay, 16);
                  const rowOffset = (rowBase + offset + rowIndex * 16).toString(16).toUpperCase();
                  return (
                    <tr key={rowIndex} className="hover:bg-blue-500/5 group">
                      <td className="text-zinc-600 pr-4">{rowOffset}</td>
                      {row.map((byte, byteIndex) => {
                        const globalIndex = rowIndex * 16 + byteIndex;
                        const isTarget = targetOffsets.includes(globalIndex);
                        const isLoot = lootOffsets.includes(globalIndex);
                        const isFlux = !isTarget && !isLoot && (byteIndex % 3 === 0); 
                        const isSelected = selectedByteIndex === globalIndex;
                        
                        return (
                          <td 
                            key={byteIndex} 
                            className={`text-center cursor-pointer transition-colors ${
                              isSelected ? 'bg-white text-black font-bold' : 
                              (isLoot ? 'bg-purple-900/40 text-purple-400 font-bold border border-purple-900/60 animate-pulse' : 
                              (isTarget ? 'bg-green-900/30 text-green-400 font-bold border border-green-900/50' : 
                              (byte !== '00' ? (isFlux ? 'text-zinc-700' : 'text-blue-900') : 'text-zinc-800')))
                            }`}
                            onClick={() => {
                                setSelectedByteIndex(globalIndex);
                                // Check if this is a loot address
                                if (isLoot && MEMORY_LOOT_MAP[globalIndex]) {
                                    const lootId = MEMORY_LOOT_MAP[globalIndex];
                                    const lootEntry = CODEX_ENTRIES.find(e => e.id === lootId);
                                    if (lootEntry && !gameState.unlockedCodex.includes(lootId)) {
                                        // Unlock the codex entry
                                        onApplyHack('unlockedCodex', [...gameState.unlockedCodex, lootId]);
                                        alert(`📚 MEMORY LOOT DISCOVERED!\n\n"${lootEntry.title}"\n\n${lootEntry.content}\n\n[Added to Codex]`);
                                    } else if (lootEntry) {
                                        alert(`📚 Already Discovered:\n\n"${lootEntry.title}"\n\n${lootEntry.content}`);
                                    }
                                }
                            }}
                            onDoubleClick={() => {
                              const newVal = prompt("Write Hex:", byte);
                              if (newVal) {
                                if (memoryBank === 'main') {
                                    if (globalIndex === 0x08) onApplyHack('isNopEnabled', newVal === "01");
                                    if (globalIndex === 0x10) onApplyHack('health', parseInt(newVal, 16));
                                    if (globalIndex === 0x30) onApplyHack('isAdmin', newVal === "01");
                                    if (globalIndex === 0x60) onApplyHack('doorLocked', newVal !== "00");
                                    if (globalIndex === 0xA0) {
                                        const value = prompt("Enter new integer value for MEM_BLOCK_A:", gameState.sortValue1.toString());
                                        if (value !== null) onApplyHack('sortValue1', parseInt(value));
                                    }
                                    if (globalIndex === 0xA4) {
                                        const value = prompt("Enter new integer value for MEM_BLOCK_B:", gameState.sortValue2.toString());
                                        if (value !== null) onApplyHack('sortValue2', parseInt(value));
                                    }
                                    if (globalIndex === 0xA8) {
                                        const value = prompt("Enter new integer value for MEM_BLOCK_C:", gameState.sortValue3.toString());
                                        if (value !== null) onApplyHack('sortValue3', parseInt(value));
                                    }
                                    if (globalIndex === 0x100) {
                                        const value = prompt("Enter new ESP value (hex address, e.g., 0x00000400):", gameState.esp);
                                        if (value !== null) {
                                            // Remove 0x prefix if present and validate hex
                                            const cleanValue = value.replace(/^0x/i, '');
                                            if (/^[0-9A-F]+$/i.test(cleanValue)) {
                                                onApplyHack('esp', '0x' + cleanValue.toUpperCase().padStart(8, '0'));
                                            } else {
                                                alert("Invalid hex address format. Use format: 0x00000400");
                                            }
                                        }
                                    }
                                    if (globalIndex >= 100 && globalIndex < 120) {
                                        // String editing at offset 100 (inventory/USER_ID_STR)
                                        const currentStr = gameState.inventory[0] || "Empty";
                                        const charIndex = globalIndex - 100;
                                        
                                        // Ask if they want byte-by-byte or full string edit
                                        const mode = prompt("Edit mode:\n[1] Edit this single byte (hex)\n[2] Overwrite entire string\n\nEnter 1 or 2:");
                                        
                                        if (mode === '1') {
                                            // Byte-by-byte editing (educational)
                                            const hexByte = newVal.toUpperCase();
                                            if (/^[0-9A-F]{1,2}$/i.test(hexByte)) {
                                                const asciiCode = parseInt(hexByte, 16);
                                                const char = String.fromCharCode(asciiCode);
                                                
                                                // Rebuild string with modified character
                                                let newStr = currentStr.split('');
                                                if (charIndex < newStr.length) {
                                                    newStr[charIndex] = char;
                                                } else {
                                                    // Extending string
                                                    while (newStr.length < charIndex) newStr.push(' ');
                                                    newStr.push(char);
                                                }
                                                onApplyHack('inventory', [newStr.join('').trimEnd()]);
                                            }
                                        } else if (mode === '2') {
                                            // Full string overwrite (quick mode)
                                            const newStr = prompt("New string value:", currentStr);
                                            if (newStr !== null && newStr.length > 0) {
                                                onApplyHack('inventory', [newStr]);
                                            }
                                        }
                                    }
                                } else {
                                    const newArchive = { ...gameState.archiveMemory };
                                    currentSideQuest.memoryLayout.forEach(m => {
                                        const relOffset = m.offset & 0xFF;
                                        if (globalIndex === relOffset) {
                                            if (m.type === 'int') newArchive[m.key] = parseInt(newVal, 16);
                                            if (m.type === 'bool') newArchive[m.key] = newVal !== '00';
                                        }
                                    });
                                    onApplyHack('archiveMemory', newArchive);
                                }
                              }
                            }}
                          >
                            {byte}
                          </td>
                        );
                      })}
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

      {/* RIGHT: DATA INSPECTOR */}
      <div className="w-48 bg-zinc-900 border-l border-zinc-800 flex flex-col">
          <div className="p-2 border-b border-zinc-800 font-bold text-zinc-400 uppercase tracking-wider text-[9px]">Data Inspector</div>
          
          {inspector ? (
              <div className="p-4 space-y-3">
                  <div>
                      <label className="text-[8px] text-zinc-500 uppercase font-bold block mb-1">ASCII Character</label>
                      <div className="font-mono font-bold text-lg" style={{color: inspector.isPrintable ? '#06b6d4' : '#71717a'}}>
                        {inspector.isPrintable ? `'${inspector.asciiChar}' (0x${inspector.hex})` : 'NON-PRINTABLE'}
                      </div>
                  </div>
                  <div>
                      <label className="text-[8px] text-zinc-500 uppercase font-bold block mb-1">Boolean</label>
                      <div className="font-mono text-xs font-bold" style={{color: inspector.int8 === 0 ? '#ef4444' : inspector.int8 === 1 ? '#22c55e' : '#fbbf24'}}>
                        {inspector.int8 === 0 ? 'FALSE (0x00)' : inspector.int8 === 1 ? 'TRUE (0x01)' : `UNDEF (0x${inspector.hex})`}
                      </div>
                  </div>
                  <div>
                      <label className="text-[8px] text-zinc-500 uppercase font-bold block mb-1">8-bit (Byte)</label>
                      <div className="text-green-400 font-mono text-xs">{inspector.int8}</div>
                  </div>
                  <div>
                      <label className="text-[8px] text-zinc-500 uppercase font-bold block mb-1">16-bit (Short)</label>
                      <div className="text-green-400 font-mono text-xs">{inspector.int16}</div>
                  </div>
                  <div>
                      <label className="text-[8px] text-zinc-500 uppercase font-bold block mb-1">32-bit (Int)</label>
                      <div className="text-green-400 font-mono text-xs">{inspector.int32}</div>
                  </div>
                  <div>
                      <label className="text-[8px] text-zinc-500 uppercase font-bold block mb-1">Float</label>
                      <div className="text-blue-400 font-mono text-xs">{inspector.floatVal.toFixed(4)}</div>
                  </div>
                  
                  <div className="border-t border-zinc-800 pt-2 mt-2">
                      <label className="text-[8px] text-zinc-500 uppercase font-bold block mb-1">Pointer Analysis</label>
                      {inspector.pointerInfo ? (
                          <div className="text-yellow-400 font-bold animate-pulse text-xs">{inspector.pointerInfo}</div>
                      ) : (
                          <div className="text-zinc-600 text-[9px] italic">Not a valid pointer</div>
                      )}
                  </div>
                  
                  {gameState.level === 5 && (
                      <div className="border-t border-zinc-800 pt-2 mt-2">
                          <label className="text-[8px] text-cyan-500 uppercase font-bold block mb-2">ASCII Quick Ref</label>
                          <div className="space-y-1 text-[9px] font-mono">
                              <div className="grid grid-cols-2 gap-1">
                                  <span className="text-zinc-400">T = 0x54</span>
                                  <span className="text-zinc-400">R = 0x52</span>
                                  <span className="text-zinc-400">I = 0x49</span>
                                  <span className="text-zinc-400">N = 0x4E</span>
                                  <span className="text-zinc-400">Y = 0x59</span>
                                  <span className="text-zinc-400">G = 0x47</span>
                              </div>
                              <div className="text-[8px] text-zinc-600 mt-2 italic">
                                  Change "GUEST" → "TRINITY" at offset 100
                              </div>
                          </div>
                      </div>
                  )}
              </div>
          ) : (
              <div className="p-4 text-center text-zinc-600 italic mt-10">
                  Select a byte to inspect data types.
                  
                  {gameState.level === 5 && (
                      <div className="border-t border-zinc-800 pt-3 mt-6">
                          <label className="text-[8px] text-cyan-500 uppercase font-bold block mb-2">ASCII Quick Ref</label>
                          <div className="space-y-1 text-[9px] font-mono text-left">
                              <div className="grid grid-cols-2 gap-1">
                                  <span className="text-zinc-400">T = 0x54</span>
                                  <span className="text-zinc-400">R = 0x52</span>
                                  <span className="text-zinc-400">I = 0x49</span>
                                  <span className="text-zinc-400">N = 0x4E</span>
                                  <span className="text-zinc-400">Y = 0x59</span>
                                  <span className="text-zinc-400">G = 0x47</span>
                              </div>
                              <div className="text-[8px] text-zinc-600 mt-2 italic">
                                  Change "GUEST" → "TRINITY" at offset 100
                              </div>
                          </div>
                      </div>
                  )}
              </div>
          )}
      </div>
    </div>
  );
};

export default HexEditor;
