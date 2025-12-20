
import { Level } from './types';

export const level36: Level = {
  id: 36,
  title: "Stack Canary: The Watcher",
  description: "A random value (Canary) sits before the Return Address. If you trample it, the system panics. You must read it, then write it back exactly as it was.",
  requiredSkill: "Canary Bypass",
  objective: (s) => s.score === s.canaryValue && s.payload.length > 64,
  hint: "The Watcher (Canary) kills the process if it changes shape. Mirror the watcher. If it is 0xDEADBEEF, write 0xDEADBEEF.",
  tutorPersona: "The Mirror: To pass the guardian, you must become the guardian. Reflect its face perfectly, and it will let you pass.",
  memoryLayout: [
    { key: 'canaryValue', label: 'CANARY_VAL', type: 'int', offset: 0x40 }, // 64 decimal
    { key: 'score', label: 'YOUR_OVERWRITE', type: 'int', offset: 0x80 } // Visualizing the overwrite
  ],
  initialState: { canaryValue: 0xDEADBEEF, score: 0, payload: "" },
  update: (s) => {
     // User needs to manually set 'score' (representing the overwrite) to match canary
     return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
