
import { Level } from './types';

export const level4: Level = {
  id: 4,
  title: "Privilege Escalation: The Bit Flip",
  description: "The gate checks a boolean flag: 'isAdmin'. Currently FALSE (0). Flip the bit to TRUE (1) to force the gate open.",
  requiredSkill: "Boolean Toggling",
  objective: (s) => s.isAdmin === true,
  hint: "Computers see the world in binary. You are a '0'. Become a '1'. Look for a byte value.",
  tutorPersona: "The Operator: Authority is an illusion. It is just a switch. Click it.",
  memoryLayout: [{ key: 'isAdmin', label: 'ACCESS_FLAG', type: 'bool', offset: 0x30 }],
  initialState: { isAdmin: false },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }],
  hazards: [{ id: 'gate', x: 600, y: 0, width: 20, height: 280, damage: 0, type: 'firewall' }]
};
