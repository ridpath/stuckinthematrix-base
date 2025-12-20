
import { Level } from './types';

export const level7: Level = {
  id: 7,
  title: "Conditional Gates",
  description: "GOAL: The exit is locked behind a Red and Blue door. Manipulate your inventory or the door-locked boolean at Offset 0x60.",
  requiredSkill: "State Manipulation",
  objective: (s) => s.doorLocked === false,
  hint: "You can find the keys (inventory) or simply find the 'doorLocked' boolean and set it to 0.",
  tutorPersona: "Observer Mode: Notice how the door doesn't move. Tinkerer: You added a key but it's the wrong color. Analyst: The door is just a jump instruction. Find the boolean controlling it.",
  memoryLayout: [
    { key: 'doorLocked', label: 'SYS_DOOR_LOCK', type: 'bool', offset: 0x60 },
    { key: 'inventory', label: 'INV_SLOT_0', type: 'string', offset: 0x80 }
  ],
  initialState: { doorLocked: true, inventory: ['NONE'] },
  platforms: [
    { id: 'p1', x: 0, y: 280, width: 300, height: 40, type: 'static' },
    { id: 'p2', x: 350, y: 280, width: 450, height: 40, type: 'static' }
  ],
  hazards: [{ id: 'gate', x: 310, y: 0, width: 30, height: 280, damage: 0, type: 'firewall' }]
};
