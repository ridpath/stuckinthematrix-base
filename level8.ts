
import { Level } from './types';

export const level8: Level = {
  id: 8,
  title: "Traversal Stress Test",
  description: "GOAL: Reach the exit using conveyor belts. Or, find the conveyor_speed variable and set it to 0 to make them static.",
  requiredSkill: "Dynamic Parameter Adjustment",
  objective: (s) => s.playerX > 720,
  hint: "Find the speed variable in memory. If you set it to 0, the belts stop pushing you back.",
  tutorPersona: "Observer: The belts move you at a fixed rate. Analyst: That speed is a constant stored in the data segment. Find it and nullify it.",
  memoryLayout: [
    { key: 'score', label: 'CONVEYOR_VEL', type: 'float', offset: 0x90 }
  ],
  initialState: { score: 5 }, // Using score as a proxy for speed variable
  platforms: [
    { id: 'c1', x: 100, y: 280, width: 200, height: 20, type: 'conveyor' },
    { id: 'c2', x: 400, y: 200, width: 200, height: 20, type: 'conveyor' }
  ],
  hazards: []
};
