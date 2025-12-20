
import { Level } from './types';

export const level5: Level = {
  id: 5,
  title: "Identity Spoofing",
  description: "The gate only opens for user 'TRINITY'. Edit the first item in your inventory string to 'TRINITY'.",
  requiredSkill: "String Editing",
  objective: (s) => s.inventory[0] === 'TRINITY',
  hint: "Go to Hex Editor. Locate the offset for inventory (100) and type 'TRINITY'.",
  tutorPersona: "Data is often just characters. Find the string representing your identity and overwrite the characters byte by byte.",
  memoryLayout: [{ key: 'inventory', label: 'IDENT_STR', type: 'string', offset: 100 }],
  initialState: { inventory: ['GUEST'] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
