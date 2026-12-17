
import React, { useMemo, useState, useEffect } from 'react';
import { GameState, Packet } from '../types';
import { CURRICULUM } from '../levels';
import { SIDE_QUESTS } from '../sideQuests';

interface SystemMonitorProps {
  gameState: GameState;
  onUpdateTab: (tab: string) => void;
  onModifyPacket?: (id: string, newPayload: string) => void;
  onApplyHack?: (key: string, value: any) => void;
}

const SystemMonitor: React.FC<SystemMonitorProps> = ({ gameState, onUpdateTab, onModifyPacket, onApplyHack }) => {
  const tabs = [
    { id: 'overview', label: 'Sys_Diag', lvl: 0 },
    { id: 'struct', label: 'Class_Dump', lvl: 5 },
    { id: 'memory_map', label: 'Mem_Map', lvl: 3 }, // Renamed from Pointers
    { id: 'network', label: 'Net_Sniff', lvl: 9 },
    { id: 'handles', label: 'Handles', lvl: 15 },
    { id: 'solver', label: 'C_Solver', lvl: 21 },
    { id: 'watchdog', label: 'Watchdog', lvl: 0 },
  ];

  const currentLevel = useMemo(() => CURRICULUM.find(l => l.id === gameState.level) || CURRICULUM[0], [gameState.level]);
  const currentSideQuest = SIDE_QUESTS[gameState.sideQuestIndex] || SIDE_QUESTS[0];
  
  const [editingPacket, setEditingPacket] = useState<Packet | null>(null);
  const [packetEditBuffer, setPacketEditBuffer] = useState('');
  const [allocId, setAllocId] = useState('');
  const [allocSize, setAllocSize] = useState('64');
  const [trafficHistory, setTrafficHistory] = useState<number[]>(new Array(20).fill(10));

  const protections = {
    aslr: gameState.level >= 28,
    nx: gameState.level >= 34,
    canary: gameState.level >= 36,
    relro: gameState.level >= 43 ? 'FULL' : (gameState.level >= 37 ? 'PARTIAL' : 'NONE'),
    kernel: gameState.level >= 44
  };

  // Simulate network traffic noise
  useEffect(() => {
    if (gameState.monitorTab !== 'network') return;
    const interval = setInterval(() => {
        setTrafficHistory(prev => [...prev.slice(1), Math.random() * 40 + 5]);
    }, 200);
    return () => clearInterval(interval);
  }, [gameState.monitorTab]);

  const handlePacketEdit = (p: Packet) => {
    setEditingPacket(p);
    setPacketEditBuffer(p.payload || '0x00 0x00 0x00');
  };

  const savePacket = () => {
    if (!editingPacket) return;
    // Update the packet payload in gameState.packets
    if (onApplyHack) {
      const updatedPackets = gameState.packets.map(p =>
        p.id === editingPacket.id ? { ...p, payload: packetEditBuffer } : p
      );
      onApplyHack('packets', updatedPackets);
    }
    if (onModifyPacket) {
      onModifyPacket(editingPacket.id, packetEditBuffer);
    }
    setEditingPacket(null);
  };

  // Block a malicious packet - for L11 (FIREWALL_STATUS) this sets isAdmin=true
  const blockPacket = (p: Packet) => {
    if (!onApplyHack) return;
    // Remove from active packets
    const updatedPackets = gameState.packets.filter(pk => pk.id !== p.id);
    onApplyHack('packets', updatedPackets);
    // Level 11: blocking the C2 packet activates the firewall (isAdmin = FIREWALL_STATUS)
    if (gameState.level === 11 && p.isMalicious) {
      onApplyHack('isAdmin', true);
    }
  };

  // --- HEAP ALLOCATOR (levels whose objective needs a live heap chunk) ---
  const heapLevels = [38, 39, 41, 43];
  const heapChunks: any[] = Array.isArray(gameState.heap) ? (gameState.heap as any[]) : [];
  const applyHeap = (next: any[]) => { if (onApplyHack) onApplyHack('heap', next); };
  const allocateChunk = () => {
    const id = allocId.trim();
    const size = parseInt(allocSize, 10);
    if (!id || !Number.isFinite(size) || size <= 0 || size > 65536) return;
    const existing = heapChunks.findIndex(h => h && h.id === id);
    const next = existing >= 0
      ? heapChunks.map((h, i) => (i === existing ? { ...h, size, active: true } : h))
      : [...heapChunks, { id, size, active: true }];
    applyHeap(next);
    setAllocId('');
  };
  const toggleChunk = (index: number) => applyHeap(heapChunks.map((h, i) => (i === index ? { ...h, active: !h.active } : h)));
  const renderHeapAllocator = () => {
    if (!onApplyHack || !heapLevels.includes(gameState.level)) return null;
    return (
      <div className="mb-4 border border-zinc-800 bg-zinc-900/40 p-3 rounded font-mono text-xs">
        <div className="text-xs uppercase tracking-widest text-zinc-400 mb-2">Heap Allocator - malloc / free</div>
        <div className="flex gap-2 items-center mb-2">
          <input
            id="heap-alloc-id"
            value={allocId}
            onChange={e => setAllocId(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') allocateChunk(); }}
            placeholder="chunk label"
            className="flex-1 bg-black border border-zinc-700 px-2 py-1 text-zinc-200 outline-none focus:border-green-600"
          />
          <input
            id="heap-alloc-size"
            value={allocSize}
            onChange={e => setAllocSize(e.target.value.replace(/[^0-9]/g, ''))}
            onKeyDown={e => { if (e.key === 'Enter') allocateChunk(); }}
            placeholder="bytes"
            className="w-20 bg-black border border-zinc-700 px-2 py-1 text-zinc-200 outline-none focus:border-green-600"
          />
          <button id="heap-alloc-btn" onClick={allocateChunk} className="px-3 py-1 border border-green-700 text-green-400 hover:bg-green-900/30 uppercase tracking-widest">Alloc</button>
        </div>
        <div className="space-y-1">
          {heapChunks.length === 0 && <div className="text-[var(--cx-text-muted)]">Heap is empty.</div>}
          {heapChunks.map((h, i) => (
            <div key={i} className="flex items-center justify-between bg-black border border-zinc-800 px-2 py-1">
              <span className={h && h.active ? 'text-green-500' : 'text-red-500'}>{h ? h.id : '?'} : {h ? h.size : 0} bytes : {h && h.active ? 'ACTIVE' : 'FREED'}</span>
              <button onClick={() => toggleChunk(i)} className="px-2 border border-zinc-700 text-zinc-300 hover:bg-zinc-800 uppercase">{h && h.active ? 'Free' : 'Reuse'}</button>
            </div>
          ))}
        </div>
      </div>
    );
  };
  // --- MEMORY MAP VISUALIZER ---
  const renderMemoryMap = () => {
      const dynamicBase = parseInt(gameState.baseAddress, 16);
      const isASLR = protections.aslr;
      
      // LEVEL 31: Stack Canary Bypass - Show detailed stack frame
      if (gameState.level === 31) {
        const bufferSize = gameState.sortValue1 || 0;
        const canaryVal = gameState.sortValue3 || 0;
        const ebpVal = gameState.health || 0xBFFFDC00;
        const retAddr = gameState.pointerChainBase || '00400500';
        
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-blue-800 bg-blue-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-blue-400 mb-2 uppercase tracking-widest">Level 31: Stack Canary Bypass - Frame Layout</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                GCC Stack-Smashing Protector (SSP) inserts a canary value between local variables and control data. 
                This visualization shows the vulnerable_function() stack frame with canary protection.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              {/* Stack Frame Visualization */}
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">STACK FRAME (Growing DOWN ⬇)</div>
                
                <div className="space-y-2">
                  {/* Return Address */}
                  <div className="border-2 border-blue-500 bg-blue-900/30 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-blue-400 font-bold text-xs">SAVED_RET_ADDR</span>
                      <span className="text-xs text-zinc-400">Offset +24 to +27 (0x18)</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{retAddr.toUpperCase()}</div>
                    <div className="text-xs text-zinc-400 mt-1">Target: win() address from the disassembly</div>
                  </div>
                  
                  {/* Saved EBP */}
                  <div className="border border-purple-500 bg-purple-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-purple-400 font-bold text-xs">SAVED_EBP</span>
                      <span className="text-xs text-zinc-400">Offset +20 to +23 (0x14)</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{ebpVal.toString(16).toUpperCase()}</div>
                    <div className="text-xs text-zinc-400 mt-1">Frame pointer - MUST preserve 0xBFFFDC00</div>
                  </div>
                  
                  {/* Stack Canary - CRITICAL */}
                  <div className={`border-2 ${canaryVal === 0xDEADBEEF ? 'border-green-500 bg-green-900/30' : 'border-red-500 bg-red-900/30'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${canaryVal === 0xDEADBEEF ? 'text-green-400' : 'text-red-400'}`}>STACK_CANARY ⚠️</span>
                      <span className="text-xs text-zinc-400">Offset +16 to +19 (0x10)</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{(canaryVal || 0).toString(16).toUpperCase()}</div>
                    <div className={`text-xs mt-1 font-bold ${canaryVal === 0xDEADBEEF ? 'text-green-400' : 'text-red-400'}`}>
                      {canaryVal === 0xDEADBEEF ? '✓ INTACT - __stack_chk_fail() bypassed' : '✗ CORRUPTED - Exploit will fail!'}
                    </div>
                  </div>
                  
                  {/* Local Buffer */}
                  <div className="border border-yellow-500 bg-yellow-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-yellow-400 font-bold text-xs">LOCAL_BUFFER[16]</span>
                      <span className="text-xs text-zinc-400">Offset +0 to +15 (0x0)</span>
                    </div>
                    <div className="text-white font-mono text-xs">{bufferSize} bytes allocated</div>
                    <div className="text-xs text-zinc-400 mt-1">Vulnerable overflow source</div>
                  </div>
                </div>
              </div>
              
              {/* Exploitation Info */}
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-blue-400 mb-2">Attack Strategy</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>1. Allocate 16-byte buffer (sortValue1)</div>
                    <div>2. Calculate 28-byte overflow (sortValue2)</div>
                    <div>3. <span className="text-yellow-400 font-bold">PRESERVE canary 0xDEADBEEF</span></div>
                    <div>4. Preserve EBP (0xBFFFDC00)</div>
                    <div>5. Overwrite RET with 0x08049666</div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Canary Validation</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div className="font-mono bg-black p-2 rounded text-xs text-green-500">
                      <div>// Function epilogue</div>
                      <div>MOV EAX, [EBP-8]  ; Load canary</div>
                      <div>CMP EAX, __stack_chk_guard</div>
                      <div>JE valid_return</div>
                      <div>CALL __stack_chk_fail  ; ABORT!</div>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-purple-400 mb-2">Memory Offsets</h4>
                  <div className="text-xs font-mono text-zinc-400 space-y-1">
                    <div>ESP (Base) → Buffer start</div>
                    <div>ESP+16 → Canary (4 bytes)</div>
                    <div>ESP+20 → Saved EBP (4 bytes)</div>
                    <div>ESP+24 → Return Addr (4 bytes)</div>
                    <div className="text-blue-400 font-bold mt-2">Total: 28 bytes to RET</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      // LEVEL 32: EIP Hijacking - Show return address overwrite
      if (gameState.level === 32) {
        const bufferSize = gameState.sortValue1 || 0;
        const payloadLen = gameState.sortValue2 || 0;
        const ebpVal = gameState.health || 0xBFFFE000;
        const retAddr = gameState.eip || '00400500';
        
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-amber-800 bg-amber-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-amber-400 mb-2 uppercase tracking-widest">Level 32: Classic EIP Hijacking - Return Address Overwrite</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Pure 1990s stack smashing without modern protections. The return address sits unprotected at offset +76.
                Overflow the local buffer to reach it, then redirect execution to win() at 0x080491A2.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              {/* Stack Frame Visualization */}
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">STACK FRAME (Growing DOWN ⬇)</div>
                
                <div className="space-y-2">
                  {/* Return Address - CRITICAL TARGET */}
                  <div className={`border-2 ${retAddr.toLowerCase() === '080491a2' || retAddr.toLowerCase() === '80491a2' ? 'border-green-500 bg-green-900/30' : 'border-amber-500 bg-amber-900/30'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${retAddr.toLowerCase() === '080491a2' || retAddr.toLowerCase() === '80491a2' ? 'text-green-400' : 'text-amber-400'}`}>SAVED_RET_ADDR (EIP) 🎯</span>
                      <span className="text-xs text-zinc-400">Offset +76 to +79 (0x4C)</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{retAddr.toUpperCase()}</div>
                    <div className={`text-xs mt-1 font-bold ${retAddr.toLowerCase() === '080491a2' || retAddr.toLowerCase() === '80491a2' ? 'text-green-400' : 'text-amber-400'}`}>
                      {retAddr.toLowerCase() === '080491a2' || retAddr.toLowerCase() === '80491a2' ? '✓ HIJACKED - CPU will jump to win()!' : 'Target: win() address from the disassembly'}
                    </div>
                  </div>
                  
                  {/* Saved EBP - Can be junk */}
                  <div className="border border-zinc-600 bg-zinc-800/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-zinc-400 font-bold text-xs">SAVED_EBP</span>
                      <span className="text-xs text-zinc-400">Offset +72 to +75 (0x48)</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{ebpVal.toString(16).toUpperCase()}</div>
                    <div className="text-xs text-zinc-400 mt-1">Frame pointer - Any value OK (can be junk)</div>
                  </div>
                  
                  {/* Local Buffer - The vulnerability */}
                  <div className="border border-red-500 bg-red-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-red-400 font-bold text-xs">LOCAL_BUFFER[72] ⚠️</span>
                      <span className="text-xs text-zinc-400">Offset +0 to +71 (0x0 to 0x47)</span>
                    </div>
                    <div className="text-white font-mono text-xs">{bufferSize} bytes allocated</div>
                    <div className="text-xs text-red-400 mt-1 font-bold">
                      Vulnerable: No bounds checking on gets() or strcpy()
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">Payload Construction:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1">
                    <div className="text-zinc-400">[ 'A' × 72 bytes ] <span className="text-red-500">← Fill buffer</span></div>
                    <div className="text-zinc-400">[ EBP 4 bytes   ] <span className="text-zinc-400">← Junk (0xBFFFE000 or 0x42424242)</span></div>
                    <div className="text-amber-400">[ 0xA2910408   ] <span className="text-green-500">← RET (0x080491A2 little-endian)</span></div>
                  </div>
                </div>
              </div>
              
              {/* Exploitation Info */}
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-amber-400 mb-2">Attack Sequence</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>1. Set BUFFER_SIZE from the frame layout (sortValue1)</div>
                    <div>2. Set PAYLOAD_LENGTH to reach the saved return slot (sortValue2)</div>
                    <div>3. SAVED_EBP = any value (health, junk OK)</div>
                    <div>4. <span className="text-amber-400 font-bold">Overwrite RETURN_ADDR with the win() address</span></div>
                    <div>5. Function returns → RET pops EIP</div>
                    <div>6. CPU jumps to win() → Level complete</div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-green-400 mb-2">RET Instruction Flow</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div className="font-mono bg-black p-2 rounded text-xs text-green-500">
                      <div>// Function epilogue</div>
                      <div>LEAVE          ; MOV ESP,EBP; POP EBP</div>
                      <div>RET            ; POP EIP (← HIJACKED!)</div>
                      <div className="text-amber-400">; CPU reads [ESP] = 0x080491A2</div>
                      <div className="text-green-400">; JMP 0x080491A2  ; win() function!</div>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Why This Works (1990s)</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>✗ No Stack Canary (Level 31 has this)</div>
                    <div>✗ No DEP/NX (stack is executable)</div>
                    <div>✗ No ASLR (addresses fixed)</div>
                    <div>✗ No CFI (no return target validation)</div>
                    <div className="text-amber-400 font-bold mt-2">
                      Pure trust in stack integrity = Pure vulnerability
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-purple-400 mb-2">Current Payload Status</h4>
                  <div className="text-xs font-mono text-zinc-400 space-y-1">
                    <div>Buffer: {bufferSize === 72 ? '✓' : '✗'} {bufferSize} bytes</div>
                    <div>Payload: {payloadLen === 76 ? '✓' : '✗'} {payloadLen} bytes</div>
                    <div>RET: {retAddr.toLowerCase() === '080491a2' || retAddr.toLowerCase() === '80491a2' ? '✓' : '✗'} 0x{retAddr.toUpperCase()}</div>
                    <div className={`font-bold mt-2 ${payloadLen === 76 && bufferSize === 72 && (retAddr.toLowerCase() === '080491a2' || retAddr.toLowerCase() === '80491a2') ? 'text-green-400' : 'text-red-400'}`}>
                      {payloadLen === 76 && bufferSize === 72 && (retAddr.toLowerCase() === '080491a2' || retAddr.toLowerCase() === '80491a2') ? 'READY TO EXPLOIT' : 'INCOMPLETE'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      // LEVEL 33: Shellcode Injection - Show executable stack with RWX permissions
      if (gameState.level === 33) {
        const bufferSize = gameState.sortValue1 || 0;
        const shellcodeLen = gameState.sortValue2 || 0;
        const bufferBase = String(gameState.baseAddress || '00000000');
        const shellcodePayload = String(gameState.payload || '');
        const retAddr = String(gameState.eip || '00000000');
        
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-yellow-800 bg-yellow-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-yellow-400 mb-2 uppercase tracking-widest">Level 33: Shellcode Injection - Executable Stack (NX DISABLED)</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                DEP/NX protection is DISABLED. Stack memory has RWX (Read-Write-Execute) permissions, allowing arbitrary code execution.
                Inject shellcode into buffer, redirect EIP to buffer base, CPU executes your opcodes. This is pre-2004 exploitation.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              {/* Stack Frame Visualization */}
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">MEMORY LAYOUT - EXECUTABLE STACK (RWX)</div>
                
                <div className="space-y-2">
                  {/* Return Address - Points to shellcode */}
                  <div className={`border-2 ${retAddr.toLowerCase() === bufferBase.toLowerCase() && bufferBase !== '00000000' ? 'border-green-500 bg-green-900/30' : 'border-yellow-500 bg-yellow-900/30'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${retAddr.toLowerCase() === bufferBase.toLowerCase() && bufferBase !== '00000000' ? 'text-green-400' : 'text-yellow-400'}`}>SAVED_RET_ADDR (EIP) 🎯</span>
                      <span className="text-xs text-zinc-400">Stack offset +76 (0x4C)</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{retAddr.toUpperCase()}</div>
                    <div className={`text-xs mt-1 font-bold ${retAddr.toLowerCase() === bufferBase.toLowerCase() && bufferBase !== '00000000' ? 'text-green-400' : 'text-yellow-400'}`}>
                      {retAddr.toLowerCase() === bufferBase.toLowerCase() && bufferBase !== '00000000' ? '✓ REDIRECTED TO SHELLCODE - CPU WILL EXECUTE BUFFER!' : `Target: 0x${bufferBase.toUpperCase()} (BUFFER_BASE)`}
                    </div>
                  </div>
                  
                  {/* Shellcode Buffer - RWX permissions */}
                  <div className={`border-2 border-yellow-500 bg-yellow-900/20 p-3 rounded relative`}>
                    <div className="absolute top-1 right-1 bg-yellow-500 text-black text-[0.375rem] font-bold px-2 py-0.5 rounded">
                      RWX EXEC
                    </div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-yellow-400 font-bold text-xs">SHELLCODE_BUFFER (NX DISABLED) ⚠️</span>
                      <span className="text-xs text-zinc-400">Base: 0x{bufferBase.toUpperCase()}</span>
                    </div>
                    <div className="text-white font-mono text-xs">
                      {shellcodePayload || '(empty buffer)'}
                    </div>
                    <div className="text-xs text-yellow-400 mt-1 font-bold">
                      {bufferSize === 128 && shellcodePayload.includes('SHELLCODE') ? '✓ SHELLCODE INJECTED - READY TO EXECUTE' : `${bufferSize} bytes allocated - Writable AND Executable`}
                    </div>
                    <div className="text-xs text-zinc-400 mt-1">
                      Real shellcode: \\x31\\xc0\\x50\\x68//sh\\x68/bin\\x89\\xe3... (execve /bin/sh)
                    </div>
                  </div>
                  
                  {/* Stack Permissions Info */}
                  <div className="border border-zinc-600 bg-zinc-800/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-zinc-400 font-bold text-xs">STACK PERMISSIONS</span>
                      <span className="text-xs text-zinc-400">mmap(..., PROT_READ|PROT_WRITE|PROT_EXEC)</span>
                    </div>
                    <div className="text-white font-mono text-xs flex gap-3">
                      <span className="text-green-500">✓ Read</span>
                      <span className="text-green-500">✓ Write</span>
                      <span className="text-yellow-500">✓ Execute (NX BIT = 0)</span>
                    </div>
                    <div className="text-xs text-zinc-400 mt-1">
                      CPU page table: NX bit CLEARED - Stack pages marked executable
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">Execution Flow:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1">
                    <div className="text-zinc-400">1. Buffer allocated: mmap(128, RWX) → 0x{bufferBase.toUpperCase()}</div>
                    <div className="text-zinc-400">2. Shellcode injected: strcpy(buffer, "{shellcodePayload || 'SHELLCODE'}")</div>
                    <div className="text-zinc-400">3. RET overwritten: *(EIP+76) = 0x{bufferBase.toUpperCase()}</div>
                    <div className="text-yellow-400">4. Function returns: RET → POP EIP</div>
                    <div className="text-green-500">5. CPU fetches: JMP [0x{bufferBase.toUpperCase()}] ← YOUR CODE!</div>
                  </div>
                </div>
              </div>
              
              {/* Exploitation Info */}
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-yellow-400 mb-2">Attack Sequence</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>1. Set BUFFER_SIZE from the layout (sortValue1)</div>
                    <div>2. Set SHELLCODE_LENGTH to the injected marker length (sortValue2)</div>
                    <div>3. Read BUFFER_BASE from Memory Scanner</div>
                    <div>4. Write the shellcode marker into the payload field</div>
                    <div>5. <span className="text-yellow-400 font-bold">Point RETURN_ADDR at BUFFER_BASE</span></div>
                    <div>6. Function returns → Shellcode executes</div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Why NX Exists (2004+)</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div className="font-mono bg-black p-2 rounded text-xs text-red-500">
                      <div>// Without NX (this level):</div>
                      <div className="text-yellow-500">CPU: "Stack has code? OK, execute!"</div>
                      <div className="text-green-500">Attacker: *spawns shell* GG EZ</div>
                      <div className="mt-2 text-blue-500">// With NX (modern systems):</div>
                      <div className="text-red-400">CPU: "Execute stack? SIGSEGV!"</div>
                      <div className="text-zinc-400">Attacker: *uses ROP instead*</div>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-green-400 mb-2">Real-World Worms</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">Code Red (2001)</span>: IIS overflow, 3723-byte shellcode</div>
                    <div><span className="text-yellow-400">Slammer (2003)</span>: MS-SQL, 376 bytes, 75K hosts in 10min</div>
                    <div><span className="text-yellow-400">Conficker (2008)</span>: Last major shellcode worm pre-DEP</div>
                    <div className="text-green-400 font-bold mt-2">All exploited executable stacks</div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-purple-400 mb-2">Current Status</h4>
                  <div className="text-xs font-mono text-zinc-400 space-y-1">
                    <div>Buffer: {bufferSize === 128 ? '✓' : '✗'} {bufferSize} bytes RWX</div>
                    <div>Payload: {shellcodePayload.includes('SHELLCODE') ? '✓' : '✗'} {shellcodePayload || '(empty)'}</div>
                    <div>Length: {shellcodeLen === 9 ? '✓' : '✗'} {shellcodeLen} bytes</div>
                    <div>RET: {retAddr.toLowerCase() === bufferBase.toLowerCase() && bufferBase !== '00000000' ? '✓' : '✗'} 0x{retAddr.toUpperCase()}</div>
                    <div className={`font-bold mt-2 ${bufferSize === 128 && shellcodeLen === 9 && shellcodePayload.includes('SHELLCODE') && retAddr.toLowerCase() === bufferBase.toLowerCase() ? 'text-green-400' : 'text-red-400'}`}>
                      {bufferSize === 128 && shellcodeLen === 9 && shellcodePayload.includes('SHELLCODE') && retAddr.toLowerCase() === bufferBase.toLowerCase() ? 'READY TO EXECUTE' : 'INCOMPLETE'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      // LEVEL 35: Info Leak - Show format string vuln + address calculation
      if (gameState.level === 35) {
        const leakedAddr = gameState.baseAddress || 'B7E49020';
        const printfOffset = gameState.sortValue1 || 0;
        const libcBase = gameState.libcBase || '00000000';
        const systemAddr = gameState.sortValue2 || 0;
        const binshAddr = gameState.eip || '00000000';
        
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-orange-800 bg-orange-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-orange-400 mb-2 uppercase tracking-widest">Level 35: Info Leak - Format String Memory Disclosure</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                ASLR randomizes libc.so base address (0xB7E00000 → 0xB7D5F000 → random per-process).
                Format string vulnerability (printf(user_input)) leaks stack memory containing libc pointers.
                Calculate base address, then derive all function addresses using constant offsets.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">LIBC.SO MEMORY MAP (ASLR RANDOMIZED)</div>
                
                <div className="space-y-2">
                  <div className="border-2 border-orange-500 bg-orange-900/30 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-orange-400 font-bold text-xs">LEAKED ADDRESS (printf)</span>
                      <span className="text-xs text-zinc-400">Stack leak via %p</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(leakedAddr).toUpperCase()}</div>
                    <div className="text-xs text-orange-400 mt-1">
                      Format string: "%p.%p.%p.%p" → Leaked from stack
                    </div>
                  </div>
                  
                  <div className="border border-blue-500 bg-blue-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-blue-400 font-bold text-xs">LIBC_BASE (calculated)</span>
                      <span className="text-xs text-zinc-400">BASE = LEAKED - OFFSET</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(libcBase).toUpperCase()}</div>
                    <div className="text-xs text-zinc-400 mt-1">
                      Calculation: 0x{String(leakedAddr).toUpperCase()} - 0x{printfOffset.toString(16).toUpperCase()} = 0x{String(libcBase).toUpperCase()}
                    </div>
                  </div>
                  
                  <div className={`border ${systemAddr === 3085173136 ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${systemAddr === 3085173136 ? 'text-green-400' : 'text-zinc-400'}`}>system() function</span>
                      <span className="text-xs text-zinc-400">BASE + 0x40190</span>
                    </div>
                    <div className="text-white font-mono text-xs">{systemAddr} (0x{systemAddr.toString(16).toUpperCase()})</div>
                    <div className="text-xs text-zinc-400 mt-1">
                      Target for ret2libc attack (Level 34)
                    </div>
                  </div>
                  
                  <div className={`border ${String(binshAddr).toLowerCase().includes('b7f60a24') ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(binshAddr).toLowerCase().includes('b7f60a24') ? 'text-green-400' : 'text-zinc-400'}`}>/bin/sh string</span>
                      <span className="text-xs text-zinc-400">BASE + 0x160A24</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(binshAddr).toUpperCase()}</div>
                    <div className="text-xs text-zinc-400 mt-1">
                      Argument for system() call
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">Memory Layout (Constant Offsets):</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1">
                    <div className="text-zinc-400">libc.so @ 0x{String(libcBase).toUpperCase()} (BASE, randomized)</div>
                    <div className="text-zinc-400">  ├─ printf()  @ BASE + 0x49020</div>
                    <div className="text-zinc-400">  ├─ system()  @ BASE + 0x40190</div>
                    <div className="text-zinc-400">  └─ "/bin/sh" @ BASE + 0x160A24</div>
                    <div className="text-orange-400 mt-2">Offsets NEVER change → Leak one, find all!</div>
                  </div>
                </div>
              </div>
              
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-orange-400 mb-2">Attack Sequence</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>1. Read LEAKED_ADDR (printf actual address)</div>
                    <div>2. Set PRINTF_OFFSET to printf's known libc offset</div>
                    <div>3. LIBC_BASE = LEAKED - OFFSET</div>
                    <div>4. SYSTEM_ADDR = BASE + system's libc offset</div>
                    <div>5. BINSH_ADDR = BASE + /bin/sh's libc offset</div>
                    <div>6. <span className="text-orange-400 font-bold">ASLR defeated via info leak!</span></div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Format String Vuln</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div className="font-mono bg-black p-2 rounded text-xs text-red-500">
                      <div>void log_error(char *msg) &#123;</div>
                      <div className="text-orange-500">    printf(msg);  // NO FORMAT!</div>
                      <div>&#125;</div>
                      <div className="mt-2 text-green-500">// Attacker input:</div>
                      <div className="text-green-400">"%p.%p.%p.%p" → Leaks stack!</div>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-blue-400 mb-2">ASLR Entropy</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">32-bit</span>: 16 bits (65K possibilities)</div>
                    <div><span className="text-yellow-400">64-bit</span>: 28 bits (268M possibilities)</div>
                    <div className="text-orange-400 font-bold mt-2">Info leak bypasses ALL entropy</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      // LEVEL 36: Stack Canary - Show canary placement + bypass
      if (gameState.level === 36) {
        const canaryValue = gameState.sortValue1 || 0;
        const savedCanary = gameState.sortValue2 || 0;
        const canaryOffset = gameState.sortValue3 || 0;
        const payload = gameState.payload || '';
        
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-red-800 bg-red-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-red-400 mb-2 uppercase tracking-widest">Level 36: Stack Canary Bypass - StackGuard Protection</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                GCC -fstack-protector inserts random canary value between local variables and control data.
                Function epilogue checks canary integrity → Corruption triggers __stack_chk_fail() → Abort.
                Bypass: Leak canary value (format string), preserve in overflow payload.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">STACK FRAME WITH CANARY PROTECTION</div>
                
                <div className="space-y-2">
                  <div className="border border-yellow-500 bg-yellow-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-yellow-400 font-bold text-xs">LOCAL_BUFFER[64]</span>
                      <span className="text-xs text-zinc-400">EBP-68 to EBP-5</span>
                    </div>
                    <div className="text-white font-mono text-xs">
                      {payload.length > 0 ? `"${payload.substring(0, 32)}${payload.length > 32 ? '...' : ''}" (${payload.length} bytes)` : 'Empty buffer'}
                    </div>
                    <div className="text-xs text-yellow-400 mt-1">
                      Overflow source - gets(), strcpy() vulnerable
                    </div>
                  </div>
                  
                  <div className={`border-2 ${canaryValue === 0xDEADBEEF && savedCanary === 0xDEADBEEF ? 'border-green-500 bg-green-900/30' : 'border-red-500 bg-red-900/30'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${canaryValue === 0xDEADBEEF && savedCanary === 0xDEADBEEF ? 'text-green-400' : 'text-red-400'}`}>STACK_CANARY (4 bytes) 🔒</span>
                      <span className="text-xs text-zinc-400">EBP-4 (offset +{canaryOffset})</span>
                    </div>
                    <div className="text-white font-mono text-xs">
                      Original: 0x{canaryValue.toString(16).toUpperCase().padStart(8, '0')} | Preserved: 0x{savedCanary.toString(16).toUpperCase().padStart(8, '0')}
                    </div>
                    <div className={`text-xs mt-1 font-bold ${canaryValue === savedCanary && canaryValue === 0xDEADBEEF ? 'text-green-400' : 'text-red-400'}`}>
                      {canaryValue === savedCanary && canaryValue === 0xDEADBEEF ? '✓ PRESERVED - Exploit succeeds!' : '✗ MISMATCH - __stack_chk_fail() triggered!'}
                    </div>
                  </div>
                  
                  <div className="border border-purple-500 bg-purple-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-purple-400 font-bold text-xs">SAVED_EBP (4 bytes)</span>
                      <span className="text-xs text-zinc-400">EBP+0</span>
                    </div>
                    <div className="text-white font-mono text-xs">0xBFFFDC00 (can be overwritten)</div>
                    <div className="text-xs text-zinc-400 mt-1">Frame pointer - junk OK</div>
                  </div>
                  
                  <div className="border border-blue-500 bg-blue-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-blue-400 font-bold text-xs">SAVED_RET_ADDR (4 bytes)</span>
                      <span className="text-xs text-zinc-400">EBP+4</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(gameState.eip || '00000000').toUpperCase()}</div>
                    <div className="text-xs text-zinc-400 mt-1">Hijack target - only reached if canary valid</div>
                  </div>
                </div>
                
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">Exploit Payload Structure:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1">
                    <div className="text-zinc-400">['A' × 64 bytes] <span className="text-yellow-500">← Fill buffer to canary</span></div>
                    <div className="text-red-400">[0xDEADBEEF]    <span className="text-green-500">← PRESERVE CANARY (leaked via %p)</span></div>
                    <div className="text-zinc-400">['BBBB']        <span className="text-zinc-400">← Overwrite saved EBP (junk OK)</span></div>
                    <div className="text-blue-400">[target_addr]  <span className="text-green-500">← Overwrite RET (code execution)</span></div>
                  </div>
                </div>
              </div>
              
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-red-400 mb-2">Canary Validation</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div className="font-mono bg-black p-2 rounded text-xs text-green-500">
                      <div>// Function prologue</div>
                      <div>MOV EAX, [__stack_chk_guard]</div>
                      <div>MOV [EBP-4], EAX  ; Store canary</div>
                      <div className="mt-2 text-orange-500">// Function epilogue</div>
                      <div>MOV EAX, [EBP-4]   ; Load canary</div>
                      <div>XOR EAX, [__stack_chk_guard]</div>
                      <div>JZ valid_return    ; Match? OK</div>
                      <div className="text-red-500">CALL __stack_chk_fail ; ABORT!</div>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-green-400 mb-2">Bypass Technique</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>1. Leak canary via format string (%p)</div>
                    <div>2. Read leaked value (0xDEADBEEF)</div>
                    <div>3. Craft 64-byte buffer overflow</div>
                    <div>4. <span className="text-green-400 font-bold">Preserve canary at byte 64</span></div>
                    <div>5. Overwrite RET at byte 72</div>
                    <div>6. Canary check passes → RET executes!</div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-purple-400 mb-2">Canary Types</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">Terminator</span>: 0x00000aff (NULL, CR, LF)</div>
                    <div><span className="text-yellow-400">Random</span>: 0xDEADBEEF (this level)</div>
                    <div><span className="text-yellow-400">XOR</span>: canary ⊕ ret ⊕ ebp</div>
                    <div className="text-green-400 font-bold mt-2">All bypassable with info leak</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      // LEVEL 37: ROP Chain - Show gadget database + stack layout
      if (gameState.level === 37) {
        const gadget1 = gameState.baseAddress || '00000000';
        const gadget2 = gameState.libcBase || '00000000';
        const gadget3 = gameState.eip || '00000000';
        const eaxValue = gameState.sortValue1 || 0;
        const chainLength = gameState.sortValue2 || 0;
        const ropChain = gameState.activeROPChain || [];
        
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-blue-800 bg-blue-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-blue-400 mb-2 uppercase tracking-widest">Level 37: ROP Chain - Return-Oriented Programming</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                NX+ASLR enabled → Shellcode injection impossible, hardcoded addresses fail.
                ROP chains existing code gadgets (instruction sequences ending in RET) to build arbitrary operations.
                Stack becomes instruction stream controlling execution flow through gadget addresses.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">GADGET DATABASE & ROP CHAIN LAYOUT</div>
                
                <div className="space-y-2">
                  <div className={`border ${String(gadget1).toLowerCase().includes('80483aa') ? 'border-green-500 bg-green-900/30' : 'border-blue-500 bg-blue-900/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(gadget1).toLowerCase().includes('80483aa') ? 'text-green-400' : 'text-blue-400'}`}>GADGET 1: pop eax; ret</span>
                      <span className="text-xs text-zinc-400">0x080483aa</span>
                    </div>
                    <div className="text-white font-mono text-xs">Opcodes: 58 c3</div>
                    <div className="text-xs text-zinc-400 mt-1">
                      Loads immediate value into EAX register
                    </div>
                  </div>
                  
                  <div className={`border ${String(gadget2).toLowerCase().includes('80483b1') ? 'border-green-500 bg-green-900/30' : 'border-blue-500 bg-blue-900/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(gadget2).toLowerCase().includes('80483b1') ? 'text-green-400' : 'text-blue-400'}`}>GADGET 2: pop ebx; ret</span>
                      <span className="text-xs text-zinc-400">0x080483b1</span>
                    </div>
                    <div className="text-white font-mono text-xs">Opcodes: 5b c3</div>
                    <div className="text-xs text-zinc-400 mt-1">
                      Loads immediate value into EBX register
                    </div>
                  </div>
                  
                  <div className={`border ${String(gadget3).toLowerCase().includes('8048410') ? 'border-green-500 bg-green-900/30' : 'border-blue-500 bg-blue-900/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(gadget3).toLowerCase().includes('8048410') ? 'text-green-400' : 'text-blue-400'}`}>GADGET 3: mov [ebx], eax; ret</span>
                      <span className="text-xs text-zinc-400">0x08048410</span>
                    </div>
                    <div className="text-white font-mono text-xs">Opcodes: 89 03 c3</div>
                    <div className="text-xs text-zinc-400 mt-1">
                      Writes EAX value to memory pointed by EBX
                    </div>
                  </div>
                  
                  <div className="border border-yellow-500 bg-yellow-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-yellow-400 font-bold text-xs">ROP CHAIN STATUS</span>
                      <span className="text-xs text-zinc-400">Length: {ropChain.length} / {chainLength}</span>
                    </div>
                    <div className="text-white font-mono text-xs">
                      {ropChain.length > 0 ? ropChain.map((addr, i) => <div key={i}>→ {addr}</div>) : 'No gadgets in chain'}
                    </div>
                    <div className="text-xs text-yellow-400 mt-1">
                      {chainLength >= 3 && ropChain.length >= 3 ? '✓ Chain complete!' : 'Build chain: Add 3+ gadgets'}
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">Stack Layout After Overflow:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1">
                    <div className="text-zinc-400">['A' × 64]        <span className="text-yellow-500">← Buffer overflow junk</span></div>
                    <div className="text-blue-400">[0x080483aa]     <span className="text-green-500">← G1: pop eax; ret</span></div>
                    <div className="text-zinc-400">[0xDEADBEEF]     <span className="text-orange-500">← Data for EAX (immediate)</span></div>
                    <div className="text-blue-400">[0x080483b1]     <span className="text-green-500">← G2: pop ebx; ret</span></div>
                    <div className="text-zinc-400">[target_addr]    <span className="text-orange-500">← Data for EBX</span></div>
                    <div className="text-blue-400">[0x08048410]     <span className="text-green-500">← G3: mov [ebx],eax; ret</span></div>
                    <div className="text-green-400 mt-2">Result: Write 0xDEADBEEF to [target_addr]</div>
                  </div>
                </div>
              </div>
              
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-blue-400 mb-2">ROP Execution Flow</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div className="font-mono bg-black p-2 rounded text-xs text-green-500">
                      <div>1. Buffer overflow → RET corrupted</div>
                      <div>2. RET → POP 0x080483aa into EIP</div>
                      <div>3. Execute: POP EAX (loads 0xDEADBEEF)</div>
                      <div>4. RET → POP 0x080483b1 into EIP</div>
                      <div>5. Execute: POP EBX (loads target_addr)</div>
                      <div>6. RET → POP 0x08048410 into EIP</div>
                      <div>7. Execute: MOV [EBX], EAX</div>
                      <div className="text-yellow-500 mt-2">→ Arbitrary write achieved!</div>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-green-400 mb-2">Real execve() ROP Chain</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>pop eax; ret → 0x0B (execve syscall#)</div>
                    <div>pop ebx; ret → "/bin/sh" address</div>
                    <div>pop ecx; ret → 0 (argv)</div>
                    <div>pop edx; ret → 0 (envp)</div>
                    <div>int 0x80; ret → Trigger syscall</div>
                    <div className="text-green-400 font-bold mt-2">Result: Root shell spawned!</div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-purple-400 mb-2">Gadget Discovery</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>Tool: ROPgadget, ropper, rp++</div>
                    <div>Search: Bytes ending in C3 (RET)</div>
                    <div>Density: 10,000+ gadgets in libc.so</div>
                    <div className="text-purple-400 font-bold mt-2">Turing-complete exploitation!</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      // LEVEL 38: Use-After-Free - Show heap timeline + vtable hijacking
      if (gameState.level === 38) {
        const freedObj = gameState.baseAddress || 'B7F00000';
        const newObj = gameState.libcBase || '00000000';
        const vtablePtr = gameState.eip || '00000000';
        const objectSize = gameState.sortValue1 || 0;
        const heapObjs = gameState.heap || [];
        
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-purple-800 bg-purple-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-purple-400 mb-2 uppercase tracking-widest">Level 38: Use-After-Free - Heap Temporal Corruption</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                C++ object freed (delete ptr) → Memory returned to heap → Dangling pointer remains.
                Heap allocator reuses freed address for new object → Old pointer accesses new object's data.
                Hijack vtable pointer at offset 0 → Virtual function calls jump to attacker-controlled address.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">HEAP MEMORY TIMELINE - OBJECT LIFECYCLE</div>
                
                <div className="space-y-2">
                  <div className="border border-green-500 bg-green-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-green-400 font-bold text-xs">1. ALLOCATION</span>
                      <span className="text-xs text-zinc-400">new Player()</span>
                    </div>
                    <div className="text-white font-mono text-xs">Address: 0x{String(freedObj).toUpperCase()}</div>
                    <div className="text-xs text-green-400 mt-1">
                      Object created: {objectSize} bytes, vtable → 0x08048000
                    </div>
                  </div>
                  
                  <div className="border border-orange-500 bg-orange-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-orange-400 font-bold text-xs">2. FREE</span>
                      <span className="text-xs text-zinc-400">delete ptr</span>
                    </div>
                    <div className="text-white font-mono text-xs">Dangling ptr: 0x{String(freedObj).toUpperCase()}</div>
                    <div className="text-xs text-orange-400 mt-1">
                      Memory released to heap, pointer NOT nulled!
                    </div>
                  </div>
                  
                  <div className={`border-2 ${String(newObj).toUpperCase() === String(freedObj).toUpperCase() && newObj !== '00000000' ? 'border-purple-500 bg-purple-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(newObj).toUpperCase() === String(freedObj).toUpperCase() && newObj !== '00000000' ? 'text-purple-400' : 'text-zinc-400'}`}>3. REUSE (Heap Feng Shui)</span>
                      <span className="text-xs text-zinc-400">new FakeObject()</span>
                    </div>
                    <div className="text-white font-mono text-xs">New address: 0x{String(newObj).toUpperCase()}</div>
                    <div className={`text-xs mt-1 font-bold ${String(newObj).toUpperCase() === String(freedObj).toUpperCase() && newObj !== '00000000' ? 'text-purple-400' : 'text-red-400'}`}>
                      {String(newObj).toUpperCase() === String(freedObj).toUpperCase() && newObj !== '00000000' ? '✓ SAME ADDRESS - Type confusion achieved!' : '✗ Different address - Reuse failed'}
                    </div>
                  </div>
                  
                  <div className="border border-red-500 bg-red-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-red-400 font-bold text-xs">4. EXPLOIT (Vtable Hijack)</span>
                      <span className="text-xs text-zinc-400">{'ptr_A->render()'}</span>
                    </div>
                    <div className="text-white font-mono text-xs">Vtable: 0x{String(vtablePtr).toUpperCase()}</div>
                    <div className="text-xs text-red-400 mt-1">
                      Old pointer calls method → CPU reads hijacked vtable!
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">C++ Object Memory Layout:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1">
                    <div className="text-zinc-400">Object @ 0x{String(newObj).toUpperCase()}:</div>
                    <div className="text-purple-400">  [+0x00] vtable_ptr → 0x{String(vtablePtr).toUpperCase()}</div>
                    <div className="text-zinc-400">  [+0x04] member data...</div>
                    <div className="text-orange-400 mt-2">Virtual call: MOV EAX, [this] → CALL [EAX]</div>
                    <div className="text-red-500">Result: Jump to 0x{String(vtablePtr).toUpperCase()}!</div>
                  </div>
                </div>
              </div>
              
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-purple-400 mb-2">Heap Objects</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    {heapObjs.map((obj, i) => (
                      <div key={i} className={`font-mono bg-black p-2 rounded text-xs ${obj.active ? 'text-green-500' : 'text-red-500'}`}>
                        <div>{obj.id}: {obj.size} bytes</div>
                        <div>Status: {obj.active ? 'ACTIVE' : 'FREED'}</div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Real-World UAF</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">2010</span>: IE Aurora (CVE-2010-0249)</div>
                    <div><span className="text-yellow-400">2015</span>: Flash ByteArray (CVE-2015-5119)</div>
                    <div><span className="text-yellow-400">2017</span>: Chrome V8 (CVE-2017-5070)</div>
                    <div><span className="text-yellow-400">2021</span>: Linux Netfilter (CVE-2021-22555)</div>
                    <div className="text-red-400 font-bold mt-2">Vtable hijack → Code execution!</div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-green-400 mb-2">Mitigation</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>AddressSanitizer (ASAN) - runtime detection</div>
                    <div>PartitionAlloc - isolate object types</div>
                    <div>Rust/Go - memory-safe languages</div>
                    <div className="text-green-400 font-bold mt-2">Best: Avoid manual memory mgmt</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      if (gameState.level === 39) {
        const chunkA = gameState.baseAddress || '08100000';
        const freedA1 = gameState.libcBase || '00000000';
        const freedA2 = gameState.eip || '00000000';
        const fastbinSize = gameState.sortValue1 || 0;
        const freeCount = gameState.sortValue2 || 0;
        const heapObjs = gameState.heap || [];
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-pink-800 bg-pink-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-pink-400 mb-2 uppercase tracking-widest">Level 39: Double Free - Fastbin Corruption</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Glibc's fastbin allocator uses singly-linked free lists (LIFO) for chunks under 512 bytes.
                Double free vulnerability: free(A)→free(B)→free(A) creates circular freelist HEAD→A→B→A.
                Exploitation: malloc()×3 returns overlapping allocations → Modify chunk A → Corrupts future allocations.
              </p>
            </div>
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">FASTBIN FREELIST - CIRCULAR CORRUPTION</div>
                <div className="space-y-2">
                  <div className="border-2 border-pink-500 bg-pink-900/30 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-pink-400 font-bold text-xs">CHUNK_A (Target)</span>
                      <span className="text-xs text-zinc-400">Heap chunk</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(chunkA).toUpperCase()}</div>
                    <div className="text-xs text-pink-400 mt-1">
                      Freed twice: Creates circular freelist
                    </div>
                  </div>
                  <div className={`border ${String(freedA1).toUpperCase() === String(chunkA).toUpperCase() ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(freedA1).toUpperCase() === String(chunkA).toUpperCase() ? 'text-green-400' : 'text-zinc-400'}`}>FREED_A_1 (1st free)</span>
                      <span className="text-xs text-zinc-400">First liberation</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(freedA1).toUpperCase()}</div>
                    <div className={`text-xs mt-1 ${String(freedA1).toUpperCase() === String(chunkA).toUpperCase() ? 'text-green-400' : 'text-zinc-400'}`}>
                      {String(freedA1).toUpperCase() === String(chunkA).toUpperCase() ? '✓ Match with CHUNK_A' : '✗ Address mismatch'}
                    </div>
                  </div>
                  <div className={`border ${String(freedA2).toUpperCase() === String(chunkA).toUpperCase() && String(freedA2).toUpperCase() === String(freedA1).toUpperCase() ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(freedA2).toUpperCase() === String(chunkA).toUpperCase() && String(freedA2).toUpperCase() === String(freedA1).toUpperCase() ? 'text-green-400' : 'text-zinc-400'}`}>FREED_A_2 (2nd free)</span>
                      <span className="text-xs text-zinc-400">Double free!</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(freedA2).toUpperCase()}</div>
                    <div className={`text-xs mt-1 font-bold ${String(freedA2).toUpperCase() === String(chunkA).toUpperCase() && String(freedA2).toUpperCase() === String(freedA1).toUpperCase() ? 'text-green-400' : 'text-red-400'}`}>
                      {String(freedA2).toUpperCase() === String(chunkA).toUpperCase() && String(freedA2).toUpperCase() === String(freedA1).toUpperCase() ? '✓ CIRCULAR FREELIST - Exploitation ready!' : '✗ Addresses must match for corruption'}
                    </div>
                  </div>
                </div>
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">Fastbin Exploitation Sequence:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1">
                    <div className="text-pink-400">free(A) → HEAD: A→NULL</div>
                    <div className="text-orange-400">free(B) → HEAD: B→A→NULL</div>
                    <div className="text-green-400">free(A) → HEAD: A→B→A (circular!)</div>
                    <div className="text-zinc-400 mt-2">malloc() returns A</div>
                    <div className="text-zinc-400">malloc() returns B</div>
                    <div className="text-red-400 font-bold">malloc() returns A again! → Overlapping allocations</div>
                  </div>
                </div>
              </div>
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-pink-400 mb-2">Fastbin Parameters</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>Size: {fastbinSize} bytes (must be 64)</div>
                    <div>Free count: {freeCount}+ (must be ≥2)</div>
                    <div>Heap objects: {heapObjs.length}</div>
                    <div className="text-green-400 mt-2">{heapObjs.some(h => h.id === 'fastbin_poison' && h.active && h.size === 64) ? '✓ fastbin_poison allocated at 64 bytes!' : '✗ Allocate fastbin_poison object at 64 bytes'}</div>
                  </div>
                </div>
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Real-World Impact</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">2007</span>: First public fastbin attacks (Malloc Maleficarum)</div>
                    <div><span className="text-yellow-400">2014</span>: Browser exploits (heap feng shui)</div>
                    <div><span className="text-yellow-400">2017</span>: tcache introduced (glibc 2.26)</div>
                    <div><span className="text-yellow-400">2020</span>: Safe-Linking mitigation (glibc 2.32)</div>
                    <div className="text-pink-400 font-bold mt-2">Legacy systems still vulnerable!</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      if (gameState.level === 40) {
        const calcSize = gameState.sortValue1 || 0;
        const allocSize = gameState.sortValue2 || 0;
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-orange-800 bg-orange-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-orange-400 mb-2 uppercase tracking-widest">Level 40: Integer Overflow - Arithmetic Wraparound</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                32-bit unsigned integers wrap at 2^32 (4,294,967,296). Calculation: count × element_size overflows to small value.
                Bypasses size checks: if(size &lt; limit) passes, but actual copy uses full (wrapped) value → Heap overflow.
              </p>
            </div>
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">INTEGER OVERFLOW CALCULATION - MODULO 2^32</div>
                <div className="space-y-2">
                  <div className={`border-2 ${calcSize > 4000000000 ? 'border-orange-500 bg-orange-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${calcSize > 4000000000 ? 'text-orange-400' : 'text-zinc-400'}`}>CALC_SIZE (Intended)</span>
                      <span className="text-xs text-zinc-400">Large calculation</span>
                    </div>
                    <div className="text-white font-mono text-xs">{calcSize.toLocaleString()} bytes</div>
                    <div className={`text-xs mt-1 ${calcSize > 4000000000 ? 'text-orange-400' : 'text-zinc-400'}`}>
                      {calcSize > 0xFFFFFFFF ? '✓ Exceeds 0xFFFFFFFF → Overflow!' : '✗ Must exceed 0xFFFFFFFF (4,294,967,295)'}
                    </div>
                  </div>
                  <div className={`border-2 ${allocSize < 1000 && allocSize > 0 ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${allocSize < 1000 && allocSize > 0 ? 'text-green-400' : 'text-zinc-400'}`}>ALLOC_SIZE (Wrapped)</span>
                      <span className="text-xs text-zinc-400">After overflow</span>
                    </div>
                    <div className="text-white font-mono text-xs">{allocSize} bytes</div>
                    <div className={`text-xs mt-1 font-bold ${allocSize < 1000 && allocSize > 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {allocSize < 1000 && allocSize > 0 ? '✓ WRAPPED TO SMALL VALUE - Check bypassed!' : '✗ Must wrap to <1000 bytes'}
                    </div>
                  </div>
                </div>
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">Overflow Mathematics:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1">
                    <div className="text-zinc-400">32-bit MAX: 4,294,967,295 (0xFFFFFFFF)</div>
                    <div className="text-orange-400">Calculation: {calcSize.toLocaleString()}</div>
                    <div className="text-green-400">Wraparound: {calcSize} % 2^32 = {calcSize % 4294967296}</div>
                    <div className="text-red-400 mt-2">Result: Allocates {allocSize} bytes, copies {calcSize} bytes!</div>
                    <div className="text-red-500 font-bold">→ HEAP OVERFLOW</div>
                  </div>
                </div>
              </div>
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-orange-400 mb-2">Exploitation Flow</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>1. Calculate size = count × element_size</div>
                    <div>2. Overflow wraps to small value</div>
                    <div>3. if (size &lt; limit) → PASS</div>
                    <div>4. malloc(small_size) → Success</div>
                    <div>5. memcpy(buf, src, original_large_size)</div>
                    <div className="text-red-400 font-bold mt-2">→ Buffer overflow!</div>
                  </div>
                </div>
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Real CVEs</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">2002</span>: JPEG COM marker (gdi32.dll)</div>
                    <div><span className="text-yellow-400">2013</span>: nginx CVE-2013-2028</div>
                    <div><span className="text-yellow-400">2015</span>: Android Stagefright</div>
                    <div><span className="text-yellow-400">2017</span>: Stack Clash CVE-2017-1000364</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      if (gameState.level === 41) {
        const targetAddr = gameState.baseAddress || '00000000';
        const writeValue = gameState.sortValue1 || 0;
        const stackOffset = gameState.sortValue2 || 0;
        const formatStr = gameState.payload || '';
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-purple-800 bg-purple-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-purple-400 mb-2 uppercase tracking-widest">Level 41: Format String - Arbitrary Write Primitive</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                printf(user_input) without format string → Attacker controls format specifiers.
                %n writes bytes-printed-so-far to the supplied pointer. Exploitation: leak addresses with %p, write the admin flag with %n.
              </p>
            </div>
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">FORMAT STRING ATTACK COMPONENTS</div>
                <div className="space-y-2">
                  <div className={`border-2 ${String(targetAddr).toLowerCase() === '08049a10' ? 'border-purple-500 bg-purple-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(targetAddr).toLowerCase() === '08049a10' ? 'text-purple-400' : 'text-zinc-400'}`}>TARGET_ADDR (Write location)</span>
                      <span className="text-xs text-zinc-400">Memory address</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(targetAddr).toUpperCase()}</div>
                    <div className={`text-xs mt-1 ${String(targetAddr).toLowerCase() === '08049a10' ? 'text-purple-400' : 'text-zinc-400'}`}>
                      {String(targetAddr).toLowerCase() === '08049a10' ? '✓ Admin flag target selected' : '✗ Target does not match the admin flag slot'}
                    </div>
                  </div>
                  <div className={`border ${writeValue >= 100 && writeValue <= 65535 ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${writeValue >= 100 && writeValue <= 65535 ? 'text-green-400' : 'text-zinc-400'}`}>WRITE_VALUE (Bytes printed)</span>
                      <span className="text-xs text-zinc-400">Via padding</span>
                    </div>
                    <div className="text-white font-mono text-xs">{writeValue}</div>
                    <div className={`text-xs mt-1 ${writeValue >= 100 && writeValue <= 65535 ? 'text-green-400' : 'text-zinc-400'}`}>
                      {writeValue >= 100 && writeValue <= 65535 ? `✓ Will write ${writeValue} via %${writeValue}x` : '✗ Must be 100-65535'}
                    </div>
                  </div>
                  <div className={`border ${formatStr.toLowerCase().includes('%n') ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${formatStr.toLowerCase().includes('%n') ? 'text-green-400' : 'text-zinc-400'}`}>FORMAT_STR (Exploit string)</span>
                      <span className="text-xs text-zinc-400">Must contain %n</span>
                    </div>
                    <div className="text-white font-mono text-xs break-all">{formatStr || 'empty'}</div>
                    <div className={`text-xs mt-1 font-bold ${formatStr.toLowerCase().includes('%n') ? 'text-green-400' : 'text-red-400'}`}>
                      {formatStr.toLowerCase().includes('%n') ? '✓ WRITE PRIMITIVE ACTIVE' : '✗ Must include %n specifier'}
                    </div>
                  </div>
                </div>
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">Format Specifiers:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1">
                    <div className="text-zinc-400">%x - Read 4 bytes (leak memory)</div>
                    <div className="text-zinc-400">%p - Read pointer (ASLR bypass)</div>
                    <div className="text-green-400">%n - Write to address (exploitation!)</div>
                    <div className="text-orange-400">%256x - Padding (controls write value)</div>
                    <div className="text-purple-400 mt-2">Format: %&lt;count&gt;x%&lt;offset&gt;$n writes &lt;count&gt; to the chosen stack slot</div>
                  </div>
                </div>
              </div>
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-purple-400 mb-2">Attack Parameters</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>Stack offset: {stackOffset} (must be 4-12)</div>
                    <div>Target: 0x{String(targetAddr).toUpperCase()}</div>
                    <div>Value: {writeValue}</div>
                    <div className={stackOffset >= 4 && stackOffset <= 12 ? 'text-green-400' : 'text-red-400'}>
                      {stackOffset >= 4 && stackOffset <= 12 ? '✓ Valid stack offset' : '✗ Offset out of range'}
                    </div>
                  </div>
                </div>
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Historical Exploits</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">2001</span>: rpc.statd CVE-2001-0717</div>
                    <div><span className="text-yellow-400">2002</span>: Apache mod_ssl</div>
                    <div><span className="text-yellow-400">2009</span>: Adobe Reader</div>
                    <div><span className="text-yellow-400">2020</span>: Zoom CVE-2020-6109</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      if (gameState.level === 42) {
        const oldEsp = gameState.baseAddress || 'BFFF0000';
        const newEsp = gameState.libcBase || '00000000';
        const pivotGadget = gameState.eip || '00000000';
        const ropChain = gameState.activeROPChain || [];
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-cyan-800 bg-cyan-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-cyan-400 mb-2 uppercase tracking-widest">Level 42: Stack Pivot - ESP Redirection for Large ROP Chains</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Small buffers are insufficient for a full ROP chain: pivot ESP/RSP to controlled heap data.
                Gadgets: XCHG EAX,ESP / MOV ESP,EAX → Redirect stack pointer → Execute unlimited ROP from heap.
              </p>
            </div>
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">STACK POINTER MANIPULATION - HEAP PIVOT</div>
                <div className="space-y-2">
                  <div className="border border-blue-500 bg-blue-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-blue-400 font-bold text-xs">OLD_ESP (Stack)</span>
                      <span className="text-xs text-zinc-400">Original pointer</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(oldEsp).toUpperCase()}</div>
                    <div className="text-xs text-blue-400 mt-1">
                      Stack range: 0xBFFF0000+ (small buffer)
                    </div>
                  </div>
                  <div className={`border-2 ${String(newEsp).toLowerCase().startsWith('005') ? 'border-cyan-500 bg-cyan-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(newEsp).toLowerCase().startsWith('005') ? 'text-cyan-400' : 'text-zinc-400'}`}>NEW_ESP (Heap)</span>
                      <span className="text-xs text-zinc-400">Pivot target</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(newEsp).toUpperCase()}</div>
                    <div className={`text-xs mt-1 ${String(newEsp).toLowerCase().startsWith('005') ? 'text-cyan-400' : 'text-zinc-400'}`}>
                      {String(newEsp).toLowerCase().startsWith('005') ? '✓ Heap range: Large ROP chain possible!' : '✗ New stack pointer is outside the heap range'}
                    </div>
                  </div>
                  <div className={`border ${String(pivotGadget).toLowerCase() === '08048350' ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(pivotGadget).toLowerCase() === '08048350' ? 'text-green-400' : 'text-zinc-400'}`}>PIVOT_GADGET</span>
                      <span className="text-xs text-zinc-400">XCHG EAX,ESP</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(pivotGadget).toUpperCase()}</div>
                    <div className={`text-xs mt-1 ${String(pivotGadget).toLowerCase() === '08048350' ? 'text-green-400' : 'text-zinc-400'}`}>
                      {String(pivotGadget).toLowerCase() === '08048350' ? '✓ Swaps ESP with EAX (heap address)' : '✗ Select the XCHG EAX, ESP gadget from the database'}
                    </div>
                  </div>
                </div>
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">ROP Chain ({ropChain.length} gadgets):</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1 max-h-20 overflow-y-auto">
                    {ropChain.length > 0 ? ropChain.map((gadget, i) => (
                      <div key={i} className="text-cyan-400">[{i}] {gadget.desc || gadget.addr}</div>
                    )) : <div className="text-zinc-400">No gadgets yet...</div>}
                  </div>
                </div>
              </div>
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-cyan-400 mb-2">Pivot Sequence</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>1. Overflow buffer with pivot gadget address</div>
                    <div>2. Return to gadget (XCHG EAX,ESP)</div>
                    <div>3. ESP swapped with EAX (heap address)</div>
                    <div>4. ROP chain on heap executes</div>
                    <div className="text-cyan-400 font-bold mt-2">→ Unlimited chain length!</div>
                  </div>
                </div>
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Pivot Origins</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">2009</span>: Return-Oriented Rootkits</div>
                    <div><span className="text-yellow-400">2013</span>: BROP (Blind ROP)</div>
                    <div><span className="text-yellow-400">2015</span>: Browser exploitation (JIT)</div>
                    <div><span className="text-yellow-400">2020</span>: Shadow Stack mitigation (CET)</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      if (gameState.level === 43) {
        const mallocHook = gameState.baseAddress || '00000000';
        const freeHook = gameState.libcBase || '00000000';
        const hookValue = gameState.eip || '00000000';
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-orange-800 bg-orange-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-orange-400 mb-2 uppercase tracking-widest">Level 43: RELRO Bypass - Malloc Hook Overwrite</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                FULL RELRO makes GOT read-only, blocking traditional overwrites. Bypass: glibc malloc hooks (__malloc_hook, __free_hook) remain writable for debugging.
                Modeled chain: heap write → hook slots overwritten → hooked allocation labeled → HOOK_SUCCESS derived (execution is not simulated).
              </p>
            </div>
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">GLIBC MALLOC HOOKS - DEBUGGING BACKDOOR</div>
                <div className="space-y-2">
                  <div className={`border-2 ${String(mallocHook).toLowerCase() === 'b7e5c768' ? 'border-orange-500 bg-orange-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(mallocHook).toLowerCase() === 'b7e5c768' ? 'text-orange-400' : 'text-zinc-400'}`}>__malloc_hook</span>
                      <span className="text-xs text-zinc-400">Function pointer</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(mallocHook).toUpperCase()}</div>
                    <div className={`text-xs mt-1 ${String(mallocHook).toLowerCase() === 'b7e5c768' ? 'text-orange-400' : 'text-zinc-400'}`}>
                      {String(mallocHook).toLowerCase() === 'b7e5c768' ? '✓ Typical glibc location' : '✗ Should be 0xB7E5C768'}
                    </div>
                  </div>
                  <div className={`border ${String(freeHook).toLowerCase() === 'b7e5c770' ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(freeHook).toLowerCase() === 'b7e5c770' ? 'text-green-400' : 'text-zinc-400'}`}>__free_hook</span>
                      <span className="text-xs text-zinc-400">Function pointer</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(freeHook).toUpperCase()}</div>
                    <div className={`text-xs mt-1 ${String(freeHook).toLowerCase() === 'b7e5c770' ? 'text-green-400' : 'text-zinc-400'}`}>
                      {String(freeHook).toLowerCase() === 'b7e5c770' ? '✓ Adjacent to malloc_hook (+8 bytes)' : '✗ Should be 0xB7E5C770'}
                    </div>
                  </div>
                  <div className={`border ${String(hookValue).toLowerCase() === 'deadbeef' ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(hookValue).toLowerCase() === 'deadbeef' ? 'text-green-400' : 'text-zinc-400'}`}>HOOK_VALUE</span>
                      <span className="text-xs text-zinc-400">one_gadget / system()</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(hookValue).toUpperCase()}</div>
                    <div className={`text-xs mt-1 font-bold ${String(hookValue).toLowerCase() === 'deadbeef' ? 'text-green-400' : 'text-red-400'}`}>
                      {String(hookValue).toLowerCase() === 'deadbeef' ? '✓ Hook overwritten → Next malloc() → Shellcode!' : '✗ Must overwrite with 0xDEADBEEF'}
                    </div>
                  </div>
                </div>
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">Exploitation Flow:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1">
                    <div className="text-orange-400">1. RELRO enabled → GOT read-only</div>
                    <div className="text-zinc-400">2. Modeled: overwrite hook slots and label the hooked allocation</div>
                    <div className="text-green-400">3. __malloc_hook = one_gadget address</div>
                    <div className="text-cyan-400">4. Application calls malloc()</div>
                    <div className="text-red-400 font-bold">5. CPU jumps to one_gadget → execve('/bin/sh')</div>
                  </div>
                </div>
              </div>
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-orange-400 mb-2">one_gadget Concept</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div>Single gadget executes full shell spawn:</div>
                    <div className="font-mono text-xs text-green-400 mt-1">MOV RDI, [rip+offset]</div>
                    <div className="font-mono text-xs text-green-400">XOR RSI, RSI</div>
                    <div className="font-mono text-xs text-green-400">XOR RDX, RDX</div>
                    <div className="font-mono text-xs text-green-400">CALL execve</div>
                    <div className="text-orange-400 mt-2">Found via one_gadget tool on libc.so</div>
                  </div>
                </div>
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Modern Mitigations</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">glibc 2.27</span>: Safe-Linking</div>
                    <div><span className="text-yellow-400">glibc 2.32</span>: Hooks deprecated</div>
                    <div><span className="text-yellow-400">glibc 2.34</span>: Hooks removed (2022)</div>
                    <div className="text-orange-400 font-bold mt-2">Legacy systems still vulnerable!</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      if (gameState.level === 44) {
        const credStruct = gameState.baseAddress || '00000000';
        const uid = gameState.sortValue1 ?? 1000;
        const gid = gameState.sortValue2 ?? 1000;
        const caps = gameState.libcBase || '00000000';
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-red-800 bg-red-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-red-400 mb-2 uppercase tracking-widest">Level 44: Kernel Exploitation - Ring 0 Privilege Escalation</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                User mode (Ring 3) restrictions vs Kernel mode (Ring 0) full privileges.
                Exploit: Kernel vulnerability → ROP chain → Bypass SMEP/SMAP → commit_creds(prepare_kernel_cred(0)) → Root shell.
              </p>
            </div>
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">CREDENTIAL STRUCTURE - PRIVILEGE ESCALATION</div>
                <div className="space-y-2">
                  <div className={`border-2 ${String(credStruct).toUpperCase().startsWith('FFFF88') ? 'border-red-500 bg-red-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(credStruct).toUpperCase().startsWith('FFFF88') ? 'text-red-400' : 'text-zinc-400'}`}>CRED_STRUCT (task_struct→cred)</span>
                      <span className="text-xs text-zinc-400">Kernel memory</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(credStruct).toUpperCase()}</div>
                    <div className={`text-xs mt-1 ${String(credStruct).toUpperCase().startsWith('FFFF88') ? 'text-red-400' : 'text-zinc-400'}`}>
                      {String(credStruct).toUpperCase().startsWith('FFFF88') ? '✓ Kernel address space (0xFFFF8800+)' : '✗ Must start with 0xFFFF8800'}
                    </div>
                  </div>
                  <div className={`border ${uid === 0 ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${uid === 0 ? 'text-green-400' : 'text-zinc-400'}`}>UID (User ID)</span>
                      <span className="text-xs text-zinc-400">Current: {uid}</span>
                    </div>
                    <div className="text-white font-mono text-xs">{uid}</div>
                    <div className={`text-xs mt-1 font-bold ${uid === 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {uid === 0 ? '✓ ROOT USER - Full system access!' : `✗ Unprivileged user (UID ${uid})`}
                    </div>
                  </div>
                  <div className={`border ${gid === 0 ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${gid === 0 ? 'text-green-400' : 'text-zinc-400'}`}>GID (Group ID)</span>
                      <span className="text-xs text-zinc-400">Current: {gid}</span>
                    </div>
                    <div className="text-white font-mono text-xs">{gid}</div>
                    <div className={`text-xs mt-1 ${gid === 0 ? 'text-green-400' : 'text-zinc-400'}`}>
                      {gid === 0 ? '✓ ROOT GROUP' : `✗ Unprivileged group (GID ${gid})`}
                    </div>
                  </div>
                  <div className={`border ${String(caps).toLowerCase() === 'ffffffff' ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${String(caps).toLowerCase() === 'ffffffff' ? 'text-green-400' : 'text-zinc-400'}`}>CAPABILITIES</span>
                      <span className="text-xs text-zinc-400">Capability mask</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(caps).toUpperCase()}</div>
                    <div className={`text-xs mt-1 ${String(caps).toLowerCase() === 'ffffffff' ? 'text-green-400' : 'text-zinc-400'}`}>
                      {String(caps).toLowerCase() === 'ffffffff' ? '✓ ALL CAPABILITIES - No restrictions!' : '✗ Limited capabilities'}
                    </div>
                  </div>
                </div>
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">Kernel Exploitation Flow:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1">
                    <div className="text-orange-400">1. Kernel vulnerability (UAF, overflow, race)</div>
                    <div className="text-cyan-400">2. Leak kernel addresses (KASLR bypass)</div>
                    <div className="text-purple-400">3. Build kernel ROP chain</div>
                    <div className="text-yellow-400">4. Bypass SMEP/SMAP (CR4 manipulation)</div>
                    <div className="text-green-400">5. commit_creds(prepare_kernel_cred(0))</div>
                    <div className="text-red-400 font-bold">6. UID→0, GID→0, CAPS→ALL → ROOT!</div>
                  </div>
                </div>
              </div>
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-red-400 mb-2">CPU Protection Rings</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-red-500 font-bold">Ring 0</span>: Kernel mode (target!)</div>
                    <div><span className="text-orange-400">Ring 1-2</span>: Device drivers (rare)</div>
                    <div><span className="text-blue-400">Ring 3</span>: User mode (current)</div>
                    <div className="text-red-400 font-bold mt-2">Goal: Escalate Ring 3 → Ring 0</div>
                  </div>
                </div>
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-orange-400 mb-2">Modern Kernel Defenses</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">KASLR</span>: Randomize kernel base</div>
                    <div><span className="text-yellow-400">SMEP</span>: Block Ring 0 exec Ring 3</div>
                    <div><span className="text-yellow-400">SMAP</span>: Block Ring 0 access Ring 3</div>
                    <div><span className="text-yellow-400">CET</span>: Shadow Stack (Intel)</div>
                  </div>
                </div>
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-green-400 mb-2">Recent Kernel CVEs</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">2022</span>: DirtyPipe CVE-2022-0847</div>
                    <div><span className="text-yellow-400">2023</span>: eBPF CVE-2023-2163</div>
                    <div><span className="text-yellow-400">2024</span>: Netfilter exploits</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      if (gameState.level === 45) {
        const libcBase = gameState.libcBase || '00000000';
        const canaryValue = gameState.sortValue1 || 0;
        const ropLength = gameState.sortValue2 || 0;
        const ropChain = gameState.activeROPChain || [];
        return (
          <div className="h-full flex flex-col gap-4 p-4 font-mono text-xs">
            <div className="border border-yellow-800 bg-yellow-900/20 p-4 rounded">
              <h3 className="text-sm font-bold text-yellow-400 mb-2 uppercase tracking-widest">Level 45: Ascension - Tat Tvam Asi - Consolidated Exploit Proof</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                The final check validates consolidated indicators: a libc base leak in the library mapping range,
                the recorded canary value, EIP control, a ROP chain of at least six entries, and a payload naming
                leak, canary and ROP. Format string, heap, RELRO and kernel techniques were practised in earlier
                levels; they are not re-tested here.
              </p>
            </div>
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-xs text-[var(--cx-text-muted)] mb-4">CONSOLIDATED EXPLOIT PROOF - CHECKED INDICATORS</div>
                <div className="space-y-2">
                  <div className={`border ${/^b7[0-9a-f]{6}$/i.test(libcBase) ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${/^b7[0-9a-f]{6}$/i.test(libcBase) ? 'text-green-400' : 'text-zinc-400'}`}>[1] LIBC LEAK (Mapping Proof)</span>
                      <span className="text-xs text-zinc-400">Level 35 technique</span>
                    </div>
                    <div className="text-white font-mono text-xs">libc @ 0x{String(libcBase).toUpperCase()}</div>
                    <div className={`text-xs mt-1 ${/^b7[0-9a-f]{6}$/i.test(libcBase) ? 'text-green-400' : 'text-zinc-400'}`}>
                      {/^b7[0-9a-f]{6}$/i.test(libcBase) ? '✓ libc base recorded in library mapping range' : '✗ Must record an 8-hex-digit libc base starting with b7 (see library mapping range)'}
                    </div>
                  </div>
                  <div className={`border ${canaryValue === 0xDEADBEEF ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${canaryValue === 0xDEADBEEF ? 'text-green-400' : 'text-zinc-400'}`}>[2] CANARY VALUE (Replay Proof)</span>
                      <span className="text-xs text-zinc-400">Level 31+36</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{canaryValue.toString(16).toUpperCase()}</div>
                    <div className={`text-xs mt-1 ${canaryValue === 0xDEADBEEF ? 'text-green-400' : 'text-zinc-400'}`}>
                      {canaryValue === 0xDEADBEEF ? '✓ Canary value recorded' : '✗ Must record the canary value'}
                    </div>
                  </div>
                  <div className={`border ${ropLength >= 6 && ropChain.length >= 6 ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-xs ${ropLength >= 6 && ropChain.length >= 6 ? 'text-green-400' : 'text-zinc-400'}`}>[3] ROP CHAIN (Length Check)</span>
                      <span className="text-xs text-zinc-400">Levels 34,37,42</span>
                    </div>
                    <div className="text-white font-mono text-xs">{ropChain.length} entries recorded (entries are not validated)</div>
                    <div className={`text-xs mt-1 ${ropLength >= 6 && ropChain.length >= 6 ? 'text-green-400' : 'text-zinc-400'}`}>
                      {ropLength >= 6 && ropChain.length >= 6 ? '✓ Chain length recorded' : '✗ Chain too short for the consolidated proof'}
                    </div>
                  </div>
                </div>
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-400 mb-2">Synthesis Summary:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-xs space-y-1">
                    <div className="text-green-400">[L35] Record a libc base leak → library mapping proof</div>
                    <div className="text-green-400">[L31,36] Record the canary value → SSP replay proof</div>
                    <div className="text-green-400">[L37,42] ROP chain of 6+ entries → code-reuse length proof (entries are not executed)</div>
                    <div className="text-zinc-400">[L39-44] Heap, integer, format-write, hook, RELRO and kernel techniques were practised earlier and are not re-tested by this final check</div>
                    <div className="text-purple-400 font-bold mt-2">= CONSOLIDATED EXPLOIT PROOF</div>
                  </div>
                </div>
              </div>
              <div className="w-80 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-yellow-400 mb-2">Tat Tvam Asi</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div className="italic">"Thou Art That"</div>
                    <div className="mt-2">You are not separate from the system.</div>
                    <div>You ARE the system examining itself.</div>
                    <div className="text-yellow-400 font-bold mt-2">Every vulnerability is misplaced trust.</div>
                  </div>
                </div>
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-green-400 mb-2">The Journey (1988-2026)</h4>
                  <div className="text-xs text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">1988</span>: Morris Worm</div>
                    <div><span className="text-yellow-400">1996</span>: Aleph One - Stack Smashing</div>
                    <div><span className="text-yellow-400">2001</span>: Code Red, Nimda</div>
                    <div><span className="text-yellow-400">2007</span>: ROP emerges</div>
                    <div><span className="text-yellow-400">2014</span>: Shellshock</div>
                    <div><span className="text-yellow-400">2024</span>: eBPF verifier exploits</div>
                    <div><span className="text-yellow-400">2025</span>: Phrack 72</div>
                    <div><span className="text-yellow-400">2026</span>: Phrack 73</div>
                    <div className="text-green-400 font-bold mt-2">Security is an eternal dance</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      
      // DEFAULT: Generic memory map for other levels
      // Calculate visual offsets (percentages for CSS)
      // We simulate a 4GB address space
      // Kernel: Top 1GB
      // Stack: High Address
      // Heap: Dynamic Low-Mid
      // Data/Text: Static Low (0x00400000)
      
      return (
          <div className="h-full flex gap-4 p-4 font-mono text-xs">
              {/* Visual Bar */}
              <div className="w-24 h-full bg-zinc-900 border border-zinc-700 relative rounded overflow-hidden flex flex-col-reverse">
                  {/* .text (Code) */}
                  <div className="w-full bg-green-900/40 border-t border-green-500/50 absolute bottom-[10%] h-[10%] hover:bg-green-500/20 transition-colors group cursor-help">
                      <div className="absolute left-full ml-2 top-0 text-green-500 w-32 hidden group-hover:block z-50">
                          <div className="font-bold">.text (Code)</div>
                          <div className="text-xs text-zinc-400">0x00400000</div>
                          <div className="text-xs text-zinc-400">Read/Exec Only</div>
                      </div>
                  </div>

                  {/* .data (Globals) - The Static Pointer lives here */}
                  <div className="w-full bg-blue-900/40 border-t border-blue-500/50 absolute bottom-[20%] h-[5%] hover:bg-blue-500/20 transition-colors group cursor-help">
                      <div className="absolute left-full ml-2 top-0 text-blue-400 w-48 hidden group-hover:block z-50 bg-black border border-blue-900 p-2">
                          <div className="font-bold">.data (Globals)</div>
                          <div className="text-xs text-zinc-400">0x00410000</div>
                          <div className="text-xs text-zinc-400">Static Variables</div>
                          <div className="mt-1 text-xs text-white">
                              Global_Ptr -&gt; 0x{gameState.baseAddress}
                          </div>
                      </div>
                  </div>

                  {/* Heap (Dynamic) - The Player Object lives here */}
                  <div 
                    className="w-full bg-yellow-900/40 border-t border-yellow-500/50 absolute h-[15%] transition-all duration-1000 group cursor-help"
                    style={{ bottom: isASLR ? `${30 + (Math.random() * 10)}%` : '35%' }}
                  >
                      <div className="absolute left-full ml-2 top-0 text-yellow-400 w-48 hidden group-hover:block z-50 bg-black border border-yellow-900 p-2">
                          <div className="font-bold">Heap (Dynamic)</div>
                          <div className="text-xs text-zinc-400">0x{gameState.baseAddress}</div>
                          <div className="text-xs text-zinc-400">Player Object, Inventory</div>
                          <div className="mt-1 text-xs text-white animate-pulse">
                              * Address changes on restart!
                          </div>
                      </div>
                  </div>

                  {/* Stack */}
                  <div className="w-full bg-purple-900/40 border-b border-purple-500/50 absolute top-[10%] h-[15%] group cursor-help">
                      <div className="absolute left-full ml-2 top-0 text-purple-400 w-32 hidden group-hover:block z-50">
                          <div className="font-bold">Stack</div>
                          <div className="text-xs text-zinc-400">0xBFFF0000</div>
                          <div className="text-xs text-zinc-400">Local Vars, Ret Addr</div>
                      </div>
                  </div>

                  {/* Kernel */}
                  <div className="w-full bg-red-900/40 border-b border-red-500/50 absolute top-0 h-[5%] group cursor-help">
                      <div className="absolute left-full ml-2 top-0 text-red-500 w-32 hidden group-hover:block z-50">
                          <div className="font-bold">Kernel Space</div>
                          <div className="text-xs text-zinc-400">0xC0000000</div>
                          <div className="text-xs text-zinc-400">Ring 0 Access Only</div>
                      </div>
                  </div>
              </div>

              {/* Explainer Panel */}
              <div className="flex-1 flex flex-col gap-4">
                  <div className="bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 rounded">
                      <h3 className="text-sm font-bold text-white mb-2 uppercase tracking-widest">Virtual Address Space (4GB)</h3>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                          This map represents the memory layout of the game process. Understanding where data lives is crucial for finding it.
                      </p>
                      
                      <div className="mt-4 grid grid-cols-2 gap-4">
                          <div className="bg-blue-900/10 p-2 border-l-2 border-blue-500">
                              <div className="font-bold text-blue-400">Static (.data)</div>
                              <div className="text-xs text-zinc-400">Fixed Address. Never moves. Use this as your anchor.</div>
                          </div>
                          <div className="bg-yellow-900/10 p-2 border-l-2 border-yellow-500">
                              <div className="font-bold text-yellow-400">Dynamic (Heap)</div>
                              <div className="text-xs text-zinc-400">Created at runtime. Moves every launch (ASLR).</div>
                          </div>
                      </div>
                  </div>

                  {/* Pointer Logic Visualizer */}
                  <div className="flex-1 border border-zinc-800 bg-black relative p-4 flex flex-col items-center justify-center">
                      <div className="text-xs text-[var(--cx-text-muted)] absolute top-2 left-2">POINTER_RESOLUTION_LOGIC</div>
                      
                      <div className="flex items-center gap-4">
                          <div className="text-center">
                              <div className="w-24 h-12 border border-blue-500 bg-blue-900/20 flex items-center justify-center text-blue-400 font-bold mb-1">
                                  0x00410000
                              </div>
                              <div className="text-xs text-zinc-400">Static Pointer</div>
                          </div>

                          <div className="w-16 h-0.5 bg-zinc-600 relative">
                              <div className="absolute right-0 -top-1.5 w-0 h-0 border-t-4 border-b-4 border-l-8 border-t-transparent border-b-transparent border-l-zinc-600"></div>
                              <div className="absolute -top-4 w-full text-center text-xs text-green-500">Points To</div>
                          </div>

                          <div className="text-center">
                              <div className="w-24 h-12 border border-yellow-500 bg-yellow-900/20 flex items-center justify-center text-yellow-400 font-bold mb-1">
                                  0x{gameState.baseAddress}
                              </div>
                              <div className="text-xs text-zinc-400">Player Base</div>
                          </div>

                          <div className="w-8 h-0.5 bg-zinc-600 relative"></div>

                          <div className="text-center">
                              <div className="w-24 h-12 border border-green-500 bg-green-900/20 flex items-center justify-center text-green-400 font-bold mb-1">
                                  {gameState.health}
                              </div>
                              <div className="text-xs text-zinc-400">
                                  + Offset 0x{(currentLevel.memoryLayout?.[0]?.offset ?? 0x10).toString(16).toUpperCase()}
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Live symbol addresses for the active level */}
                  <div className="bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 rounded">
                      <h4 className="text-xs font-bold text-zinc-400 mb-2 uppercase">Symbols In This Process</h4>
                      <div className="space-y-1">
                          {(currentLevel.memoryLayout || []).map((m) => {
                              const abs = (parseInt(gameState.baseAddress, 16) || 0) + m.offset;
                              return (
                                  <div key={m.key} className="flex justify-between gap-3 text-xs border-b border-zinc-900/60 pb-1">
                                      <span className="text-blue-400 break-all">{m.label} <span className="text-[var(--cx-text-muted)]">{m.type}</span></span>
                                      <span className="text-green-500 font-mono whitespace-nowrap">
                                          0x{abs.toString(16).toUpperCase().padStart(8, '0')}
                                      </span>
                                  </div>
                              );
                          })}
                          {(currentLevel.memoryLayout || []).length === 0 && (
                              <div className="text-xs text-zinc-400">This node exposes no symbols.</div>
                          )}
                      </div>
                  </div>
              </div>
          </div>
      );
  };

  // Class_Dump rendering helpers: show the real value of a symbol and the bytes
  // it occupies, using the level's own declared types.
  const monitorLayout = currentLevel.memoryLayout || [];
  const formatLive = (v: any) => {
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    if (typeof v === 'number') return String(Math.round(v * 100) / 100);
    if (Array.isArray(v)) return String(v[0] ?? '');
    return String(v ?? '-');
  };
  const formatHex = (v: any, type: string) => {
    if (type === 'bool') return v ? '0x01' : '0x00';
    if (type === 'string') {
      const s = String(Array.isArray(v) ? (v[0] ?? '') : (v ?? ''));
      const bytes = Array.from(s).slice(0, 6).map(c => c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'));
      return bytes.length ? '0x' + bytes.join(' ') : '0x00';
    }
    if (type === 'pointer') {
      const raw = String(v ?? '').replace(/^0x/i, '');
      return '0x' + raw.toUpperCase().padStart(8, '0');
    }
    const n = typeof v === 'number' ? v : parseInt(String(v), 10);
    if (!Number.isFinite(n)) return '0x????????';
    return '0x' + (n >>> 0).toString(16).toUpperCase().padStart(8, '0');
  };
  const playerRows: Array<{ offset: string; field: string; raw: any; type: string }> = [
    { offset: '0x00', field: 'level', raw: gameState.level, type: 'int' },
    { offset: '0x10', field: 'health', raw: gameState.health, type: 'int' },
    { offset: '0x1C', field: 'ammo', raw: gameState.ammo, type: 'int' },
    { offset: '0x44', field: 'playerX', raw: gameState.playerX, type: 'int' },
    { offset: '0x48', field: 'playerY', raw: gameState.playerY, type: 'int' },
    { offset: '0x50', field: 'score', raw: gameState.score, type: 'int' },
    { offset: '0x54', field: 'gameTick', raw: gameState.gameTick, type: 'int' },
    { offset: '0x30', field: 'isAdmin', raw: gameState.isAdmin, type: 'bool' },
  ];

  return (
    <div className="flex flex-col h-full bg-[var(--cx-void)] border border-[var(--cx-hairline)] rounded-lg overflow-hidden font-mono text-sm relative shadow-[inset_0_1px_0_var(--cx-bevel-hi)]">
      <div className="absolute inset-0 pointer-events-none z-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_2px,3px_100%]"></div>

      {/* Tab Header */}
      <div className="flex flex-wrap bg-[var(--cx-chassis)] border-b border-[var(--cx-hairline)] shadow-[inset_0_-1px_0_rgba(0,0,0,0.6)] z-10">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => onUpdateTab(t.id)}
            className={`px-3 py-2.5 border-r border-[var(--cx-hairline)] whitespace-nowrap transition-all uppercase font-black tracking-wider relative overflow-hidden group text-xs sm:text-sm ${gameState.monitorTab === t.id ? 'bg-[var(--cx-void)] text-green-400' : 'text-[var(--cx-text-muted)] hover:text-zinc-200 hover:bg-white/[0.03]'}`}
          >
            {gameState.monitorTab === t.id && <div className="absolute top-0 left-0 w-full h-0.5 bg-green-500 shadow-[0_0_10px_#22c55e]"></div>}
            {t.id === 'watchdog' ? <span className="text-red-400 group-hover:text-red-300">👁 {t.label}</span> : t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 p-6 overflow-auto bg-[var(--cx-void)] custom-scrollbar z-10">
        
        {/* OVERVIEW TAB */}
        {(gameState.monitorTab === 'overview' || gameState.monitorTab === undefined) && (
          <div className="space-y-8 animate-fade-in">
             <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                    <h4 className="text-zinc-400 uppercase font-black tracking-[0.2em] mb-4 text-xs">Protection Rings</h4>
                    <div className="space-y-2">
                        {['ASLR', 'DEP/NX', 'Canary'].map((p, i) => {
                            const active = i === 0 ? protections.aslr : (i === 1 ? protections.nx : protections.canary);
                            return (
                                <div key={p} className="flex justify-between items-center border-b border-zinc-900 pb-1">
                                    <span className="text-zinc-400 font-bold">{p}</span>
                                    <span className={`text-xs px-2 rounded ${active ? 'bg-green-900/20 text-green-500 border border-green-900' : 'bg-red-900/10 text-red-400 border border-red-900/20'}`}>
                                        {active ? 'ENABLED' : 'DISABLED'}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                 </div>
                 <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded flex flex-col items-center justify-center">
                    <div className="w-24 h-24 rounded-full border-4 border-zinc-800 flex items-center justify-center relative">
                        <div className={`absolute inset-0 rounded-full border-4 border-t-transparent animate-spin ${protections.kernel ? 'border-red-500' : 'border-blue-500'}`}></div>
                        <div className="text-center">
                            <div className="text-[1.25rem] font-black text-zinc-200">{protections.kernel ? '0' : '3'}</div>
                            <div className="text-xs text-zinc-400 uppercase tracking-widest">RING LVL</div>
                        </div>
                    </div>
                 </div>
             </div>
          </div>
        )}

        {/* CLASS DUMP / STRUCT TAB */}
        {gameState.monitorTab === 'struct' && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 rounded">
              <h3 className="text-sm font-bold text-white mb-1 uppercase tracking-widest">Target Object Structure</h3>
              <div className="text-xs text-zinc-400 mb-4">
                Node #{String(currentLevel.id).padStart(2, '0')} - {currentLevel.title} - base 0x{gameState.baseAddress}
              </div>

              {monitorLayout.length === 0 ? (
                <div className="text-xs text-zinc-400 mb-5">This node declares no symbols.</div>
              ) : (
                <div className="font-mono space-y-1.5 mb-6">
                  <div className="grid grid-cols-4 gap-3 text-xs text-[var(--cx-text-muted)] uppercase font-bold border-b border-zinc-800 pb-2">
                    <div>Offset</div>
                    <div>Field</div>
                    <div>Live Value</div>
                    <div>Hex</div>
                  </div>
                  {monitorLayout.map(m => {
                    const live = (gameState as any)[m.key];
                    return (
                      <div key={m.key + m.offset} className="grid grid-cols-4 gap-3 py-1.5 border-b border-zinc-900/50 hover:bg-zinc-900/40">
                        <div className="text-green-500 font-bold">+0x{m.offset.toString(16).toUpperCase().padStart(4, '0')}</div>
                        <div className="text-blue-400 break-all">
                          {m.label} <span className="text-[var(--cx-text-muted)]">{m.type}</span>
                        </div>
                        <div className="text-white font-bold break-all">{formatLive(live)}</div>
                        <div className="text-amber-400 break-all">{formatHex(live, m.type)}</div>
                      </div>
                    );
                  })}
                </div>
              )}

              <h4 className="text-xs font-bold text-zinc-400 mb-2 uppercase">Player Object</h4>
              <div className="font-mono space-y-1.5">
                <div className="grid grid-cols-4 gap-3 text-xs text-[var(--cx-text-muted)] uppercase font-bold border-b border-zinc-800 pb-2">
                  <div>Offset</div>
                  <div>Field</div>
                  <div>Live Value</div>
                  <div>Hex</div>
                </div>
                {playerRows.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-4 gap-3 py-1.5 border-b border-zinc-900/50 hover:bg-zinc-900/40">
                    <div className="text-green-500 font-bold">{item.offset}</div>
                    <div className="text-blue-400 break-all">{item.field}</div>
                    <div className="text-white font-bold break-all">{formatLive(item.raw)}</div>
                    <div className="text-amber-400 break-all">{formatHex(item.raw, item.type)}</div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] p-4 rounded">
              <h4 className="text-xs font-bold text-zinc-400 mb-2 uppercase">Usage</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                This view shows the memory structure of the Player object. Each field has a fixed offset from the base address (0x{gameState.baseAddress}). 
                Use the Memory Scanner to find these values and modify them.
              </p>
            </div>
          </div>
        )}

        {/* MEMORY MAP (THE ARCHITECT'S VIEW) */}
        {gameState.monitorTab === 'memory_map' && (
          <>
            {renderHeapAllocator()}
            {renderMemoryMap()}
          </>
        )}
        {/* WATCHDOG (EASTER EGG) TAB */}
        {gameState.monitorTab === 'watchdog' && (
            <div className="h-full flex flex-col items-center justify-center text-red-400 bg-red-950/10 border border-red-900/50 rounded shadow-[inset_0_0_40px_rgba(127,29,29,0.25),inset_0_1px_0_var(--cx-bevel-hi)] p-8 text-center space-y-6">
                <div className="text-4xl animate-pulse">👁</div>
                <h2 className="text-xl font-black uppercase tracking-[0.3em]">Agent Monitor Active</h2>
                <div className="w-full max-w-sm space-y-2 text-xs font-mono">
                    <div className="flex justify-between border-b border-red-900/30 pb-1">
                        <span>SUBJECT_ID:</span>
                        <span>0x{gameState.baseAddress.substring(0,4)}...</span>
                    </div>
                    <div className="flex justify-between border-b border-red-900/30 pb-1">
                        <span>COMPLIANCE_LEVEL:</span>
                        <span>{(100 - (gameState.level * 2))}%</span>
                    </div>
                    <div className="flex justify-between border-b border-red-900/30 pb-1">
                        <span>THREAT_VECTOR:</span>
                        <span className="animate-pulse">ELEVATED</span>
                    </div>
                    <div className="flex justify-between border-b border-red-900/30 pb-1">
                        <span>DOPAMINE_DRIP:</span>
                        <span>ACTIVE</span>
                    </div>
                </div>
                <div className="text-xs text-red-500 italic">
                    "We can see you scrolling. Get back to work."
                </div>
            </div>
        )}

        {/* HANDLES VIEWER (For Side Quest 21: Keyfiles) */}
        {gameState.monitorTab === 'handles' && (
            <div className="h-full flex flex-col">
                <div className="mb-4 flex justify-between items-end">
                    <h4 className="border-l-2 border-[var(--cx-primary)] pl-2 text-zinc-300 uppercase font-black tracking-[0.4em]">Open Handles</h4>
                    <div className="text-xs text-[var(--cx-text-muted)]">PID: {gameState.isArchiveOpen ? '9920 (Archive)' : '4120 (Main)'}</div>
                </div>
                <div className="flex-1 border border-[var(--cx-hairline)] bg-[var(--cx-panel)] overflow-hidden shadow-[inset_0_1px_0_var(--cx-bevel-hi)]">
                    <table className="w-full text-left">
                        <thead className="bg-[var(--cx-chassis)] text-zinc-300 border-b border-[var(--cx-hairline)]">
                            <tr>
                                <th className="p-2 w-16">Handle</th>
                                <th className="p-2 w-24">Type</th>
                                <th className="p-2">Name / Resource</th>
                                <th className="p-2 w-24 text-right">Access</th>
                            </tr>
                        </thead>
                        <tbody className="text-zinc-400">
                             {gameState.isArchiveOpen && currentSideQuest.id === 21 && (
                                 <tr className="border-b border-zinc-800/50 bg-yellow-900/10 hover:bg-yellow-900/20">
                                     <td className="p-2 font-mono text-yellow-500">0x004C</td>
                                     <td className="p-2">File</td>
                                     <td className="p-2">\Device\HarddiskVolume1\App\license.key</td>
                                     <td className="p-2 text-right font-mono">R/W</td>
                                 </tr>
                             )}
                             <tr className="border-b border-zinc-800/50 hover:bg-zinc-800/50">
                                 <td className="p-2 font-mono">0x0004</td>
                                 <td className="p-2">Event</td>
                                 <td className="p-2">\BaseNamedObjects\SyncMutex</td>
                                 <td className="p-2 text-right font-mono">Full</td>
                             </tr>
                             <tr className="border-b border-zinc-800/50 hover:bg-zinc-800/50">
                                 <td className="p-2 font-mono">0x0012</td>
                                 <td className="p-2">Section</td>
                                 <td className="p-2">\BaseNamedObjects\SharedMem</td>
                                 <td className="p-2 text-right font-mono">Read</td>
                             </tr>
                             <tr className="border-b border-zinc-800/50 hover:bg-zinc-800/50">
                                 <td className="p-2 font-mono">0x0080</td>
                                 <td className="p-2">Key</td>
                                 <td className="p-2">\REGISTRY\USER\Software\Microsoft</td>
                                 <td className="p-2 text-right font-mono">Read</td>
                             </tr>
                        </tbody>
                    </table>
                </div>
                <div className="mt-2 text-xs text-zinc-400">
                    * Handles grant access to system resources. Inspecting file handles reveals accessed paths.
                </div>
            </div>
        )}

        {/* CONSTRAINT SOLVER TAB */}
        {gameState.monitorTab === 'solver' && (
          <div className="h-full flex flex-col space-y-4">
            <div className="mb-2 flex justify-between items-end">
              <h4 className="border-l-2 border-[var(--cx-primary)] pl-2 text-zinc-300 uppercase font-black tracking-[0.4em]">Constraint Solver</h4>
              <div className="text-xs text-[var(--cx-text-muted)]">Level {gameState.level} Analysis</div>
            </div>
            
            {gameState.level === 14 && (
              <div className="space-y-3">
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Integrity Chain Constraints</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">HEALTH = 100</span>
                      <span className={gameState.health === 100 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.health === 100 ? '✓' : '✗'} ({gameState.health})
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">INTEGRITY_HASH = HEALTH ⊕ 0x5A</span>
                      <span className={gameState.score === (gameState.health ^ 0x5A) ? 'text-green-500' : 'text-red-500'}>
                        {gameState.score === (gameState.health ^ 0x5A) ? '✓' : '✗'} ({gameState.score} vs {gameState.health ^ 0x5A})
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">VALIDATION_SUM = HEALTH + HASH</span>
                      <span className={gameState.sortValue1 === (gameState.health + gameState.score) ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 === (gameState.health + gameState.score) ? '✓' : '✗'} ({gameState.sortValue1} vs {gameState.health + gameState.score})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">GUARDIAN_KEY = HEALTH × 3</span>
                      <span className={gameState.sortValue2 === (gameState.health * 3) ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 === (gameState.health * 3) ? '✓' : '✗'} ({gameState.sortValue2} vs {gameState.health * 3})
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic">
                  Atomic validation: All constraints must be satisfied simultaneously.
                </div>
              </div>
            )}
            
            {gameState.level === 21 && (
              <div className="space-y-3">
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">XOR Key Reconstruction</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">KEY_BYTE_0 = 0x13 ⊕ 0x41</span>
                      <span className={gameState.health === 0x52 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.health === 0x52 ? '✓' : '✗'} (0x{gameState.health.toString(16).toUpperCase()})
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">KEY_BYTE_1 = 0x64 ⊕ 0x2F</span>
                      <span className={gameState.ammo === 0x4B ? 'text-green-500' : 'text-red-500'}>
                        {gameState.ammo === 0x4B ? '✓' : '✗'} (0x{gameState.ammo.toString(16).toUpperCase()})
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">KEY_BYTE_2 = 0x67 ⊕ 0x19</span>
                      <span className={gameState.score === 0x7E ? 'text-green-500' : 'text-red-500'}>
                        {gameState.score === 0x7E ? '✓' : '✗'} (0x{gameState.score.toString(16).toUpperCase()})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">KEY_BYTE_3 = 0x76 ⊕ 0xDA</span>
                      <span className={gameState.sortValue1 === 0xAC ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 === 0xAC ? '✓' : '✗'} (0x{gameState.sortValue1.toString(16).toUpperCase()})
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic">
                  XOR is self-inverse: A ⊕ B = C → C ⊕ B = A
                </div>
              </div>
            )}
            
            {gameState.level === 22 && (
              <div className="space-y-3">
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">License Validation Pipeline</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">Stage 1: LENGTH_VALID</span>
                      <span className={gameState.sortValue1 === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 === 1 ? '✓ PASS' : '✗ FAIL'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">Stage 2: PREFIX_VALID</span>
                      <span className={gameState.sortValue2 === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 === 1 ? '✓ PASS' : '✗ FAIL'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Stage 3: CHECKSUM_VALID</span>
                      <span className={gameState.sortValue3 === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue3 === 1 ? '✓ PASS' : '✗ FAIL'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic">
                  All stages must pass atomically for license activation.
                </div>
              </div>
            )}
            
            {gameState.level === 23 && (
              <div className="space-y-3">
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Serial Key Constraints</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">POS0: Uppercase (A-Z)</span>
                      <span className={gameState.sortValue1 === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 === 1 ? '✓ VALID' : '✗ INVALID'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">POS1: Digit (0-9)</span>
                      <span className={gameState.sortValue2 === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 === 1 ? '✓ VALID' : '✗ INVALID'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">POS2: Symbol (!-/)</span>
                      <span className={gameState.sortValue3 === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue3 === 1 ? '✓ VALID' : '✗ INVALID'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">POS3: Checksum MOD 26</span>
                      <span className={gameState.esp === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.esp === 1 ? '✓ VALID' : '✗ INVALID'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic">
                  Forge the four position verdict flags; no serial string is checked.
                </div>
              </div>
            )}
            
            {gameState.level === 24 && (
              <div className="space-y-3">
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">CRC32 Integrity Validation</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">CODE_SECTION_CRC (.text)</span>
                      <span className={gameState.sortValue1 === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 === 1 ? '✓ PASS' : '✗ FAIL'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">DATA_SECTION_CRC (.data)</span>
                      <span className={gameState.sortValue2 === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 === 1 ? '✓ PASS' : '✗ FAIL'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">STACK_GUARD_CRC (ESP)</span>
                      <span className={gameState.sortValue3 === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue3 === 1 ? '✓ PASS' : '✗ FAIL'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">IMPORT_TABLE_CRC (IAT)</span>
                      <span className={gameState.esp === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.esp === 1 ? '✓ PASS' : '✗ FAIL'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">INTEGRITY_VIOLATION</span>
                      <span className={gameState.score === 0 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.score === 0 ? '✓ NONE' : '✗ DETECTED'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">HEALTH_MODIFIED (&gt;100)</span>
                      <span className={gameState.health > 100 ? 'text-green-500' : 'text-zinc-400'}>
                        {gameState.health > 100 ? `✓ YES (${gameState.health})` : '○ NO (100)'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic">
                  CRC32 polynomial: 0xEDB88320 (IEEE 802.3). Bypass all checks before modifying memory.
                </div>
              </div>
            )}
            
            {gameState.level === 25 && (
              <div className="space-y-3">
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Buffer Overflow Exploitation</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">Buffer Size</span>
                      <span className="text-white">{gameState.health || 16} bytes</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">Overflow Offset</span>
                      <span className={gameState.sortValue3 >= 24 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue3 || 0} / 24 bytes {gameState.sortValue3 >= 24 ? '(RET reached)' : ''}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">Stack Canary @ +16</span>
                      <span className={gameState.sortValue1 === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 === 1 ? '✓ INTACT (0xDEADBEEF)' : '✗ CORRUPTED'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">Saved EBP @ +20</span>
                      <span className={gameState.sortValue3 >= 20 ? 'text-red-500' : 'text-green-500'}>
                        {gameState.sortValue3 >= 20 ? '✗ OVERWRITTEN' : '✓ Intact'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">Return Addr @ +24 (EIP)</span>
                      <span className={gameState.sortValue2 === 1 ? 'text-red-500' : 'text-green-500'}>
                        {gameState.sortValue2 === 1 ? '✗ HIJACKED' : '✓ Original'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">EIP Control Value</span>
                      <span className={[0x41414141, 0x42424242, 0x43434343, 0x44444144].includes(typeof gameState.esp === 'string' ? parseInt(gameState.esp, 16) : Number(gameState.esp)) ? 'text-green-500 font-bold' : 'text-zinc-400'}>
                        0x{(gameState.esp || 0x00401020).toString(16).toUpperCase().padStart(8, '0')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Total Crashes</span>
                      <span className={gameState.score > 0 ? 'text-red-500' : 'text-zinc-400'}>
                        {gameState.score || 0}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-red-900/10 border border-red-900/30 rounded">
                  <div className="text-xs text-red-500 font-bold mb-2">EXPLOITATION FORMULA</div>
                  <div className="text-xs font-mono text-zinc-400 space-y-1">
                    <div>payload = buffer_padding[16]</div>
                    <div>        + canary_bypass[4]</div>
                    <div>        + saved_ebp[4]</div>
                    <div>        + new_eip[4]  ← controlled marker reported by the fuzzer</div>
                    <div className="mt-2 text-zinc-400">Total: 28 bytes to full control</div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic">
                  Use Fuzzing Chaos Engine to discover the offset. Any offset of 24 or more reaches the saved return slot.
                </div>
              </div>
            )}
            
            {gameState.level === 26 && (
              <div className="space-y-3">
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">RDTSC Timing Validation</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">TSC_START (Timestamp)</span>
                      <span className="text-white">{(gameState.health || 1234567890).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">CPU_CYCLES (Delta)</span>
                      <span className={gameState.sortValue1 < 1000 ? 'text-green-500' : 'text-red-500'}>
                        {(gameState.sortValue1 || 150000).toLocaleString()} / 1000 {gameState.sortValue1 < 1000 ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">THRESHOLD_VALUE</span>
                      <span className={gameState.sortValue2 === 1000 ? 'text-green-500' : 'text-yellow-500'}>
                        {gameState.sortValue2 ?? 1000} cycles {gameState.sortValue2 === 1000 ? '✓' : '⚠'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">DEBUG_DETECTED</span>
                      <span className={!gameState.debugDetected ? 'text-green-500' : 'text-red-500'}>
                        {gameState.debugDetected ? 'TRUE (DETECTED)' : 'FALSE (BYPASS)'} {!gameState.debugDetected ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">ADMIN_ACCESS</span>
                      <span className={gameState.isAdmin ? 'text-green-500' : 'text-red-500'}>
                        {gameState.isAdmin ? 'GRANTED ✓' : 'DENIED ✗'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-blue-900/10 border border-blue-900/30 rounded">
                  <div className="text-xs text-blue-500 font-bold mb-2">RDTSC BYPASS FORMULA</div>
                  <div className="text-xs font-mono text-zinc-400 space-y-1">
                    <div>1. Set CPU_CYCLES &lt; 1000 (avoid detection)</div>
                    <div>2. Keep THRESHOLD_VALUE = 1000 (expected)</div>
                    <div>3. Clear DEBUG_DETECTED</div>
                    <div>4. Grant ADMIN_ACCESS</div>
                    <div className="mt-2 text-zinc-400">Normal execution: 50-500 cycles. Debugger: 100,000+ cycles.</div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic">
                  RDTSC instruction (0x0F31) reads CPU Time-Stamp Counter into EDX:EAX. Context switches expose debugger presence.
                </div>
              </div>
            )}
            
            {gameState.level === 27 && (
              <div className="space-y-3">
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Defense-in-Depth Layers</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">L1: INTEGRITY_WATCHDOG</span>
                      <span className={gameState.sortValue1 === 0 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 === 0 ? '✓ DISABLED' : '✗ SCANNING'} ({gameState.sortValue1})
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">L2: ANTI_DEBUG_MONITOR</span>
                      <span className={!gameState.debugDetected ? 'text-green-500' : 'text-red-500'}>
                        {!gameState.debugDetected ? '✓ BYPASSED' : '✗ ACTIVE'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">L3: OBFUSCATION_LEVEL</span>
                      <span className={gameState.sortValue2 === 0 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 === 0 ? '✓ BROKEN' : `✗ VM_LVL${gameState.sortValue2}`} ({gameState.sortValue2})
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">L4: HEARTBEAT_VALIDATOR</span>
                      <span className={gameState.sortValue3 === 1 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue3 === 1 ? '✓ FORGED' : '✗ INVALID'} ({gameState.sortValue3})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">PAYLOAD: BALANCE</span>
                      <span className={gameState.health > 9000 ? 'text-green-500 font-bold' : 'text-zinc-400'}>
                        {gameState.health > 9000 ? `✓ MODIFIED (${gameState.health.toLocaleString()})` : `○ ${gameState.health}`}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-red-900/10 border border-red-900/30 rounded">
                  <div className="text-xs text-red-500 font-bold mb-2">COORDINATED ATTACK SEQUENCE</div>
                  <div className="text-xs font-mono text-zinc-400 space-y-1">
                    <div>1. INTEGRITY_WATCHDOG = 0 (disable CRC scanner)</div>
                    <div>2. ANTI_DEBUG_MONITOR = false (bypass detection)</div>
                    <div>3. OBFUSCATION_LEVEL = 0 (deobfuscate VM)</div>
                    <div>4. HEARTBEAT_VALIDATOR = 1 (forge auth token)</div>
                    <div>5. BALANCE &gt; 9000 (execute payload)</div>
                    <div className="mt-2 text-zinc-400">All layers must be breached before payload. Attack in sequence.</div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic">
                  VMProtect + Themida + Denuvo architecture. Defense-in-depth requires multi-vector coordinated attack.
                </div>
              </div>
            )}
            
            {gameState.level === 28 && (
              <div className="space-y-3">
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">ASLR Bypass - Base+Offset</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">MODULE_BASE (Leaked)</span>
                      <span className={parseInt(gameState.pointerChainBase || '0', 16) > 0 && gameState.pointerChainBase !== '123456' ? 'text-green-500' : 'text-red-500'}>
                        0x{(gameState.pointerChainBase || '123456').toUpperCase()} {gameState.pointerChainBase !== '123456' ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">STATIC_OFFSET</span>
                      <span className={gameState.sortValue1 > 0 && gameState.sortValue1 < 0x10000 ? 'text-green-500' : 'text-red-500'}>
                        +0x{(gameState.sortValue1 || 0).toString(16).toUpperCase().padStart(4, '0')} {gameState.sortValue1 > 0 ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">TARGET_ADDRESS (Computed)</span>
                      <span className={gameState.health > 0x400000 && gameState.health < 0x800000 ? 'text-green-500' : 'text-zinc-400'}>
                        0x{(gameState.health || 0).toString(16).toUpperCase().padStart(8, '0')} {gameState.health > 0x400000 ? '✓' : '○'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">ASLR_BYPASSED</span>
                      <span className={gameState.isAdmin ? 'text-green-500 font-bold' : 'text-red-500'}>
                        {gameState.isAdmin ? 'TRUE ✓' : 'FALSE ✗'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-blue-900/10 border border-blue-900/30 rounded">
                  <div className="text-xs text-blue-500 font-bold mb-2">ASLR BYPASS SEQUENCE</div>
                  <div className="text-xs font-mono text-zinc-400 space-y-1">
                    <div>1. Leak MODULE_BASE (change pointer from 123456)</div>
                    <div>2. Set STATIC_OFFSET to a positive offset inside the image range</div>
                    <div>3. TARGET_ADDRESS auto-computes (BASE+OFFSET)</div>
                    <div>4. Mark ASLR_BYPASSED once the target derives</div>
                    <div className="mt-2 text-zinc-400">Info leak → Offset calculation → Target resolution</div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic">
                  Modern exploit: Information disclosure + Base-relative addressing. ASLR randomizes base, offsets remain constant.
                </div>
              </div>
            )}
            
            {gameState.level === 29 && (
              <div className="space-y-3">
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Automated Exploitation Pipeline</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">SCAN_PATTERN (AOB)</span>
                      <span className={gameState.sortValue1 === 0xDEADBEEF ? 'text-green-500' : 'text-red-500'}>
                        0x{(gameState.sortValue1 || 0).toString(16).toUpperCase()} {gameState.sortValue1 === 0xDEADBEEF ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">MATCH_COUNT</span>
                      <span className={gameState.sortValue2 >= 5 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 || 0} / 5 {gameState.sortValue2 >= 5 ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">PATCH_SEQUENCE</span>
                      <span className={gameState.sortValue3 >= 10 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue3 || 0} / 10 {gameState.sortValue3 >= 10 ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">WATCHDOG_BYPASSED</span>
                      <span className={!gameState.debugDetected ? 'text-green-500' : 'text-red-500'}>
                        {!gameState.debugDetected ? 'FALSE (OFF)' : 'TRUE (ACTIVE)'} {!gameState.debugDetected ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">AUTOMATION_COMPLETE</span>
                      <span className={gameState.isAdmin ? 'text-green-500 font-bold' : 'text-zinc-400'}>
                        {gameState.isAdmin ? 'TRUE ✓' : 'FALSE ○'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-purple-900/10 border border-purple-900/30 rounded">
                  <div className="text-xs text-purple-500 font-bold mb-2">SCRIPTED AUTOMATION SEQUENCE</div>
                  <div className="text-xs font-mono text-zinc-400 space-y-1">
                    <div>1. Set SCAN_PATTERN to the debug signature</div>
                    <div>2. Set MATCH_COUNT ≥ 5 (pattern matches found)</div>
                    <div>3. Set PATCH_SEQUENCE ≥ 10 (patches applied)</div>
                    <div>4. Clear WATCHDOG_BYPASSED to disable restore</div>
                    <div>5. AUTOMATION_COMPLETE auto-sets to true</div>
                    <div className="mt-2 text-zinc-400">Cheat Engine Lua / Frida / GDB Python automation</div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic">
                  Pattern scan → Match validation → Batch patching → Watchdog bypass → Script execution complete
                </div>
              </div>
            )}
            
            {gameState.level === 30 && (
              <div className="space-y-3">
                <div className="p-3 bg-red-900/20 border-2 border-red-600/50 rounded">
                  <h5 className="text-xs font-bold text-red-400 mb-2 text-center">◈ BOSS FIGHT: THE ARCHITECT ◈</h5>
                  <div className="text-xs text-red-300 text-center mb-2">Seven Defenses - Coordinated Attack Required</div>
                </div>
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Multi-Vector Defense Status</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[1] MODULE_BASE (ASLR)</span>
                      <span className={parseInt(gameState.pointerChainBase || '0', 16) > 0 && gameState.pointerChainBase !== '123456' ? 'text-green-500' : 'text-red-500'}>
                        0x{(gameState.pointerChainBase || '123456').toUpperCase()} {gameState.pointerChainBase !== '123456' ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[2] CPU_CYCLES (RDTSC)</span>
                      <span className={gameState.sortValue1 < 1000 ? 'text-green-500' : 'text-red-500'}>
                        {(gameState.sortValue1 || 150000).toLocaleString()} {gameState.sortValue1 < 1000 ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[3] INTEGRITY_WATCHDOG</span>
                      <span className={gameState.sortValue2 === 0 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 ?? 1} {gameState.sortValue2 === 0 ? '✓ OFF' : '✗ ACTIVE'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[4] SCRIPT_ITERATIONS</span>
                      <span className={gameState.sortValue3 >= 5 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue3 || 0} / 5 {gameState.sortValue3 >= 5 ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[5] PAYLOAD_VALUE</span>
                      <span className={gameState.health > 9000 ? 'text-green-500 font-bold' : 'text-zinc-400'}>
                        {gameState.health || 100} {gameState.health > 9000 ? '✓ DELIVERED' : '○'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[6] DEBUG_DETECTED</span>
                      <span className={!gameState.debugDetected ? 'text-green-500' : 'text-red-500'}>
                        {gameState.debugDetected ? 'TRUE' : 'FALSE'} {!gameState.debugDetected ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">[7] ADMIN_ACCESS</span>
                      <span className={gameState.isAdmin ? 'text-green-500 font-bold' : 'text-red-500'}>
                        {gameState.isAdmin ? 'TRUE ✓' : 'FALSE ✗'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-red-900/10 border border-red-900/30 rounded">
                  <div className="text-xs text-red-500 font-bold mb-2">◈ BOSS FIGHT SEQUENCE ◈</div>
                  <div className="text-xs font-mono text-zinc-400 space-y-1">
                    <div>[1] Leak MODULE_BASE ≠ 123456 (ASLR bypass)</div>
                    <div>[2] Set CPU_CYCLES &lt; 1000 (RDTSC defeat)</div>
                    <div>[3] Switch WATCHDOG off</div>
                    <div>[4] Set SCRIPT_ITERATIONS ≥ 5 (automation)</div>
                    <div>[5] Set PAYLOAD_VALUE &gt; 9000 (exploit)</div>
                    <div>[6] Clear DEBUG_DETECTED</div>
                    <div>[7] Grant ADMIN_ACCESS</div>
                    <div className="mt-2 text-red-400 font-bold">ALL SEVEN MUST SUCCEED SIMULTANEOUSLY</div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic text-center">
                  ◈ Act II Finale (Level 30) - Act III opens at Level 31 ◈
                </div>
              </div>
            )}
            
            {gameState.level === 31 && (
              <div className="space-y-3">
                <div className="p-3 bg-blue-900/20 border-2 border-blue-600/50 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-2 text-center">ACT III OPENER: STACK CANARY BYPASS</h5>
                  <div className="text-xs text-blue-300 text-center mb-2">Precision Overflow - Seven-Stage Exploitation</div>
                </div>
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Stack Layout Analysis</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[1] BUFFER_SIZE</span>
                      <span className={gameState.sortValue1 === 16 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 || 0} bytes {gameState.sortValue1 === 16 ? '✓' : '✗ incorrect'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[2] OVERFLOW_LENGTH</span>
                      <span className={gameState.sortValue2 === 28 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 || 0} total {gameState.sortValue2 === 28 ? '✓' : '✗ incorrect'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[3] CANARY_VALUE</span>
                      <span className={gameState.sortValue3 === 0xDEADBEEF ? 'text-green-500 font-bold' : 'text-red-500'}>
                        0x{(gameState.sortValue3 || 0).toString(16).toUpperCase()} {gameState.sortValue3 === 0xDEADBEEF ? '✓ PRESERVED' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[4] SAVED_EBP</span>
                      <span className={gameState.health === 0xBFFFDC00 ? 'text-green-500' : 'text-red-500'}>
                        0x{((gameState.health || 0xBFFFDC00).toString(16).toUpperCase())} {gameState.health === 0xBFFFDC00 ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[5] RETURN_ADDR</span>
                      <span className={gameState.pointerChainBase === '08049666' ? 'text-green-500 font-bold' : 'text-red-500'}>
                        0x{(gameState.pointerChainBase || '00400500').toUpperCase()} {gameState.pointerChainBase === '08049666' ? '✓ HIJACKED' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[6] CANARY_CORRUPTED</span>
                      <span className={!gameState.debugDetected ? 'text-green-500' : 'text-red-500'}>
                        {gameState.debugDetected ? 'TRUE (CORRUPTED)' : 'FALSE (INTACT)'} {!gameState.debugDetected ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">[7] EXPLOIT_SUCCESS</span>
                      <span className={gameState.isAdmin ? 'text-green-500 font-bold' : 'text-red-500'}>
                        {gameState.isAdmin ? 'TRUE ✓' : 'FALSE ✗'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-blue-900/10 border border-blue-900/30 rounded">
                  <div className="text-xs text-blue-500 font-bold mb-2">PRECISION OVERFLOW SEQUENCE</div>
                  <div className="text-xs font-mono text-zinc-400 space-y-1">
                    <div>[1] Set BUFFER_SIZE from the stack layout (sortValue1)</div>
                    <div>[2] Set OVERFLOW_LENGTH to reach the return slot (sortValue2)</div>
                    <div>[3] Preserve the leaked CANARY_VALUE unchanged (sortValue3)</div>
                    <div>[4] Preserve SAVED_EBP unchanged (health)</div>
                    <div>[5] Hijack RETURN_ADDR with the win() address (pointerChainBase hex)</div>
                    <div>[6] Verify CANARY_CORRUPTED reads false (debugDetected)</div>
                    <div>[7] Trigger EXPLOIT_SUCCESS = true (isAdmin, auto-set when all valid)</div>
                    <div className="mt-2 text-blue-400 font-bold">Stack Layout: [16 BUFFER] + [4 CANARY] + [4 EBP] + [4 RET] = 28 bytes total</div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic text-center">
                  ACT III: Advanced Exploitation - Canary Bypass, ROP Chains, Heap Feng Shui Ahead
                </div>
              </div>
            )}
            
            {gameState.level === 32 && (
              <div className="space-y-3">
                <div className="p-3 bg-amber-900/20 border-2 border-amber-600/50 rounded">
                  <h5 className="text-xs font-bold text-amber-400 mb-2 text-center">EIP HIJACKING: RETURN ADDRESS OVERWRITE</h5>
                  <div className="text-xs text-amber-300 text-center mb-2">Classic Stack Smashing - Five-Stage Exploitation</div>
                </div>
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-amber-400 mb-3">Stack Offset Analysis</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[1] BUFFER_SIZE</span>
                      <span className={gameState.sortValue1 === 72 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 || 0} bytes {gameState.sortValue1 === 72 ? '✓' : '✗ incorrect'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[2] PAYLOAD_LENGTH</span>
                      <span className={gameState.sortValue2 === 76 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 || 0} total {gameState.sortValue2 === 76 ? '✓' : '✗ incorrect'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[3] SAVED_EBP</span>
                      <span className="text-green-500">
                        0x{((gameState.health || 0xBFFFE000).toString(16).toUpperCase())} ✓ (any value OK)
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[4] RETURN_ADDR</span>
                      <span className={gameState.eip === '080491a2' || gameState.eip === '80491a2' ? 'text-green-500 font-bold' : 'text-red-500'}>
                        0x{(gameState.eip || '00400500').toUpperCase()} {gameState.eip === '080491a2' || gameState.eip === '80491a2' ? '✓ HIJACKED' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[5] OVERFLOW_VALID</span>
                      <span className={!gameState.debugDetected ? 'text-green-500' : 'text-red-500'}>
                        {gameState.debugDetected ? 'INVALID' : 'VALID'} {!gameState.debugDetected ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">[6] EXPLOIT_SUCCESS</span>
                      <span className={gameState.isAdmin ? 'text-green-500 font-bold' : 'text-red-500'}>
                        {gameState.isAdmin ? 'TRUE ✓' : 'FALSE ✗'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-amber-900/10 border border-amber-900/30 rounded">
                  <div className="text-xs text-amber-500 font-bold mb-2">RETURN ADDRESS OVERWRITE SEQUENCE</div>
                  <div className="text-xs font-mono text-zinc-400 space-y-1">
                    <div>[1] Set BUFFER_SIZE (sortValue1) to the local buffer allocation</div>
                    <div>[2] Set PAYLOAD_LENGTH (sortValue2) to cover buffer + saved EBP + return address</div>
                    <div>[3] SAVED_EBP = any value (health, junk is fine)</div>
                    <div>[4] Hijack RETURN_ADDR (eip hex string) to the target win function</div>
                    <div>[5] Verify OVERFLOW_VALID = false (debugDetected, auto-set when length valid)</div>
                    <div>[6] Trigger EXPLOIT_SUCCESS = true (isAdmin, auto-set when RET correct)</div>
                    <div className="mt-2 text-amber-400 font-bold">Stack Layout: [BUFFER] + [saved EBP] + [return address]</div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic text-center">
                  Classic EIP Control - Morris Worm (1988) → Aleph One (1996) → Modern Exploitation
                </div>
              </div>
            )}
            
            {gameState.level === 33 && (
              <div className="space-y-3">
                <div className="p-3 bg-yellow-900/20 border-2 border-yellow-600/50 rounded">
                  <h5 className="text-xs font-bold text-yellow-400 mb-2 text-center">SHELLCODE INJECTION: EXECUTABLE STACK</h5>
                  <div className="text-xs text-yellow-300 text-center mb-2">NX DISABLED - Seven-Stage Arbitrary Code Execution</div>
                </div>
                <div className="p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] rounded">
                  <h5 className="text-xs font-bold text-yellow-400 mb-3">Shellcode Execution Analysis</h5>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[1] BUFFER_SIZE</span>
                      <span className={gameState.sortValue1 === 128 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 || 0} bytes {gameState.sortValue1 === 128 ? '✓' : '✗ incorrect'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[2] SHELLCODE_LENGTH</span>
                      <span className={gameState.sortValue2 === 9 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 || 0} bytes {gameState.sortValue2 === 9 ? '✓' : '✗ incorrect'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[3] BUFFER_BASE</span>
                      <span className="text-yellow-400">
                        0x{(gameState.baseAddress || '00000000').toUpperCase()} (ASLR randomized)
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[4] SHELLCODE_PAYLOAD</span>
                      <span className={(gameState.payload || '').includes('SHELLCODE') ? 'text-green-500 font-bold' : 'text-red-500'}>
                        {(gameState.payload || '').includes('SHELLCODE') ? '"SHELLCODE" ✓ INJECTED' : '✗ Missing'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[5] RETURN_ADDR</span>
                      <span className={gameState.eip?.toLowerCase() === gameState.baseAddress?.toLowerCase() ? 'text-green-500 font-bold' : 'text-red-500'}>
                        0x{(gameState.eip || '00000000').toUpperCase()} {gameState.eip?.toLowerCase() === gameState.baseAddress?.toLowerCase() ? '✓ → BASE' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[6] NX_ENFORCED</span>
                      <span className={!gameState.debugDetected ? 'text-green-500 font-bold' : 'text-red-500'}>
                        {gameState.debugDetected ? 'TRUE (NX ON)' : 'FALSE (STACK EXEC)'} {!gameState.debugDetected ? '✓' : '✗'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">[7] EXPLOIT_SUCCESS</span>
                      <span className={gameState.isAdmin ? 'text-green-500 font-bold' : 'text-red-500'}>
                        {gameState.isAdmin ? 'TRUE ✓ EXECUTING' : 'FALSE ✗'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-yellow-900/10 border border-yellow-900/30 rounded">
                  <div className="text-xs text-yellow-500 font-bold mb-2">SHELLCODE INJECTION SEQUENCE</div>
                  <div className="text-xs font-mono text-zinc-400 space-y-1">
                    <div>[1] Set BUFFER_SIZE (sortValue1) to the RWX stack allocation</div>
                    <div>[2] Set SHELLCODE_LENGTH (sortValue2) to the payload byte count</div>
                    <div>[3] Read BUFFER_BASE from Memory Scanner (baseAddress, randomized by ASLR)</div>
                    <div>[4] Inject SHELLCODE_PAYLOAD (payload field, simulates opcodes)</div>
                    <div>[5] Set RETURN_ADDR (eip hex string) to the BUFFER_BASE value to redirect to shellcode</div>
                    <div>[6] Verify NX_ENFORCED = false (debugDetected, confirms executable stack)</div>
                    <div>[7] Trigger EXPLOIT_SUCCESS = true (isAdmin, shellcode executing)</div>
                    <div className="mt-2 text-yellow-400 font-bold">Real shellcode: \\x31\\xc0\\x50\\x68//sh\\x68/bin\\x89\\xe3... (25 bytes execve)</div>
                  </div>
                </div>
                <div className="text-xs text-zinc-400 italic text-center">
                  Arbitrary Code Execution - Code Red (2001) → Slammer (2003) → Modern DEP/NX Defenses
                </div>
              </div>
            )}
            
            {![14, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33].includes(gameState.level) && (
              <div className="h-full flex items-center justify-center text-[var(--cx-text-muted)]">
                <div className="text-center space-y-2">
                  <div className="text-2xl">⚙️</div>
                  <div className="text-xs uppercase tracking-widest">No Constraints</div>
                  <div className="text-xs">Solver available for levels 14, 21-33</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VISUAL NETWORK GRAPH */}
        {gameState.monitorTab === 'network' && (
          <div className="h-full flex flex-col relative">
             <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #22c55e 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
             
             <div className="flex justify-between items-end mb-4 z-10">
                <h4 className="border-l-2 border-[var(--cx-primary)] pl-2 text-zinc-300 uppercase font-black tracking-[0.4em]">Network Topology</h4>
                
                {/* Traffic Graph */}
                <svg aria-hidden="true" viewBox="0 0 120 32" preserveAspectRatio="none" className="pointer-events-none h-8 w-32 rounded-sm border border-[var(--cx-hairline)] bg-[var(--cx-well)]">
                    {[8, 16, 24].map(y => (
                        <line key={`gy${y}`} x1="0" x2="120" y1={y} y2={y} stroke="rgba(134,245,160,0.12)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                    ))}
                    {[30, 60, 90].map(x => (
                        <line key={`gx${x}`} x1={x} x2={x} y1="0" y2="32" stroke="rgba(134,245,160,0.12)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                    ))}
                    <polygon
                        fill="rgba(34,197,94,0.14)"
                        points={`0,32 ${trafficHistory.map((h, i) => `${(i * 120) / Math.max(1, trafficHistory.length - 1)},${(31 - Math.min(1, h / 50) * 28).toFixed(2)}`).join(' ')} 120,32`}
                    />
                    <polyline
                        fill="none"
                        stroke="#86F5A0"
                        strokeWidth="1"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        points={trafficHistory.map((h, i) => `${(i * 120) / Math.max(1, trafficHistory.length - 1)},${(31 - Math.min(1, h / 50) * 28).toFixed(2)}`).join(' ')}
                    />
                </svg>
             </div>
             
             {editingPacket && (
               <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-8">
                  <div className="bg-[#050505] border border-green-500 p-1 w-full max-w-lg shadow-[0_0_50px_rgba(0,255,0,0.1)]">
                     <div className="border border-green-900/50 p-6">
                        <h3 className="text-green-500 font-black uppercase tracking-widest mb-6 glitch-text">Modify Payload</h3>
                        <div className="space-y-4">
                            <div className="bg-zinc-900/50 p-2 border border-zinc-800 text-zinc-400 font-mono text-xs">
                                TCP HEADER: {editingPacket.source} -&gt; {editingPacket.destination}
                            </div>
                            <textarea 
                                value={packetEditBuffer} 
                                onChange={(e) => setPacketEditBuffer(e.target.value)}
                                className="w-full h-32 bg-black border border-zinc-800 p-4 text-green-400 font-mono text-xs focus:border-green-500 outline-none shadow-inner"
                                spellCheck={false}
                            />
                            <div className="flex justify-end gap-3 pt-4">
                                <button onClick={() => setEditingPacket(null)} className="px-6 py-2 text-xs bg-zinc-900 text-zinc-400 hover:text-white transition-colors">ABORT</button>
                                <button onClick={savePacket} className="px-6 py-2 text-xs bg-green-600 text-black font-black uppercase hover:bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.4)]">INJECT</button>
                            </div>
                        </div>
                     </div>
                  </div>
               </div>
             )}

             <div className="flex-1 bg-[var(--cx-well)] border border-[var(--cx-hairline)] rounded relative overflow-hidden shadow-[inset_0_0_24px_rgba(0,0,0,0.85)]">
                 {/* Connection Lines with Moving Data */}
                 <div className="absolute top-1/2 left-10 right-10 h-px bg-zinc-800"></div>
                 <div className="absolute top-1/2 left-10 right-10 h-px bg-gradient-to-r from-transparent via-green-500/50 to-transparent w-full animate-pulse"></div>
                 
                 {/* Moving Data Bits on Wire */}
                 {[...Array(5)].map((_, i) => (
                    <div 
                        key={i} 
                        className="absolute top-1/2 w-1 h-1 bg-white rounded-full shadow-[0_0_5px_#fff]"
                        style={{ 
                            left: '0%', 
                            animation: `travel 3s linear infinite`, 
                            animationDelay: `${i * 0.6}s`,
                            marginTop: '-2px'
                        }}
                    ></div>
                 ))}

                 {/* Nodes */}
                 <div className="absolute top-1/2 left-8 -translate-y-1/2 w-12 h-12 border border-zinc-700 bg-zinc-900/80 rounded-full flex flex-col items-center justify-center z-10">
                    <span className="text-[0.375rem] text-zinc-400 font-bold">WAN</span>
                    <span className="text-[0.3125rem] text-[var(--cx-text-muted)]">0.0.0.0</span>
                 </div>
                 
                 <div className="absolute top-1/2 right-8 -translate-y-1/2 w-12 h-12 border border-blue-900 bg-blue-900/20 rounded-full flex flex-col items-center justify-center z-10 shadow-[0_0_15px_rgba(30,58,138,0.4)]">
                    <span className="text-[0.375rem] text-blue-400 font-bold">LOCALHOST</span>
                    <span className="text-[0.3125rem] text-blue-400">127.0.0.1</span>
                 </div>

                 {/* Interactable Packets */}
                 {gameState.packets.map((p, idx) => {
                     const pos = (Date.now() / 20 + idx * 100) % 80 + 10; 
                     return (
                        <button
                           key={p.id}
                           type="button"
                           onClick={() => handlePacketEdit(p)}
                           title={`${p.type} ${p.source} -> ${p.destination}`}
                           className={`absolute top-1/2 -translate-y-1/2 rounded border cursor-pointer hover:scale-110 transition-transform z-20 flex flex-col items-center justify-center shadow-[0_0_10px_currentColor] px-2 ${p.isMalicious ? 'border-red-500 bg-red-900/80 text-red-400 min-w-14 h-14' : 'border-blue-500 bg-blue-900/80 text-blue-400 min-w-12 h-12'}`}
                           style={{ left: `${pos}%` }}
                        >
                           <span className="text-xs font-black">{p.type}</span>
                           {p.isMalicious && (
                             <span className="text-[0.625rem] font-black text-red-300 leading-none">C2</span>
                           )}
                        </button>
                     );
                 })}
             </div>
             
             <style>{`
                @keyframes travel {
                    0% { left: 10%; opacity: 0; }
                    10% { opacity: 1; }
                    90% { opacity: 1; }
                    100% { left: 90%; opacity: 0; }
                }
             `}</style>

             <div className="mt-4 border border-[var(--cx-hairline)] rounded overflow-hidden bg-[var(--cx-panel)]">
                <div className="grid grid-cols-12 gap-2 px-3 py-2 bg-[var(--cx-chassis)] text-xs uppercase font-bold text-zinc-400">
                   <div className="col-span-2">Type</div>
                   <div className="col-span-4">Route</div>
                   <div className="col-span-4">Payload</div>
                   <div className="col-span-2 text-right">Action</div>
                </div>
                {gameState.packets.length === 0 ? (
                   <div className="px-3 py-3 text-xs text-zinc-400">No active streams. Nothing to intercept.</div>
                ) : gameState.packets.map(p => (
                   <div key={p.id} className="grid grid-cols-12 gap-2 px-3 py-2 border-t border-zinc-900 items-center text-xs">
                      <div className={`col-span-2 font-bold break-all ${p.isMalicious ? 'text-red-400' : 'text-blue-400'}`}>
                         {p.type}{p.isMalicious ? ' C2' : ''}
                      </div>
                      <div className="col-span-4 text-zinc-400 break-all">{p.source} &rarr; {p.destination}</div>
                      <div className="col-span-4 text-zinc-300 font-mono break-all">{p.payload || '(empty)'}</div>
                      <div className="col-span-2 flex gap-1 justify-end flex-wrap">
                         <button
                            type="button"
                            onClick={() => handlePacketEdit(p)}
                            className="px-2 py-1 bg-blue-900/60 border border-blue-600/60 text-blue-200 rounded hover:bg-blue-700/60"
                         >INSPECT</button>
                         {p.isMalicious && (
                            <button
                               type="button"
                               onClick={() => blockPacket(p)}
                               className="px-2 py-1 bg-red-900/60 border border-red-600/60 text-red-200 rounded hover:bg-red-700/60"
                            >BLOCK</button>
                         )}
                      </div>
                   </div>
                ))}
             </div>

             <div className="mt-4 p-4 bg-[var(--cx-panel)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_2px_rgba(0,0,0,0.5)] text-xs text-zinc-400 flex justify-between items-center">
                <span><span className="text-green-500 font-bold">INSTRUCTIONS:</span> INSPECT to edit a payload; BLOCK drops a malicious stream (and closes the firewall on level 11).</span>
                <span className="animate-pulse text-red-500 font-bold">{gameState.packets.length} ACTIVE STREAMS</span>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SystemMonitor;
