
import { Level } from './types';

export const level31: Level = {
  id: 31,
  title: "Stack Canary Evasion: Precision Overflow Engineering",
  description: "A stack frame is laid out as a buffer, a canary, saved EBP and a return address. Fill the fields: BUFFER_SIZE (sortValue1), OVERFLOW_LENGTH (sortValue2) to the return address, CANARY_VALUE (sortValue3) written to match the canary the guard checks, SAVED_EBP (health) preserved unchanged, RETURN_ADDR (pointerChainBase) set to the win function's address, and let CANARY_CORRUPTED (debugDetected) and EXPLOIT_SUCCESS (isAdmin) follow. Read the disassembly and layout for the sizes and addresses. Then reach the exit portal. Symbols: BUFFER_SIZE, OVERFLOW_LENGTH, CANARY_VALUE, SAVED_EBP, RETURN_ADDR, CANARY_CORRUPTED, EXPLOIT_SUCCESS.",
  requiredSkill: "Stack Canary Bypass + Precision Overflow Calculation",
  objective: (s) => {
    const bufferSizeValid = s.sortValue1 === 16;
    const overflowLengthValid = s.sortValue2 === 28;
    const canaryPreserved = s.sortValue3 === 0xDEADBEEF;
    const ebpPreserved = s.health === 0xBFFFDC00;
    const retAddr = (s.pointerChainBase || '').toLowerCase();
    const retAddrOverwritten = retAddr === '08049666' || retAddr === '8049666';
    const canaryIntact = s.debugDetected === false;
    const exploitSuccess = s.isAdmin === true;
    return bufferSizeValid && overflowLengthValid && canaryPreserved && ebpPreserved && retAddrOverwritten && canaryIntact && exploitSuccess;
  },
  hint: "Count from the start of the buffer: buffer, canary, saved EBP, return address. Write CANARY_VALUE from the Fuzzer's canary leak, leave SAVED_EBP as it started, and redirect only the return address.",
  tutorPersona: "NisargDaemon/Aleph One: The stack is not a void. It is a carefully ordered sequence of trust. BUFFER trusts CANARY. CANARY trusts EBP. EBP trusts RETURN_ADDR. RETURN_ADDR trusts the caller. Break this chain, but leave no trace. History: 1996 - Aleph One publishes 'Smashing The Stack For Fun And Profit' in Phrack 49. Revolutionizes exploitation. Classic stack overflow: Overflow local buffer, overwrite saved return address, redirect EIP to shellcode. Simple. Effective. Devastated 1990s software. 1998 - StackGuard (Cowan et al.) introduces canary-based protection. Compiler inserts random 32-bit value (canary) between local variables and control data (EBP/RET). Function prologue: PUSH canary to stack. Function epilogue: CMP stack_value, original_canary; if mismatch, __stack_chk_fail() terminates process immediately. Canary names: 'Canary' (coal mine warning bird dies first), 'Stack Cookie' (Microsoft terminology), 'Sentinel Value' (academic papers). 2001 - ProPolice (IBM/Hiroaki Etoh) extends StackGuard. Variable reordering: Arrays placed below scalar variables, preventing overflow from corrupting adjacent locals. Pointer protection: Function pointers stored below arrays. Frame pointer protection: Canary placed before saved EBP. 2005 - GCC 4.1 integrates Stack-Smashing Protector (-fstack-protector). Three modes: -fstack-protector (protect functions with char arrays/alloca), -fstack-protector-strong (protect functions with local arrays of any type), -fstack-protector-all (protect ALL functions, significant overhead). Default canary: Random value XORed with frame pointer, seeded from /dev/urandom or RDRAND instruction. Validation: __stack_chk_guard global contains master canary. On return: XOR [EBP-8], __stack_chk_guard; JE valid; CALL __stack_chk_fail. Stack layout x86 (32-bit): [High Addresses] Caller's Stack Frame | RETURN_ADDR (4 bytes, offset +24 from buffer) | SAVED_EBP (4 bytes, offset +20) | STACK_CANARY (4 bytes, offset +16, 0xDEADBEEF) | Local Variables (buffer[16], offset 0-15) | [Low Addresses] <-- ESP. Stack grows downward (PUSH decrements ESP), so overflow from buffer[0] toward higher addresses overwrites canary, then EBP, then RET. x86-64 differences: 8-byte canary (0xDEADBEEF00000000), 8-byte RET/RBP, different offsets. Canary bypass techniques: (1) Canary leaking - Format string '%p%p%p%p' leaks stack memory containing canary copy. Information disclosure (CVE-2014-0160 Heartbleed) reads canary from heap/stack. Once leaked, attacker includes leaked value in overflow payload at correct offset, validation passes. (2) Brute force - 32-bit canary = 4,294,967,296 possibilities. Forking servers (Apache pre-fork) maintain same canary across forks. Crash-resistant servers allow repeated attempts. Byte-by-byte brute force: Try 256 values for canary[0], detect crash vs success, iterate. 256*4 = 1024 attempts average. Impractical for ASLR+PIE (crash changes addresses). (3) Overwrite __stack_chk_guard - Global canary seed stored in .bss section. Arbitrary write vulnerability patches __stack_chk_guard to known value, then overflow uses same value. Requires write-what-where primitive. (4) Exception handler hijacking - Windows SEH (Structured Exception Handling) chain stored on stack above canary. Overflow SEH record, trigger exception (divide by zero), custom handler executes before canary validation. Mitigated by SafeSEH/SEHOP. (5) Precision overwrite - Preserve canary bytes unchanged during overflow. Read canary via secondary bug (UAF, format string), replay exact value in overflow payload. This level's approach. (6) Stack pivoting - Overwrite saved ESP instead of RET. On function return, ESP points to attacker-controlled memory (heap/data section), subsequent POPs load attacker values into registers, final RET jumps to attacker address. Bypasses canary entirely (ESP modified before validation). Real-world CVEs: CVE-2014-9295 NTPd - Buffer overflow in crypto_recv() function. 680-byte buffer, canary at offset 684, RET at 692. Attack: Leak canary via timing side-channel, overflow with preserved canary, overwrite RET to system(). CVE-2018-6789 Exim - base64 decode heap buffer overflow (not a stack-canary bypass). CVE-2019-14287 Sudo - Runas policy bypass via sudo -u#-1 (not a buffer overflow; the pwfeedback overflow is CVE-2019-18634). Modern defenses stacking: ASLR randomizes stack base, canary randomizes control flow protection, NX prevents shellcode execution, CFI validates RET targets. Combined effectiveness: Single bypass insufficient. Exploitation requires: Canary leak + ROP chain + ASLR leak + heap spray. This level simulates first step: Precision canary bypass. Exploit engineering: Calculate exact offsets. Buffer starts offset 0 (ESP). Canary offset 16 (ESP+16). EBP offset 20 (ESP+20). RET offset 24 (ESP+24). Payload structure: [16 bytes 'A'] + [4 bytes 0xDEADBEEF] + [4 bytes original_EBP] + [4 bytes 0x08049666]. Total: 28 bytes. Verification: Canary unchanged = no __stack_chk_fail(). EBP preserved = no crash on LEAVE instruction. RET overwritten = EIP redirects to win(). Philosophical: The stack is a record of causality. Function calls create layers of context. Each layer trusts the layer below. Trust is enforced by canaries - sentinels watching for corruption. To exploit trust, you must first understand what is trusted. The canary is not an obstacle. It is a teacher showing you the boundaries of acceptable corruption. Stay within the boundaries, and trust persists. Exceed them surgically, and control flows to you. This is the art of precision exploitation. Calculate. Preserve. Redirect. Three actions. Seven validations. Zero tolerance for error. Welcome to Act 3.",
  memoryLayout: [
    { key: 'sortValue1', label: 'BUFFER_SIZE', type: 'int', offset: 0x0 },
    { key: 'sortValue2', label: 'OVERFLOW_LENGTH', type: 'int', offset: 0x4 },
    { key: 'sortValue3', label: 'CANARY_VALUE', type: 'int', offset: 0x10 },
    { key: 'health', label: 'SAVED_EBP', type: 'int', offset: 0x14 },
    { key: 'pointerChainBase', label: 'RETURN_ADDR', type: 'pointer', offset: 0x18 },
    { key: 'debugDetected', label: 'CANARY_CORRUPTED', type: 'bool', offset: 0x800 },
    { key: 'isAdmin', label: 'EXPLOIT_SUCCESS', type: 'bool', offset: 0x30 }
  ],
  initialState: {
    sortValue1: 0,
    sortValue2: 0,
    sortValue3: 0,
    health: 0xBFFFDC00,
    pointerChainBase: '00400500',
    // CANARY_CORRUPTED: false — the canary starts intact (production-gaps
    // item 11; the old build labelled this CANARY_INTACT but initialised it
    // true, so the winning card read "CANARY_INTACT = false").
    debugDetected: false,
    isAdmin: false
  },
  update: (s) => {
    const bufferSize = s.sortValue1 || 0;
    const overflowLen = s.sortValue2 || 0;
    const canaryVal = s.sortValue3 || 0;
    const ebpVal = s.health || 0;
    const retAddr = (s.pointerChainBase || '00400500').toLowerCase();

    const bufferValid = bufferSize === 16;
    const overflowValid = overflowLen === 28;
    const canaryPreserved = canaryVal === 0xDEADBEEF;
    const ebpPreserved = ebpVal === 0xBFFFDC00;
    const retOverwritten = retAddr === '08049666' || retAddr === '8049666';

    if (canaryPreserved && bufferValid && overflowValid) {
      // The canary was written back unchanged: not corrupted, guard stays off.
      const updates: any = { debugDetected: false };

      if (ebpPreserved && retOverwritten) {
        updates.isAdmin = true;
      }

      return updates;
    }

    if (canaryVal !== 0 && canaryVal !== 0xDEADBEEF) {
      // A wrong canary value corrupts the guard and re-arms detection.
      return {
        debugDetected: true,
        isAdmin: false
      };
    }

    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
