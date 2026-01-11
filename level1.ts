
import { Level } from './types';

export const level1: Level = {
  id: 1,
  title: "First Contact: The Heartbeat",
  description: "The system is purging low-integrity entities. Your signal strength (Health) is critically low at 10. Use the Memory Scanner to locate the health value, then modify it to 1000 to stabilize your projection. REQUIREMENT: You must take damage first to learn proper scanning technique - guessing the address will fail.",
  requiredSkill: "Exact Value Search & Changed Value Scanning",
  objective: (s) => s.health >= 1000,
  hint: "1. Scan for current value '10' (Integer type). 2. Walk into the VOID hazard to take damage. 3. Scan for CHANGED value (should be 0 or negative). 4. Modify the found address to 1000. DO NOT skip the damage step.",
  tutorPersona: "Morpheus: Reality is just data interpretation. Your body is currently defined as 'weak' by a single integer in RAM. But you cannot simply guess where that integer lives. You must OBSERVE it change. Take damage, watch the memory shift, then rewrite it. This is the way.",
  memoryLayout: [{ key: 'health', label: 'SIGNAL_INTEGRITY', type: 'int', offset: 0x10 }],
  initialState: { health: 10 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }],
  hazards: [{ id: 'h1', x: 300, y: 150, width: 100, height: 120, damage: 10, type: 'void' }]
};
