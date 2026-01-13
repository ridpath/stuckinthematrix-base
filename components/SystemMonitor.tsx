
import React, { useMemo, useState, useEffect } from 'react';
import { GameState, Packet } from '../types';
import { CURRICULUM } from '../levels';
import { SIDE_QUESTS } from '../sideQuests';

interface SystemMonitorProps {
  gameState: GameState;
  onUpdateTab: (tab: string) => void;
  onModifyPacket?: (id: string, newPayload: string) => void;
}

const SystemMonitor: React.FC<SystemMonitorProps> = ({ gameState, onUpdateTab, onModifyPacket }) => {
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
    if (editingPacket && onModifyPacket) {
      onUpdateTab(`packet_mod:${editingPacket.id}:${packetEditBuffer}`);
      setEditingPacket(null);
    }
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
              <p className="text-[10px] text-zinc-400 leading-relaxed mb-4">
                GCC Stack-Smashing Protector (SSP) inserts a canary value between local variables and control data. 
                This visualization shows the vulnerable_function() stack frame with canary protection.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              {/* Stack Frame Visualization */}
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-[9px] text-zinc-600 mb-4">STACK FRAME (Growing DOWN ⬇)</div>
                
                <div className="space-y-2">
                  {/* Return Address */}
                  <div className="border-2 border-blue-500 bg-blue-900/30 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-blue-400 font-bold text-[10px]">SAVED_RET_ADDR</span>
                      <span className="text-[9px] text-zinc-500">Offset +24 to +27 (0x18)</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{retAddr.toUpperCase()}</div>
                    <div className="text-[9px] text-zinc-400 mt-1">Target: 0x08049666 (win function)</div>
                  </div>
                  
                  {/* Saved EBP */}
                  <div className="border border-purple-500 bg-purple-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-purple-400 font-bold text-[10px]">SAVED_EBP</span>
                      <span className="text-[9px] text-zinc-500">Offset +20 to +23 (0x14)</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{ebpVal.toString(16).toUpperCase()}</div>
                    <div className="text-[9px] text-zinc-400 mt-1">Frame pointer - MUST preserve 0xBFFFDC00</div>
                  </div>
                  
                  {/* Stack Canary - CRITICAL */}
                  <div className={`border-2 ${canaryVal === 0xDEADBEEF ? 'border-green-500 bg-green-900/30' : 'border-red-500 bg-red-900/30'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-[10px] ${canaryVal === 0xDEADBEEF ? 'text-green-400' : 'text-red-400'}`}>STACK_CANARY ⚠️</span>
                      <span className="text-[9px] text-zinc-500">Offset +16 to +19 (0x10)</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{(canaryVal || 0).toString(16).toUpperCase()}</div>
                    <div className={`text-[9px] mt-1 font-bold ${canaryVal === 0xDEADBEEF ? 'text-green-400' : 'text-red-400'}`}>
                      {canaryVal === 0xDEADBEEF ? '✓ INTACT - __stack_chk_fail() bypassed' : '✗ CORRUPTED - Exploit will fail!'}
                    </div>
                  </div>
                  
                  {/* Local Buffer */}
                  <div className="border border-yellow-500 bg-yellow-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-yellow-400 font-bold text-[10px]">LOCAL_BUFFER[16]</span>
                      <span className="text-[9px] text-zinc-500">Offset +0 to +15 (0x0)</span>
                    </div>
                    <div className="text-white font-mono text-xs">{bufferSize} bytes allocated</div>
                    <div className="text-[9px] text-zinc-400 mt-1">Vulnerable overflow source</div>
                  </div>
                </div>
              </div>
              
              {/* Exploitation Info */}
              <div className="w-80 border border-zinc-800 bg-zinc-900/30 p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-blue-400 mb-2">Attack Strategy</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    <div>1. Allocate 16-byte buffer (sortValue1)</div>
                    <div>2. Calculate 28-byte overflow (sortValue2)</div>
                    <div>3. <span className="text-yellow-400 font-bold">PRESERVE canary 0xDEADBEEF</span></div>
                    <div>4. Preserve EBP (0xBFFFDC00)</div>
                    <div>5. Overwrite RET with 0x08049666</div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Canary Validation</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    <div className="font-mono bg-black p-2 rounded text-[8px] text-green-500">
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
                  <div className="text-[9px] font-mono text-zinc-400 space-y-1">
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
              <p className="text-[10px] text-zinc-400 leading-relaxed mb-4">
                Pure 1990s stack smashing without modern protections. The return address sits unprotected at offset +76.
                Overflow the local buffer to reach it, then redirect execution to win() at 0x080491A2.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              {/* Stack Frame Visualization */}
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-[9px] text-zinc-600 mb-4">STACK FRAME (Growing DOWN ⬇)</div>
                
                <div className="space-y-2">
                  {/* Return Address - CRITICAL TARGET */}
                  <div className={`border-2 ${retAddr.toLowerCase() === '080491a2' || retAddr.toLowerCase() === '80491a2' ? 'border-green-500 bg-green-900/30' : 'border-amber-500 bg-amber-900/30'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-[10px] ${retAddr.toLowerCase() === '080491a2' || retAddr.toLowerCase() === '80491a2' ? 'text-green-400' : 'text-amber-400'}`}>SAVED_RET_ADDR (EIP) 🎯</span>
                      <span className="text-[9px] text-zinc-500">Offset +76 to +79 (0x4C)</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{retAddr.toUpperCase()}</div>
                    <div className={`text-[9px] mt-1 font-bold ${retAddr.toLowerCase() === '080491a2' || retAddr.toLowerCase() === '80491a2' ? 'text-green-400' : 'text-amber-400'}`}>
                      {retAddr.toLowerCase() === '080491a2' || retAddr.toLowerCase() === '80491a2' ? '✓ HIJACKED - CPU will jump to win()!' : 'Target: 0x080491A2 (win function)'}
                    </div>
                  </div>
                  
                  {/* Saved EBP - Can be junk */}
                  <div className="border border-zinc-600 bg-zinc-800/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-zinc-400 font-bold text-[10px]">SAVED_EBP</span>
                      <span className="text-[9px] text-zinc-500">Offset +72 to +75 (0x48)</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{ebpVal.toString(16).toUpperCase()}</div>
                    <div className="text-[9px] text-zinc-400 mt-1">Frame pointer - Any value OK (can be junk)</div>
                  </div>
                  
                  {/* Local Buffer - The vulnerability */}
                  <div className="border border-red-500 bg-red-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-red-400 font-bold text-[10px]">LOCAL_BUFFER[72] ⚠️</span>
                      <span className="text-[9px] text-zinc-500">Offset +0 to +71 (0x0 to 0x47)</span>
                    </div>
                    <div className="text-white font-mono text-xs">{bufferSize} bytes allocated</div>
                    <div className="text-[9px] text-red-400 mt-1 font-bold">
                      Vulnerable: No bounds checking on gets() or strcpy()
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-[9px] text-zinc-500 mb-2">Payload Construction:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-[8px] space-y-1">
                    <div className="text-zinc-400">[ 'A' × 72 bytes ] <span className="text-red-500">← Fill buffer</span></div>
                    <div className="text-zinc-400">[ EBP 4 bytes   ] <span className="text-zinc-500">← Junk (0xBFFFE000 or 0x42424242)</span></div>
                    <div className="text-amber-400">[ 0xA2910408   ] <span className="text-green-500">← RET (0x080491A2 little-endian)</span></div>
                  </div>
                </div>
              </div>
              
              {/* Exploitation Info */}
              <div className="w-80 border border-zinc-800 bg-zinc-900/30 p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-amber-400 mb-2">Attack Sequence</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    <div>1. Set BUFFER_SIZE = 72 (sortValue1)</div>
                    <div>2. Calculate PAYLOAD_LENGTH = 76 (sortValue2)</div>
                    <div>3. SAVED_EBP = any value (health, junk OK)</div>
                    <div>4. <span className="text-amber-400 font-bold">Overwrite RETURN_ADDR = 080491a2</span></div>
                    <div>5. Function returns → RET pops EIP</div>
                    <div>6. CPU jumps to win() → Level complete</div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-green-400 mb-2">RET Instruction Flow</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    <div className="font-mono bg-black p-2 rounded text-[8px] text-green-500">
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
                  <div className="text-[9px] text-zinc-400 space-y-1">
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
                  <div className="text-[9px] font-mono text-zinc-400 space-y-1">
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
              <p className="text-[10px] text-zinc-400 leading-relaxed mb-4">
                DEP/NX protection is DISABLED. Stack memory has RWX (Read-Write-Execute) permissions, allowing arbitrary code execution.
                Inject shellcode into buffer, redirect EIP to buffer base, CPU executes your opcodes. This is pre-2004 exploitation.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              {/* Stack Frame Visualization */}
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-[9px] text-zinc-600 mb-4">MEMORY LAYOUT - EXECUTABLE STACK (RWX)</div>
                
                <div className="space-y-2">
                  {/* Return Address - Points to shellcode */}
                  <div className={`border-2 ${retAddr.toLowerCase() === bufferBase.toLowerCase() && bufferBase !== '00000000' ? 'border-green-500 bg-green-900/30' : 'border-yellow-500 bg-yellow-900/30'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-[10px] ${retAddr.toLowerCase() === bufferBase.toLowerCase() && bufferBase !== '00000000' ? 'text-green-400' : 'text-yellow-400'}`}>SAVED_RET_ADDR (EIP) 🎯</span>
                      <span className="text-[9px] text-zinc-500">Stack offset +76 (0x4C)</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{retAddr.toUpperCase()}</div>
                    <div className={`text-[9px] mt-1 font-bold ${retAddr.toLowerCase() === bufferBase.toLowerCase() && bufferBase !== '00000000' ? 'text-green-400' : 'text-yellow-400'}`}>
                      {retAddr.toLowerCase() === bufferBase.toLowerCase() && bufferBase !== '00000000' ? '✓ REDIRECTED TO SHELLCODE - CPU WILL EXECUTE BUFFER!' : `Target: 0x${bufferBase.toUpperCase()} (BUFFER_BASE)`}
                    </div>
                  </div>
                  
                  {/* Shellcode Buffer - RWX permissions */}
                  <div className={`border-2 border-yellow-500 bg-yellow-900/20 p-3 rounded relative`}>
                    <div className="absolute top-1 right-1 bg-yellow-500 text-black text-[6px] font-bold px-2 py-0.5 rounded">
                      RWX EXEC
                    </div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-yellow-400 font-bold text-[10px]">SHELLCODE_BUFFER (NX DISABLED) ⚠️</span>
                      <span className="text-[9px] text-zinc-500">Base: 0x{bufferBase.toUpperCase()}</span>
                    </div>
                    <div className="text-white font-mono text-xs">
                      {shellcodePayload || '(empty buffer)'}
                    </div>
                    <div className="text-[9px] text-yellow-400 mt-1 font-bold">
                      {bufferSize === 128 && shellcodePayload.includes('SHELLCODE') ? '✓ SHELLCODE INJECTED - READY TO EXECUTE' : `${bufferSize} bytes allocated - Writable AND Executable`}
                    </div>
                    <div className="text-[8px] text-zinc-500 mt-1">
                      Real shellcode: \\x31\\xc0\\x50\\x68//sh\\x68/bin\\x89\\xe3... (execve /bin/sh)
                    </div>
                  </div>
                  
                  {/* Stack Permissions Info */}
                  <div className="border border-zinc-600 bg-zinc-800/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-zinc-400 font-bold text-[10px]">STACK PERMISSIONS</span>
                      <span className="text-[9px] text-zinc-500">mmap(..., PROT_READ|PROT_WRITE|PROT_EXEC)</span>
                    </div>
                    <div className="text-white font-mono text-xs flex gap-3">
                      <span className="text-green-500">✓ Read</span>
                      <span className="text-green-500">✓ Write</span>
                      <span className="text-yellow-500">✓ Execute (NX BIT = 0)</span>
                    </div>
                    <div className="text-[9px] text-zinc-400 mt-1">
                      CPU page table: NX bit CLEARED - Stack pages marked executable
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-[9px] text-zinc-500 mb-2">Execution Flow:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-[8px] space-y-1">
                    <div className="text-zinc-400">1. Buffer allocated: mmap(128, RWX) → 0x{bufferBase.toUpperCase()}</div>
                    <div className="text-zinc-400">2. Shellcode injected: strcpy(buffer, "{shellcodePayload || 'SHELLCODE'}")</div>
                    <div className="text-zinc-400">3. RET overwritten: *(EIP+76) = 0x{bufferBase.toUpperCase()}</div>
                    <div className="text-yellow-400">4. Function returns: RET → POP EIP</div>
                    <div className="text-green-500">5. CPU fetches: JMP [0x{bufferBase.toUpperCase()}] ← YOUR CODE!</div>
                  </div>
                </div>
              </div>
              
              {/* Exploitation Info */}
              <div className="w-80 border border-zinc-800 bg-zinc-900/30 p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-yellow-400 mb-2">Attack Sequence</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    <div>1. Set BUFFER_SIZE = 128 (sortValue1)</div>
                    <div>2. Set SHELLCODE_LENGTH = 9 (sortValue2)</div>
                    <div>3. Read BUFFER_BASE from Memory Scanner</div>
                    <div>4. Inject SHELLCODE_PAYLOAD = "SHELLCODE"</div>
                    <div>5. <span className="text-yellow-400 font-bold">Set RETURN_ADDR = BUFFER_BASE</span></div>
                    <div>6. Function returns → Shellcode executes</div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Why NX Exists (2004+)</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    <div className="font-mono bg-black p-2 rounded text-[8px] text-red-500">
                      <div>// Without NX (this level):</div>
                      <div className="text-yellow-500">CPU: "Stack has code? OK, execute!"</div>
                      <div className="text-green-500">Attacker: *spawns shell* GG EZ</div>
                      <div className="mt-2 text-blue-500">// With NX (modern systems):</div>
                      <div className="text-red-400">CPU: "Execute stack? SIGSEGV!"</div>
                      <div className="text-zinc-500">Attacker: *uses ROP instead*</div>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-green-400 mb-2">Real-World Worms</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">Code Red (2001)</span>: IIS overflow, 3723-byte shellcode</div>
                    <div><span className="text-yellow-400">Slammer (2003)</span>: MS-SQL, 376 bytes, 75K hosts in 10min</div>
                    <div><span className="text-yellow-400">Conficker (2008)</span>: Last major shellcode worm pre-DEP</div>
                    <div className="text-green-400 font-bold mt-2">All exploited executable stacks</div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-purple-400 mb-2">Current Status</h4>
                  <div className="text-[9px] font-mono text-zinc-400 space-y-1">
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
              <p className="text-[10px] text-zinc-400 leading-relaxed mb-4">
                ASLR randomizes libc.so base address (0xB7E00000 → 0xB7D5F000 → random per-process).
                Format string vulnerability (printf(user_input)) leaks stack memory containing libc pointers.
                Calculate base address, then derive all function addresses using constant offsets.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-[9px] text-zinc-600 mb-4">LIBC.SO MEMORY MAP (ASLR RANDOMIZED)</div>
                
                <div className="space-y-2">
                  <div className="border-2 border-orange-500 bg-orange-900/30 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-orange-400 font-bold text-[10px]">LEAKED ADDRESS (printf)</span>
                      <span className="text-[9px] text-zinc-500">Stack leak via %p</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(leakedAddr).toUpperCase()}</div>
                    <div className="text-[9px] text-orange-400 mt-1">
                      Format string: "%p.%p.%p.%p" → Leaked from stack
                    </div>
                  </div>
                  
                  <div className="border border-blue-500 bg-blue-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-blue-400 font-bold text-[10px]">LIBC_BASE (calculated)</span>
                      <span className="text-[9px] text-zinc-500">BASE = LEAKED - OFFSET</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(libcBase).toUpperCase()}</div>
                    <div className="text-[9px] text-zinc-400 mt-1">
                      Calculation: 0x{String(leakedAddr).toUpperCase()} - 0x{printfOffset.toString(16).toUpperCase()} = 0x{String(libcBase).toUpperCase()}
                    </div>
                  </div>
                  
                  <div className={`border ${systemAddr === 3085173136 ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-[10px] ${systemAddr === 3085173136 ? 'text-green-400' : 'text-zinc-400'}`}>system() function</span>
                      <span className="text-[9px] text-zinc-500">BASE + 0x40190</span>
                    </div>
                    <div className="text-white font-mono text-xs">{systemAddr} (0x{systemAddr.toString(16).toUpperCase()})</div>
                    <div className="text-[9px] text-zinc-400 mt-1">
                      Target for ret2libc attack (Level 34)
                    </div>
                  </div>
                  
                  <div className={`border ${String(binshAddr).toLowerCase().includes('b7f60a24') ? 'border-green-500 bg-green-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-[10px] ${String(binshAddr).toLowerCase().includes('b7f60a24') ? 'text-green-400' : 'text-zinc-400'}`}>/bin/sh string</span>
                      <span className="text-[9px] text-zinc-500">BASE + 0x160A24</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(binshAddr).toUpperCase()}</div>
                    <div className="text-[9px] text-zinc-400 mt-1">
                      Argument for system() call
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-[9px] text-zinc-500 mb-2">Memory Layout (Constant Offsets):</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-[8px] space-y-1">
                    <div className="text-zinc-400">libc.so @ 0x{String(libcBase).toUpperCase()} (BASE, randomized)</div>
                    <div className="text-zinc-400">  ├─ printf()  @ BASE + 0x49020</div>
                    <div className="text-zinc-400">  ├─ system()  @ BASE + 0x40190</div>
                    <div className="text-zinc-400">  └─ "/bin/sh" @ BASE + 0x160A24</div>
                    <div className="text-orange-400 mt-2">Offsets NEVER change → Leak one, find all!</div>
                  </div>
                </div>
              </div>
              
              <div className="w-80 border border-zinc-800 bg-zinc-900/30 p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-orange-400 mb-2">Attack Sequence</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    <div>1. Read LEAKED_ADDR (printf actual address)</div>
                    <div>2. Set PRINTF_OFFSET = 299040 (0x49020)</div>
                    <div>3. Calculate LIBC_BASE = LEAKED - OFFSET</div>
                    <div>4. Calculate SYSTEM_ADDR = BASE + 0x40190</div>
                    <div>5. Calculate BINSH_ADDR = BASE + 0x160A24</div>
                    <div>6. <span className="text-orange-400 font-bold">ASLR defeated via info leak!</span></div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Format String Vuln</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    <div className="font-mono bg-black p-2 rounded text-[8px] text-red-500">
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
                  <div className="text-[9px] text-zinc-400 space-y-1">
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
              <p className="text-[10px] text-zinc-400 leading-relaxed mb-4">
                GCC -fstack-protector inserts random canary value between local variables and control data.
                Function epilogue checks canary integrity → Corruption triggers __stack_chk_fail() → Abort.
                Bypass: Leak canary value (format string), preserve in overflow payload.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-[9px] text-zinc-600 mb-4">STACK FRAME WITH CANARY PROTECTION</div>
                
                <div className="space-y-2">
                  <div className="border border-yellow-500 bg-yellow-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-yellow-400 font-bold text-[10px]">LOCAL_BUFFER[64]</span>
                      <span className="text-[9px] text-zinc-500">EBP-68 to EBP-5</span>
                    </div>
                    <div className="text-white font-mono text-xs">
                      {payload.length > 0 ? `"${payload.substring(0, 32)}${payload.length > 32 ? '...' : ''}" (${payload.length} bytes)` : 'Empty buffer'}
                    </div>
                    <div className="text-[9px] text-yellow-400 mt-1">
                      Overflow source - gets(), strcpy() vulnerable
                    </div>
                  </div>
                  
                  <div className={`border-2 ${canaryValue === 0xDEADBEEF && savedCanary === 0xDEADBEEF ? 'border-green-500 bg-green-900/30' : 'border-red-500 bg-red-900/30'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-[10px] ${canaryValue === 0xDEADBEEF && savedCanary === 0xDEADBEEF ? 'text-green-400' : 'text-red-400'}`}>STACK_CANARY (4 bytes) 🔒</span>
                      <span className="text-[9px] text-zinc-500">EBP-4 (offset +{canaryOffset})</span>
                    </div>
                    <div className="text-white font-mono text-xs">
                      Original: 0x{canaryValue.toString(16).toUpperCase().padStart(8, '0')} | Preserved: 0x{savedCanary.toString(16).toUpperCase().padStart(8, '0')}
                    </div>
                    <div className={`text-[9px] mt-1 font-bold ${canaryValue === savedCanary && canaryValue === 0xDEADBEEF ? 'text-green-400' : 'text-red-400'}`}>
                      {canaryValue === savedCanary && canaryValue === 0xDEADBEEF ? '✓ PRESERVED - Exploit succeeds!' : '✗ MISMATCH - __stack_chk_fail() triggered!'}
                    </div>
                  </div>
                  
                  <div className="border border-purple-500 bg-purple-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-purple-400 font-bold text-[10px]">SAVED_EBP (4 bytes)</span>
                      <span className="text-[9px] text-zinc-500">EBP+0</span>
                    </div>
                    <div className="text-white font-mono text-xs">0xBFFFDC00 (can be overwritten)</div>
                    <div className="text-[9px] text-zinc-400 mt-1">Frame pointer - junk OK</div>
                  </div>
                  
                  <div className="border border-blue-500 bg-blue-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-blue-400 font-bold text-[10px]">SAVED_RET_ADDR (4 bytes)</span>
                      <span className="text-[9px] text-zinc-500">EBP+4</span>
                    </div>
                    <div className="text-white font-mono text-xs">0x{String(gameState.eip || '00000000').toUpperCase()}</div>
                    <div className="text-[9px] text-zinc-400 mt-1">Hijack target - only reached if canary valid</div>
                  </div>
                </div>
                
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-[9px] text-zinc-500 mb-2">Exploit Payload Structure:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-[8px] space-y-1">
                    <div className="text-zinc-400">['A' × 64 bytes] <span className="text-yellow-500">← Fill buffer to canary</span></div>
                    <div className="text-red-400">[0xDEADBEEF]    <span className="text-green-500">← PRESERVE CANARY (leaked via %p)</span></div>
                    <div className="text-zinc-400">['BBBB']        <span className="text-zinc-500">← Overwrite saved EBP (junk OK)</span></div>
                    <div className="text-blue-400">[target_addr]  <span className="text-green-500">← Overwrite RET (code execution)</span></div>
                  </div>
                </div>
              </div>
              
              <div className="w-80 border border-zinc-800 bg-zinc-900/30 p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-red-400 mb-2">Canary Validation</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    <div className="font-mono bg-black p-2 rounded text-[8px] text-green-500">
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
                  <div className="text-[9px] text-zinc-400 space-y-1">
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
                  <div className="text-[9px] text-zinc-400 space-y-1">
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
              <p className="text-[10px] text-zinc-400 leading-relaxed mb-4">
                NX+ASLR enabled → Shellcode injection impossible, hardcoded addresses fail.
                ROP chains existing code gadgets (instruction sequences ending in RET) to build arbitrary operations.
                Stack becomes instruction stream controlling execution flow through gadget addresses.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-[9px] text-zinc-600 mb-4">GADGET DATABASE & ROP CHAIN LAYOUT</div>
                
                <div className="space-y-2">
                  <div className={`border ${String(gadget1).toLowerCase().includes('80483aa') ? 'border-green-500 bg-green-900/30' : 'border-blue-500 bg-blue-900/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-[10px] ${String(gadget1).toLowerCase().includes('80483aa') ? 'text-green-400' : 'text-blue-400'}`}>GADGET 1: pop eax; ret</span>
                      <span className="text-[9px] text-zinc-500">0x080483aa</span>
                    </div>
                    <div className="text-white font-mono text-xs">Opcodes: 58 c3</div>
                    <div className="text-[9px] text-zinc-400 mt-1">
                      Loads immediate value into EAX register
                    </div>
                  </div>
                  
                  <div className={`border ${String(gadget2).toLowerCase().includes('80483b1') ? 'border-green-500 bg-green-900/30' : 'border-blue-500 bg-blue-900/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-[10px] ${String(gadget2).toLowerCase().includes('80483b1') ? 'text-green-400' : 'text-blue-400'}`}>GADGET 2: pop ebx; ret</span>
                      <span className="text-[9px] text-zinc-500">0x080483b1</span>
                    </div>
                    <div className="text-white font-mono text-xs">Opcodes: 5b c3</div>
                    <div className="text-[9px] text-zinc-400 mt-1">
                      Loads immediate value into EBX register
                    </div>
                  </div>
                  
                  <div className={`border ${String(gadget3).toLowerCase().includes('8048410') ? 'border-green-500 bg-green-900/30' : 'border-blue-500 bg-blue-900/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-[10px] ${String(gadget3).toLowerCase().includes('8048410') ? 'text-green-400' : 'text-blue-400'}`}>GADGET 3: mov [ebx], eax; ret</span>
                      <span className="text-[9px] text-zinc-500">0x08048410</span>
                    </div>
                    <div className="text-white font-mono text-xs">Opcodes: 89 03 c3</div>
                    <div className="text-[9px] text-zinc-400 mt-1">
                      Writes EAX value to memory pointed by EBX
                    </div>
                  </div>
                  
                  <div className="border border-yellow-500 bg-yellow-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-yellow-400 font-bold text-[10px]">ROP CHAIN STATUS</span>
                      <span className="text-[9px] text-zinc-500">Length: {ropChain.length} / {chainLength}</span>
                    </div>
                    <div className="text-white font-mono text-[8px]">
                      {ropChain.length > 0 ? ropChain.map((addr, i) => <div key={i}>→ {addr}</div>) : 'No gadgets in chain'}
                    </div>
                    <div className="text-[9px] text-yellow-400 mt-1">
                      {chainLength >= 3 && ropChain.length >= 3 ? '✓ Chain complete!' : 'Build chain: Add 3+ gadgets'}
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-[9px] text-zinc-500 mb-2">Stack Layout After Overflow:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-[8px] space-y-1">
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
              
              <div className="w-80 border border-zinc-800 bg-zinc-900/30 p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-blue-400 mb-2">ROP Execution Flow</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    <div className="font-mono bg-black p-2 rounded text-[8px] text-green-500">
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
                  <div className="text-[9px] text-zinc-400 space-y-1">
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
                  <div className="text-[9px] text-zinc-400 space-y-1">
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
              <p className="text-[10px] text-zinc-400 leading-relaxed mb-4">
                C++ object freed (delete ptr) → Memory returned to heap → Dangling pointer remains.
                Heap allocator reuses freed address for new object → Old pointer accesses new object's data.
                Hijack vtable pointer at offset 0 → Virtual function calls jump to attacker-controlled address.
              </p>
            </div>
            
            <div className="flex-1 flex gap-4">
              <div className="flex-1 border border-zinc-800 bg-black p-4">
                <div className="text-[9px] text-zinc-600 mb-4">HEAP MEMORY TIMELINE - OBJECT LIFECYCLE</div>
                
                <div className="space-y-2">
                  <div className="border border-green-500 bg-green-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-green-400 font-bold text-[10px]">1. ALLOCATION</span>
                      <span className="text-[9px] text-zinc-500">new Player()</span>
                    </div>
                    <div className="text-white font-mono text-xs">Address: 0x{String(freedObj).toUpperCase()}</div>
                    <div className="text-[9px] text-green-400 mt-1">
                      Object created: {objectSize} bytes, vtable → 0x08048000
                    </div>
                  </div>
                  
                  <div className="border border-orange-500 bg-orange-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-orange-400 font-bold text-[10px]">2. FREE</span>
                      <span className="text-[9px] text-zinc-500">delete ptr</span>
                    </div>
                    <div className="text-white font-mono text-xs">Dangling ptr: 0x{String(freedObj).toUpperCase()}</div>
                    <div className="text-[9px] text-orange-400 mt-1">
                      Memory released to heap, pointer NOT nulled!
                    </div>
                  </div>
                  
                  <div className={`border-2 ${String(newObj).toUpperCase() === String(freedObj).toUpperCase() && newObj !== '00000000' ? 'border-purple-500 bg-purple-900/30' : 'border-zinc-600 bg-zinc-800/20'} p-3 rounded`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`font-bold text-[10px] ${String(newObj).toUpperCase() === String(freedObj).toUpperCase() && newObj !== '00000000' ? 'text-purple-400' : 'text-zinc-400'}`}>3. REUSE (Heap Feng Shui)</span>
                      <span className="text-[9px] text-zinc-500">new FakeObject()</span>
                    </div>
                    <div className="text-white font-mono text-xs">New address: 0x{String(newObj).toUpperCase()}</div>
                    <div className={`text-[9px] mt-1 font-bold ${String(newObj).toUpperCase() === String(freedObj).toUpperCase() && newObj !== '00000000' ? 'text-purple-400' : 'text-red-400'}`}>
                      {String(newObj).toUpperCase() === String(freedObj).toUpperCase() && newObj !== '00000000' ? '✓ SAME ADDRESS - Type confusion achieved!' : '✗ Different address - Reuse failed'}
                    </div>
                  </div>
                  
                  <div className="border border-red-500 bg-red-900/20 p-3 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-red-400 font-bold text-[10px]">4. EXPLOIT (Vtable Hijack)</span>
                      <span className="text-[9px] text-zinc-500">{'ptr_A->render()'}</span>
                    </div>
                    <div className="text-white font-mono text-xs">Vtable: 0x{String(vtablePtr).toUpperCase()}</div>
                    <div className="text-[9px] text-red-400 mt-1">
                      Old pointer calls method → CPU reads hijacked vtable!
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 border-t border-zinc-800 pt-4">
                  <div className="text-[9px] text-zinc-500 mb-2">C++ Object Memory Layout:</div>
                  <div className="font-mono bg-zinc-900 p-3 rounded text-[8px] space-y-1">
                    <div className="text-zinc-400">Object @ 0x{String(newObj).toUpperCase()}:</div>
                    <div className="text-purple-400">  [+0x00] vtable_ptr → 0x{String(vtablePtr).toUpperCase()}</div>
                    <div className="text-zinc-400">  [+0x04] member data...</div>
                    <div className="text-orange-400 mt-2">Virtual call: MOV EAX, [this] → CALL [EAX]</div>
                    <div className="text-red-500">Result: Jump to 0x{String(vtablePtr).toUpperCase()}!</div>
                  </div>
                </div>
              </div>
              
              <div className="w-80 border border-zinc-800 bg-zinc-900/30 p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-purple-400 mb-2">Heap Objects</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    {heapObjs.map((obj, i) => (
                      <div key={i} className={`font-mono bg-black p-2 rounded text-[8px] ${obj.active ? 'text-green-500' : 'text-red-500'}`}>
                        <div>{obj.id}: {obj.size} bytes</div>
                        <div>Status: {obj.active ? 'ACTIVE' : 'FREED'}</div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-red-400 mb-2">Real-World UAF</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
                    <div><span className="text-yellow-400">2010</span>: IE Aurora (CVE-2010-0249)</div>
                    <div><span className="text-yellow-400">2015</span>: Flash ByteArray (CVE-2015-5119)</div>
                    <div><span className="text-yellow-400">2017</span>: Chrome V8 (CVE-2017-5070)</div>
                    <div><span className="text-yellow-400">2021</span>: Linux Netfilter (CVE-2021-22555)</div>
                    <div className="text-red-400 font-bold mt-2">Vtable hijack → Code execution!</div>
                  </div>
                </div>
                
                <div className="border-t border-zinc-800 pt-3">
                  <h4 className="text-xs font-bold text-green-400 mb-2">Mitigation</h4>
                  <div className="text-[9px] text-zinc-400 space-y-1">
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
                          <div className="text-[9px] text-zinc-400">0x00400000</div>
                          <div className="text-[9px] text-zinc-500">Read/Exec Only</div>
                      </div>
                  </div>

                  {/* .data (Globals) - The Static Pointer lives here */}
                  <div className="w-full bg-blue-900/40 border-t border-blue-500/50 absolute bottom-[20%] h-[5%] hover:bg-blue-500/20 transition-colors group cursor-help">
                      <div className="absolute left-full ml-2 top-0 text-blue-400 w-48 hidden group-hover:block z-50 bg-black border border-blue-900 p-2">
                          <div className="font-bold">.data (Globals)</div>
                          <div className="text-[9px] text-zinc-400">0x00410000</div>
                          <div className="text-[9px] text-zinc-500">Static Variables</div>
                          <div className="mt-1 text-[9px] text-white">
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
                          <div className="text-[9px] text-zinc-400">0x{gameState.baseAddress}</div>
                          <div className="text-[9px] text-zinc-500">Player Object, Inventory</div>
                          <div className="mt-1 text-[9px] text-white animate-pulse">
                              * Address changes on restart!
                          </div>
                      </div>
                  </div>

                  {/* Stack */}
                  <div className="w-full bg-purple-900/40 border-b border-purple-500/50 absolute top-[10%] h-[15%] group cursor-help">
                      <div className="absolute left-full ml-2 top-0 text-purple-400 w-32 hidden group-hover:block z-50">
                          <div className="font-bold">Stack</div>
                          <div className="text-[9px] text-zinc-400">0xBFFF0000</div>
                          <div className="text-[9px] text-zinc-500">Local Vars, Ret Addr</div>
                      </div>
                  </div>

                  {/* Kernel */}
                  <div className="w-full bg-red-900/40 border-b border-red-500/50 absolute top-0 h-[5%] group cursor-help">
                      <div className="absolute left-full ml-2 top-0 text-red-500 w-32 hidden group-hover:block z-50">
                          <div className="font-bold">Kernel Space</div>
                          <div className="text-[9px] text-zinc-400">0xC0000000</div>
                          <div className="text-[9px] text-zinc-500">Ring 0 Access Only</div>
                      </div>
                  </div>
              </div>

              {/* Explainer Panel */}
              <div className="flex-1 flex flex-col gap-4">
                  <div className="border border-zinc-800 bg-zinc-900/30 p-4 rounded">
                      <h3 className="text-sm font-bold text-white mb-2 uppercase tracking-widest">Virtual Address Space (4GB)</h3>
                      <p className="text-[10px] text-zinc-400 leading-relaxed">
                          This map represents the memory layout of the game process. Understanding where data lives is crucial for finding it.
                      </p>
                      
                      <div className="mt-4 grid grid-cols-2 gap-4">
                          <div className="bg-blue-900/10 p-2 border-l-2 border-blue-500">
                              <div className="font-bold text-blue-400">Static (.data)</div>
                              <div className="text-[9px] text-zinc-500">Fixed Address. Never moves. Use this as your anchor.</div>
                          </div>
                          <div className="bg-yellow-900/10 p-2 border-l-2 border-yellow-500">
                              <div className="font-bold text-yellow-400">Dynamic (Heap)</div>
                              <div className="text-[9px] text-zinc-500">Created at runtime. Moves every launch (ASLR).</div>
                          </div>
                      </div>
                  </div>

                  {/* Pointer Logic Visualizer */}
                  <div className="flex-1 border border-zinc-800 bg-black relative p-4 flex flex-col items-center justify-center">
                      <div className="text-[9px] text-zinc-600 absolute top-2 left-2">POINTER_RESOLUTION_LOGIC</div>
                      
                      <div className="flex items-center gap-4">
                          <div className="text-center">
                              <div className="w-24 h-12 border border-blue-500 bg-blue-900/20 flex items-center justify-center text-blue-400 font-bold mb-1">
                                  0x00410000
                              </div>
                              <div className="text-[9px] text-zinc-500">Static Pointer</div>
                          </div>

                          <div className="w-16 h-0.5 bg-zinc-600 relative">
                              <div className="absolute right-0 -top-1.5 w-0 h-0 border-t-4 border-b-4 border-l-8 border-t-transparent border-b-transparent border-l-zinc-600"></div>
                              <div className="absolute -top-4 w-full text-center text-[9px] text-green-500">Points To</div>
                          </div>

                          <div className="text-center">
                              <div className="w-24 h-12 border border-yellow-500 bg-yellow-900/20 flex items-center justify-center text-yellow-400 font-bold mb-1">
                                  0x{gameState.baseAddress}
                              </div>
                              <div className="text-[9px] text-zinc-500">Player Base</div>
                          </div>

                          <div className="w-8 h-0.5 bg-zinc-600 relative"></div>

                          <div className="text-center">
                              <div className="w-24 h-12 border border-green-500 bg-green-900/20 flex items-center justify-center text-green-400 font-bold mb-1">
                                  {gameState.health}
                              </div>
                              <div className="text-[9px] text-zinc-500">+ Offset 0x10</div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      );
  };

  return (
    <div className="flex flex-col h-full bg-[#050505] border border-zinc-900 rounded-lg overflow-hidden font-mono text-[10px] relative">
      <div className="absolute inset-0 pointer-events-none z-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_2px,3px_100%]"></div>

      {/* Tab Header */}
      <div className="flex bg-black border-b border-zinc-800 overflow-x-auto custom-scrollbar no-scrollbar z-10">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => onUpdateTab(t.id)}
            className={`px-6 py-3 border-r border-zinc-900 whitespace-nowrap transition-all uppercase font-black tracking-widest relative overflow-hidden group ${gameState.monitorTab === t.id ? 'bg-zinc-900 text-green-500' : 'text-zinc-600 hover:text-zinc-300'}`}
          >
            {gameState.monitorTab === t.id && <div className="absolute top-0 left-0 w-full h-0.5 bg-green-500 shadow-[0_0_10px_#22c55e]"></div>}
            {t.id === 'watchdog' ? <span className="text-red-900 group-hover:text-red-600">👁 {t.label}</span> : t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 p-6 overflow-auto bg-black custom-scrollbar z-10">
        
        {/* OVERVIEW TAB */}
        {(gameState.monitorTab === 'overview' || gameState.monitorTab === undefined) && (
          <div className="space-y-8 animate-fade-in">
             <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                    <h4 className="text-zinc-500 uppercase font-black tracking-[0.2em] mb-4 text-[9px]">Protection Rings</h4>
                    <div className="space-y-2">
                        {['ASLR', 'DEP/NX', 'Canary'].map((p, i) => {
                            const active = i === 0 ? protections.aslr : (i === 1 ? protections.nx : protections.canary);
                            return (
                                <div key={p} className="flex justify-between items-center border-b border-zinc-900 pb-1">
                                    <span className="text-zinc-400 font-bold">{p}</span>
                                    <span className={`text-[9px] px-2 rounded ${active ? 'bg-green-900/20 text-green-500 border border-green-900' : 'bg-red-900/10 text-red-700 border border-red-900/20'}`}>
                                        {active ? 'ENABLED' : 'DISABLED'}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                 </div>
                 <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded flex flex-col items-center justify-center">
                    <div className="w-24 h-24 rounded-full border-4 border-zinc-800 flex items-center justify-center relative">
                        <div className={`absolute inset-0 rounded-full border-4 border-t-transparent animate-spin ${protections.kernel ? 'border-red-500' : 'border-blue-500'}`}></div>
                        <div className="text-center">
                            <div className="text-[20px] font-black text-zinc-200">{protections.kernel ? '0' : '3'}</div>
                            <div className="text-[7px] text-zinc-500 uppercase tracking-widest">RING LVL</div>
                        </div>
                    </div>
                 </div>
             </div>
          </div>
        )}

        {/* CLASS DUMP / STRUCT TAB */}
        {gameState.monitorTab === 'struct' && (
          <div className="space-y-4 animate-fade-in">
            <div className="border border-zinc-800 bg-zinc-900/30 p-4 rounded">
              <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-widest">Player Object Structure</h3>
              <div className="font-mono text-xs space-y-2">
                <div className="grid grid-cols-3 gap-4 text-[9px] text-zinc-600 uppercase font-bold border-b border-zinc-800 pb-2">
                  <div>Offset</div>
                  <div>Field</div>
                  <div>Current Value</div>
                </div>
                
                {[
                  { offset: '0x00', field: 'level', value: gameState.level, type: 'int' },
                  { offset: '0x10', field: 'health', value: gameState.health, type: 'int' },
                  { offset: '0x1C', field: 'ammo', value: gameState.ammo, type: 'int' },
                  { offset: '0x44', field: 'playerX', value: gameState.playerX.toFixed(2), type: 'float' },
                  { offset: '0x48', field: 'playerY', value: gameState.playerY.toFixed(2), type: 'float' },
                  { offset: '0x50', field: 'score', value: gameState.score, type: 'int' },
                  { offset: '0x54', field: 'gameTick', value: gameState.gameTick, type: 'int' },
                  { offset: '0x30', field: 'isAdmin', value: gameState.isAdmin ? 'TRUE' : 'FALSE', type: 'bool' },
                ].map((item, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-4 py-2 border-b border-zinc-900/50 hover:bg-zinc-900/40">
                    <div className="text-green-500 font-bold">{item.offset}</div>
                    <div className="text-blue-400">{item.field}</div>
                    <div className="text-white font-bold">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="border border-zinc-800 bg-zinc-900/30 p-4 rounded">
              <h4 className="text-xs font-bold text-zinc-400 mb-2 uppercase">Usage</h4>
              <p className="text-[10px] text-zinc-500 leading-relaxed">
                This view shows the memory structure of the Player object. Each field has a fixed offset from the base address (0x{gameState.baseAddress}). 
                Use the Memory Scanner to find these values and modify them.
              </p>
            </div>
          </div>
        )}

        {/* MEMORY MAP (THE ARCHITECT'S VIEW) */}
        {gameState.monitorTab === 'memory_map' && renderMemoryMap()}

        {/* WATCHDOG (EASTER EGG) TAB */}
        {gameState.monitorTab === 'watchdog' && (
            <div className="h-full flex flex-col items-center justify-center text-red-700 bg-red-950/10 border border-red-900/30 p-8 text-center space-y-6">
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
                <div className="text-[9px] text-red-500 italic">
                    "We can see you scrolling. Get back to work."
                </div>
            </div>
        )}

        {/* HANDLES VIEWER (For Side Quest 21: Keyfiles) */}
        {gameState.monitorTab === 'handles' && (
            <div className="h-full flex flex-col">
                <div className="mb-4 flex justify-between items-end">
                    <h4 className="text-zinc-500 uppercase font-black tracking-[0.4em]">Open Handles</h4>
                    <div className="text-[9px] text-zinc-600">PID: {gameState.isArchiveOpen ? '9920 (Archive)' : '4120 (Main)'}</div>
                </div>
                <div className="flex-1 border border-zinc-800 bg-zinc-900/20 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-zinc-900 text-zinc-500 border-b border-zinc-800">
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
                <div className="mt-2 text-[9px] text-zinc-500">
                    * Handles grant access to system resources. Inspecting file handles reveals accessed paths.
                </div>
            </div>
        )}

        {/* CONSTRAINT SOLVER TAB */}
        {gameState.monitorTab === 'solver' && (
          <div className="h-full flex flex-col space-y-4">
            <div className="mb-2 flex justify-between items-end">
              <h4 className="text-zinc-500 uppercase font-black tracking-[0.4em]">Constraint Solver</h4>
              <div className="text-[9px] text-zinc-600">Level {gameState.level} Analysis</div>
            </div>
            
            {gameState.level === 14 && (
              <div className="space-y-3">
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Integrity Chain Constraints</h5>
                  <div className="space-y-2 font-mono text-[9px]">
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
                <div className="text-[9px] text-zinc-500 italic">
                  Atomic validation: All constraints must be satisfied simultaneously.
                </div>
              </div>
            )}
            
            {gameState.level === 21 && (
              <div className="space-y-3">
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">XOR Key Reconstruction</h5>
                  <div className="space-y-2 font-mono text-[9px]">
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
                <div className="text-[9px] text-zinc-500 italic">
                  XOR is self-inverse: A ⊕ B = C → C ⊕ B = A
                </div>
              </div>
            )}
            
            {gameState.level === 22 && (
              <div className="space-y-3">
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">License Validation Pipeline</h5>
                  <div className="space-y-2 font-mono text-[9px]">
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
                <div className="text-[9px] text-zinc-500 italic">
                  All stages must pass atomically for license activation.
                </div>
              </div>
            )}
            
            {gameState.level === 23 && (
              <div className="space-y-3">
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Serial Key Constraints</h5>
                  <div className="space-y-2 font-mono text-[9px]">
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
                <div className="text-[9px] text-zinc-500 italic">
                  Example valid key: M5#J (Try: POS0=M, POS1=5, POS2=#, POS3=J)
                </div>
              </div>
            )}
            
            {gameState.level === 24 && (
              <div className="space-y-3">
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">CRC32 Integrity Validation</h5>
                  <div className="space-y-2 font-mono text-[9px]">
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
                      <span className={gameState.health > 100 ? 'text-green-500' : 'text-zinc-500'}>
                        {gameState.health > 100 ? `✓ YES (${gameState.health})` : '○ NO (100)'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-[9px] text-zinc-500 italic">
                  CRC32 polynomial: 0xEDB88320 (IEEE 802.3). Bypass all checks before modifying memory.
                </div>
              </div>
            )}
            
            {gameState.level === 25 && (
              <div className="space-y-3">
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Buffer Overflow Exploitation</h5>
                  <div className="space-y-2 font-mono text-[9px]">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">Buffer Size</span>
                      <span className="text-white">{gameState.health || 16} bytes</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">Overflow Offset</span>
                      <span className={gameState.sortValue3 >= 20 ? 'text-green-500' : 'text-red-500'}>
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
                      <span className={gameState.esp === 0x41414141 ? 'text-green-500 font-bold' : 'text-zinc-500'}>
                        0x{(gameState.esp || 0x00401020).toString(16).toUpperCase().padStart(8, '0')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Total Crashes</span>
                      <span className={gameState.score > 0 ? 'text-red-500' : 'text-zinc-500'}>
                        {gameState.score || 0}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-red-900/10 border border-red-900/30 rounded">
                  <div className="text-[9px] text-red-500 font-bold mb-2">EXPLOITATION FORMULA</div>
                  <div className="text-[8px] font-mono text-zinc-400 space-y-1">
                    <div>payload = buffer_padding[16]</div>
                    <div>        + canary_bypass[4]</div>
                    <div>        + saved_ebp[4]</div>
                    <div>        + new_eip[4]  ← 0x41414141</div>
                    <div className="mt-2 text-zinc-500">Total: 28 bytes to full control</div>
                  </div>
                </div>
                <div className="text-[9px] text-zinc-500 italic">
                  Use Fuzzing Chaos Engine to discover precise offset. Target: offset 24-27 for EIP overwrite.
                </div>
              </div>
            )}
            
            {gameState.level === 26 && (
              <div className="space-y-3">
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">RDTSC Timing Validation</h5>
                  <div className="space-y-2 font-mono text-[9px]">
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
                        {gameState.sortValue2 || 1000} cycles {gameState.sortValue2 === 1000 ? '✓' : '⚠'}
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
                  <div className="text-[9px] text-blue-500 font-bold mb-2">RDTSC BYPASS FORMULA</div>
                  <div className="text-[8px] font-mono text-zinc-400 space-y-1">
                    <div>1. Set CPU_CYCLES &lt; 1000 (avoid detection)</div>
                    <div>2. Keep THRESHOLD_VALUE = 1000 (expected)</div>
                    <div>3. Set DEBUG_DETECTED = 0 (clear flag)</div>
                    <div>4. Set ADMIN_ACCESS = 1 (grant privilege)</div>
                    <div className="mt-2 text-zinc-500">Normal execution: 50-500 cycles. Debugger: 100,000+ cycles.</div>
                  </div>
                </div>
                <div className="text-[9px] text-zinc-500 italic">
                  RDTSC instruction (0x0F31) reads CPU Time-Stamp Counter into EDX:EAX. Context switches expose debugger presence.
                </div>
              </div>
            )}
            
            {gameState.level === 27 && (
              <div className="space-y-3">
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Defense-in-Depth Layers</h5>
                  <div className="space-y-2 font-mono text-[9px]">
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
                      <span className={gameState.health > 9000 ? 'text-green-500 font-bold' : 'text-zinc-500'}>
                        {gameState.health > 9000 ? `✓ MODIFIED (${gameState.health.toLocaleString()})` : `○ ${gameState.health}`}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-red-900/10 border border-red-900/30 rounded">
                  <div className="text-[9px] text-red-500 font-bold mb-2">COORDINATED ATTACK SEQUENCE</div>
                  <div className="text-[8px] font-mono text-zinc-400 space-y-1">
                    <div>1. INTEGRITY_WATCHDOG = 0 (disable CRC scanner)</div>
                    <div>2. ANTI_DEBUG_MONITOR = false (bypass detection)</div>
                    <div>3. OBFUSCATION_LEVEL = 0 (deobfuscate VM)</div>
                    <div>4. HEARTBEAT_VALIDATOR = 1 (forge auth token)</div>
                    <div>5. BALANCE &gt; 9000 (execute payload)</div>
                    <div className="mt-2 text-zinc-500">All layers must be breached before payload. Attack in sequence.</div>
                  </div>
                </div>
                <div className="text-[9px] text-zinc-500 italic">
                  VMProtect + Themida + Denuvo architecture. Defense-in-depth requires multi-vector coordinated attack.
                </div>
              </div>
            )}
            
            {gameState.level === 28 && (
              <div className="space-y-3">
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">ASLR Bypass - Base+Offset</h5>
                  <div className="space-y-2 font-mono text-[9px]">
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
                      <span className={gameState.health > 0x400000 && gameState.health < 0x800000 ? 'text-green-500' : 'text-zinc-500'}>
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
                  <div className="text-[9px] text-blue-500 font-bold mb-2">ASLR BYPASS SEQUENCE</div>
                  <div className="text-[8px] font-mono text-zinc-400 space-y-1">
                    <div>1. Leak MODULE_BASE (change pointer from 123456)</div>
                    <div>2. Set STATIC_OFFSET (0x1000-0xFFFF, e.g., 0x1234)</div>
                    <div>3. TARGET_ADDRESS auto-computes (BASE+OFFSET)</div>
                    <div>4. Set ASLR_BYPASSED = true (verify calculation)</div>
                    <div className="mt-2 text-zinc-500">Info leak → Offset calculation → Target resolution</div>
                  </div>
                </div>
                <div className="text-[9px] text-zinc-500 italic">
                  Modern exploit: Information disclosure + Base-relative addressing. ASLR randomizes base, offsets remain constant.
                </div>
              </div>
            )}
            
            {gameState.level === 29 && (
              <div className="space-y-3">
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Automated Exploitation Pipeline</h5>
                  <div className="space-y-2 font-mono text-[9px]">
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
                      <span className={gameState.isAdmin ? 'text-green-500 font-bold' : 'text-zinc-500'}>
                        {gameState.isAdmin ? 'TRUE ✓' : 'FALSE ○'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-purple-900/10 border border-purple-900/30 rounded">
                  <div className="text-[9px] text-purple-500 font-bold mb-2">SCRIPTED AUTOMATION SEQUENCE</div>
                  <div className="text-[8px] font-mono text-zinc-400 space-y-1">
                    <div>1. Set SCAN_PATTERN = 3735928559 (0xDEADBEEF)</div>
                    <div>2. Set MATCH_COUNT ≥ 5 (pattern matches found)</div>
                    <div>3. Set PATCH_SEQUENCE ≥ 10 (patches applied)</div>
                    <div>4. Set WATCHDOG_BYPASSED = false (disable restore)</div>
                    <div>5. AUTOMATION_COMPLETE auto-sets to true</div>
                    <div className="mt-2 text-zinc-500">Cheat Engine Lua / Frida / GDB Python automation</div>
                  </div>
                </div>
                <div className="text-[9px] text-zinc-500 italic">
                  Pattern scan → Match validation → Batch patching → Watchdog bypass → Script execution complete
                </div>
              </div>
            )}
            
            {gameState.level === 30 && (
              <div className="space-y-3">
                <div className="p-3 bg-red-900/20 border-2 border-red-600/50 rounded">
                  <h5 className="text-xs font-bold text-red-400 mb-2 text-center">◈ BOSS FIGHT: THE ARCHITECT ◈</h5>
                  <div className="text-[8px] text-red-300 text-center mb-2">Seven Defenses - Coordinated Attack Required</div>
                </div>
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Multi-Vector Defense Status</h5>
                  <div className="space-y-2 font-mono text-[9px]">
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
                      <span className={gameState.health > 9000 ? 'text-green-500 font-bold' : 'text-zinc-500'}>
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
                  <div className="text-[9px] text-red-500 font-bold mb-2">◈ BOSS FIGHT SEQUENCE ◈</div>
                  <div className="text-[8px] font-mono text-zinc-400 space-y-1">
                    <div>[1] Leak MODULE_BASE ≠ 123456 (ASLR bypass)</div>
                    <div>[2] Set CPU_CYCLES &lt; 1000 (RDTSC defeat)</div>
                    <div>[3] Set WATCHDOG = 0 (integrity disable)</div>
                    <div>[4] Set SCRIPT_ITERATIONS ≥ 5 (automation)</div>
                    <div>[5] Set PAYLOAD_VALUE &gt; 9000 (exploit)</div>
                    <div>[6] Set DEBUG_DETECTED = false (anti-debug)</div>
                    <div>[7] Set ADMIN_ACCESS = true (privilege)</div>
                    <div className="mt-2 text-red-400 font-bold">ALL SEVEN MUST SUCCEED SIMULTANEOUSLY</div>
                  </div>
                </div>
                <div className="text-[9px] text-zinc-500 italic text-center">
                  ◈ Act 1 Boss Fight (Levels 1-30 Finale) - Levels 31-45 await beyond ◈
                </div>
              </div>
            )}
            
            {gameState.level === 31 && (
              <div className="space-y-3">
                <div className="p-3 bg-blue-900/20 border-2 border-blue-600/50 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-2 text-center">ACT 2 OPENER: STACK CANARY BYPASS</h5>
                  <div className="text-[8px] text-blue-300 text-center mb-2">Precision Overflow - Seven-Stage Exploitation</div>
                </div>
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-blue-400 mb-3">Stack Layout Analysis</h5>
                  <div className="space-y-2 font-mono text-[9px]">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[1] BUFFER_SIZE</span>
                      <span className={gameState.sortValue1 === 16 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 || 0} bytes {gameState.sortValue1 === 16 ? '✓' : '✗ Need 16'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[2] OVERFLOW_LENGTH</span>
                      <span className={gameState.sortValue2 === 28 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 || 0} total {gameState.sortValue2 === 28 ? '✓' : '✗ Need 28'}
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
                      <span className="text-zinc-400">[6] CANARY_INTACT</span>
                      <span className={!gameState.debugDetected ? 'text-green-500' : 'text-red-500'}>
                        {gameState.debugDetected ? 'CORRUPTED' : 'INTACT'} {!gameState.debugDetected ? '✓' : '✗'}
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
                  <div className="text-[9px] text-blue-500 font-bold mb-2">PRECISION OVERFLOW SEQUENCE</div>
                  <div className="text-[8px] font-mono text-zinc-400 space-y-1">
                    <div>[1] Set BUFFER_SIZE = 16 (sortValue1)</div>
                    <div>[2] Calculate OVERFLOW_LENGTH = 28 (sortValue2)</div>
                    <div>[3] Preserve CANARY = 0xDEADBEEF (sortValue3 = 3735928559 decimal)</div>
                    <div>[4] Preserve SAVED_EBP = 0xBFFFDC00 (health = 3221216256 decimal)</div>
                    <div>[5] Hijack RETURN_ADDR = 08049666 (pointerChainBase hex string)</div>
                    <div>[6] Verify CANARY_INTACT = false (debugDetected, auto-set when canary valid)</div>
                    <div>[7] Trigger EXPLOIT_SUCCESS = true (isAdmin, auto-set when all valid)</div>
                    <div className="mt-2 text-blue-400 font-bold">Stack Layout: [16 BUFFER] + [4 CANARY] + [4 EBP] + [4 RET] = 28 bytes total</div>
                  </div>
                </div>
                <div className="text-[9px] text-zinc-500 italic text-center">
                  ACT 2: Advanced Exploitation - Canary Bypass, ROP Chains, Heap Feng Shui Ahead
                </div>
              </div>
            )}
            
            {gameState.level === 32 && (
              <div className="space-y-3">
                <div className="p-3 bg-amber-900/20 border-2 border-amber-600/50 rounded">
                  <h5 className="text-xs font-bold text-amber-400 mb-2 text-center">EIP HIJACKING: RETURN ADDRESS OVERWRITE</h5>
                  <div className="text-[8px] text-amber-300 text-center mb-2">Classic Stack Smashing - Five-Stage Exploitation</div>
                </div>
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-amber-400 mb-3">Stack Offset Analysis</h5>
                  <div className="space-y-2 font-mono text-[9px]">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[1] BUFFER_SIZE</span>
                      <span className={gameState.sortValue1 === 72 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 || 0} bytes {gameState.sortValue1 === 72 ? '✓' : '✗ Need 72'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[2] PAYLOAD_LENGTH</span>
                      <span className={gameState.sortValue2 === 76 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 || 0} total {gameState.sortValue2 === 76 ? '✓' : '✗ Need 76'}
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
                  <div className="text-[9px] text-amber-500 font-bold mb-2">RETURN ADDRESS OVERWRITE SEQUENCE</div>
                  <div className="text-[8px] font-mono text-zinc-400 space-y-1">
                    <div>[1] Set BUFFER_SIZE = 72 (sortValue1, local buffer allocation)</div>
                    <div>[2] Calculate PAYLOAD_LENGTH = 76 (sortValue2, 72 buffer + 4 EBP + 4 RET)</div>
                    <div>[3] SAVED_EBP = any value (health, can be junk like 0xBFFFE000 = 3221209088)</div>
                    <div>[4] Hijack RETURN_ADDR = 080491a2 (eip hex string, win function at offset +76)</div>
                    <div>[5] Verify OVERFLOW_VALID = false (debugDetected, auto-set when length valid)</div>
                    <div>[6] Trigger EXPLOIT_SUCCESS = true (isAdmin, auto-set when RET correct)</div>
                    <div className="mt-2 text-amber-400 font-bold">Stack Layout: [72 BUFFER] + [4 EBP] + [4 RET at offset +76] = 76 bytes total</div>
                  </div>
                </div>
                <div className="text-[9px] text-zinc-500 italic text-center">
                  Classic EIP Control - Morris Worm (1988) → Aleph One (1996) → Modern Exploitation
                </div>
              </div>
            )}
            
            {gameState.level === 33 && (
              <div className="space-y-3">
                <div className="p-3 bg-yellow-900/20 border-2 border-yellow-600/50 rounded">
                  <h5 className="text-xs font-bold text-yellow-400 mb-2 text-center">SHELLCODE INJECTION: EXECUTABLE STACK</h5>
                  <div className="text-[8px] text-yellow-300 text-center mb-2">NX DISABLED - Seven-Stage Arbitrary Code Execution</div>
                </div>
                <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded">
                  <h5 className="text-xs font-bold text-yellow-400 mb-3">Shellcode Execution Analysis</h5>
                  <div className="space-y-2 font-mono text-[9px]">
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[1] BUFFER_SIZE</span>
                      <span className={gameState.sortValue1 === 128 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue1 || 0} bytes {gameState.sortValue1 === 128 ? '✓' : '✗ Need 128'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1">
                      <span className="text-zinc-400">[2] SHELLCODE_LENGTH</span>
                      <span className={gameState.sortValue2 === 9 ? 'text-green-500' : 'text-red-500'}>
                        {gameState.sortValue2 || 0} bytes {gameState.sortValue2 === 9 ? '✓' : '✗ Need 9'}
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
                      <span className="text-zinc-400">[6] NX_DISABLED</span>
                      <span className={!gameState.debugDetected ? 'text-green-500 font-bold' : 'text-red-500'}>
                        {gameState.debugDetected ? 'FALSE (NX ON)' : 'TRUE (STACK EXEC)'} {!gameState.debugDetected ? '✓' : '✗'}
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
                  <div className="text-[9px] text-yellow-500 font-bold mb-2">SHELLCODE INJECTION SEQUENCE</div>
                  <div className="text-[8px] font-mono text-zinc-400 space-y-1">
                    <div>[1] Set BUFFER_SIZE = 128 (sortValue1, RWX stack allocation)</div>
                    <div>[2] Set SHELLCODE_LENGTH = 9 (sortValue2, byte count for "SHELLCODE")</div>
                    <div>[3] Read BUFFER_BASE from Memory Scanner (baseAddress, randomized by ASLR)</div>
                    <div>[4] Inject SHELLCODE_PAYLOAD = "SHELLCODE" (payload field, simulates opcodes)</div>
                    <div>[5] Set RETURN_ADDR = BUFFER_BASE value (eip hex string, redirect to shellcode)</div>
                    <div>[6] Verify NX_DISABLED = false (debugDetected, confirms executable stack)</div>
                    <div>[7] Trigger EXPLOIT_SUCCESS = true (isAdmin, shellcode executing)</div>
                    <div className="mt-2 text-yellow-400 font-bold">Real shellcode: \\x31\\xc0\\x50\\x68//sh\\x68/bin\\x89\\xe3... (25 bytes execve)</div>
                  </div>
                </div>
                <div className="text-[9px] text-zinc-500 italic text-center">
                  Arbitrary Code Execution - Code Red (2001) → Slammer (2003) → Modern DEP/NX Defenses
                </div>
              </div>
            )}
            
            {![14, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33].includes(gameState.level) && (
              <div className="h-full flex items-center justify-center text-zinc-600">
                <div className="text-center space-y-2">
                  <div className="text-2xl">⚙️</div>
                  <div className="text-xs uppercase tracking-widest">No Constraints</div>
                  <div className="text-[9px]">Solver available for levels 14, 21-33</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VISUAL NETWORK GRAPH */}
        {gameState.monitorTab === 'network' && (
          <div className="h-full flex flex-col relative">
             <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #22c55e 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
             
             <div className="flex justify-between items-end mb-4 z-10">
                <h4 className="text-zinc-500 uppercase font-black tracking-[0.4em]">Network Topology</h4>
                
                {/* Traffic Graph */}
                <div className="flex items-end gap-0.5 h-8">
                    {trafficHistory.map((h, i) => (
                        <div key={i} className="w-1 bg-green-500/50" style={{ height: `${h}%` }}></div>
                    ))}
                </div>
             </div>
             
             {editingPacket && (
               <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-8">
                  <div className="bg-[#050505] border border-green-500 p-1 w-full max-w-lg shadow-[0_0_50px_rgba(0,255,0,0.1)]">
                     <div className="border border-green-900/50 p-6">
                        <h3 className="text-green-500 font-black uppercase tracking-widest mb-6 glitch-text">Modify Payload</h3>
                        <div className="space-y-4">
                            <div className="bg-zinc-900/50 p-2 border border-zinc-800 text-zinc-400 font-mono text-[9px]">
                                TCP HEADER: {editingPacket.source} -&gt; {editingPacket.destination}
                            </div>
                            <textarea 
                                value={packetEditBuffer} 
                                onChange={(e) => setPacketEditBuffer(e.target.value)}
                                className="w-full h-32 bg-black border border-zinc-800 p-4 text-green-400 font-mono text-xs focus:border-green-500 outline-none shadow-inner"
                                spellCheck={false}
                            />
                            <div className="flex justify-end gap-3 pt-4">
                                <button onClick={() => setEditingPacket(null)} className="px-6 py-2 text-[10px] bg-zinc-900 text-zinc-500 hover:text-white transition-colors">ABORT</button>
                                <button onClick={savePacket} className="px-6 py-2 text-[10px] bg-green-600 text-black font-black uppercase hover:bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.4)]">INJECT</button>
                            </div>
                        </div>
                     </div>
                  </div>
               </div>
             )}

             <div className="flex-1 bg-black border border-zinc-800 rounded relative overflow-hidden shadow-inner">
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
                    <span className="text-[6px] text-zinc-500 font-bold">WAN</span>
                    <span className="text-[5px] text-zinc-700">0.0.0.0</span>
                 </div>
                 
                 <div className="absolute top-1/2 right-8 -translate-y-1/2 w-12 h-12 border border-blue-900 bg-blue-900/20 rounded-full flex flex-col items-center justify-center z-10 shadow-[0_0_15px_rgba(30,58,138,0.4)]">
                    <span className="text-[6px] text-blue-400 font-bold">LOCALHOST</span>
                    <span className="text-[5px] text-blue-600">127.0.0.1</span>
                 </div>

                 {/* Interactable Packets */}
                 {gameState.packets.map((p, idx) => {
                     const pos = (Date.now() / 20 + idx * 100) % 80 + 10; 
                     return (
                        <div 
                           key={p.id}
                           onClick={() => handlePacketEdit(p)}
                           className={`absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded border cursor-pointer hover:scale-125 transition-transform z-20 flex items-center justify-center shadow-[0_0_10px_currentColor] group ${p.isMalicious ? 'border-red-500 bg-red-900/80 text-red-500' : 'border-blue-500 bg-blue-900/80 text-blue-500'}`}
                           style={{ left: `${pos}%` }}
                        >
                           <span className="text-[6px] font-black">{p.type}</span>
                           <div className="absolute -bottom-4 bg-black border border-zinc-700 text-white text-[8px] px-1 opacity-0 group-hover:opacity-100 whitespace-nowrap z-30 pointer-events-none">
                              Payload: {p.payload ? 'RAW' : 'EMPTY'}
                           </div>
                        </div>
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

             <div className="mt-4 p-4 bg-zinc-900/30 border border-zinc-800 text-[9px] text-zinc-500 flex justify-between items-center">
                <span><span className="text-green-500 font-bold">INSTRUCTIONS:</span> Intercept packets to modify payload.</span>
                <span className="animate-pulse text-red-500 font-bold">{gameState.packets.length} ACTIVE STREAMS</span>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SystemMonitor;
