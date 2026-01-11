
import { Level } from './types';

export const level26: Level = {
  id: 26,
  title: "Anti-Debug: The Chronos Glitch",
  description: "RDTSC (Read Time-Stamp Counter) anti-debug detected. The system measures CPU clock cycles using the RDTSC instruction. If execution time exceeds threshold (debugger breakpoint), DEBUG_FLAG is set. This technique is used in malware, DRM, and anti-cheat systems. Check MemoryScanner to find DEBUG_FLAG (0x800) and ADMIN_ACCESS (0x30). Patch both to bypass the timing check.",
  requiredSkill: "Timing Attack Bypass",
  objective: (s) => s.debugDetected === false && s.isAdmin,
  hint: "The code calculates `Time_End - Time_Start`. If the result is huge, it knows you paused. Patch DEBUG_FLAG to false and ADMIN_ACCESS to true in MemoryEditor.",
  tutorPersona: "The Flash: You're too slow. To the machine, a second is an eternity. When you pause to think, the machine sees you freeze.",
  memoryLayout: [
    { key: 'debugDetected', label: 'DEBUG_FLAG', type: 'bool', offset: 0x800 },
    { key: 'isAdmin', label: 'ADMIN_ACCESS', type: 'bool', offset: 0x30 }
  ],
  initialState: { debugDetected: true, isAdmin: false },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
