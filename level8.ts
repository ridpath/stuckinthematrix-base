
import { Level } from './types';

export const level8: Level = {
  id: 8,
  title: "Physics Engine: Velocity Hack",
  description: "The conveyor belt pushes you back with force (Speed: 10). Set the speed to 0 to stop it, or NEGATIVE to reverse the flow.",
  requiredSkill: "Signed Values & Velocity",
  objective: (s) => s.playerX > 720,
  hint: "If Speed = 10 pushes you left... what does Speed = -20 do? Integers can be signed.",
  tutorPersona: "Neo: The current flows against you. Do not swim harder. Reverse the river.",
  memoryLayout: [
    { key: 'score', label: 'BELT_VELOCITY', type: 'float', offset: 0x90 }
  ],
  initialState: { score: 12 }, // Stronger push back
  platforms: [
    { id: 'c1', x: 100, y: 280, width: 600, height: 20, type: 'conveyor' }
  ],
  hazards: []
};
