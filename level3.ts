
import { Level } from './types';

export const level3: Level = {
  id: 3,
  title: "Pointer Persistence",
  description: "Ammo is volatile. Find the GREEN Static Pointer and use Offset 28 to patch Ammo to 999.",
  requiredSkill: "Pointers & Offsets",
  objective: (s) => s.ammo > 900,
  hint: "Find Ammo (50) -> Get Address -> Subtract 28 -> Scan resulting Hex for the Green Pointer.",
  tutorPersona: "Explain that the simulation shifts memory. Only 'Green' addresses are constant. Find where the 'Player Structure' starts, then add the 28-byte offset to reach the ammo count.",
  memoryLayout: [
    { key: 'baseAddress', label: 'PLAYER_BASE', type: 'pointer', offset: 0x0, isStatic: true },
    { key: 'ammo', label: 'AMMO_COUNT', type: 'int', offset: 28 }
  ],
  initialState: { ammo: 50 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
