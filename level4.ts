
import { Level } from './types';

export const level4: Level = {
  id: 4,
  title: "Authority Escalation",
  description: "The exit requires Admin status. Find the Boolean at Offset 0x30 and set it to 1.",
  requiredSkill: "Boolean Toggling",
  objective: (s) => s.isAdmin === true,
  hint: "Look for a 1-byte value. It's currently 0. Flip it to 1.",
  tutorPersona: "Admin rights are just a single bit. Find the 'isAdmin' toggle. If it's 0, you're a user. If it's 1, you own the machine.",
  memoryLayout: [{ key: 'isAdmin', label: 'ADMIN_FLAG', type: 'bool', offset: 0x30 }],
  initialState: { isAdmin: false },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }],
  hazards: [{ id: 'gate', x: 600, y: 0, width: 10, height: 280, damage: 0, type: 'firewall' }]
};
