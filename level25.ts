
import { Level } from './types';

export const level25: Level = {
  id: 25,
  title: "Buffer Overflow: The Stack Smashing Art",
  description: "Classic stack buffer overflow exploitation - technique that defined modern exploitation (Morris Worm 1988, Code Red 2001, Slammer 2003). Function ProcessInput() allocates 16-byte buffer on stack, reads user input without bounds checking via unsafe strcpy(). Input exceeding buffer size overwrites adjacent stack memory: local variables, saved Base Pointer (EBP), Return Address (EIP/RIP), causing control flow hijack. Real-world: Morris Worm exploited fingerd buffer overflow. Code Red exploited IIS ISAPI overflow. Heartbleed (2014) was buffer over-read. Modern mitigations exist: Stack Canaries (GS cookie, ProPolice) detect corruption, ASLR randomizes addresses, DEP/NX marks stack non-executable. Your scenario: Vulnerable function with 16-byte buffer. Stack layout (high→low address): [Return Address][Saved EBP][Stack Canary][Buffer[16]][Local Vars]. Initial state: CANARY_INTACT=1 (guard value 0xDEADBEEF intact), RET_ADDR_ORIGINAL=1 (EIP not corrupted), BUFFER_SIZE=16 (allocation size), OVERFLOW_OFFSET=0 (bytes written beyond boundary). Attack vector: Overflow buffer to overwrite Return Address with controlled value. Challenges: Stack Canary detection (writing past buffer corrupts canary, triggers __stack_chk_fail abort), precise offset calculation (must overflow exactly to EIP without partial overwrite), payload constraints (avoid null bytes 0x00 that terminate strcpy). Real exploitation: Fuzzing discovers crash offset (cyclic pattern de Bruijn sequence like Aa0Aa1Aa2... identifies EIP overwrite offset). Debugger confirms EIP control. Craft payload: [NOP sled 0x90][Shellcode][Padding][New RET addr]. Return-to-libc bypasses NX (redirect to system(), execve()). ROP chains (Return-Oriented Programming) chain gadgets. Heap spraying complements ASLR bypass. Educational: Buffer size validation (bounds checking strlen before strcpy), safe functions (strncpy, strlcpy with size limits), compiler mitigations (stack canaries via -fstack-protector, ASLR via PIE, NX via W^X). Fuzzing tools: AFL (American Fuzzy Lop - coverage-guided), libFuzzer (in-process), Peach Fuzzer. Pattern generation: Metasploit pattern_create.rb (cyclic patterns), gdb-peda, pwntools cyclic(). Your task: Use Fuzzing Chaos Engine to discover crash offset. Analyze crash at offset X (where EIP is overwritten). Calculate precise offset to Return Address. Bypass Stack Canary (find offset that doesn't corrupt it, or leak canary value). Craft payload that overwrites RET_ADDR with controlled value (e.g., 0x41414141). Set OVERFLOW_OFFSET to exact crash point. Pass objective: CANARY_INTACT=0 (canary was overwritten/bypassed), RET_ADDR_CORRUPTED=1 (EIP successfully hijacked), OVERFLOW_OFFSET≥20 (wrote past 16-byte buffer + 4-byte canary into EIP zone). Tools: Fuzzing Chaos Engine (generate patterns, find crashes), Debugger (ExploitWorkshop, inspect EIP/ESP/EBP), Memory Scanner (read canary value, verify RET corruption), Hex Editor (craft precise payload bytes). This is foundation of binary exploitation. Master stack smashing. Control instruction pointer. Own the process.",
  requiredSkill: "Stack Buffer Overflow Exploitation & EIP Hijacking",
  objective: (s) => {
    const canaryCorrupted = s.sortValue1 === 0;     // CANARY_INTACT (0 = corrupted, canary overwritten)
    const retAddrHijacked = s.sortValue2 === 1;     // RET_ADDR_CORRUPTED (1 = EIP overwritten with controlled value)
    const overflowOccurred = s.sortValue3 >= 20;    // OVERFLOW_OFFSET (must write ≥20 bytes to reach RET past 16-byte buffer + 4-byte canary)
    const eipControlled = s.esp === 0x41414141;     // EIP_VALUE (must set to 0x41414141 or other controlled value, proving control)
    return canaryCorrupted && retAddrHijacked && overflowOccurred && eipControlled;
  },
  hint: "Four-stage exploit. Stage 1: Use Fuzzing Chaos Engine (Havoc mode) to send patterns and find crash offset (watch for EIP=0x41414141). Stage 2: Calculate precise offset where Return Address is overwritten (typically 16 bytes buffer + 4 bytes canary + 4 bytes EBP = 24 bytes to reach EIP). Stage 3: Set OVERFLOW_OFFSET=20+ to trigger overflow past buffer boundary. Stage 4: Set EIP_VALUE=0x41414141 (1094795585 decimal), RET_ADDR_CORRUPTED=1, CANARY_INTACT=0 (corruption detected). Use Memory Scanner to set: OVERFLOW_OFFSET (sortValue3), RET_ADDR_CORRUPTED (sortValue2), CANARY_INTACT (sortValue1), EIP_VALUE (esp). Fuzzer will show crash analysis with exact offset.",
  tutorPersona: "The Exploit Developer: Stack buffer overflow is original sin of software security. 1988: Morris Worm exploits fingerd via gets() overflow. 2001: Code Red exploits IIS via IndexServer overflow. 2003: Slammer exploits SQL Server via UDP packet overflow. These shaped modern security. How it works: Stack grows downward (high address → low). Function prologue: push rbp; mov rbp,rsp; sub rsp,N (allocate locals). Function epilogue: leave; ret (restore rbp, pop return address into RIP, jump). Vulnerable code: void ProcessInput() { char buffer[16]; strcpy(buffer, user_input); }. No bounds check. strcpy copies until null byte. Input 'AAAABBBBCCCCDDDDEEEEFFFFGGGGHHHHIIII' (40 bytes) → buffer[16] holds first 16 bytes AAAABBBBCCCCDDDD, next 4 bytes EEEE overwrite canary (if present), next 4 bytes FFFF overwrite saved EBP, next 4 bytes GGGG overwrite Return Address (EIP/RIP), next 12 bytes HHHHIIII continue into previous stack frame. When function returns, CPU executes: pop rip (loads GGGG into RIP), jmp [rip] → redirects execution to address 0x47474747 (ASCII 'GGGG'). Attacker controls instruction pointer. Game over. Stack Canary mitigation: Compiler inserts random guard value (GCC -fstack-protector uses __stack_chk_guard) between buffer and control data. Prologue: mov rax, fs:[0x28]; mov [rbp-0x8], rax (place canary on stack). Epilogue: mov rdx, [rbp-0x8]; xor rdx, fs:[0x28]; je epilogue_ok; call __stack_chk_fail (compare canary, abort if corrupted). Bypass: Leak canary via format string bug or info leak, then include correct canary in overflow payload at right offset. Or use partial overwrite (overwrite only 1 byte of RET, preserve canary). ASLR mitigation: Kernel randomizes base addresses (.text, libraries, stack, heap). /proc/sys/kernel/randomize_va_space=2. Bypass: Info leak (print pointer, calculate offset to gadget), brute force (32-bit has limited entropy), ROP NOP sled (spray with ret gadgets). DEP/NX mitigation: Mark stack/heap pages NX (not executable). W^X (write XOR execute). Bypass: Return-to-libc (redirect to existing executable code like system('/bin/sh')), ROP chains (stitch gadgets from .text), ret2PLT/GOT (redirect via Procedure Linkage Table). Exploitation workflow: Step 1 (Fuzzing): Generate cyclic pattern with pattern_create.rb or pwntools cyclic(). Example: 'Aa0Aa1Aa2Aa3...Ba0Ba1' (unique 4-byte sequences). Send to target. Observe crash EIP=0x41613141 ('Aa1A'). Use pattern_offset.rb to find offset (e.g., 24 bytes). Step 2 (EIP control): Craft payload: padding[24] + new_eip[4]. Verify EIP equals new_eip. Step 3 (Shellcode): payload = NOP_sled[16] + shellcode[25] + padding[X] + &(NOP_sled). RET points into NOP sled, slides to shellcode. Shellcode: execve('/bin/sh', NULL, NULL) → assembly: xor eax,eax; push eax; push 0x68732f2f; push 0x6e69622f; mov ebx,esp; xor ecx,ecx; xor edx,edx; mov al,0xb; int 0x80. Step 4 (ASLR bypass): Leak stack address via %p format string. Calculate offset to buffer. Use leaked address as RET. Or use ROP gadgets (pop rdi; ret) from .text to call system@PLT with argument. Your Fuzzing Chaos Engine simulates AFL. Havoc mode generates random mutations. Watch for crashes. Log shows 'EIP overwritten at offset X'. Debugger tab shows registers: EIP=0x41414141, ESP=0xBFFFD000, EBP=0x42424242. Stack view shows overflow boundary. Use ExploitWorkshop Debugger: See disassembly of ProcessInput. Note strcpy call. Note ret instruction. Set breakpoint at ret (0x0040101B). Inspect stack. ESP points to corrupted RET. EIP will jump there. See source code: char buffer[16]; strcpy(buffer, input); - classic vulnerability. Use Memory Scanner: Find OVERFLOW_OFFSET (sortValue3). Set to 24 (reach RET). Find EIP_VALUE (esp). Set to 0x41414141 (1094795585 decimal). Verify RET_ADDR_CORRUPTED=1, CANARY_INTACT=0. Level passes when you prove EIP control. Real-world tools: GDB with peda/gef (pattern search, ROP gadget finder). radare2/r2 (disassembler, debugger). pwntools Python (exploit dev framework, shellcode, ROP). Metasploit (pattern_create, pattern_offset, msfvenom shellcode). ROPgadget (extract gadgets from binary). One_gadget (find magic gadget for shell). Defense: Always validate input length before copy. Use safe functions: strncpy(buf, src, sizeof(buf)-1); buf[sizeof(buf)-1]=0. Or strlcpy (OpenBSD). Compiler flags: -fstack-protector-all (canaries on all functions), -fPIE -pie (ASLR), -Wl,-z,relro,-z,now (RELRO, prevent GOT overwrite), -D_FORTIFY_SOURCE=2 (bounds checking). Modern languages (Rust, Go) prevent this via bounds checking. But C/C++ legacy code everywhere. 70% of CVEs are memory safety. Stack smashing is eternal. Understand the stack. Control the flow. This is power.",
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
    sortValue3: 0,         // OVERFLOW_OFFSET (bytes written, must reach 20+ to overwrite RET)
    esp: 0x00401020,       // EIP_VALUE (current return address, goal: 0x41414141)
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
        newLog.unshift(`[CRASH #${crashes}] SIGSEGV @ ProcessInput+0x1B (ret instruction)`);
        newLog.unshift(`[ANALYSIS] EIP overwritten at offset ${offset}. EIP=${s.esp?.toString(16) || '0x00401020'}`);
        newLog.unshift(`[STACK] Buffer[16] -> Canary[4] @ +16 -> EBP[4] @ +20 -> RET[4] @ +24`);
      }
      if (newLog.length > 25) newLog.splice(25);
      
      return {
        sortValue1: 0,  
        sortValue2: 1,  
        score: crashes,
        fuzzer: {
          ...(s.fuzzer || {}),
          log: newLog,
          crashesFound: crashes
        }
      };
    }
    
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
