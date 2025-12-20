
import { Level } from './types';

export const level2: Level = {
  id: 2,
  title: "Ghost Walk: Floating Points",
  description: "A Firewall (Solid Object) blocks the path. Physics coordinates are stored as Floats to allow smooth movement. Find your X-Axis and teleport past the wall (X > 600).",
  requiredSkill: "Float Scanning",
  objective: (s) => s.playerX > 600,
  hint: "Integers are for counting. Floats are for measuring. Your position is a measurement. Scan for 'Float' value type.",
  tutorPersona: "Trinity: Walls are only solid because the simulation tells you where you stop. Change your 'Where', and the 'What' doesn't matter.",
  memoryLayout: [{ key: 'playerX', label: 'PHYSICS_X', type: 'float', offset: 0x44 }],
  initialState: { playerX: 50 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }],
  hazards: [{ id: 'h1', x: 400, y: 0, width: 60, height: 280, damage: 0, type: 'firewall' }]
};
