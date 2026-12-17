
import { Level } from './types';

export const level2: Level = {
  id: 2,
  title: "Ghost Walk: Floating Points",
  description: "A firewall blocks the walkway and cannot be jumped or destroyed. The exit portal sits beyond it. Your horizontal position is stored as a float in memory (PHYSICS_X / playerX). Locate it, then rewrite the stored coordinate until it places you past the gate and through the portal. Symbols: PHYSICS_X (float).",
  requiredSkill: "Float Scanning & Precision Modification",
  objective: (s) => s.playerX > 700,
  hint: "The wall is geometry; the coordinate is just a number. Find the number that holds your horizontal position and rewrite it past the threshold the exit requires.",
  tutorPersona: "Trinity: Walls are only solid because the simulation tells you where you stop. But position is just a float in memory. You cannot walk through walls, but you can rewrite where you ARE. Change your coordinates from X=50 to beyond the exit threshold (X > 700), and the wall becomes irrelevant.",
  memoryLayout: [{ key: 'playerX', label: 'PHYSICS_X', type: 'float', offset: 0x44 }],
  initialState: { playerX: 50 },
  platforms: [
    { id: 'p1', x: 0, y: 280, width: 390, height: 40, type: 'static' },
    { id: 'p2', x: 470, y: 280, width: 330, height: 40, type: 'static' }
  ],
  hazards: [{ id: 'h1', x: 400, y: 0, width: 60, height: 420, damage: 0, type: 'firewall' }]
};
