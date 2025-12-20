
import { Level } from './types';

export const level1: Level = {
  id: 1,
  title: "Exact Value Search",
  description: "Find your health and patch it to 1000.",
  requiredSkill: "Memory Scanning",
  objective: (s) => s.health >= 1000,
  hint: "Scan for 100. Take damage. Scan for new value.",
  tutorPersona: "Guide the user to understand that values in the UI correspond to specific addresses in the scanner. Help them build the mental model: 'UI Value -> Scanner -> Patch'.",
  memoryLayout: [{ key: 'health', label: 'HEALTH_VAL', type: 'int', offset: 0x10 }],
  initialState: { health: 100 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }],
  hazards: [{ id: 'h1', x: 300, y: 150, width: 100, height: 130, damage: 10, type: 'void' }]
};
