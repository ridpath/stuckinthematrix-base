
import { Level } from './types';

export const level30: Level = {
  id: 30,
  title: "Boss: Ascension",
  description: "FINAL CHALLENGE - All defensive systems active simultaneously: ASLR (randomized addresses), Integrity Watchdog (reverts changes), Anti-Debug (RDTSC timing), Access Control (admin required). This simulates a fully protected production system. Required approach: 1) ScriptTerminal - write loop to maintain health > 9000 (defeats watchdog), 2) MemoryEditor - patch DEBUG flag to false at 0x800 (defeats RDTSC), 3) MemoryEditor - set ADMIN to true at 0x30 (escalates privileges). All three must succeed simultaneously. Welcome to The Source.",
  requiredSkill: "Mastery (All Skills)",
  objective: (s) => s.health > 9000 && !s.debugDetected && s.isAdmin,
  hint: "There is no spoon. Strategy: ScriptTerminal (freeze health loop) + MemoryEditor (DEBUG=false, ADMIN=true). Check SystemMonitor to verify all conditions met.",
  tutorPersona: "Morpheus: I can only show you the door. You're the one that has to walk through it. Free your mind.",
  memoryLayout: [
    { key: 'health', label: 'HEALTH', type: 'int', offset: 0x10 },
    { key: 'isAdmin', label: 'ADMIN', type: 'bool', offset: 0x30 },
    { key: 'debugDetected', label: 'DEBUG', type: 'bool', offset: 0x800 }
  ],
  initialState: { health: 100, isAdmin: false, debugDetected: true },
  update: (s) => {
     // The ultimate check: script must be running to counter integrity/debug, and values must be set
     if (!s.scriptRunning) return { health: 100, debugDetected: true, isAdmin: false };
     return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
