import React, { useState, useMemo, useEffect } from 'react';
import { GameState, MemoryTarget } from '../types';
import { SYSTEM_BASE_ADDR, MEMORY_LOOT_MAP, CODEX_ENTRIES } from '../constants';
import { CURRICULUM } from '../levels';
import { SIDE_QUESTS } from '../sideQuests';
import { synth } from '../utils/audioSynth';

interface HexEditorProps {
  gameState: GameState;
  onApplyHack: (key: string, value: any) => void;
  /** Incremented by the Archive window to open the archive bank even when the
   *  dialog covers the in-panel bank toggle. */
  openArchiveBankToken?: number;
}

// How many bytes wide each page is. 128 bytes = 8 rows, which is what the
// visible dump shows; a 256-byte page left offsets 0x80-0xFF below the fold
// and unreachable for fields at +0xA0/+0xA4/+0xAC (liveplay F11).
const PAGE_SIZE = 128;
// Where the archive bank's memory begins. Side-quest fields are declared at absolute
// offsets from here (0x900010 upwards), so the panel must page from this origin.
const ARCHIVE_BANK_BASE = 0x900000;

// Core process globals that every level exposes. A level can also declare any of
// these in its own memoryLayout; the entry is only added when it is missing so the
// Hex Editor can patch the same values the level objective actually reads.
const CORE_GLOBALS: Array<{ key: string; label: string; type: MemoryTarget['type']; size: number }> = [
  { key: 'health', label: 'PLAYER_HEALTH', type: 'int', size: 4 },
  { key: 'ammo', label: 'PLAYER_AMMO', type: 'int', size: 4 },
  { key: 'playerX', label: 'PLAYER_X_COORD', type: 'int', size: 4 },
  { key: 'isAdmin', label: 'IS_ADMIN', type: 'bool', size: 1 },
  { key: 'doorLocked', label: 'DOOR_LOCKED', type: 'bool', size: 1 },
  { key: 'isNopEnabled', label: 'NOP_PATCH_ACTIVE', type: 'bool', size: 1 },
];

const targetSize = (t: MemoryTarget['type']) =>
  t === 'bool' || t === 'byte' ? 1 : t === 'string' || t === 'array' ? 8 : 4;

// Read the current GameState value for a MemoryTarget as a little-endian byte array (up to 4 bytes)
function fieldToBytes(target: MemoryTarget, gameState: GameState, archiveMemory?: Record<string, any>): number[] {
  const src = archiveMemory ?? gameState;
  const raw = (src as any)[target.key];
  switch (target.type) {
    case 'bool':
      return [raw ? 1 : 0];
    case 'int':
    case 'float': {
      // A float field must be laid out as an IEEE-754 single, not as an integer.
      // Level 2 is a float level, and writing 700 into it as int bytes made the
      // inspector read back 0.0000 instead of 700.
      const buf = new ArrayBuffer(4);
      const view = new DataView(buf);
      const num = typeof raw === 'number' ? raw : parseFloat(String(raw)) || 0;
      if (target.type === 'float') view.setFloat32(0, num, true);
      else view.setInt32(0, num, true);
      return [view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3)];
    }
    case 'pointer': {
      const hex = String(raw || '00000000').replace(/^0x/i, '').padStart(8, '0');
      const n = parseInt(hex, 16) >>> 0;
      return [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, (n >> 24) & 0xff];
    }
    case 'string': {
      const s = Array.isArray(raw) ? (raw[0] || '') : String(raw || '');
      return s.split('').map((c: string) => c.charCodeAt(0)).slice(0, 8);
    }
    case 'byte':
      // A byte-typed field used to fall through to the default and always render as 0,
      // which made Level 12's XOR_KEY look already nullified while it still held 65.
      return [Number(raw) & 0xff];
    case 'array': {
      // Show the element count instead of a meaningless placeholder byte: an empty
      // array reads 00, which is exactly what Level 10 asks the player to reach.
      const arr = Array.isArray(raw) ? raw : [];
      return [arr.length & 0xff];
    }
    default:
      return [0];
  }
}

