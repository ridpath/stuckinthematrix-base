
import { Level } from './types';

export const level18: Level = {
  id: 18,
  title: "Code Injection: The Trampoline Architect",
  description: "The target function is too small for a payload, so build a trampoline from the table on the canvas: allocate the code cave at HEAP_ALLOC (sortValue1) 0x5000 (20480), set HEAP_SIZE (sortValue2) to 64, and set the three x86 opcodes: PAYLOAD_INJECT (health) 0xC3 (RET), DETOUR_JMP (ammo) 0xE9 (near JMP) and RETURN_JMP (score) 0xEB (short JMP). Then reach the exit portal. Symbols: HEAP_ALLOC, HEAP_SIZE, PAYLOAD_INJECT, DETOUR_JMP, RETURN_JMP.",
  requiredSkill: "Multi-Stage Trampoline Code Injection & Execution Flow Detour",
  objective: (s) => {
    const heapAllocated = s.sortValue1 === 0x5000;     // HEAP_ALLOC: Allocate at 0x5000
    const heapSize = s.sortValue2 === 64;              // HEAP_SIZE: 64 bytes
    const payloadInjected = s.health === 0xC3;         // PAYLOAD_INJECT: Shellcode opcode 0xC3
    const detourCreated = s.ammo === 0xE9;             // DETOUR_JMP: JMP opcode 0xE9
    const returnJmpSet = s.score === 0xEB;             // RETURN_JMP: Short JMP opcode 0xEB
    
    return heapAllocated && heapSize && payloadInjected && detourCreated && returnJmpSet;
  },
  hint: "Plan the trampoline from the table on the canvas: where the cave lives (0x5000), how big it is (64 bytes), and the three instruction bytes for RET, near JMP and short JMP.",
  tutorPersona: "The Injector: Trampolines are the art of code detour when inline space insufficient. Target function IsUserAdmin() is 8 bytes at 0x1000. Your payload stub is small, but it cannot fit inline with its metadata. Solution: five-stage trampoline architecture. Stage 1 HEAP_ALLOC: Allocate executable memory region. Set to 0x5000 (heap cave address, 20480 decimal). Stage 2 HEAP_SIZE: Reserve sufficient space. Set to 64 bytes for payload + metadata. Stage 3 PAYLOAD_INJECT: Write the injected payload opcode to the heap configuration. Opcode 0xC3 (RET instruction, 195 decimal); the simulator treats it as the payload marker. Stage 4 DETOUR_JMP: Overwrite IsUserAdmin() prologue with JMP to heap. Opcode 0xE9 (near jump, 233 decimal). Stage 5 RETURN_JMP: Payload must return to original flow. Opcode 0xEB (short jump back, 235 decimal). When configured correctly, execution flows: CPU calls IsUserAdmin() at 0x1000 → Detour JMP (0xE9) redirects to heap 0x5000 → Shellcode (0xC3) executes, sets admin → Return JMP (0xEB) resumes original flow → Privilege escalated. Real-world: Cheat Engine uses this for code injection. Exploits use this when ROP gadget space limited. Rootkits use this to hook kernel functions. All five stages required atomically - this is production exploitation architecture. In real Cheat Engine: allocate memory (VirtualAllocEx), write bytes (WriteProcessMemory), create detour (5-byte JMP: E9 XX XX XX XX). You are building that configuration. Understand heap allocation (where payload lives), shellcode opcodes (what payload does), detour mechanics (how execution redirects), return flow (how normalcy resumes). Set all five values correctly.",
  memoryLayout: [
    { key: 'sortValue1', label: 'HEAP_ALLOC', type: 'int', offset: 0xA0 },
    { key: 'sortValue2', label: 'HEAP_SIZE', type: 'int', offset: 0xA4 },
    { key: 'health', label: 'PAYLOAD_INJECT', type: 'int', offset: 0x10 },
    { key: 'ammo', label: 'DETOUR_JMP', type: 'int', offset: 0x1C },
    { key: 'score', label: 'RETURN_JMP', type: 'int', offset: 0x50 }
  ],
  initialState: { 
    sortValue1: 0,    // HEAP_ALLOC (should be 0x5000 = 20480)
    sortValue2: 0,    // HEAP_SIZE (should be 64)
    health: 100,      // Repurposed as PAYLOAD_INJECT but needs >0 to prevent BSOD (should be 0xC3 = 195)
    ammo: 0,          // DETOUR_JMP (should be 0xE9 = 233)
    score: 0          // RETURN_JMP (should be 0xEB = 235)
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
