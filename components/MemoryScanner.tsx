
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { GameState, Level, MemoryTarget } from '../types';
import { SYSTEM_BASE_ADDR } from '../constants';
import { CURRICULUM } from '../levels';
import { SIDE_QUESTS } from '../sideQuests';

interface StoredAddress {
  address: string;
  label: string;
  key: string;
  frozen: boolean;
  frozenValue: number;
  isEditing?: boolean;
  tempValue?: string;
  type: string;
  context: 'main' | 'archive';
}

interface MemoryScannerProps {
  gameState: GameState;
  onApplyHack: (key: string, value: any) => void;
  onScan?: (addresses: string[]) => void;
}

type ScanType = 'exact' | 'increased' | 'decreased' | 'changed';
type ValueType = '4byte' | 'float' | 'bool';

const MEM_SIZE = 512;

const MemoryScanner: React.FC<MemoryScannerProps> = ({ gameState, onApplyHack, onScan }) => {
  const [searchValue, setSearchValue] = useState('');
  const [scanType, setScanType] = useState<ScanType>('exact');
  const [valueType, setValueType] = useState<ValueType>('4byte');
  const [foundAddresses, setFoundAddresses] = useState<string[]>([]);
  const [storedAddresses, setStoredAddresses] = useState<StoredAddress[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanCount, setScanCount] = useState(0);
  
  const prevValuesRef = useRef<Record<string, number>>({});
  const [changedAddresses, setChangedAddresses] = useState<Record<string, number>>({});

  const currentLevel = useMemo(() => CURRICULUM.find(l => l.id === gameState.level) || CURRICULUM[0], [gameState.level]);
  const currentSideQuest = SIDE_QUESTS[gameState.sideQuestIndex] || SIDE_QUESTS[0];

  // Combined Memory Map (Main + Archive)
  const virtualMemoryMap = useMemo(() => {
    const mem: Record<string, MemoryTarget & { context: 'main' | 'archive' }> = {};
    const dynamicBaseInt = parseInt(gameState.baseAddress, 16);
    const staticBaseInt = parseInt(SYSTEM_BASE_ADDR, 16);

    // 1. Map Main Game Memory (level-specific targets FIRST)
    currentLevel.memoryLayout.forEach(target => {
      const base = target.isStatic ? staticBaseInt : dynamicBaseInt;
      const addr = (base + target.offset * 8).toString(16).toUpperCase();
      mem[addr] = { ...target, context: 'main' };
    });

    // 2. Global Always-Scannable Values (added if NOT already defined by level)
    const globalMemory: MemoryTarget[] = [
      { key: 'health', label: 'PLAYER_HP', type: 'int', offset: 0x10 },
      { key: 'ammo', label: 'AMMO_COUNT', type: 'int', offset: 0x1C },
      { key: 'playerX', label: 'PHYSICS_X', type: 'float', offset: 0x44 },
      { key: 'playerY', label: 'PHYSICS_Y', type: 'float', offset: 0x48 },
      { key: 'score', label: 'SCORE_VAL', type: 'int', offset: 0x50 },
      { key: 'gameTick', label: 'ENGINE_TICK', type: 'int', offset: 0x54 },
      // level is protected - cannot be modified via memory scanner to prevent bypassing objectives
      { key: 'sortValue1', label: 'MEM_BLOCK_A', type: 'int', offset: 0xA0 },
      { key: 'sortValue2', label: 'MEM_BLOCK_B', type: 'int', offset: 0xA4 },
      { key: 'sortValue3', label: 'MEM_BLOCK_C', type: 'int', offset: 0xA8 },
      { key: 'esp', label: 'STACK_POINTER', type: 'pointer', offset: 0x100 },
      { key: 'heap', label: 'HEAP_ALLOCATIONS', type: 'array', offset: 0x200 }
    ];
    
    // Decoy/noise values - make scanning more challenging (realistic)
    const decoyMemory: Array<{ key: 'decoy', label: string, type: 'int' | 'float', offset: number, decoyValue: () => number }> = [
      { key: 'decoy', label: 'RENDER_FPS', type: 'int', offset: 0x60, decoyValue: () => 60 },
      { key: 'decoy', label: 'CAMERA_Z', type: 'float', offset: 0x4C, decoyValue: () => gameState.playerX * 0.5 },
      { key: 'decoy', label: 'DELTA_TIME', type: 'float', offset: 0x64, decoyValue: () => 16.67 },
      { key: 'decoy', label: 'MAX_HP', type: 'int', offset: 0x14, decoyValue: () => 100 },
      { key: 'decoy', label: 'ENEMY_COUNT', type: 'int', offset: 0x68, decoyValue: () => gameState.enemies.length },
      { key: 'decoy', label: 'NOISE_VAL', type: 'int', offset: 0x6C, decoyValue: () => Math.floor(gameState.gameTick / 10) }
    ];
    
    // Add global memory (only if address not already taken by level-specific)
    globalMemory.forEach(target => {
      const addr = (dynamicBaseInt + target.offset * 8).toString(16).toUpperCase();
      if (!mem[addr]) {
        mem[addr] = { ...target, context: 'main' };
      }
    });
    
    // Add decoy values (only if address not already taken)
    decoyMemory.forEach(decoy => {
      const addr = (dynamicBaseInt + decoy.offset * 8).toString(16).toUpperCase();
      if (!mem[addr]) {
        mem[addr] = { 
          key: 'decoy', 
          label: decoy.label, 
          type: decoy.type, 
          offset: decoy.offset,
          context: 'main',
          decoyValue: decoy.decoyValue
        } as any;
      }
    });

    // 3. Map Archive (Side Quest) Memory - Only if Archive is "Open" or running
    if (gameState.isArchiveOpen) {
       currentSideQuest.memoryLayout.forEach(target => {
          const addr = target.offset.toString(16).toUpperCase();
          mem[addr] = { ...target, context: 'archive' };
       });
    }

    return mem;
  }, [currentLevel, gameState.baseAddress, gameState.isArchiveOpen, currentSideQuest]);

  const getLiveValue = (addr: string): number | string => {
    const target = virtualMemoryMap[addr] as any;
    if (target) {
      // Decoy value (read-only noise)
      if (target.key === 'decoy' && target.decoyValue) {
        return target.decoyValue();
      }
      
      if (target.context === 'archive') {
         // Read from archiveMemory
         const val = gameState.archiveMemory[target.key];
         if (typeof val === 'boolean') return val ? 1 : 0;
         if (typeof val === 'number') return val;
         return 0; // Default for undefined
      } else {
         // Read from main game state
         if (target.type === 'array') {
           // For arrays, return length
           const arr = gameState[target.key as keyof GameState];
           return Array.isArray(arr) ? arr.length : 0;
         }
         const val = gameState[target.key as keyof GameState];
         if (typeof val === 'boolean') return val ? 1 : 0;
         if (typeof val === 'string') {
           if (target.type === 'string') {
             return val;
           }
           if (target.type === 'pointer' || target.key === 'baseAddress' || target.key === 'esp' || target.key === 'eip' || target.key === 'pointerChainBase') {
             return parseInt(val, 16) || 0;
           }
           return val || '';
         }
         if (typeof val === 'number') return val;
         if (typeof val === 'undefined') {
           return 0;
         }
         return val as number;
      }
    }
    // Return noise for non-target addresses
    return (parseInt(addr, 16) % 255);
  };

  useEffect(() => {
    try {
    const changes: Record<string, number | string> = {};
    const pool = foundAddresses.length > 0 ? foundAddresses : Object.keys(virtualMemoryMap);
    
    pool.forEach(addr => {
      const current = getLiveValue(addr);
      if (prevValuesRef.current[addr] !== undefined && prevValuesRef.current[addr] !== current) {
        changes[addr] = Date.now();
      }
      prevValuesRef.current[addr] = current;
    });
    } catch (error) {
      console.error('[MEMORY SCANNER] Error in value tracking useEffect:', error);
    }

    if (Object.keys(changes).length > 0) {
      setChangedAddresses(prev => ({ ...prev, ...changes }));
    }
  }, [gameState, foundAddresses, virtualMemoryMap]);

  useEffect(() => {
    const interval = setInterval(() => {
      storedAddresses.forEach(item => {
        if (item.frozen) {
           // Convert frozen value based on type
           let valueToApply = item.frozenValue;
           if (item.type === 'bool') {
             valueToApply = item.frozenValue !== 0;
           } else if (item.type === 'pointer') {
             valueToApply = Math.floor(item.frozenValue).toString(16).toLowerCase();
           }
           
           // Apply frozen value to correct context
           if (item.context === 'archive') {
             // Create deep copy of archive memory to update
             const newArchiveMem = { ...gameState.archiveMemory, [item.key]: valueToApply };
             onApplyHack('archiveMemory', newArchiveMem);
           } else {
             onApplyHack(item.key, valueToApply);
           }
        }
      });
    }, 50);
    return () => clearInterval(interval);
  }, [storedAddresses, onApplyHack, gameState.archiveMemory]);

  const handleScan = (isNextScan: boolean) => {
    try {
    console.log('[SCAN] handleScan started');
    setIsScanning(true);
    const valToFind = parseFloat(searchValue);
    const hasValue = searchValue.trim() !== '';

    // For exact scans with no value, show all addresses (like "Unknown Initial Value" in Cheat Engine)
    const showAll = scanType === 'exact' && !hasValue && !isNextScan;
    console.log('[SCAN] showAll:', showAll, 'isNextScan:', isNextScan);

    setTimeout(() => {
      try {
      console.log('[SCAN] setTimeout callback started');
      // Realistic scan pool: Only scan addresses that actually exist in virtualMemoryMap
      // This prevents scanning random noise addresses that can't be modified
      const allMappedAddresses = Object.keys(virtualMemoryMap);
      console.log('[SCAN] allMappedAddresses count:', allMappedAddresses.length);
      
      let pool = (isNextScan && foundAddresses.length > 0) 
        ? foundAddresses 
        : allMappedAddresses;

      console.log('[SCAN DEBUG] Scanning for:', valToFind, 'Type:', valueType, 'ScanType:', scanType, 'ShowAll:', showAll);
      console.log('[SCAN DEBUG] Current Level:', gameState.level);
      console.log('[SCAN DEBUG] Current playerX in gameState:', gameState.playerX);
      console.log('[SCAN DEBUG] Pool size:', pool.length);
      console.log('[SCAN DEBUG] virtualMemoryMap entries:', Object.keys(virtualMemoryMap).length);
      console.log('[SCAN DEBUG] First 10 entries:', Object.entries(virtualMemoryMap).slice(0, 10).map(([addr, target]) => `${addr}: ${target.label} (${target.type})`));
      
      let debugCounter = 0;
      const results = pool.filter(addr => {
        try {
        const target = virtualMemoryMap[addr];
        if (!target) return false;
        
        const currentVal = getLiveValue(addr);
        const prevVal = prevValuesRef.current[addr] ?? currentVal;
        
        // Map target.type to valueType for comparison
        const targetType = target.type === 'float' ? 'float' : (target.type === 'bool' ? 'bool' : '4byte');
        
        // Allow scanning if types match OR if scanning for 4byte and target is int/byte/pointer
        // Also allow bool to match 4byte when searching for 0 or 1 (common for boolean scanning)
        const typeMatch = targetType === valueType || 
                         (valueType === '4byte' && ['int', 'byte', 'pointer', 'bool', 'array', 'string'].includes(target.type)) ||
                         (valueType === 'bool' && target.type === 'bool');
        
        if (!typeMatch) {
          if (debugCounter < 3) {
            console.log(`[SCAN DEBUG] Type mismatch: ${target.label} is ${target.type}, looking for ${valueType}`);
            debugCounter++;
          }
          return false;
        }
        
        // If showing all addresses (blank value on first scan), return all that match type
        if (showAll) return true;
        
        // Skip string types for numeric comparison scans (but allow them in showAll above)
        if (typeof currentVal === 'string') {
          return false;
        }
        
        // Ensure numeric values for comparison operations
        const currentNum = typeof currentVal === 'number' ? currentVal : 0;
        const prevNum = typeof prevVal === 'number' ? prevVal : 0;
        
        // Debug playerX specifically on Level 2
        if (target.key === 'playerX' && gameState.level === 2) {
          console.log('[SCAN DEBUG] Found playerX at address:', addr, 'Value:', currentNum, 'Looking for:', valToFind, 'Match:', Math.abs(currentNum - valToFind) < 0.1);
        }
        
        // Debug first few matches
        if (debugCounter < 5 && valueType === 'float') {
          console.log(`[SCAN DEBUG] Float target: ${target.key} at ${addr}, value: ${currentNum}, match: ${Math.abs(currentNum - valToFind) < 0.1}`);
          debugCounter++;
        }

        switch (scanType) {
          case 'exact': 
            // Skip if no value provided (NaN check)
            if (!hasValue || isNaN(valToFind)) return false;
            return Math.abs(currentNum - valToFind) < 0.1;
          case 'increased': return currentNum > prevNum;
          case 'decreased': return currentNum < prevNum;
          case 'changed': return currentNum !== prevNum;
          default: return false;
        }
        } catch (error) {
          console.error('[SCAN] Error scanning address:', addr, error);
          return false;
        }
      });

      console.log('[SCAN DEBUG] Found', results.length, 'results');
      console.log('[SCAN] About to setFoundAddresses');
      setFoundAddresses(results);
      console.log('[SCAN] About to setScanCount');
      setScanCount(prev => prev + 1);
      console.log('[SCAN] About to setIsScanning(false)');
      setIsScanning(false);
      
      // Track scan attempt
      if (onScan) {
          console.log('[SCAN] Calling onScan callback');
          onScan(results);
      }
      console.log('[SCAN] Scan completed successfully');
      } catch (error) {
        console.error('[SCAN] Critical error during scan:', error);
        setIsScanning(false);
        alert('Scan error - check console (F12)');
      }
    }, 300);
    } catch (error) {
      console.error('[SCAN] Fatal error in handleScan:', error);
      setIsScanning(false);
      alert('Fatal scan error - check console (F12)');
    }
  };

  const handleValueUpdate = (item: StoredAddress, newVal: number) => {
      if (item.context === 'archive') {
         const newArchiveMem = { ...gameState.archiveMemory, [item.key]: newVal };
         // We pass special key 'archiveMemory' which App.tsx must handle
         onApplyHack('archiveMemory', newArchiveMem);
      } else {
         // Special handling for heap array - prompt to clear it
         if (item.key === 'heap' || item.type === 'array') {
            const confirm = window.confirm(
               `Clear heap allocations?\n\nCurrent: ${gameState.heap?.length || 0} allocation(s)\n` +
               `Total: ${gameState.heap?.reduce((sum, b) => sum + b.size, 0) || 0} bytes\n\n` +
               `This will FREE all memory and set heap to empty array [].`
            );
            if (confirm) {
               console.log('[MEMORY SCANNER] Heap cleared: [] (all allocations freed)');
               onApplyHack('heap', []);
            }
            return;
         }
         
         // Special handling for pointer types - convert to hex string format
         if (item.type === 'pointer') {
            const hexValue = Math.floor(newVal).toString(16).toLowerCase();
            console.log('[MEMORY SCANNER] Pointer update:', item.key, newVal, '→', hexValue);
            onApplyHack(item.key, hexValue);
         } else if (item.type === 'bool') {
            // Convert to boolean type
            const boolValue = newVal !== 0;
            console.log('[MEMORY SCANNER] Boolean update:', item.key, newVal, '→', boolValue);
            onApplyHack(item.key, boolValue);
         } else {
            console.log('[MEMORY SCANNER] Updating memory:', item.key, '→', newVal);
            onApplyHack(item.key, newVal);
         }
      }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#050505] to-[#0a0a15] font-mono border border-cyan-900/30 overflow-hidden shadow-[0_0_50px_rgba(0,255,255,0.2)]">
      <div className="p-2 bg-zinc-900/50 border-b border-zinc-800 text-[9px] text-zinc-400">
        <span className="font-bold text-cyan-500">Current:</span> HP={gameState.health} | AMMO={gameState.ammo} | X={gameState.playerX.toFixed(1)} | Lvl={gameState.level}
      </div>
      <div className="p-4 bg-gradient-to-r from-zinc-900/60 via-cyan-900/20 to-zinc-900/60 border-b border-cyan-800/50 grid grid-cols-4 gap-4 items-end backdrop-blur-sm">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="valueType" className="text-[7px] text-cyan-500 uppercase font-black tracking-widest">Value Type</label>
          <select id="valueType" name="valueType" value={valueType} onChange={(e) => setValueType(e.target.value as ValueType)}
            aria-label="Value Type Selector"
            className="bg-black/80 border border-cyan-800/50 text-[10px] text-cyan-400 p-2 rounded outline-none focus:border-cyan-400 focus:shadow-[0_0_10px_rgba(0,255,255,0.3)] transition-all">
            <option value="4byte">4-Byte Integer</option>
            <option value="float">Float (Decimal)</option>
            <option value="bool">Boolean</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="scanType" className="text-[7px] text-cyan-500 uppercase font-black tracking-widest">Scan Type</label>
          <select id="scanType" name="scanType" value={scanType} onChange={(e) => setScanType(e.target.value as ScanType)}
            aria-label="Scan Type Selector"
            className="bg-black/80 border border-cyan-800/50 text-[10px] text-cyan-400 p-2 rounded outline-none focus:border-cyan-400 focus:shadow-[0_0_10px_rgba(0,255,255,0.3)] transition-all">
            <option value="exact">Exact Value</option>
            <option value="increased">Increased Value</option>
            <option value="decreased">Decreased Value</option>
            <option value="changed">Changed Value</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="searchValue" className="text-[7px] text-cyan-500 uppercase font-black tracking-widest">Value</label>
          <input id="searchValue" name="searchValue" type="text" value={searchValue} onChange={(e) => setSearchValue(e.target.value)} disabled={scanType !== 'exact'}
            aria-label="Search Value Input"
            className="bg-black/80 border border-cyan-800/50 rounded px-3 py-2 text-xs text-cyan-300 focus:border-cyan-400 focus:shadow-[0_0_10px_rgba(0,255,255,0.3)] outline-none disabled:opacity-20 transition-all" placeholder="(blank = show all)"/>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setScanCount(0); setFoundAddresses([]); handleScan(false); }} disabled={isScanning} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-[9px] font-black py-2.5 rounded text-zinc-300 border border-zinc-700 uppercase transition-all hover:shadow-[0_0_10px_rgba(100,100,100,0.3)]">First Scan</button>
          <button onClick={() => handleScan(true)} disabled={isScanning || scanCount === 0} className="flex-1 bg-cyan-900/20 hover:bg-cyan-900/40 text-cyan-500 text-[9px] font-black py-2.5 rounded border border-cyan-500/30 uppercase transition-all hover:shadow-[0_0_15px_rgba(0,255,255,0.4)]">Next Scan</button>
        </div>
      </div>

      <div className="flex-1 flex min-h-0">
        <div className="w-80 bg-gradient-to-b from-zinc-900/20 to-cyan-900/10 flex flex-col shadow-[0_0_30px_rgba(0,255,255,0.2)] border-r border-zinc-900">
          <div className="p-3 bg-gradient-to-r from-cyan-900/50 to-magenta-900/30 border-b border-cyan-800/50 flex justify-between items-center backdrop-blur-sm">
            <span className="text-[9px] font-black text-cyan-400 uppercase tracking-widest">Active Cheat Table</span>
            <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(0,255,255,0.8)]"></div>
          </div>
          <div className="flex-1 overflow-auto p-4 space-y-3 custom-scrollbar">
            {storedAddresses.map((item, idx) => (
              <div key={item.address} className={`p-3 border rounded-lg bg-black/40 border-zinc-800`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex flex-col">
                    <span className={`text-[9px] font-black ${item.context === 'archive' ? 'text-yellow-400' : (virtualMemoryMap[item.address]?.isStatic ? 'text-green-500' : 'text-blue-400')}`}>
                        0x{item.address} {item.context === 'archive' && '(SQ)'}
                    </span>
                    <span className="text-[7px] text-zinc-600 uppercase font-black">{item.label}</span>
                  </div>
                  <button onClick={() => setStoredAddresses(prev => prev.filter(a => a.address !== item.address))} className="text-zinc-800 hover:text-red-500">×</button>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-zinc-900/50">
                  <input type="checkbox" checked={item.frozen} onChange={(e) => {
                    const newVal = [...storedAddresses];
                    newVal[idx].frozen = e.target.checked;
                    newVal[idx].frozenValue = getLiveValue(item.address);
                    setStoredAddresses(newVal);
                  }} className="accent-blue-500"/>
                  <div className="flex items-center gap-2">
                    {item.isEditing ? (
                      <input autoFocus type="text" value={item.tempValue} 
                        onChange={(e) => {
                          const updated = [...storedAddresses];
                          updated[idx].tempValue = e.target.value;
                          setStoredAddresses(updated);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            let parsedValue: number | string;
                            if (item.type === 'string') {
                              parsedValue = item.tempValue || '';
                              onApplyHack(item.key, parsedValue);
                              const updated = [...storedAddresses];
                              updated[idx].isEditing = false;
                              setStoredAddresses(updated);
                              return;
                            } else if (item.type === 'pointer') {
                              parsedValue = parseInt(item.tempValue || '0', 16);
                            } else {
                              parsedValue = parseFloat(item.tempValue || '0');
                            }
                            handleValueUpdate(item, parsedValue);
                            const updated = [...storedAddresses];
                            updated[idx].isEditing = false;
                            setStoredAddresses(updated);
                          }
                        }}
                        className="bg-zinc-900 border border-cyan-800 text-cyan-300 rounded px-2 py-1 text-xs w-20 outline-none focus:border-cyan-400"
                      />
                    ) : (
                      <>
                        <span className="text-[11px] font-bold text-white tabular-nums">
                          {item.type === 'string'
                            ? `"${gameState[item.key as keyof GameState] || ''}"`
                            : item.type === 'pointer' 
                              ? `0x${(gameState[item.key as keyof GameState] || '0').toString().toLowerCase()}`
                              : getLiveValue(item.address)
                          }
                        </span>
                        <button onClick={() => {
                          const updated = [...storedAddresses];
                          updated[idx].isEditing = true;
                          // For strings, display raw string; for pointers, display hex; for others, display decimal
                          if (item.type === 'string') {
                            const currentVal = gameState[item.key as keyof GameState];
                            updated[idx].tempValue = typeof currentVal === 'string' ? currentVal : '';
                          } else if (item.type === 'pointer') {
                            const currentVal = gameState[item.key as keyof GameState];
                            updated[idx].tempValue = typeof currentVal === 'string' ? currentVal : getLiveValue(item.address).toString(16);
                          } else {
                            updated[idx].tempValue = getLiveValue(item.address).toString();
                          }
                          setStoredAddresses(updated);
                        }} className="text-[8px] text-zinc-700 hover:text-cyan-500">EDIT</button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {storedAddresses.length === 0 && (
              <div className="text-center text-zinc-700 text-[10px] mt-8">
                <div className="mb-2 text-xs">No addresses watched</div>
                <div className="text-[9px]">Click [Watch] on scan results to monitor values</div>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-auto custom-scrollbar bg-black/20">
          {/* Scan Results Header */}
          {scanCount > 0 && (
            <div className="sticky top-0 z-20 bg-cyan-900/20 border-b border-cyan-800 p-2 text-[10px] text-cyan-400 font-bold">
              SCAN #{scanCount}: {foundAddresses.length} address{foundAddresses.length !== 1 ? 'es' : ''} found
            </div>
          )}
          
          <table className="w-full text-left text-[10px]">
            <thead className="sticky top-0 bg-black/95 z-10 border-b border-zinc-800">
              <tr className="text-zinc-600 text-[8px] uppercase">
                <th className="p-3">Description</th>
                <th className="p-3">Address</th>
                <th className="p-3">Value</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {foundAddresses.length === 0 && scanCount > 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-zinc-600 text-xs">
                    <div className="mb-2">No addresses found matching criteria</div>
                    <div className="text-[10px] text-zinc-700">Try adjusting your search value or type</div>
                  </td>
                </tr>
              )}
              {foundAddresses.length === 0 && scanCount === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-zinc-600 text-xs">
                    <div className="mb-2">🔍 Ready to scan</div>
                    <div className="text-[10px] text-zinc-700">Leave value blank to show all memory, or enter value for exact match</div>
                  </td>
                </tr>
              )}
              {foundAddresses.map(addr => {
                const target = virtualMemoryMap[addr];
                const isChange = changedAddresses[addr] && (Date.now() - changedAddresses[addr] < 800);
                const isStatic = target?.isStatic;
                const isArchive = target?.context === 'archive';
                const isDecoy = target?.key === 'decoy';
                
                return (
                  <tr key={addr} className={`hover:bg-zinc-900/50 border-b border-zinc-900/10 group transition-all ${isArchive ? 'bg-blue-900/10' : ''} ${isDecoy ? 'opacity-50' : ''}`}>
                    <td className={`p-3 font-bold text-[9px] ${isStatic ? 'text-cyan-400' : (isArchive ? 'text-yellow-400' : (isDecoy ? 'text-zinc-600' : 'text-cyan-300'))}`}>
                      {target?.label || 'UNKNOWN'}
                      <div className="text-[7px] text-zinc-600 mt-0.5">
                        {isStatic ? '(STATIC)' : ''} {isArchive ? '(ARCHIVE)' : ''} {isDecoy ? '(READ-ONLY)' : ''}
                      </div>
                    </td>
                    <td className={`p-3 font-mono text-[9px] ${isStatic ? 'text-green-500' : (target ? 'text-blue-500' : 'text-zinc-800')} ${isDecoy ? 'text-zinc-700' : ''}`}>
                      0x{addr}
                    </td>
                    <td className={`p-3 font-black transition-all ${isChange ? 'text-red-500 translate-x-1' : 'text-zinc-400'}`}>
                      {target?.type === 'pointer' ? '0x' + getLiveValue(addr).toString(16).toUpperCase() : getLiveValue(addr).toFixed(target?.type === 'float' ? 2 : 0)}
                    </td>
                    <td className="p-3 text-right">
                      <button onClick={() => {
                        if (!target) return alert("KERNEL_ERR: No data handle for this offset.");
                        if (target.key === 'decoy') return alert("READ-ONLY: Decoy values cannot be modified.");
                        if (storedAddresses.find(s => s.address === addr)) return;
                        setStoredAddresses(prev => [...prev, {
                          address: addr,
                          label: target.label,
                          key: target.key,
                          type: target.type,
                          frozen: false,
                          frozenValue: getLiveValue(addr),
                          isEditing: false,
                          tempValue: getLiveValue(addr).toString(),
                          context: target.context
                        }]);
                      }} className="text-[8px] text-zinc-700 group-hover:text-blue-500 font-black uppercase">[Watch]</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MemoryScanner;
