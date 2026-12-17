
import { Level } from './types';

export const level27: Level = {
  id: 27,
  title: "Layered Defense-in-Depth: The Fortress Protocol",
  description: "Five defensive layers protect the process: INTEGRITY_WATCHDOG (sortValue1), ANTI_DEBUG_MONITOR (debugDetected), OBFUSCATION_LEVEL (sortValue2), HEARTBEAT_VALIDATOR (sortValue3) and BALANCE (health). The watchdog reverts BALANCE while active and the anti-debug monitor resets the heartbeat while it detects a debugger. Switch off both guards, clear the obfuscation layer, sign the heartbeat, and raise BALANCE above the threshold, then reach the exit portal. Symbols: INTEGRITY_WATCHDOG, ANTI_DEBUG_MONITOR, OBFUSCATION_LEVEL, HEARTBEAT_VALIDATOR, BALANCE.",
  requiredSkill: "Multi-Layer Defense Penetration & Coordinated Exploitation",
  objective: (s) => {
    const balanceModified = s.health > 9000;              // BALANCE (must exceed normal limit)
    const integrityBypassed = s.sortValue1 === 0;        // INTEGRITY_WATCHDOG (0 = disabled)
    const antiDebugDefeated = s.debugDetected === false; // ANTI_DEBUG_MONITOR (false = bypassed)
    const obfuscationBroken = s.sortValue2 === 0;        // OBFUSCATION_LEVEL (0 = deobfuscated)
    const heartbeatValid = s.sortValue3 === 1;           // HEARTBEAT_VALIDATOR (1 = valid signature)
    return balanceModified && integrityBypassed && antiDebugDefeated && obfuscationBroken && heartbeatValid;
  },
  hint: "When a value keeps snapping back, something is resetting it. Disable the layers that guard each field before you write the fields they protect.",
  tutorPersona: "The Siege Engineer: Defense-in-depth is warfare doctrine applied to software. Medieval castle: outer walls, moat, inner keep, guards, traps. Breach one? Face next layer. VMProtect is digital fortress. Layer 1: Integrity watchdog. Kernel driver scans .text section every 100ms. Calculates CRC32 hash, compares to reference. Mismatch? WriteProcessMemory() restores original bytes. Attacker modifies health 100→9001? Watchdog detects within 100ms, overwrites with 100. Continuous battle: you write, it reverts. Speed matters. Assembly: Watchdog thread infinite loop. MOV ESI, [.text_base]; MOV ECX, .text_size; CALL CRC32_Compute; CMP EAX, [reference_crc]; JNE restore_section. Runs at THREAD_PRIORITY_TIME_CRITICAL (highest user-mode priority). Bypass: Kill watchdog thread (TerminateThread), patch comparison (CMP→JMP), freeze target memory (VirtualProtect PAGE_NOACCESS prevents write, then re-enable with your value), or disable at source (set INTEGRITY_WATCHDOG flag to 0). Layer 2: Anti-debug monitor. Checks PEB (Process Environment Block) BeingDebugged flag offset +0x2. MOV EAX, FS:[30h] (load PEB address from Thread Environment Block); MOVZX EAX, BYTE PTR [EAX+2]; TEST EAX, EAX; JNZ debugger_detected. Also checks PEB+0xBC (NtGlobalFlag, debugger sets heap flags). Combines with RDTSC timing (covered in Level 26), hardware breakpoint detection (reads DR0-DR7 debug registers via GetThreadContext), parent process check (debuggers spawn child processes, OpenProcess on parent PID, compare name to known debuggers like ollydbg.exe, x64dbg.exe). Detection triggers access denial or code corruption (wrong decryption key used, executable runs but crashes randomly). Bypass: Patch PEB flags (write 0 to BeingDebugged offset), use kernel debugger (WinDbg hides from user-mode checks), plugin like ScyllaHide (hooks NtQueryInformationProcess, returns fake values), or set ANTI_DEBUG_MONITOR to false. Layer 3: Code obfuscation via virtual machine. VMProtect converts x86 to custom bytecode. Original: MOV EAX, 5; ADD EAX, 3; RET. VM version: handler_table[bytecode[0]](context); handler_table[bytecode[1]](context); ... Each handler is dozens of instructions (bloat factor 50x-100x). VM context (virtual registers vEAX, vEBX, vECX) stored in encrypted structure. Execution: VM dispatcher loop reads bytecode byte, indexes handler table, executes corresponding function (updating virtual registers), advances virtual instruction pointer. Real CPU executes thousands of instructions to perform single original instruction. Reverse engineering nightmare: static analysis sees spaghetti code, dynamic analysis slowed by indirection. IDA Pro decompiler fails (unrecognized patterns). Bypass requires devirtualization (trace VM execution, record virtual register states, reconstruct original x86), commercial tools like VMPImport, or academic research (JIT spraying, symbolic execution). Here: set OBFUSCATION_LEVEL to 0 to disable VM interpreter. Layer 4: Heartbeat validator. Application periodically sends challenge to authentication server (online DRM). Challenge: HMAC-SHA256(timestamp + HWID + nonce, secret_key). Server validates signature, returns token. Application checks token every 60 seconds. Token invalid? Graceful degradation (features disabled) or hard fail (process termination). Prevents offline cracks (keygen can't forge signature without secret_key). Real examples: Denuvo pings activation servers, Steam validates VAC tokens, Adobe Creative Cloud checks subscription. Bypass: Patch validation code (NOP the check, replace JNE→JMP), MitM attack (redirect DNS to fake server returning valid tokens), dump valid token and replay (if no timestamp validation), or set HEARTBEAT_VALIDATOR flag to 1. Coordinated attack sequence: Step 1: Reconnaissance. Use Memory Scanner to locate all protection flags (INTEGRITY_WATCHDOG, ANTI_DEBUG_MONITOR, OBFUSCATION_LEVEL, HEARTBEAT_VALIDATOR). Step 2: Disable watchdog. Set INTEGRITY_WATCHDOG=0. Prevents memory restoration. Step 3: Defeat anti-debug. Set ANTI_DEBUG_MONITOR=0 (false). Allows tool usage. Step 4: Break obfuscation. Set OBFUSCATION_LEVEL=0. Exposes real code. Step 5: Forge heartbeat. Set HEARTBEAT_VALIDATOR=1. Passes authentication. Step 6: Execute payload. Set BALANCE>9000. Modification persists (watchdog disabled). All layers defeated. Real-world tooling: IDA Pro (static analysis, decompiler for obfuscated code), x64dbg (dynamic analysis, bypass anti-debug via plugins), Cheat Engine (memory scanning, watchdog bypass via speedhack), API Monitor (trace protection API calls like VirtualProtect, NtQueryInformationProcess), WinDbg (kernel debugging, ultimate anti-anti-debug), Ghidra (NSA reverse engineering tool, scripting for devirtualization), Binary Ninja (intermediate language for deobfuscation), QBDI (DBI framework for instruction tracing). Advanced: Intel Pin (dynamic binary instrumentation, trace every instruction without debugger), Frida (JavaScript hooking, modify function behavior at runtime), Unicorn Engine (CPU emulator, execute obfuscated code in controlled environment), angr (symbolic execution, solve VM challenges automatically). Defense countermeasures: Hardware security modules (Apple Secure Enclave, TPM chips validate firmware), attestation (remote server validates client integrity via SGX quote), code signing (kernel requires valid certificate for drivers), control flow integrity (CFI ensures jumps only to valid targets, prevents ROP), shadow stack (Intel CET stores return addresses separately, prevents stack pivoting). Future: Homomorphic encryption (compute on encrypted data without decrypting), confidential computing (AMD SEV-SNP, Intel TDX encrypt entire VM), post-quantum crypto (lattice-based signatures resistant to quantum computers). Remember: No security perfect. Determined attacker with unlimited time breaks everything. Goal: increase cost of attack beyond value of target. VMProtect costs $200, sophisticated crack takes 200+ hours expert time ($20,000+ labor cost). Defense economics matter.",
  memoryLayout: [
    { key: 'health', label: 'BALANCE', type: 'int', offset: 0x10 },
    { key: 'sortValue1', label: 'INTEGRITY_WATCHDOG', type: 'int', offset: 0xA0 },
    { key: 'debugDetected', label: 'ANTI_DEBUG_MONITOR', type: 'bool', offset: 0x800 },
    { key: 'sortValue2', label: 'OBFUSCATION_LEVEL', type: 'int', offset: 0xA4 },
    { key: 'sortValue3', label: 'HEARTBEAT_VALIDATOR', type: 'int', offset: 0xA8 }
  ],
  initialState: { 
    health: 100,           // BALANCE (normal state, watchdog maintains this value)
    sortValue1: 1,         // INTEGRITY_WATCHDOG (1 = active, continuously scans)
    debugDetected: true,   // ANTI_DEBUG_MONITOR (true = debugger detected)
    sortValue2: 3,         // OBFUSCATION_LEVEL (3 = maximum VM obfuscation)
    sortValue3: 0          // HEARTBEAT_VALIDATOR (0 = authentication challenge failing)
  },
  update: (s) => {
    const watchdogActive = s.sortValue1 === 1;
    const antiDebugActive = s.debugDetected === true;
    
    // Integrity watchdog: if active and BALANCE modified, revert it
    if (watchdogActive && s.health !== 100) {
      return {
        health: 100
      };
    }
    
    // Anti-debug: if active, block heartbeat validation
    if (antiDebugActive) {
      return {
        sortValue3: 0
      };
    }
    
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
