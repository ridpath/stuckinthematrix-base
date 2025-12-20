
import { Level } from './types';

export const level2: Level = {
  id: 2,
  title: "Float Precision",
  description: "Bypass the firewall by patching your X-coordinate (Float) to 650.",
  requiredSkill: "Float Scanning",
  objective: (s) => s.playerX > 600,
  hint: "Change scanner type to FLOAT. Use Increased/Decreased scans while moving.",
  tutorPersona: "Explain that the simulation uses Float decimals for precision. Moving left decreases the value, moving right increases it. Use this to find the address without a known number.",
  memoryLayout: [{ key: 'playerX', label: 'COORD_X', type: 'float', offset: 0x44 }],
  initialState: { playerX: 50 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }],
  hazards: [{ id: 'h1', x: 550, y: 0, width: 20, height: 280, damage: 0, type: 'laser' }]
};
