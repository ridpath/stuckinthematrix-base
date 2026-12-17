
import { Level } from './types';

export const level25: Level = {
  id: 25,
  title: "Buffer Overflow: The Stack Smashing Art",
  description: "A short buffer is followed on the stack by a canary, saved EBP and the return address. Use the fuzzer and stack layout to discover the overflow behaviour: corrupt the canary flag (CANARY_INTACT / sortValue1), hijack the return address flag (RET_ADDR_CORRUPTED / sortValue2), record an OVERFLOW_OFFSET (sortValue3) that reaches the return slot past saved EBP, and prove EIP control with the controlled 0x41/0x42/0x43/0x44 marker the fuzzer reports in EIP_VALUE (esp, read as hex). Then reach the exit portal. Symbols: CANARY_INTACT, RET_ADDR_CORRUPTED, OVERFLOW_OFFSET, EIP_VALUE.",
  requiredSkill: "Stack Buffer Overflow Exploitation & EIP Hijacking",
  objective: (s) => {
    const canaryCorrupted = s.sortValue1 === 0;     // CANARY_INTACT (0 = corrupted, canary overwritten)
    const retAddrHijacked = s.sortValue2 === 1;     // RET_ADDR_CORRUPTED (1 = EIP overwritten with controlled value)
    const overflowOccurred = s.sortValue3 >= 24;    // OVERFLOW_OFFSET: buffer(16) + canary(4) + saved EBP(4) = 24 to reach RET
    const espNum = typeof s.esp === 'string' ? parseInt(s.esp, 16) : s.esp;
    // Controlled 4-byte marker reported by the fuzzer (AAAA/BBBB/CCCC/DDDA), not a cyclic pattern.
    const eipControlled = [0x41414141, 0x42424242, 0x43434343, 0x44444144].includes(espNum);
    return canaryCorrupted && retAddrHijacked && overflowOccurred && eipControlled;
  },
  hint: "Map the stack first: buffer, canary, saved EBP, return address. The distance you write decides which of those you reach, and the marker proves what you overwrote.",
  tutorPersona: "The Exploit Developer: Stack buffer overflow is original sin of software security. History: 1988 - Morris Worm exploits fingerd via gets() overflow, first internet worm. 2001 - Code Red exploits IIS via IndexServer overflow, infects 359,000 servers. 2003 - SQL Slammer exploits SQL Server via UDP packet overflow, fastest spreading worm (75,000 hosts in 10 minutes). 2014 - Heartbleed (CVE-2014-0160) buffer over-read in OpenSSL, leaks memory contents. These shaped modern security. How it works: Stack grows downward (high address → low). Function prologue: push rbp; mov rbp,rsp; sub rsp,N (allocate locals). Function epilogue: leave; ret (restore rbp, pop return address into RIP, jump). Vulnerable code: void ProcessInput() { char buffer[16]; strcpy(buffer, user_input); }. No bounds check. strcpy copies until null byte. Input 'AAAABBBBCCCCDDDDEEEEFFFFGGGGHHHHIIII' (40 bytes) → buffer[16] holds first 16 bytes AAAABBBBCCCCDDDD, next 4 bytes EEEE overwrite canary (if present), next 4 bytes FFFF overwrite saved EBP, next 4 bytes GGGG overwrite Return Address (EIP/RIP), next 12 bytes HHHHIIII continue into previous stack frame. When function returns, CPU executes: pop rip (loads GGGG into RIP), jmp [rip] → redirects execution to address 0x47474747 (ASCII 'GGGG'). Attacker controls instruction pointer. Game over. Stack Canary mitigation: Compiler inserts random guard value (GCC -fstack-protector uses __stack_chk_guard) between buffer and control data. Prologue: mov rax, fs:[0x28]; mov [rbp-0x8], rax (place canary on stack). Epilogue: mov rdx, [rbp-0x8]; xor rdx, fs:[0x28]; je epilogue_ok; call __stack_chk_fail (compare canary, abort if corrupted). Bypass: Leak canary via format string bug or info leak, then include correct canary in overflow payload at right offset. Or use partial overwrite (overwrite only 1 byte of RET, preserve canary). ASLR mitigation: Kernel randomizes base addresses (.text, libraries, stack, heap). /proc/sys/kernel/randomize_va_space=2. Bypass: Info leak (print pointer, calculate offset to gadget), brute force (32-bit has limited entropy), ROP NOP sled (spray with ret gadgets). DEP/NX mitigation: Mark stack/heap pages NX (not executable). Hardware NX bit in page table entry. Bypass: Return-to-libc (redirect to system(), execve() in libc), ROP chains (chain gadgets ending in RET). Exploitation workflow: 1) Fuzzing - Send cyclic patterns (de Bruijn sequence: Aa0Aa1Aa2...) to discover crash offset. Pattern_offset calculates EIP overwrite position. 2) Debugger - Confirm EIP control (registers show 0x41414141), analyze stack frame. 3) Payload crafting - [NOP sled 0x90][Shellcode 25-100 bytes][Padding][New RET addr]. 4) Delivery - Inject via network socket, file input, environment variable. Real-world defenses: Modern systems layer protections - Stack Canaries + ASLR + DEP/NX + RELRO (GOT hardening) + CFI (Control Flow Integrity). Defeating all requires: Info leak + Canary bypass + ROP chain + heap grooming. Educational value: Understand stack frames, calling conventions (cdecl, stdcall), assembly (push, pop, call, ret), memory corruption mechanics, defense-in-depth principle. This level simulates discovery phase - fuzzing to identify offset, demonstrating EIP control. Real exploit would follow with shellcode injection or ROP chain. Safe functions: Use strncpy, strlcpy, snprintf with size limits. Compiler flags: -fstack-protector-all, -D_FORTIFY_SOURCE=2, -fPIE. Runtime: DEP/ASLR enabled by default on modern OS.",
  memoryLayout: [
    { key: 'sortValue1', label: 'CANARY_INTACT', type: 'int', offset: 0xA0 },
    { key: 'sortValue2', label: 'RET_ADDR_CORRUPTED', type: 'int', offset: 0xA4 },
    { key: 'sortValue3', label: 'OVERFLOW_OFFSET', type: 'int', offset: 0xA8 },
    { key: 'esp', label: 'EIP_VALUE', type: 'int', offset: 0x100 },
    { key: 'health', label: 'BUFFER_SIZE', type: 'int', offset: 0x10 },
    { key: 'score', label: 'CRASH_COUNT', type: 'int', offset: 0x50 }
  ],
  initialState: { 
    sortValue1: 1,         // CANARY_INTACT (1 = canary 0xDEADBEEF intact, 0 = corrupted)
    sortValue2: 0,         // RET_ADDR_CORRUPTED (0 = original RET, 1 = hijacked)
    sortValue3: 0,         // OVERFLOW_OFFSET (bytes written, must reach 24+ to overwrite RET)
    esp: '00401020',       // EIP_VALUE (current return address, goal: 0x41414141)
    health: 16,            // BUFFER_SIZE (allocated stack buffer size)
    score: 0,              // CRASH_COUNT (number of crashes detected by fuzzer)
    fuzzer: {
      isRunning: false,
      casesTested: 0,
      crashesFound: 0,
      coverage: 0,
      mutationRate: 0.3,
      log: [
        '[FUZZER] Initialized. Target: ProcessInput() @ 0x00401000',
        '[FUZZER] Buffer size: 16 bytes. Stack canary: 0xDEADBEEF @ offset +16',
        '[FUZZER] Saved EBP @ offset +20. Return Address @ offset +24',
        '[INFO] Start fuzzing to discover crash offset...'
      ],
      strategy: 'havoc'
    }
  },
  update: (s) => {
    const offset = s.sortValue3 || 0;
    
    if (offset > 16 && offset < 20) {
      return {
        sortValue1: 0,  
        score: (s.score || 0) + 1
      };
    }
    
    if (offset >= 20 && offset < 24) {
      return {
        sortValue1: 0,  
        sortValue2: 0,  
        score: (s.score || 0) + 1
      };
    }
    
    if (offset >= 24) {
      const crashes = (s.score || 0) + 1;
      const newLog = [...(s.fuzzer?.log || [])];
      if (crashes === 1 || crashes % 5 === 0) {
        const espRaw: string | number = s.esp as any;
        const espValue = typeof espRaw === 'string' ? espRaw : espRaw.toString(16);
        newLog.unshift(`[CRASH #${crashes}] SIGSEGV @ ProcessInput+0x1B (ret instruction)`);
        newLog.unshift(`[ANALYSIS] EIP overwritten at offset ${offset}. EIP=0x${espValue.toUpperCase()}`);
        newLog.unshift(`[STACK] Buffer[16] -> Canary[4] @ +16 -> EBP[4] @ +20 -> RET[4] @ +24`);
      }
      if (newLog.length > 25) newLog.splice(25);
      
      return {
        sortValue1: 0,  
        sortValue2: 1,  
        score: crashes,
        fuzzer: {
          isRunning: false,
          casesTested: s.fuzzer?.casesTested || 0,
          crashesFound: crashes,
          coverage: s.fuzzer?.coverage || 0,
          mutationRate: s.fuzzer?.mutationRate || 0.3,
          strategy: s.fuzzer?.strategy || 'havoc',
          log: newLog
        }
      };
    }
    
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