// Parse an edit string into the right JS value for a MemoryTarget
function parseEdit(target: MemoryTarget, hexInput: string, stringInput: string, preferHex = false): any {
  // Whichever box the player edited last wins. The old order always let the
  // pre-filled "or value" box override a freshly typed byte (liveplay F15).
  const preferred = (hex: string, text: string) =>
    preferHex ? (hex.trim() || text.trim()) : (text.trim() || hex.trim());
  switch (target.type) {
    case 'bool':
      return hexInput.toLowerCase() !== '00' && hexInput !== '';
    case 'int':
    case 'float': {
      const s = preferred(hexInput, stringInput);
      if (/^0x[0-9a-f]+$/i.test(s)) return parseInt(s.slice(2), 16);
      // The byte/hex box is hexadecimal even when every digit is 0-9, so
      // "41414141" is 0x41414141 rather than decimal 41,414,141 (lore F-09).
      if (preferHex && /^[0-9a-f]+$/i.test(s)) return parseInt(s, 16);
      if (/^-?\d+(\.\d+)?$/.test(s)) return parseFloat(s);
      return parseInt(s, 16);
    }
    case 'pointer': {
      const s = preferred(hexInput, stringInput).replace(/^0x/i, '');
      return s.toUpperCase().padStart(6, '0');
    }
    case 'byte': {
      const s = preferred(hexInput, stringInput).replace(/^0x/i, '');
      return parseInt(s, 16) & 0xff;
    }
    case 'array': {
      // Arrays were uneditable: the write path turned them into [number], so a level
      // that wants an empty heap could never be finished. Accept JSON, [], or a count.
      const s = preferred(hexInput, stringInput);
      if (s.startsWith('[')) {
        try {
          const parsed = JSON.parse(s);
          if (Array.isArray(parsed)) return parsed;
        } catch {
          /* fall through to the plain forms below */
        }
      }
      if (s === '' || s === '[]' || s === '0') return [];
      return Number.isNaN(Number(s)) ? undefined : new Array(Math.max(0, Number(s))).fill(0);
    }
    case 'string':
      return preferHex
        ? (hexInput.trim() ? String.fromCharCode(parseInt(hexInput, 16) || 0x20) : stringInput.trim())
        : (stringInput.trim() !== '' ? stringInput.trim() : String.fromCharCode(parseInt(hexInput, 16) || 0x20));
    default:
      return parseInt(hexInput, 16);
  }
}

