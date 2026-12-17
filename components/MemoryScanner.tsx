import React, { useState, useMemo, useEffect, useRef } from 'react';
import { GameState, MemoryTarget } from '../types';
import { SYSTEM_BASE_ADDR } from '../constants';
import { CURRICULUM } from '../levels';
import { SIDE_QUESTS } from '../sideQuests';
import { synth } from '../utils/audioSynth';

interface StoredAddress {
  address: string;
  label: string;
  key: string;
  frozen: boolean;
  frozenValue: number | string;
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

const MemoryScanner: React.FC<MemoryScannerProps> = ({ gameState, onApplyHack, onScan }) => {
  const [searchValue, setSearchValue] = useState('');
  const [scanType, setScanType] = useState<ScanType>('exact');
  const [valueType, setValueType] = useState<ValueType>('4byte');
  const [foundAddresses, setFoundAddresses] = useState<string[]>([]);
  const [storedAddresses, setStoredAddresses] = useState<StoredAddress[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanCount, setScanCount] = useState(0);

  const prevValuesRef = useRef<Record<string, number | string>>({});
  // Baseline captured at the end of each scan, used for "changed" / "increased"
  // / "decreased" comparisons. prevValuesRef above is updated on every game
  // state change for the live highlight, so comparing against it made a
  // changed-value scan see current === previous and return 0 matches (liveplay F2).
  const lastScanValuesRef = useRef<Record<string, number | string>>({});
  const [changedAddresses, setChangedAddresses] = useState<Record<string, number>>({});

  // A new level gets a clean scanner: watched rows and scan results belong to
  // the previous level's memory map (liveplay: a stale 156 row survived L2→L3).
  useEffect(() => {
    setFoundAddresses([]);
    setStoredAddresses([]);
    setScanCount(0);
    setSearchValue('');
    setChangedAddresses({});
    prevValuesRef.current = {};
    lastScanValuesRef.current = {};
  }, [gameState.level]);

  const currentLevel = useMemo(() => CURRICULUM.find((l) => l.id === gameState.level) || CURRICULUM[0], [gameState.level]);
  const currentSideQuest = SIDE_QUESTS[gameState.sideQuestIndex] || SIDE_QUESTS[0];

  const virtualMemoryMap = useMemo(() => {
    const mem: Record<string, MemoryTarget & { context: 'main' | 'archive' }> = {};
    const dynamicBaseInt = parseInt(gameState.baseAddress, 16);
    const staticBaseInt = parseInt(SYSTEM_BASE_ADDR, 16);

    currentLevel.memoryLayout.forEach((target) => {
      const base = target.isStatic ? staticBaseInt : dynamicBaseInt;
      const addr = (base + target.offset * 8).toString(16).toUpperCase();
      mem[addr] = { ...target, context: 'main' };
    });

    const globalMemory: MemoryTarget[] = [
      { key: 'health', label: 'PLAYER_HP', type: 'int', offset: 0x10 },
      { key: 'ammo', label: 'AMMO_COUNT', type: 'int', offset: 0x1c },
      { key: 'playerX', label: 'PHYSICS_X', type: 'float', offset: 0x44 },
      { key: 'playerY', label: 'PHYSICS_Y', type: 'float', offset: 0x48 },
      { key: 'score', label: 'SCORE_VAL', type: 'int', offset: 0x50 },
      { key: 'gameTick', label: 'ENGINE_TICK', type: 'int', offset: 0x54 },
      { key: 'sortValue1', label: 'MEM_BLOCK_A', type: 'int', offset: 0xa0 },
      { key: 'sortValue2', label: 'MEM_BLOCK_B', type: 'int', offset: 0xa4 },
      { key: 'sortValue3', label: 'MEM_BLOCK_C', type: 'int', offset: 0xa8 },
      { key: 'esp', label: 'STACK_POINTER', type: 'pointer', offset: 0x100 },
      { key: 'heap', label: 'HEAP_ALLOCATIONS', type: 'array', offset: 0x200 },
    ];

    const decoyMemory: Array<{ key: 'decoy'; label: string; type: 'int' | 'float'; offset: number; decoyValue: () => number }> = [
      { key: 'decoy', label: 'RENDER_FPS', type: 'int', offset: 0x60, decoyValue: () => 60 },
      { key: 'decoy', label: 'CAMERA_Z', type: 'float', offset: 0x4c, decoyValue: () => gameState.playerX * 0.5 },
      { key: 'decoy', label: 'DELTA_TIME', type: 'float', offset: 0x64, decoyValue: () => 16.67 },
      { key: 'decoy', label: 'MAX_HP', type: 'int', offset: 0x14, decoyValue: () => 100 },
      { key: 'decoy', label: 'ENEMY_COUNT', type: 'int', offset: 0x68, decoyValue: () => gameState.enemies.length },
      { key: 'decoy', label: 'NOISE_VAL', type: 'int', offset: 0x6c, decoyValue: () => Math.floor(gameState.gameTick / 10) },
    ];

    globalMemory.forEach((target) => {
      const addr = (dynamicBaseInt + target.offset * 8).toString(16).toUpperCase();
      if (!mem[addr]) mem[addr] = { ...target, context: 'main' };
    });

    decoyMemory.forEach((decoy) => {
      const addr = (dynamicBaseInt + decoy.offset * 8).toString(16).toUpperCase();
      if (!mem[addr]) {
        mem[addr] = {
          key: 'decoy',
          label: decoy.label,
          type: decoy.type,
          offset: decoy.offset,
          context: 'main',
          decoyValue: decoy.decoyValue,
        } as any;
      }
    });

    if (gameState.isArchiveOpen) {
      currentSideQuest.memoryLayout.forEach((target) => {
        const addr = target.offset.toString(16).toUpperCase();
        mem[addr] = { ...target, context: 'archive' };
      });
    }

    return mem;
  }, [currentLevel, gameState.baseAddress, gameState.isArchiveOpen, currentSideQuest]);

  const getLiveValue = (addr: string): number | string => {
    const target = virtualMemoryMap[addr] as any;
    if (target) {
      if (target.key === 'decoy' && target.decoyValue) return target.decoyValue();

      if (target.context === 'archive') {
        const val = gameState.archiveMemory[target.key];
        if (typeof val === 'boolean') return val ? 1 : 0;
        if (typeof val === 'number') return val;
        if (typeof val === 'string') return val;
        return 0;
      } else {
        if (target.type === 'array') {
          const arr = gameState[target.key as keyof GameState];
          return Array.isArray(arr) ? arr.length : 0;
        }
        const val = gameState[target.key as keyof GameState];
        if (typeof val === 'boolean') return val ? 1 : 0;
        if (typeof val === 'string') {
          if (target.type === 'string') return val;
          if (
            target.type === 'pointer' ||
            target.key === 'baseAddress' ||
            target.key === 'esp' ||
            target.key === 'eip' ||
            target.key === 'pointerChainBase'
          ) {
            return parseInt(val, 16) || 0;
          }
          return val || '';
        }
        if (typeof val === 'number') return val;
        if (typeof val === 'undefined') return 0;
        return val as number;
      }
    }
    return parseInt(addr, 16) % 255;
  };

  useEffect(() => {
    const changes: Record<string, number> = {};
    try {
      const pool = foundAddresses.length > 0 ? foundAddresses : Object.keys(virtualMemoryMap);
      pool.forEach((addr) => {
        const current = getLiveValue(addr);
        if (prevValuesRef.current[addr] !== undefined && prevValuesRef.current[addr] !== current) {
          changes[addr] = Date.now();
        }
        prevValuesRef.current[addr] = current;
      });
    } catch {}

    if (Object.keys(changes).length > 0) {
      setChangedAddresses((prev) => ({ ...prev, ...changes }));
    }
  }, [gameState, foundAddresses, virtualMemoryMap]);

  useEffect(() => {
    const interval = setInterval(() => {
      storedAddresses.forEach((item) => {
        if (item.frozen) {
          let valueToApply: any = item.frozenValue;
          if (item.type === 'bool') {
            valueToApply = Number(item.frozenValue) !== 0;
          } else if (item.type === 'pointer') {
            valueToApply = Math.floor(Number(item.frozenValue)).toString(16).toLowerCase();
          }

          if (item.context === 'archive') {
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
    synth.init();
    synth.playScan(isNextScan ? 1050 : 720);
    setIsScanning(true);
    const valToFind = parseFloat(searchValue);
    const hasValue = searchValue.trim() !== '';
    const showAll = scanType === 'exact' && !hasValue && !isNextScan;

    setTimeout(() => {
      try {
        const allMappedAddresses = Object.keys(virtualMemoryMap);
        const pool = isNextScan && foundAddresses.length > 0 ? foundAddresses : allMappedAddresses;

        const results = pool.filter((addr) => {
          try {
            const target = virtualMemoryMap[addr];
            if (!target) return false;

            const currentVal = getLiveValue(addr);
            const prevVal = lastScanValuesRef.current[addr] ?? currentVal;
            const targetType = target.type === 'float' ? 'float' : target.type === 'bool' ? 'bool' : '4byte';

            const typeMatch =
              targetType === valueType ||
              (valueType === '4byte' && ['int', 'byte', 'pointer', 'bool', 'array', 'string'].includes(target.type)) ||
              (valueType === 'bool' && target.type === 'bool');

            if (!typeMatch) return false;
            if (showAll) return true;
            if (typeof currentVal === 'string') {
              // String values (e.g. archive passwords like LOGIN.EXE / INLINE.EXE)
              // are matched by text instead of being dropped from results.
              if (scanType === 'exact' && hasValue) {
                return currentVal.toLowerCase().includes(searchValue.trim().toLowerCase());
              }
              return scanType === 'changed' ? currentVal !== String(prevVal) : false;
            }

            const currentNum = typeof currentVal === 'number' ? currentVal : 0;
            const prevNum = typeof prevVal === 'number' ? prevVal : 0;

            switch (scanType) {
              case 'exact':
                if (!hasValue || isNaN(valToFind)) return false;
                return Math.abs(currentNum - valToFind) < 0.1;
              case 'increased':
                return currentNum > prevNum;
              case 'decreased':
                return currentNum < prevNum;
              case 'changed':
                return currentNum !== prevNum;
              default:
                return false;
            }
          } catch {
            return false;
          }
        });

        // Snapshot the values at scan time; the next changed/increased/
        // decreased scan compares against this baseline, not the live-updated
        // highlight ref.
        allMappedAddresses.forEach((addr) => {
          lastScanValuesRef.current[addr] = getLiveValue(addr);
        });
        setFoundAddresses(results);
        setScanCount((prev) => prev + 1);
        setIsScanning(false);
        if (onScan) onScan(results);
      } catch {
        setIsScanning(false);
      }
    }, 220);
  };

  const handleValueUpdate = (item: StoredAddress, newVal: number) => {
    synth.init();
    synth.playUnlock();
    if (item.context === 'archive') {
      const newArchiveMem = { ...gameState.archiveMemory, [item.key]: newVal };
      onApplyHack('archiveMemory', newArchiveMem);
    } else {
      if (item.key === 'activeROPChain') {
        const action = window.prompt(
          `ROP Chain Manager (Current: ${gameState.activeROPChain?.length || 0} gadgets)\n\n` +
            `1. Add address to chain (enter hex address like 0xB7E40190)\n` +
            `2. Clear chain (type "clear")`
        );
        if (!action) return;
        if (action.toLowerCase() === 'clear') {
          onApplyHack('activeROPChain', []);
        } else {
          onApplyHack('activeROPChain', [...(gameState.activeROPChain || []), action.trim()]);
        }
        return;
      }
      if (item.key === 'heap' || item.type === 'array') {
        const confirm = window.confirm(
          `Clear heap allocations?\nCurrent: ${gameState.heap?.length || 0} allocation(s).`
        );
        if (confirm) onApplyHack('heap', []);
        return;
      }

      if (item.type === 'pointer') {
        onApplyHack(item.key, Math.floor(newVal).toString(16).toLowerCase());
      } else if (item.type === 'bool') {
        onApplyHack(item.key, newVal !== 0);
      } else {
        onApplyHack(item.key, newVal);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#04070d] to-[#080c17] font-mono border border-cyan-900/40 overflow-hidden shadow-[0_0_40px_rgba(6,182,212,0.12)]">
      {/* Live Process Telemetry Bar */}
      <div className="px-3 py-1.5 bg-zinc-950/90 border-b border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
        <div>
          <span className="font-bold text-cyan-400">PROC_ATTACHED:</span> HP={gameState.health} | AMMO={gameState.ammo} | X=
          {gameState.playerX.toFixed(0)} | BASE=0x{String(gameState.baseAddress || '').replace(/^0x/i, '')}
        </div>
        <div className="text-green-400 font-bold hidden sm:block">PRESS ENTER TO SCAN</div>
      </div>

      {/* Scanner Controls */}
      <div className="relative p-3 bg-gradient-to-r from-zinc-900/70 via-cyan-950/30 to-zinc-900/70 border-b border-cyan-800/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
        {/* Decorative scan-armed trace along the control deck's lower edge. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-px transition-opacity duration-200 bg-[linear-gradient(90deg,transparent,var(--cx-primary,#22d3ee)_35%,var(--cx-primary,#22d3ee)_65%,transparent)] ${
            isScanning ? 'opacity-90 animate-pulse motion-reduce:animate-none' : 'opacity-0'
          }`}
        />
        <div className="flex flex-col gap-1">
          <label htmlFor="valueType" className="text-sm text-cyan-400 uppercase font-black tracking-widest">
            Value Type
          </label>
          <select
            id="valueType"
            name="valueType"
            value={valueType}
            onChange={(e) => { setValueType(e.target.value as ValueType); e.currentTarget.blur(); }}
            aria-label="Value Type Selector"
            className="bg-black/80 border border-cyan-800/50 text-sm text-cyan-300 p-2 rounded outline-none focus:border-cyan-400"
          >
            <option value="4byte">4-Byte Integer</option>
            <option value="float">Float (Decimal)</option>
            <option value="bool">Boolean</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="scanType" className="text-sm text-cyan-400 uppercase font-black tracking-widest">
            Scan Type
          </label>
          <select
            id="scanType"
            name="scanType"
            value={scanType}
            onChange={(e) => { setScanType(e.target.value as ScanType); e.currentTarget.blur(); }}
            aria-label="Scan Type Selector"
            className="bg-black/80 border border-cyan-800/50 text-sm text-cyan-300 p-2 rounded outline-none focus:border-cyan-400"
          >
            <option value="exact">Exact Value</option>
            <option value="increased">Increased Value</option>
            <option value="decreased">Decreased Value</option>
            <option value="changed">Changed Value</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="searchValue" className="text-sm text-cyan-400 uppercase font-black tracking-widest">
            Value
          </label>
          <input
            id="searchValue"
            name="searchValue"
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleScan(scanCount > 0);
                // Release focus so the next arrow key moves the player
                // instead of being swallowed by the input (liveplay F4).
                e.currentTarget.blur();
              }
            }}
            disabled={scanType !== 'exact'}
            aria-label="Search Value Input"
            className="bg-black/80 border border-cyan-800/50 rounded px-3 py-2 text-sm text-cyan-200 focus:border-cyan-400 outline-none disabled:opacity-25"
            placeholder="(blank = show all)"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => {
              setScanCount(0);
              setFoundAddresses([]);
              handleScan(false);
            }}
            disabled={isScanning}
            className="flex-1 whitespace-nowrap bg-zinc-800 hover:bg-zinc-700 text-sm font-black py-2.5 rounded text-zinc-200 border border-zinc-600 uppercase transition-all"
          >
            First Scan
          </button>
          <button
            onClick={() => handleScan(true)}
            disabled={isScanning || scanCount === 0}
            className="flex-1 whitespace-nowrap bg-cyan-950/60 hover:bg-cyan-900/70 text-cyan-300 text-sm font-black py-2.5 rounded border border-cyan-500/50 uppercase transition-all disabled:opacity-35"
          >
            Next Scan
          </button>
        </div>
      </div>

      {/* Main Split: Cheat Table + Scan Results */}
      <div className="relative flex-1 flex min-h-0">
        {/* Decorative scan-sweep wash over the results bench while a scan runs. */}
        {isScanning && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 left-80 overflow-hidden"
          >
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,rgba(34,211,238,0.10)_45%,rgba(34,211,238,0.22)_50%,rgba(34,211,238,0.10)_55%,transparent_100%)] animate-pulse motion-reduce:animate-none" />
            <div className="absolute inset-x-0 top-1/2 h-px bg-cyan-300/60 shadow-[0_0_8px_rgba(34,211,238,0.7)] animate-pulse motion-reduce:animate-none" />
          </div>
        )}
        <div className="w-80 bg-zinc-950/60 flex flex-col border-r border-zinc-800/80 shadow-[inset_-1px_0_0_rgba(255,255,255,0.03)]">
          <div className="p-2.5 bg-gradient-to-r from-cyan-950/60 to-zinc-900 border-b border-cyan-900/40 flex justify-between items-center">
            <span className="flex items-center gap-2 text-sm font-black text-cyan-400 uppercase tracking-widest">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
              Active Cheat Table
            </span>
            <span className="text-xs text-zinc-500 tabular-nums tracking-wider">{storedAddresses.length} WATCHED</span>
          </div>

          <div className="flex-1 overflow-auto p-3 space-y-2.5 custom-scrollbar">
            {storedAddresses.map((item, idx) => (
              <div
                key={item.address}
                className={`p-2.5 border rounded-lg bg-black/55 border-zinc-800 hover:border-cyan-800/60 transition-colors tabular-nums ${
                  changedAddresses[item.address] && Date.now() - changedAddresses[item.address] < 800
                    ? 'shadow-[inset_3px_0_0_var(--cx-warn,#f59e0b)] bg-[color-mix(in_srgb,var(--cx-warn,#f59e0b)_8%,black)]'
                    : item.frozen
                    ? 'shadow-[inset_3px_0_0_rgba(34,211,238,0.7)]'
                    : ''
                }`}
              >
                <div className="flex justify-between items-start mb-1.5">
                  <div className="flex flex-col">
                    <span
                      className={`flex items-center gap-1.5 text-xs font-black [font-variant-ligatures:no-common-ligatures] ${
                        item.context === 'archive'
                          ? 'text-yellow-400'
                          : virtualMemoryMap[item.address]?.isStatic
                          ? 'text-green-400'
                          : 'text-cyan-400'
                      }`}
                    >
                      {item.frozen && (
                        <svg
                          aria-hidden="true"
                          focusable="false"
                          viewBox="0 0 16 16"
                          className="h-3 w-3 shrink-0 text-cyan-300 drop-shadow-[0_0_3px_rgba(34,211,238,0.7)]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                        >
                          <path d="M8 1.5v13M2.4 4.75l11.2 6.5M2.4 11.25l11.2-6.5M6.3 2.6 8 4.2l1.7-1.6M6.3 13.4 8 11.8l1.7 1.6" />
                        </svg>
                      )}
                      <span>0x{item.address} {item.context === 'archive' && '(SQ)'}</span>
                    </span>
                    <span className="text-xs text-zinc-400 uppercase font-bold">{item.label}</span>
                  </div>
                  <button
                    onClick={() => setStoredAddresses((prev) => prev.filter((a) => a.address !== item.address))}
                    className="text-[var(--cx-text-muted)] hover:text-red-400 text-xs leading-none"
                  >
                    ×
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-900">
                  <label className="flex items-center gap-1.5 text-xs text-zinc-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.frozen}
                      onChange={(e) => {
                        const newVal = [...storedAddresses];
                        newVal[idx].frozen = e.target.checked;
                        newVal[idx].frozenValue = getLiveValue(item.address);
                        setStoredAddresses(newVal);
                      }}
                      className="accent-cyan-500"
                    />
                    FREEZE
                  </label>

                  <div className="flex items-center gap-2">
                    {item.isEditing ? (
                      <input
                        autoFocus
                        type="text"
                        value={item.tempValue}
                        onChange={(e) => {
                          const updated = [...storedAddresses];
                          updated[idx].tempValue = e.target.value;
                          setStoredAddresses(updated);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            if (item.type === 'string') {
                              if (item.context === 'archive') {
                                onApplyHack('archiveMemory', { ...gameState.archiveMemory, [item.key]: item.tempValue || '' });
                              } else {
                                onApplyHack(item.key, item.tempValue || '');
                              }
                            } else {
                              const parsed =
                                item.type === 'pointer'
                                  ? parseInt(item.tempValue || '0', 16)
                                  : parseFloat(item.tempValue || '0');
                              handleValueUpdate(item, parsed);
                            }
                            const updated = [...storedAddresses];
                            updated[idx].isEditing = false;
                            setStoredAddresses(updated);
                          } else if (e.key === 'Escape') {
                            const updated = [...storedAddresses];
                            updated[idx].isEditing = false;
                            setStoredAddresses(updated);
                          }
                        }}
                        className="bg-zinc-900 border border-cyan-500 text-cyan-200 rounded px-2 py-0.5 text-xs w-24 outline-none"
                      />
                    ) : (
                      <>
                        <span className="text-[0.6875rem] font-bold text-white tabular-nums">
                          {item.type === 'string'
                            ? `"${(item.context === 'archive'
                                ? gameState.archiveMemory[item.key]
                                : (gameState[item.key as keyof GameState] as string)) || ''}"`
                            : item.type === 'pointer'
                            ? `0x${(gameState[item.key as keyof GameState] || '0').toString().toLowerCase()}`
                            : getLiveValue(item.address)}
                        </span>
                        <button
                          onClick={() => {
                            const updated = [...storedAddresses];
                            updated[idx].isEditing = true;
                            if (item.type === 'string') {
                              const currentVal =
                                item.context === 'archive'
                                  ? gameState.archiveMemory[item.key]
                                  : gameState[item.key as keyof GameState];
                              updated[idx].tempValue = typeof currentVal === 'string' ? currentVal : '';
                            } else if (item.type === 'pointer') {
                              const currentVal = gameState[item.key as keyof GameState];
                              updated[idx].tempValue =
                                typeof currentVal === 'string' ? currentVal : getLiveValue(item.address).toString(16);
                            } else {
                              updated[idx].tempValue = getLiveValue(item.address).toString();
                            }
                            setStoredAddresses(updated);
                          }}
                          className="text-xs px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-cyan-400 hover:border-cyan-400"
                        >
                          EDIT
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {storedAddresses.length === 0 && (
              <div className="text-center text-[var(--cx-text-muted)] text-xs mt-8 px-3">
                <div className="mb-1.5 font-bold text-zinc-500">Cheat Table Empty</div>
                <div>Run a scan on the right, then click [Watch] to lock or edit a value.</div>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-auto custom-scrollbar bg-black/30">
          {scanCount > 0 && (
            <div className="sticky top-0 z-20 bg-cyan-950/70 backdrop-blur border-b border-cyan-800/60 px-3 py-1.5 text-xs text-cyan-300 font-bold flex justify-between">
              <span>
                SCAN #{scanCount}: {foundAddresses.length} address{foundAddresses.length !== 1 ? 'es' : ''} matched
              </span>
              <span className="text-zinc-400 text-xs">Red = Value changed live</span>
            </div>
          )}

          <table className="w-full text-left text-xs tabular-nums [font-variant-ligatures:no-common-ligatures]">
            <thead className="sticky top-0 bg-zinc-950 z-10 border-b border-zinc-800 shadow-[0_1px_0_rgba(34,211,238,0.18)]">
              <tr className="text-zinc-500 text-xs uppercase tracking-[0.14em]">
                <th className="p-3">Symbol</th>
                <th className="p-3">Address</th>
                <th className="p-3">Live Value</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {foundAddresses.length === 0 && scanCount > 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-zinc-500 text-xs">
                    No addresses matched. Click <strong className="text-zinc-300">First Scan</strong> to reset.
                  </td>
                </tr>
              )}
              {foundAddresses.length === 0 && scanCount === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-zinc-500 text-xs">
                    <div className="mb-1.5 text-cyan-400 font-bold">Memory Scanner Ready</div>
                    <div className="text-xs text-zinc-400 max-w-md mx-auto whitespace-normal">
                      Leave Value blank + click First Scan to inspect all mapped RAM, or search an exact number.
                    </div>
                  </td>
                </tr>
              )}
              {foundAddresses.map((addr) => {
                const target = virtualMemoryMap[addr];
                const isChange = changedAddresses[addr] && Date.now() - changedAddresses[addr] < 800;
                const isStatic = target?.isStatic;
                const isArchive = target?.context === 'archive';
                const isDecoy = target?.key === 'decoy';

                return (
                  <tr
                    key={addr}
                    className={`hover:bg-cyan-950/20 border-b border-zinc-900/40 group transition-colors ${
                      isChange ? 'bg-[color-mix(in_srgb,var(--cx-danger,#ef4444)_12%,transparent)]' : isArchive ? 'bg-blue-950/20' : ''
                    } ${isDecoy ? 'opacity-50' : ''}`}
                  >
                    <td
                      className={`p-3 font-bold text-xs ${
                        isChange
                          ? 'shadow-[inset_3px_0_0_var(--cx-danger,#ef4444)]'
                          : isStatic
                          ? 'shadow-[inset_2px_0_0_rgba(74,222,128,0.35)]'
                          : ''
                      } ${
                        isStatic ? 'text-green-400' : isArchive ? 'text-yellow-400' : isDecoy ? 'text-[var(--cx-text-muted)]' : 'text-cyan-300'
                      }`}
                    >
                      {target?.label || 'UNKNOWN'}
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {isStatic ? '(STATIC)' : ''} {isArchive ? '(ARCHIVE)' : ''} {isDecoy ? '(READ-ONLY)' : ''}
                      </div>
                    </td>
                    <td className={`p-3 font-mono text-xs ${isStatic ? 'text-green-400' : 'text-blue-400'}`}>0x{addr}</td>
                    <td className={`p-3 font-black transition-all ${isChange ? 'text-red-400 scale-105 [text-shadow:0_0_6px_rgba(248,113,113,0.55)]' : 'text-zinc-200'}`}>
                      {(() => {
                        const value = getLiveValue(addr);
                        if (target?.type === 'pointer')
                          return '0x' + (typeof value === 'number' ? value.toString(16).toUpperCase() : value);
                        if (target?.type === 'string') return `"${value}"`;
                        if (typeof value === 'number') return value.toFixed(target?.type === 'float' ? 2 : 0);
                        return value;
                      })()}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          if (!target) return;
                          if (target.key === 'decoy') return alert('READ-ONLY: Decoy values cannot be modified.');
                          if (storedAddresses.find((s) => s.address === addr)) return;
                          synth.init();
                          synth.playScan(1100);
                          setStoredAddresses((prev) => [
                            ...prev,
                            {
                              address: addr,
                              label: target.label,
                              key: target.key,
                              type: target.type,
                              frozen: false,
                              frozenValue: getLiveValue(addr),
                              isEditing: false,
                              tempValue: getLiveValue(addr).toString(),
                              context: target.context,
                            },
                          ]);
                        }}
                        className="text-xs px-2 py-1 rounded border border-zinc-800 text-zinc-400 group-hover:border-cyan-500/60 group-hover:text-cyan-300 font-black uppercase"
                      >
                        [Watch]
                      </button>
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