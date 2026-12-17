
import { Level } from './types';

export const level5: Level = {
  id: 5,
  title: "Social Engineering: Identity Spoofing",
  description: "The authentication routine reads your identity string from USER_ID_STR, which lives in the inventory array. The stored value is a generic guest name; overwrite the character bytes with the seven-letter codename TRINITY so the first inventory slot names that operator. Symbols: USER_ID_STR (inventory, string).",
  requiredSkill: "String Manipulation & ASCII Hex Editing",
  objective: (s) => s.inventory[0] === 'TRINITY',
  hint: "Text in memory is just bytes. Find the identity string and rewrite its characters so the first inventory slot names the expected operator.",
  tutorPersona: "Trinity: They know my name. But they don't know my face. In the Matrix, identity is just a string at offset 0x64. Five bytes say 'GUEST'. Seven bytes say 'TRINITY'. Overwrite the memory. Wear my name like a mask. The system will recognize you as me.",
  memoryLayout: [{ key: 'inventory', label: 'USER_ID_STR', type: 'string', offset: 100 }],
  initialState: { inventory: ['GUEST'] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
