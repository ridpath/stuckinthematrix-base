
import { Level } from './types';

export const level27: Level = {
  id: 27,
  title: "Advanced Defense: The Labyrinth",
  description: "Multi-layered defense system active: Layer 1 - Integrity checks revert memory modifications every tick. Layer 2 - Anti-debug monitors tool usage. You must defeat BOTH simultaneously. Use ScriptTerminal to write a continuous health freeze loop (defeats watchdog), then use MemoryScanner/Editor to patch IS_DEBUGGED flag to false (defeats anti-debug). This simulates modern protected applications with multiple anti-tamper mechanisms.",
  requiredSkill: "Multi-Vector Attack",
  objective: (s) => s.health > 9000 && !s.debugDetected,
  hint: "1. ScriptTerminal: Write loop to freeze Health > 9000 (beats Integrity). 2. MemoryEditor: Set IS_DEBUGGED (0x800) to FALSE (beats Anti-Debug).",
  tutorPersona: "The Architect: A wall is easy to climb. A moat is easy to swim. But a wall inside a moat guarded by a dragon? Good luck.",
  memoryLayout: [
    { key: 'health', label: 'HEALTH', type: 'int', offset: 0x10 },
    { key: 'debugDetected', label: 'IS_DEBUGGED', type: 'bool', offset: 0x800 }
  ],
  initialState: { health: 100, debugDetected: true },
  update: (s) => {
    // Complex logic: need script to hold health AND patch debug
    if (s.scriptRunning && !s.isNopEnabled) return { debugDetected: false }; // Script handles debug
    if (!s.scriptRunning) return { health: 100, debugDetected: true }; // Reset if no script
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