const HexEditor: React.FC<HexEditorProps> = ({ gameState, onApplyHack, openArchiveBankToken }) => {
  const [memoryBank, setMemoryBank] = useState<'main' | 'archive'>('main');
  const [page, setPage] = useState(0); // which PAGE_SIZE-byte window we're viewing
  const [selectedByteIndex, setSelectedByteIndex] = useState<number | null>(null);
  const [fluxMap, setFluxMap] = useState<number[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null); // absolute offset
  const [editHexInput, setEditHexInput] = useState('');
  const [editStringInput, setEditStringInput] = useState('');
  const [hexTouched, setHexTouched] = useState(false);
  const [lootBanner, setLootBanner] = useState<{ title: string; content: string } | null>(null);

  useEffect(() => {
    if (!gameState.isArchiveOpen) setMemoryBank('main');
  }, [gameState.isArchiveOpen]);

  // The Archive window overlaps the tool panel at narrow widths (liveplay side
  // quests), so it carries its own "open archive bank" control. The token
  // arrives after the Hex panel has mounted on the activeTool switch.
  useEffect(() => {
    if (!openArchiveBankToken) return;
    setMemoryBank('archive');
    setPage(0);
    setSelectedByteIndex(null);
    setEditingIndex(null);
  }, [openArchiveBankToken]);

  // Reset page when the level or the current archive binary changes.
  useEffect(() => {
    setPage(0);
    setEditingIndex(null);
    setSelectedByteIndex(null);
  }, [gameState.level, gameState.sideQuestIndex, memoryBank]);

  useEffect(() => {
    const noise = Array(PAGE_SIZE * 8).fill(0).map(() => Math.floor(Math.random() * 255));
    setFluxMap(noise);
    const interval = setInterval(() => {
      setFluxMap(prev => prev.map(b => Math.random() > 0.97 ? Math.floor(Math.random() * 255) : b));
    }, 150);
    return () => clearInterval(interval);
  }, []);

  const currentLevel = useMemo(
    () => CURRICULUM.find(l => l.id === gameState.level) || CURRICULUM[0],
    [gameState.level]
  );
  const currentSideQuest = SIDE_QUESTS[gameState.sideQuestIndex] || SIDE_QUESTS[0];

  const layout: MemoryTarget[] = useMemo(() => {
    const declared = memoryBank === 'main' ? currentLevel.memoryLayout : currentSideQuest.memoryLayout;
    if (memoryBank !== 'main') return declared;
    const known = new Set(declared.map(m => m.key));
    // Park the globals after the highest declared field so they can never overlap one.
    const highest = declared.reduce((acc, m) => Math.max(acc, m.offset + targetSize(m.type)), 0);
    let cursor = Math.ceil(Math.max(0x80, highest) / 0x10) * 0x10;
    const extras: MemoryTarget[] = [];
    CORE_GLOBALS.forEach(g => {
      if (known.has(g.key)) return;
      extras.push({ key: g.key, label: g.label, type: g.type, offset: cursor });
      cursor += Math.max(0x10, g.size);
    });
    return [...declared, ...extras];
  }, [memoryBank, currentLevel, currentSideQuest]);

  // The archive bank is addressed absolutely: its fields sit around 0x900000, while the
  // level bank's offsets are relative to the process base. Paging the archive from 0
  // showed the level's memory and could never reach NAG_FLAG at 0x900010, so every one
  // of the 40 archive puzzles was unpatachable.
  const bankBase = useMemo(() => {
    if (memoryBank === 'main') return 0;
    if (!layout.length) return ARCHIVE_BANK_BASE;
    const min = layout.reduce((acc, m) => Math.min(acc, m.offset), Number.POSITIVE_INFINITY);
    return Math.floor(min / PAGE_SIZE) * PAGE_SIZE;
  }, [memoryBank, layout]);

  // Determine how many pages we need: cover every layout offset, from the bank's own base
  const maxOffset = useMemo(() => {
    let max = bankBase + PAGE_SIZE;
    layout.forEach(m => { if (m.offset + 8 > max) max = m.offset + 8; });
    return max;
  }, [layout, bankBase]);
  const pageCount = Math.max(2, Math.ceil((maxOffset - bankBase) / PAGE_SIZE));

  // Map from absolute offset -> layout entry (first byte of field)
  const layoutByOffset = useMemo(() => {
    const map = new Map<number, MemoryTarget>();
    layout.forEach(m => map.set(m.offset, m));
    return map;
  }, [layout]);

  // Set of absolute offsets that belong to any field (all bytes of multi-byte fields)
  const fieldOffsets = useMemo(() => {
    const set = new Set<number>();
    layout.forEach(m => {
      const len = m.type === 'bool' ? 1
        : m.type === 'string' ? 8
        : 4; // int, float, pointer
      for (let i = 0; i < len; i++) set.add(m.offset + i);
    });
    return set;
  }, [layout]);

  // Build hex bytes for the current page
  const hexData = useMemo(() => {
    const pageStart = bankBase + page * PAGE_SIZE;
    const bytes: string[] = [];

    // Seed with flux noise (wrapped, so an absolute archive address still gets texture)
    for (let i = 0; i < PAGE_SIZE; i++) {
      const flux = fluxMap[(pageStart + i) % Math.max(1, fluxMap.length)] ?? 0;
      bytes.push(flux.toString(16).padStart(2, '0').toUpperCase());
    }

    // Overlay layout field bytes
    layout.forEach(m => {
      const relStart = m.offset - pageStart;
      if (relStart < -8 || relStart >= PAGE_SIZE) return; // not on this page

      const fieldBytes = memoryBank === 'main'
        ? fieldToBytes(m, gameState)
        : fieldToBytes(m, gameState, gameState.archiveMemory);

      fieldBytes.forEach((b, i) => {
        const relIdx = relStart + i;
        if (relIdx >= 0 && relIdx < PAGE_SIZE) {
          bytes[relIdx] = b.toString(16).padStart(2, '0').toUpperCase();
        }
      });
    });

    // Legacy loot map (main bank, page 0 only)
    if (memoryBank === 'main' && page === 0) {
      Object.keys(MEMORY_LOOT_MAP).forEach(k => {
        const idx = parseInt(k, 10);
        const relIdx = idx - pageStart;
        if (relIdx >= 0 && relIdx < PAGE_SIZE) {
          const lootId = MEMORY_LOOT_MAP[idx];
          bytes[relIdx] = gameState.unlockedCodex.includes(lootId) ? 'AA' : 'FE';
        }
      });
    }

    return bytes;
  }, [gameState, fluxMap, memoryBank, currentSideQuest, currentLevel, page, layout, bankBase]);

  // Which relative indices on this page are field bytes
  const pageStart = bankBase + page * PAGE_SIZE;
  const targetRelOffsets = useMemo(() => {
    const set = new Set<number>();
    fieldOffsets.forEach(abs => {
      const rel = abs - pageStart;
      if (rel >= 0 && rel < PAGE_SIZE) set.add(rel);
    });
    return set;
  }, [fieldOffsets, pageStart]);

  // Which relative indices on page 0 are loot bytes
  const lootRelOffsets = useMemo(() => {
    if (memoryBank !== 'main' || page !== 0) return new Set<number>();
    const set = new Set<number>();
    Object.keys(MEMORY_LOOT_MAP).forEach(k => {
      const rel = parseInt(k, 10) - pageStart;
      if (rel >= 0 && rel < PAGE_SIZE) set.add(rel);
    });
    return set;
  }, [memoryBank, page, pageStart]);

  const startEditingByte = (relIdx: number) => {
    const absOffset = pageStart + relIdx;
    setSelectedByteIndex(relIdx);
    setEditingIndex(absOffset);
    setEditHexInput(hexData[relIdx] || '00');
    setHexTouched(false);

    // Pre-fill string input from layout field
    const target = layoutByOffset.get(absOffset) || layout.find(m => absOffset > m.offset && absOffset < m.offset + 8 && m.type === 'string');
    if (target) {
      const src = memoryBank === 'archive' ? gameState.archiveMemory : gameState;
      const raw = (src as any)[target.key];
      if (typeof raw === 'string') setEditStringInput(raw);
      else if (typeof raw === 'number') setEditStringInput(String(raw));
      else if (Array.isArray(raw)) {
        // An 'array' field pre-filled "[object Object]" because its first item is an
        // object. Show the JSON while it stays short enough to be readable.
        if (target.type === 'array') {
          const json = JSON.stringify(raw);
          setEditStringInput(json.length <= 160 ? json : '[]');
        } else {
          setEditStringInput(raw[0] || '');
        }
      }
      else setEditStringInput('');
    } else {
      setEditStringInput('');
    }
  };

  const commitByteEdit = () => {
    if (editingIndex === null) return;
    const absOffset = editingIndex;
    synth.init();

    if (memoryBank === 'main') {
      // Find the layout field that owns this byte
      let target: MemoryTarget | undefined = layoutByOffset.get(absOffset);
      if (!target) {
        // Check if this is a byte inside a multi-byte field
        target = layout.find(m => absOffset > m.offset && absOffset < m.offset + 8);
      }

      if (target) {
        const val = parseEdit(target, editHexInput, editStringInput, hexTouched);
        if (val !== undefined && !isNaN(typeof val === 'number' ? val : 0)) {
          // Some levels store a string field as an array (inventory: ['GUEST']) and
          // check inventory[0]. Writing a bare string would turn inventory into
          // "TRINITY" so inventory[0] became "T" and the level could never finish.
          const current = (gameState as any)[target.key];
          // An 'array' field takes the array itself. Other fields that happen to hold an
          // array (L5/L7 inventory) keep their shape so inventory[0] still resolves.
          const shaped = target.type === 'array'
            ? (Array.isArray(val) ? val : [])
            : (Array.isArray(current) ? [val] : val);
          onApplyHack(target.key, shaped);
          synth.playUnlock();
        }
      } else if (absOffset >= 100 && absOffset < 120) {
        // Legacy inventory string region
        if (editStringInput.trim()) {
          onApplyHack('inventory', [editStringInput.trim()]);
        } else {
          const parsed = parseInt(editHexInput, 16);
          const currentStr = gameState.inventory[0] || 'Empty';
          const charIndex = absOffset - 100;
          const arr = currentStr.split('');
          while (arr.length <= charIndex) arr.push(' ');
          arr[charIndex] = String.fromCharCode(parsed);
          onApplyHack('inventory', [arr.join('').trimEnd()]);
        }
        synth.playUnlock();
      }
    } else {
      // Archive bank
      const target = layoutByOffset.get(absOffset) || layout.find(m => absOffset > m.offset && absOffset < m.offset + 4);
      if (!target) { setEditingIndex(null); return; }
      const val = parseEdit(target, editHexInput, editStringInput, hexTouched);
      if (val !== undefined) {
        onApplyHack('archiveMemory', { ...gameState.archiveMemory, [target.key]: val });
        synth.playUnlock();
      }
    }
    setEditingIndex(null);
  };

  const getInspectorData = () => {
    if (selectedByteIndex === null) return null;
    const b0 = parseInt(hexData[selectedByteIndex], 16);
    const b1 = parseInt(hexData[selectedByteIndex + 1] || '00', 16);
    const b2 = parseInt(hexData[selectedByteIndex + 2] || '00', 16);
    const b3 = parseInt(hexData[selectedByteIndex + 3] || '00', 16);
    const int8 = b0;
    const int16 = b0 | (b1 << 8);
    const int32 = (b0 | (b1 << 8) | (b2 << 16) | (b3 << 24)) >>> 0;
    const buffer = new ArrayBuffer(4);
    const view = new DataView(buffer);
    view.setUint8(0, b0); view.setUint8(1, b1); view.setUint8(2, b2); view.setUint8(3, b3);
    const floatVal = view.getFloat32(0, true);
    const asciiChar = b0 >= 32 && b0 <= 126 ? String.fromCharCode(b0) : '';
    const isPrintable = b0 >= 32 && b0 <= 126;
    // Find field label
    const absOffset = pageStart + selectedByteIndex;
    const target = layoutByOffset.get(absOffset) || layout.find(m => absOffset > m.offset && absOffset < m.offset + 8);
    const fieldLabel = target ? target.label : null;
    return { int8, int16, int32, floatVal, hex: hexData[selectedByteIndex], asciiChar, isPrintable, fieldLabel };
  };

  const inspector = getInspectorData();
  const rows: string[][] = [];
  for (let i = 0; i < hexData.length; i += 16) rows.push(hexData.slice(i, i + 16));

  // Use the process base address the rest of the game reports, so the hex dump
  // agrees with PROC_ATTACHED and the Memory Scanner instead of a fixed constant.
  const baseAddrNum = useMemo(() => {
    const live = parseInt(String(gameState.baseAddress || '').replace(/^0x/i, ''), 16);
    if (Number.isFinite(live) && live > 0) return live;
    return parseInt(SYSTEM_BASE_ADDR, 16) || 0x400000;
  }, [gameState.baseAddress]);
  // The level bank's offsets are relative to the process base; the archive bank's are
  // already absolute, so it must not have the level base added on top.
  const displayBase = memoryBank === 'main' ? baseAddrNum : 0;
  const pageBaseHex = (displayBase + pageStart).toString(16).toUpperCase().padStart(8, '0');

  // Find field label for the byte under editing
  const editTarget = editingIndex !== null
    ? (layoutByOffset.get(editingIndex) || layout.find(m => editingIndex > m.offset && editingIndex < m.offset + 8))
    : null;
  const needsStringInput = editTarget && ['string', 'int', 'float', 'pointer', 'byte', 'array'].includes(editTarget.type);

  return (
    <div className="flex h-full bg-gradient-to-b from-[#0a0a0a] to-[#150510] border border-fuchsia-900/40 rounded-lg overflow-hidden font-mono text-sm relative">
      {/* LEFT: HEX DUMP */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="p-2 bg-zinc-900/80 flex justify-between items-center border-b border-fuchsia-900/40 flex-wrap gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-fuchsia-400 shadow-[0_0_6px_rgba(232,121,249,0.8)]" />
            <span className="font-bold text-fuchsia-300 tracking-[0.12em]">HEX_EDITOR_V2</span>
            {gameState.isArchiveOpen && (
              <button
                onClick={() => setMemoryBank(prev => prev === 'main' ? 'archive' : 'main')}
                className={`px-2 py-0.5 rounded text-xs font-black uppercase border ${
                  memoryBank === 'archive'
                    ? 'bg-blue-900 text-white border-blue-500 animate-pulse'
                    : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                }`}
              >
                {memoryBank === 'main' ? 'SWITCH TO: ARCHIVE' : 'BANK: ARCHIVE ACTIVE'}
              </button>
            )}
          </div>
          {/* Page selector */}
          <div className="flex flex-wrap items-center gap-1 text-xs tabular-nums [font-variant-ligatures:no-common-ligatures]">
            <span className="text-zinc-500 tracking-wider">PAGE:</span>
            {Array.from({ length: pageCount }, (_, i) => (
              <button
                key={i}
                data-testid={`hex-page-${i}`}
                onClick={() => { setPage(i); setSelectedByteIndex(null); setEditingIndex(null); }}
                className={`px-1.5 py-0.5 rounded border text-xs font-bold ${
                  page === i
                    ? 'border-fuchsia-500 text-fuchsia-300 bg-fuchsia-950/60'
                    : 'border-zinc-700 text-zinc-500 hover:border-zinc-500'
                }`}
              >
                {((bankBase + i * PAGE_SIZE) >>> 0).toString(16).toUpperCase().padStart(3, '0')}
              </button>
            ))}
            <span className="text-[var(--cx-text-muted)] ml-1 whitespace-nowrap" title="Start address of the page shown below. It moves when you change page; the +offsets in the legend never do.">PAGE START: 0x{pageBaseHex}</span>
          </div>
        </div>

        {/* Inline Patch Bar — fixed-height slot so opening it never shifts the
            hex rows underneath the pointer (liveplay run 3: double-clicks in the
            floating window could land one row below the target). */}
        <div
          data-testid="hex-patch-slot"
          className={`h-[42px] shrink-0 px-3 flex items-center gap-2 text-xs whitespace-nowrap overflow-x-auto overflow-y-hidden custom-scrollbar border-b ${
            editingIndex !== null
              ? 'bg-fuchsia-950/60 border-fuchsia-600/60'
              : 'bg-zinc-950/40 border-zinc-900'
          }`}
        >
          {editingIndex !== null ? (
            <>
              <span className="text-fuchsia-300 font-bold shrink-0">
                PATCH @ +0x{editingIndex.toString(16).toUpperCase().padStart(4, '0')}
                {editTarget ? ` [${editTarget.label}]` : ''}:
              </span>
              <input
                autoFocus
                value={editHexInput}
                onChange={e => { setEditHexInput(e.target.value.toUpperCase()); setHexTouched(true); }}
                onKeyDown={e => { if (e.key === 'Enter') commitByteEdit(); if (e.key === 'Escape') setEditingIndex(null); }}
                maxLength={editTarget?.type === 'pointer' || editTarget?.type === 'int' ? 8 : 2}
                className="w-20 shrink-0 bg-black border border-fuchsia-500 rounded px-1.5 py-0.5 text-center text-white font-bold outline-none"
                placeholder={editTarget?.type === 'pointer' ? 'B7E40190' : '00'}
              />
              {needsStringInput && (
                <>
                  <span className="text-zinc-400 shrink-0">or value:</span>
                  <input
                    value={editStringInput}
                    onChange={e => { setEditStringInput(e.target.value); setHexTouched(false); }}
                    onKeyDown={e => { if (e.key === 'Enter') commitByteEdit(); if (e.key === 'Escape') setEditingIndex(null); }}
                    className="w-36 shrink-0 bg-black border border-cyan-500 rounded px-2 py-0.5 text-cyan-300 outline-none"
                    placeholder={
                      editTarget?.type === 'pointer' ? 'e.g. B7E40190'
                      : editTarget?.type === 'int' ? 'decimal value'
                      : editTarget?.type === 'string' ? 'text value'
                      : editTarget?.type === 'array' ? '[] to empty, or a count'
                      : editTarget?.type === 'byte' ? 'hex, e.g. 41'
                      : ''
                    }
                  />
                </>
              )}
              <button onClick={commitByteEdit} className="px-2.5 py-0.5 shrink-0 bg-green-600 hover:bg-green-500 text-black font-black rounded">
                WRITE
              </button>
              <button onClick={() => setEditingIndex(null)} className="px-2 py-0.5 shrink-0 bg-zinc-800 text-zinc-300 rounded hover:text-white">
                CANCEL
              </button>
            </>
          ) : (
            <span
              className="min-w-0 whitespace-normal leading-tight text-zinc-400"
              title="Click a byte to inspect. Double-click or press EDIT SELECTED BYTE to patch."
            >
              Click a byte to inspect. Double-click or press EDIT SELECTED BYTE to patch.
            </span>
          )}
        </div>

        {/* Loot Banner */}
        {lootBanner && (
          <div className="px-3 py-2 bg-purple-950/80 border-b border-purple-500 flex justify-between items-center text-xs">
            <div>
              <span className="text-purple-300 font-black">MEMORY LOOT: {lootBanner.title} — </span>
              <span className="text-zinc-200">{lootBanner.content}</span>
            </div>
            <button onClick={() => setLootBanner(null)} className="text-zinc-400 hover:text-white ml-2 font-bold">x</button>
          </div>
        )}

        {/* Hex table */}
        <div className="flex-1 overflow-auto p-3 bg-[#08050b] shadow-[inset_0_2px_12px_rgba(0,0,0,0.9),inset_0_0_0_1px_rgba(217,70,239,0.10)]">
          <table className="w-full table-fixed tabular-nums [font-variant-ligatures:no-common-ligatures]">
            <thead>
              <tr className="text-[var(--cx-text-muted)] border-b border-fuchsia-900/30">
                <th className="text-left font-normal pr-2 sm:pr-4 w-16 sm:w-24 py-1.5 sticky left-0 z-10 bg-[#08050b] text-fuchsia-300/60 tracking-[0.14em] shadow-[inset_-1px_0_0_rgba(217,70,239,0.22)]">ADDR</th>
                {[...Array(16)].map((_, i) => (
                  <th
                    key={i}
                    className={`w-4 sm:w-7 py-1.5 font-normal ${i % 4 === 0 ? 'text-fuchsia-300/70' : ''} ${
                      i === 8 ? 'shadow-[inset_1px_0_0_rgba(217,70,239,0.25)]' : ''
                    }`}
                  >
                    {i.toString(16).toUpperCase()}
                  </th>
                ))}
                <th className="hidden sm:table-cell pl-4 text-left">ASCII</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => {
                const rowAbsBase = displayBase + pageStart + rowIndex * 16;
                const rowAddrHex = rowAbsBase.toString(16).toUpperCase().padStart(8, '0');
                return (
                  <tr key={rowIndex} className="hover:bg-fuchsia-500/[0.06]">
                    <td className="text-fuchsia-200/50 pr-2 sm:pr-4 text-[0.65rem] sm:text-xs py-1.5 sticky left-0 z-10 bg-[#08050b] tracking-wider shadow-[inset_-1px_0_0_rgba(217,70,239,0.22)]">{rowAddrHex}</td>
                    {row.map((byte, byteIndex) => {
                      const relIdx = rowIndex * 16 + byteIndex;
                      const absOffset = pageStart + relIdx;
                      const isTarget = targetRelOffsets.has(relIdx);
                      const isLoot = lootRelOffsets.has(relIdx);
                      const isSelected = selectedByteIndex === relIdx;
                      const isFieldStart = layoutByOffset.has(absOffset);
                      // Decorative only: alternating 4-byte group cadence and an 8-byte column divider.
                      const cadence = Math.floor(byteIndex / 4) % 2 === 1 ? 'bg-fuchsia-500/[0.04]' : '';
                      const divider = byteIndex === 8 ? 'shadow-[inset_1px_0_0_rgba(217,70,239,0.25)]' : '';

                      return (
                        <td
                          key={byteIndex}
                          data-testid={`hex-cell-${relIdx}`}
                          className={`text-center cursor-pointer transition-colors py-1.5 ${divider} ${
                            isSelected
                              ? 'bg-white text-black font-bold outline outline-1 outline-fuchsia-400 outline-offset-1 shadow-[0_0_0_3px_rgba(217,70,239,0.28),0_0_10px_rgba(232,121,249,0.45)]'
                              : isLoot
                              ? 'bg-purple-900/40 text-purple-300 font-bold border border-purple-700/60 animate-pulse'
                              : isFieldStart
                              ? 'bg-green-900/40 text-green-300 font-black border border-green-600/60'
                              : isTarget
                              ? 'bg-green-900/20 text-green-500 border border-green-900/40'
                              : byte !== '00'
                              ? `text-zinc-400 hover:text-fuchsia-200 ${cadence}`
                              : `text-zinc-700 hover:text-fuchsia-300/70 ${cadence}`
                          }`}
                          title={isFieldStart ? layoutByOffset.get(absOffset)!.label : undefined}
                          onClick={() => {
                            synth.init();
                            synth.playScan(750);
                            setSelectedByteIndex(relIdx);
                            if (isLoot && page === 0) {
                              const lootId = MEMORY_LOOT_MAP[absOffset];
                              const lootEntry = CODEX_ENTRIES.find(e => e.id === lootId);
                              if (lootEntry) {
                                if (!gameState.unlockedCodex.includes(lootId)) {
                                  onApplyHack('unlockedCodex', [...gameState.unlockedCodex, lootId]);
                                  synth.playSuccess();
                                }
                                setLootBanner({ title: lootEntry.title, content: lootEntry.content });
                              }
                            }
                          }}
                          onDoubleClick={() => startEditingByte(relIdx)}
                        >
                          {byte}
                        </td>
                      );
                    })}
                    <td className="hidden sm:table-cell text-fuchsia-100/45 pl-4 border-l border-fuchsia-900/30 text-xs tracking-[0.08em]">
                      {row.map(b => {
                        const c = parseInt(b, 16);
                        return c >= 32 && c <= 126 ? String.fromCharCode(c) : '.';
                      }).join('')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Field legend at bottom. No height cap: it used to clip at max-h-28 and hide
            PLAYER_X on levels with many symbols, which is the one value the exit needs. */}
        <div className="border-t border-fuchsia-900/30 bg-zinc-950/60 p-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums [font-variant-ligatures:no-common-ligatures] shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
          <span className="text-fuchsia-300/70 font-bold uppercase tracking-[0.14em]">FIELDS ({layout.length})</span>
          {layout.map(m => {
            const onThisPage = m.offset >= pageStart && m.offset < pageStart + PAGE_SIZE;
            const liveValue = (gameState as any)[m.key];
            const shown = typeof liveValue === 'boolean'
              ? (liveValue ? 'true' : 'false')
              : typeof liveValue === 'number'
              ? String(Math.round(liveValue * 100) / 100)
              : Array.isArray(liveValue)
              ? (liveValue.length === 0
                  ? '[] (empty)'
                  : `[${liveValue.length}] ` + liveValue
                      .map((v: any) => (v && typeof v === 'object' ? String(v.id ?? 'object') : String(v)))
                      .join(','))
              : String(liveValue ?? '');
            return (
              <span
                key={m.key}
                className={`font-mono cursor-pointer hover:text-white transition-colors ${onThisPage ? 'text-green-400' : 'text-[var(--cx-text-muted)]'}`}
                title={`${m.key} @ 0x${m.offset.toString(16).toUpperCase()} (${m.type})`}
                onClick={() => {
                  const targetPage = Math.floor((m.offset - bankBase) / PAGE_SIZE);
                  setPage(targetPage);
                  setSelectedByteIndex(null);
                  setEditingIndex(null);
                  setTimeout(() => {
                    const relIdx = m.offset - (bankBase + targetPage * PAGE_SIZE);
                    setSelectedByteIndex(relIdx);
                  }, 50);
                }}
              >
                +{m.offset.toString(16).toUpperCase().padStart(4, '0')} {m.label}
                <span className="text-zinc-500"> [{m.type}]</span>
                {shown !== '' && <span className="text-cyan-500"> = {shown}</span>}
              </span>
            );
          })}
        </div>
      </div>

      {/* RIGHT: DATA INSPECTOR */}
      <div className="w-48 bg-zinc-950 border-l border-zinc-800 flex flex-col tabular-nums shadow-[inset_1px_0_0_rgba(217,70,239,0.12)]">
        <div className="p-2 border-b border-zinc-800 font-bold text-zinc-400 uppercase tracking-wider text-xs">
          Data Inspector
        </div>
        {inspector ? (
          <div className="p-3 space-y-2.5">
            {inspector.fieldLabel && (
              <div className="text-xs font-black text-green-400 border-b border-green-900/40 pb-1">
                {inspector.fieldLabel}
              </div>
            )}
            <div>
              <label className="text-xs text-zinc-500 uppercase font-bold block">ASCII</label>
              <div className="font-mono font-bold text-base text-cyan-400">
                {inspector.isPrintable ? `'${inspector.asciiChar}' (0x${inspector.hex})` : `0x${inspector.hex}`}
              </div>
            </div>
            <div>
              <label className="text-xs text-zinc-500 uppercase font-bold block">Boolean</label>
              <div className="font-mono text-xs font-bold text-green-400">
                {inspector.int8 === 0 ? 'FALSE (0x00)' : inspector.int8 === 1 ? 'TRUE (0x01)' : `0x${inspector.hex}`}
              </div>
            </div>
            <div>
              <label className="text-xs text-zinc-500 uppercase font-bold block">8-bit / 16-bit</label>
              <div className="text-green-400 text-xs">{inspector.int8} / {inspector.int16}</div>
            </div>
            <div>
              <label className="text-xs text-zinc-500 uppercase font-bold block">32-bit Int</label>
              <div className="text-green-400 text-xs">{inspector.int32}</div>
            </div>
            <div>
              <label className="text-xs text-zinc-500 uppercase font-bold block">Float32</label>
              <div className="text-blue-400 text-xs">{inspector.floatVal.toFixed(4)}</div>
            </div>
            <div className="border-t border-zinc-800 pt-2">
              <button
                onClick={() => selectedByteIndex !== null && startEditingByte(selectedByteIndex)}
                className="w-full py-1.5 bg-fuchsia-950/60 hover:bg-fuchsia-900/70 border border-fuchsia-600/60 text-fuchsia-200 rounded font-bold text-xs"
              >
                EDIT SELECTED BYTE
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 text-center text-[var(--cx-text-muted)] italic mt-8 text-xs">
            Click any byte to inspect. Double-click to patch.
          </div>
        )}
      </div>
    </div>
  );
};

export default HexEditor;