
import { Level } from './types';

export const level27: Level = {
  id: 27,
  title: "Advanced Defense: The Labyrinth",
  description: "A multi-layered defense. Integrity Checks revert your changes. Anti-Debug detects your tools. You must use a Script AND bypass the Debug check.",
  requiredSkill: "Multi-Vector Attack",
  objective: (s) => s.health > 9000 && !s.debugDetected,
  hint: "1. Write a script to freeze Health (beats Integrity). 2. Find the Anti-Debug flag and lock it to FALSE.",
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
