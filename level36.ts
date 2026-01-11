
import { Level } from './types';

export const level36: Level = {
  id: 36,
  title: "Stack Canary: The Watcher",
  description: "Stack canary bypass technique. Stack canaries (stack cookies) are a mitigation against buffer overflows. A random value is placed between the buffer and the return address at offset 64. Before returning, the function verifies the canary is unchanged. If modified, the program terminates (stack smashing detected). To exploit, you must leak the canary value (here: 0xDEADBEEF visible in CANARY_VAL), then craft your overflow payload to preserve the canary while overwriting the return address beyond it. Write a 64+ byte payload and set score=canaryValue to demonstrate preservation. Real attacks use format strings or info leaks to read canaries. Use MemoryScanner to locate the canary.",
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
