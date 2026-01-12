
import { Level } from './types';

export const level20: Level = {
  id: 20,
  title: "Anti-Analysis: The Obfuscation Layers",
  description: "DRM protection uses multi-layer anti-analysis system commonly found in malware packers (Themida, VMProtect, Enigma Protector) and commercial DRM (Denuvo). System checks four conditions every frame before granting access. Layer 1 OPAQUE_XOR: Checks if (EAX ^ EAX != 0). Mathematical impossibility - any value XOR itself always equals 0, condition always false. Layer 2 OPAQUE_IDENTITY: Checks if ((X * 2) / 2 != X). Identity property - always false for integers (multiplication then division by same value returns original). Layer 3 DEBUGGER_CHECK: Calls IsDebuggerPresent() API. Returns 1 if debugger attached (real-world: checks PEB.BeingDebugged flag, ZwQueryInformationProcess with ProcessDebugPort). Layer 4 TIMING_CHECK: Measures RDTSC (Read Time-Stamp Counter) delta between two points. If delta > threshold, assumes single-stepping/tracing (debugger slowdown detection). Real-world parallels: Malware uses opaque predicates to bloat CFG (Control Flow Graph), confuse disassemblers (IDA Pro, Ghidra), defeat symbolic execution (angr, Triton). Anti-debug: Checks debugger attachment, hardware breakpoints (DR0-DR7), timing analysis. Commercial protectors layer these: VMProtect combines virtualization + opaque predicates + anti-debug. Denuvo uses RDTSC + hardware fingerprinting. Your scenario requires neutralizing all four checks atomically: OPAQUE_XOR_PASS (set to 1, bypass mathematical impossibility), OPAQUE_IDENTITY_PASS (set to 1, bypass identity check), DEBUGGER_PRESENT (set to 0, spoof 'not being debugged'), TIMING_DELTA (set to small value like 100, below threshold 1000). Partial bypass detected and rejected. Techniques: Debugger tab (analyze assembly, identify opaque predicates, understand anti-debug), Memory Scanner (locate check result values), Hex Editor (precise flag manipulation), hybrid approach. Educational concepts: Opaque predicates, anti-debugging techniques, timing attacks, control flow obfuscation, mathematical invariants. This is production-grade protection used in real software. Understand each layer. Bypass atomically. Defeat the stack.",
  requiredSkill: "Multi-Layer Anti-Analysis Bypass & Opaque Predicate Neutralization",
  objective: (s) => {
    const opaqueXorBypassed = s.health === 1;        // OPAQUE_XOR_PASS
    const opaqueIdentityBypassed = s.ammo === 1;     // OPAQUE_IDENTITY_PASS
    const debuggerSpoofed = s.score === 0;           // DEBUGGER_PRESENT (0 = not detected)
    const timingBypassed = s.sortValue1 <= 1000 && s.sortValue1 > 0; // TIMING_DELTA < threshold
    return opaqueXorBypassed && opaqueIdentityBypassed && debuggerSpoofed && timingBypassed;
  },
  hint: "Four layers. Four bypasses. One system. Use Debugger to analyze opaque predicates. OPAQUE_XOR_PASS=1, OPAQUE_IDENTITY_PASS=1, DEBUGGER_PRESENT=0, TIMING_DELTA=100. Neutralize all checks.",
  tutorPersona: "The Deobfuscator: Anti-analysis is layered deception. Layer 1: Opaque predicate XOR. Code checks 'if (EAX ^ EAX != 0) trigger_alarm()'. Any value XOR itself is zero. Condition always false. But system treats as security check. Set OPAQUE_XOR_PASS=1 to bypass. Layer 2: Identity opaque predicate. Code checks 'if ((value * 2) / 2 != value) fail()'. Mathematical identity - always equal. Another fake check. Set OPAQUE_IDENTITY_PASS=1. Layer 3: Anti-debugger. IsDebuggerPresent() reads PEB.BeingDebugged flag at offset 0x2. Returns 1 if debugger attached. We ARE debugging (using Debugger tool), so real check would detect us. Set DEBUGGER_PRESENT=0 to spoof 'not being debugged'. Layer 4: Timing attack. Code executes RDTSC (Read Time-Stamp Counter) at point A, does work, RDTSC at point B, calculates delta. If delta > 1000 cycles, assumes single-stepping (debugger slowdown). Set TIMING_DELTA to small value like 100 (below threshold). Real-world: VMProtect uses all these techniques. Themida adds hardware breakpoint detection (DR0-DR7 registers). Denuvo combines timing checks with hardware fingerprinting. Malware checks parent process (if debugger launched it), scans for debugger windows (FindWindow 'OllyDbg'), uses anti-disassembly tricks (junk bytes, overlapping instructions). Open Debugger tab in ExploitWorkshop. See assembly with opaque predicates. Identify XOR EAX,EAX followed by TEST EAX,EAX (always zero). Identify IMUL/IDIV pairs (identity). See IsDebuggerPresent CALL. See RDTSC instructions. Then use Memory Scanner: find check results, set correct values. All four must pass atomically. This is how real analysts defeat protection. Understand obfuscation patterns. Recognize anti-debug. Patch systematically.",
  memoryLayout: [
    { key: 'health', label: 'OPAQUE_XOR_PASS', type: 'int', offset: 0x10 },
    { key: 'ammo', label: 'OPAQUE_IDENTITY_PASS', type: 'int', offset: 0x1C },
    { key: 'score', label: 'DEBUGGER_PRESENT', type: 'int', offset: 0x50 },
    { key: 'sortValue1', label: 'TIMING_DELTA', type: 'int', offset: 0xA0 }
  ],
  initialState: { 
    health: 100,    // Repurposed as OPAQUE_XOR_PASS but needs >0 to prevent BSOD (should be 1)
    ammo: 0,        // OPAQUE_IDENTITY_PASS (should be 1)
    score: 1,       // DEBUGGER_PRESENT (should be 0)
    sortValue1: 5000 // TIMING_DELTA (should be <1000, e.g., 100)
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
