
import { Level } from './types';

export const level1: Level = {
  id: 1,
  title: "First Contact: The Heartbeat",
  description: "The system is purging low-integrity entities. Your signal strength (Health) is fading at 10. Overwrite the memory address to 1000 to stabilize your projection.",
  requiredSkill: "Exact Value Search",
  objective: (s) => s.health >= 1000,
  hint: "1. Scan for '10' (Int). 2. Take damage from the void. 3. Scan for the new value. 4. Patch it to 1000.",
  tutorPersona: "Morpheus: Reality is just data interpretation. Your body is currently defined as 'weak' by a single integer in RAM. Reject that definition. Rewrite it.",
  memoryLayout: [{ key: 'health', label: 'SIGNAL_INTEGRITY', type: 'int', offset: 0x10 }],
  initialState: { health: 10 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }],
  hazards: [{ id: 'h1', x: 300, y: 150, width: 100, height: 130, damage: 10, type: 'void' }]
};
